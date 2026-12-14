// A legislative transaction owns its normalized government. Voter records and
// factions are shared with the previous turn until an effect actually edits them.
(function () {
  const axes = { economic: 'econ', social: 'social', governance: 'gov' };
  const tracks = Object.keys(axes);
  const vector = fn => Object.fromEntries(tracks.map(k => [k, fn(k)]));
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : 0));
  const round = n => Math.round(n * 1000) / 1000;
  const crises = [{
    id: 'recession', title: 'Recession',
    trigger: { meter: 'economy', below: 40, chance: .12 },
    unanswered: { economy: -6 },
    responses: [
      { id: 'works', label: 'Public works', ideology: 'Progressive',
        conditions: { economy: 8, publicServices: 4, federalDebt: 10 } },
      { id: 'relief', label: 'Payroll tax holiday', ideology: 'Conservative',
        conditions: { economy: 6, publicServices: -3, federalDebt: 2 } },
      { id: 'reallocate', label: 'Redirect infrastructure funds', ideology: 'Centrist',
        conditions: { economy: 4, environment: -3 } },
    ],
  }];

  function create(api) {
    const canonical = (game, id) => id === 'player' ? api.getPlayerPartyId(game) : id;
    const ruler = (game, sid) => canonical(game, sid ? game.governorships?.[sid] : game.governingParty);
    const lookup = api.lookupLaw || (id => api.lawsCatalog.find(law => law.id === id));
    const lawEffects = entry => lookup(entry.id)?.tiers[entry.tier]?.effects;
    const stateIds = game => Object.keys(game.government.conditions.local);
    // The District has an electorate even before it has a legislature.
    const electorates = game => new Set([...stateIds(game), 'DC']);
    const opinion = (game, sid) => game.government?.opinion?.[sid || 'federal'] || {};

    function getNationalIdeologicalCenter(game) {
      let total = 0;
      const sum = vector(() => 0);
      for (const st of game.voterModel?.states || []) {
        const weight = st.representedVoters || 0;
        const center = api.getStateIdeologicalCenter(game, st.stateId);
        total += weight;
        for (const k of tracks) sum[k] += weight * center[k];
      }
      return vector(k => total ? round(sum[k] / total) : 5.5);
    }

    function changeMeters(game, sid, changes) {
      const { federal, local } = game.government.conditions;
      const meters = sid ? local[sid] : federal;
      for (const [k, delta] of Object.entries(changes || {})) {
        if (Object.hasOwn(meters, k) && Number.isFinite(delta))
          meters[k] = clamp(meters[k] + delta, 0, 100);
      }
    }

    // Federal headcounts are national totals. Cumulative rounding apportions
    // the exact signed change across states without multiplying it by 51.
    function changePopulation(game, sid, changes) {
      if (!game.voterModel || !(changes?.minors || changes?.nonCitizens)) return;
      const vm = game.voterModel = { ...game.voterModel, states: game.voterModel.states.map(st => ({ ...st })) };
      const states = vm.states.filter(st => !sid || st.stateId === sid);
      for (const key of ['minors', 'nonCitizens']) {
        if (!Number.isFinite(changes[key]) || !changes[key]) continue;
        const total = states.reduce((n, st) => n + (st.representedVoters || 1), 0);
        let seen = 0, assigned = 0;
        for (const st of states) {
          const rec = api.normalizeStateNonVotingRecord(st, st.nonVotingPopulations || vm.nonVotingPopulations?.[st.stateId]);
          seen += st.representedVoters || 1;
          const cumulative = Math.round(clamp(changes[key], -1e9, 1e9) * seen / total);
          rec[key] = clamp(rec[key] + cumulative - assigned, 0, 1e9);
          assigned = cumulative;
          st.nonVotingPopulations = rec;
        }
      }
      game.nonVotingPopulations = api.syncNonVotingPopulationsMap(vm);
    }

    // Rates and rules are overlays. Recompute them from all effective stages
    // so repeal and federal preemption expose the original rules again.
    function refreshPolicy(game, changedStates = null) {
      if (!game.government.policy) changedStates = null;
      const policy = game.government.policy = changedStates ? { ...game.government.policy } : {};
      for (const sid of changedStates || electorates(game)) {
        const row = { birthRate: 0, turnout: 0, factions: {} };
        const entries = api.getEffectiveLaws(game, game.government.statuteBook.states[sid] ? sid : null);
        for (const entry of entries) {
          if (entry.playerBacked && entry.supportBoost) row.supportBoost = (row.supportBoost || 0) + entry.supportBoost;
          const spec = lawEffects(entry);
          if (!spec) continue;
          const stages = [{ afterCycles: 0, effects: spec.immediate }, ...(spec.delayed || [])];
          if (spec.perCycle) stages.push({ afterCycles: 1, effects: spec.perCycle, repeats: entry.rampProgress });
          for (const { afterCycles, effects, repeats = 1 } of stages) {
            const age = entry.rampProgress - afterCycles;
            if (age < 0 || !effects) continue;
            row.birthRate += (effects.demographics?.birthRate || 0) * repeats;
            row.turnout += (effects.demographics?.turnout || 0) * repeats;
            Object.assign(row, effects.structuralRules);
            for (const [id, effect] of Object.entries(effects.factions || {})) {
              const current = row.factions[id] ||= {};
              if (effect.cooling) current.remaining = Math.max(0, effect.cooling - age);
              if (effect.fervor != null) current.fervor = clamp((current.fervor || 0) + effect.fervor * repeats, 0, 1);
            }
          }
        }
        row.birthRate = clamp(row.birthRate, -.1, .1);
        row.turnout = clamp(row.turnout, -20, 20);
        if (entries.length) policy[sid] = row;
        else delete policy[sid];
      }
      api.syncStateLaws?.(game, changedStates);
    }

    function applyStage(game, sid, effects, drift) {
      if (!effects) return;
      changeMeters(game, sid, effects.conditions);
      changePopulation(game, sid, effects.demographics);
      if (effects.ideologicalDrift) {
        for (const id of sid ? [sid] : Object.keys(drift)) {
          for (const k of tracks) drift[id][k] += effects.ideologicalDrift[axes[k]] || 0;
        }
      }
    }

    function driftMap(game) {
      return Object.fromEntries(Array.from(electorates(game), id => [id, vector(() => 0)]));
    }

    function commitDrift(game, drift, closing = false) {
      for (const [sid, delta] of Object.entries(drift)) {
        const row = opinion(game, sid);
        const center = api.getStateIdeologicalCenter(game, sid);
        // All bills and both levels of government share a single cycle cap.
        const spent = row.cycleShift || vector(() => 0);
        const applied = vector(k => clamp(clamp(delta[k], -.25 - spent[k], .25 - spent[k]), 1 - center[k], 10 - center[k]));
        const shift = vector(k => round((row.shift?.[k] || 0) + applied[k]));
        const cycleShift = closing ? undefined : vector(k => round(spent[k] + applied[k]));
        game.government.opinion[sid] = { ...row, shift, cycleShift };
      }
    }

    function referAmendment(game, law, tier, chambers, repeal) {
      const next = api.copyForFederalChanges(game, true);
      const congressionalVote = Object.fromEntries(chambers.map(c => [c.office, c.yes]));
      return api.evaluateConstitutionalAmendmentsCycle(next, game.year, { lawId: law.id, tier, repeal, congressionalVote });
    }

    function applyFederalChanges(game, law, tier, old) {
      if (!law?.tiers[tier]?.effects?.immediate?.structuralRules &&
          !lawEffects(old || {})?.immediate?.structuralRules) return game;
      const next = api.copyForFederalChanges(game);
      api.syncFederalLaws(next, law, tier, game.year, old?.id);
      return next;
    }

    function onLegislativeDecision(game, law, sid, entry, repeal, old) {
      const policy = sid && law.constituency;
      const pid = api.getPlayerPartyId(game);
      if (policy && !repeal && old?.id !== law.id) {
        const { axis, delta, supporters } = policy;
        const position = Number(game.player[axis] || 0);
        const local = clamp(5.5 + (api.STATES.find(s => s.id === sid)?.lean || 0) * 10, 1, 10);
        const chance = .8 * (1 - Math.abs(clamp(5.5 + position * 4.5, 1, 10) - local) / 9);
        const key = [sid, law.id, game.year].join(':');
        const success = api.hash('bill-outcome:' + key + ':' + (game.chairTurn || 0)) < chance;
        entry.supportBoost = round(success ? 1.5 + api.hash('bill-boost:' + key) * 3.5 : -1 - api.hash('bill-backlash:' + key) * 2);
        game.player = { ...game.player, [axis]: clamp(position + delta, -1, 1) };
        game.memberships = (game.memberships || 0) + 4;
        game.publicMood = clamp((game.publicMood || 0) + 1.1, -8, 12);
        game.sittingMemberHappiness = clamp((game.sittingMemberHappiness ?? 70) + 2, 0, 100);
        game.factionStandings = { ...game.factionStandings };
        for (const id of supporters) api.bumpFactionStanding(game.factionStandings, id, 2);
      } else if (!repeal && old?.id === law.id && old.supportBoost != null) {
        entry.supportBoost = old.supportBoost;
      }

      const profile = law.ideologicalProfile;
      const stance = value => repeal ? 11 - value : value;
      const stances = { economic: stance(profile.econ), social: stance(profile.social), local: stance(profile.gov) };
      if (policy?.axis === 'climate') stances.climate = stances.economic;
      const systems = api.getPartySystemsEngine();
      if (systems?.evaluateCoalitionStabilityImpact) game = systems.evaluateCoalitionStabilityImpact(game, {
        kind: repeal ? 'repeal' : 'enactment', label: law.name, stances,
      });
      if (!repeal) {
        const bolts = [];
        const text = [law.id, law.domain, law.name, policy?.axis].join(' ').toLowerCase();
        game.factions = game.factions.map(f => {
          if (f.partyId !== pid || !f.redLineIssues?.some(issue => {
            const words = String(issue).toLowerCase().split('-').filter(w => w.length >= 4);
            return text.includes(String(issue).toLowerCase()) || (words.length >= 2 && words.every(w => text.includes(w)));
          })) return f;
          const happiness = clamp((game.factionHappiness?.[f.id] ?? f.happiness ?? 60) - 25, 0, 100);
          game.factionHappiness = { ...game.factionHappiness, [f.id]: happiness };
          game.factionStandings = { ...game.factionStandings, [f.id]: happiness };
          const crossed = (f.redLinesCrossedThisCycle || 0) + 1;
          if (crossed >= 2) bolts.push(f.id);
          return { ...f, happiness, frictionIndex: clamp((f.frictionIndex || 0) + 35, 0, 100), redLinesCrossedThisCycle: crossed };
        });
        for (const id of bolts) game = api.boltFaction(game, id);
      }
      return api.checkDonorRedLineRevolts(game);
    }

    function onPassage(game, law, tier, sid, chambers, enactedYear = game.year) {
      // This hook runs for amendments only when the states have ratified.
      game.government.promises = game.government.promises.filter(p =>
        p.dueYear < enactedYear || (p.priority !== law.domain && p.priority !== law.id));
      const key = sid || 'federal';
      const row = opinion(game, sid);
      const pid = ruler(game, sid);
      const center = sid ? api.getStateIdeologicalCenter(game, sid) : getNationalIdeologicalCenter(game);
      const mismatch = Math.hypot(...tracks.map(k => center[k] - law.ideologicalProfile[axes[k]])) / Math.sqrt(3);
      const backlash = round(mismatch * ({ moderate: .5, standard: 1, bold: 1.5 })[tier]);
      const drag = { ...row.backlash };
      if (pid) drag[pid] = Math.min(30, (drag[pid] || 0) + backlash);
      game.government.opinion[key] = { ...row, backlash: drag, bold: (row.bold || 0) + Number(tier === 'bold') };
      if (!sid) game.presidentialApproval = clamp(game.presidentialApproval - backlash, 15, 85);

      if (law.id === 'strict-photo-id') {
        game.factionStandings = { ...game.factionStandings };
        for (const group of ['traditionalists', 'patriots']) api.bumpFactionStanding?.(game.factionStandings, group, 4);
      }
      const effect = law.tiers[tier].effects?.immediate;
      const localEntry = sid && game.government.statuteBook.states[sid].find(e => e.id === law.id);
      if (!sid || api.getEffectiveLaws(game, sid).includes(localEntry)) {
        const drift = driftMap(game);
        applyStage(game, sid, effect, drift);
        if (effect?.ideologicalDrift) commitDrift(game, drift);
      }
      return game;
    }


    function coolFactions(game, initial = null, sid = null) {
      const policy = game.government.policy;
      const cooling = new Set(Object.values(policy).flatMap(row =>
        Object.keys(row.factions).filter(id => row.factions[id].remaining != null && (!initial || initial[id]?.cooling))));
      if (!cooling.size || !game.voterModel) return game;
      const vm = game.voterModel = { ...game.voterModel, factions: { ...game.voterModel.factions },
        states: game.voterModel.states.map(st => ({ ...st, factions: { ...st.factions }, affiliations: { ...st.affiliations } })) };
      const dissolved = [];
      const changed = new Set();
      const cap = window.DynamicFactionLifecycle?.THRESHOLDS?.HARD_CAP_MAX_VOTERS ?? 20_000_000;
      const capacity = new Map(game.factions.map(f => [f.id, Math.max(0, cap -
        vm.states.reduce((sum, st) => sum + (st.factions[f.id] || 0), 0))]));
      for (const f of game.factions) {
        if (!cooling.has(f.id) || f.inactive || f.locked || !f.sliders) continue;
        const distance = other => Math.hypot(...tracks.map(k => f.sliders[k] - other.sliders[k]));
        const neighbors = game.factions.filter(n => !cooling.has(n.id) && n.sliders && !n.inactive && !n.locked && !n.hidden)
          .sort((a, b) => distance(a) - distance(b));
        // Prefer the closest two in the same party so cooling does not create a party switch.
        const allies = neighbors.filter(n => n.partyId === f.partyId);
        const recipients = [...allies, ...neighbors.filter(n => n.partyId !== f.partyId)];
        if (!recipients.length) continue;
        let total = 0, removed = 0;
        for (const st of vm.states) {
          const count = st.factions[f.id] || 0;
          total += count;
          const remaining = policy[st.stateId]?.factions[f.id]?.remaining;
          if (!count || remaining == null || (sid && st.stateId !== sid)) continue;
          // Recompute from live voters, including recruits since the last cycle.
          let loss = Math.ceil(count / (remaining + 1));
          if (count - loss < 100) loss = count;
          let pending = loss;
          // Preserve the 2:1 split, then retry the closest ally before spilling into other factions.
          const order = recipients.length > 1 ? [recipients[0], recipients[1], recipients[0], ...recipients.slice(2)] : recipients;
          for (const [i, n] of order.entries()) {
            if (!pending) break;
            const wanted = i === 0 && order.length > 1 && allies.length !== 1 ? Math.ceil(loss * 2 / 3) : pending;
            const moved = Math.min(wanted, capacity.get(n.id));
            if (!moved) continue;
            capacity.set(n.id, capacity.get(n.id) - moved);
            pending -= moved;
            st.factions[n.id] = (st.factions[n.id] || 0) + moved;
            changed.add(n.id);
            if (n.partyId !== f.partyId) {
              const aff = st.affiliations;
              const transfer = Math.min(moved, aff[f.partyId] || 0);
              aff[f.partyId] = (aff[f.partyId] || 0) - transfer;
              aff[n.partyId] = (aff[n.partyId] || 0) + transfer;
            }
          }
          st.factions[f.id] -= loss - pending;
          removed += loss - pending;
        }
        if (!removed) continue;
        changed.add(f.id);
        if (removed === total) {
          dissolved.push({ factionId: f.id, factionName: f.name, partyId: f.partyId,
            reason: 'policy_cooling', votersRedistributed: removed, recipients: [] });
        } else {
          const sliders = vector(k => round(f.sliders[k] + (5.5 - f.sliders[k]) * removed / total));
          game.factions = game.factions.map(n => n === f ? { ...f, sliders } : n);
        }
      }
      game.factions = game.factions.filter(f => !dissolved.some(d => d.factionId === f.id)).map(f => {
        if (!changed.has(f.id)) return f;
        const voters = vm.factions[f.id] = vm.states.reduce((n, st) => n + (st.factions[f.id] || 0), 0);
        return { ...f, voters, nationalVoters: voters };
      });
      if (dissolved.length) {
        for (const key of ['yearLog', 'dissolvedFactions', 'leadingFactionByParty', 'leadershipRoles', 'factionHappiness', 'caucuses'])
          if (game[key]) game[key] = JSON.parse(JSON.stringify(game[key]));
        window.DynamicFactionLifecycle.finalizeDissolutions(game, dissolved);
      }
      return game;
    }

    function getFactionFervor(game, id, sid) {
      const policy = game.government?.policy;
      if (!policy) return 0;
      if (sid) return policy[sid]?.factions[id]?.fervor || 0;
      let total = 0, active = 0;
      for (const st of game.voterModel?.states || []) {
        const count = st.factions?.[id] || 0;
        total += count;
        active += count * (policy[st.stateId]?.factions[id]?.fervor || 0);
      }
      return total ? active / total : 0;
    }

    // Record a separate recovery clock for each defeated party. Linear decay
    // reaches zero even for a very small residual penalty.
    function advanceOpinion(game, sid) {
      const old = opinion(game, sid);
      const pid = ruler(game, sid);
      const cycles = old.party === pid ? (old.cycles || 0) + 1 : 1;
      const { federalDebt, ...meters } = api.getConditionMeters(game, sid);
      const confidence = !sid && pid === api.getPlayerPartyId(game) ? Number(game.governanceConfidence || 0) : 0;
      const score = Object.values(meters).reduce((a, b) => a + b) / 5 + confidence;
      // Neutral band includes the starting conditions. Debt already affects economy.
      const quality = score > 60 ? Math.min(1, (score - 60) / 20) : score < 50 ? Math.max(-1, (score - 50) / 20) : 0;
      const fatigue = {};
      for (const [id, prior] of Object.entries(old.fatigue || {})) {
        if (id === pid) continue;
        const left = prior.left ?? (prior.peak >= 35 ? 4 : prior.peak >= 20 ? 3 : 2);
        if (left > 1) fatigue[id] = { peak: prior.peak, left: left - 1, value: round(prior.value * (left - 1) / left) };
      }
      const prior = old.fatigue?.[pid];
      const bold = old.bold || 0;
      // Control, not individual terms. Years 6 and 8 bring separate surges.
      const surge = cycles === 3 ? 7 : cycles === 4 ? 10 : cycles > 4 ? 5 * (cycles - 3) : 0;
      const increment = sid ? (1 + 3 * bold) * (1 - quality) - quality
        : (2 + 4 * bold + surge) * (1 - .45 * quality);
      const value = round(clamp((prior?.value || 0) + increment, 0, 90));
      if (pid && value) fatigue[pid] = { value, peak: Math.max(prior?.peak || 0, value) };
      const backlash = {};
      for (const [id, amount] of Object.entries(old.backlash || {}))
        if (amount >= .1) backlash[id] = round(amount * .6);
      const row = { ...old, party: pid, cycles, fatigue, quality: pid ? quality : 0, bold: 0, backlash, media: {} };
      game.government.opinion[sid || 'federal'] = row;
      return row;
    }

    function govern(game, drift) {
      const federal = advanceOpinion(game, null);
      const stances = {};
      const rewards = {};
      game.presidentialApproval = clamp(game.presidentialApproval + federal.quality * 5, 15, 85);
      for (const sid of stateIds(game)) {
        const row = advanceOpinion(game, sid);
        if (row.party) rewards[row.party] = (rewards[row.party] || 0) + row.quality;
      }
      for (const sid of Object.keys(drift)) {
        const local = opinion(game, sid);
        const center = api.getStateIdeologicalCenter(game, sid);
        const swing = vector(() => 0);
        for (const row of [federal, local]) {
          if (!row.party) continue;
          const target = stances[row.party] ||= api.getPartyIdeology3Axis(game, row.party);
          const fatigue = (row.fatigue[row.party]?.value || 0) * (row === federal ? api.mandateFactor(game) : 1);
          for (const k of tracks) {
            const gap = target[k] - center[k];
            drift[sid][k] += clamp(gap, -1, 1) * row.quality * .12;
            swing[k] -= Math.sign(gap) * Math.min(.11, fatigue * .004);
          }
        }
        for (const k of tracks) drift[sid][k] += swing[k] * .35;
        game.government.opinion[sid] = { ...local,
          swing: vector(k => round(clamp((local.swing?.[k] || 0) + swing[k], -3, 3))) };
        if (!local.quality) continue;
        for (const other of window.PartyChairData.STATE_ADJACENCY?.[sid] || []) {
          const media = opinion(game, other).media;
          if (media) media[local.party] = clamp((media[local.party] || 0) + local.quality * .4, -2, 2);
        }
      }
      commitDrift(game, drift, true);
      for (const [pid, amount] of Object.entries(rewards))
        if (amount) game = api.addPoliticalPower(game, clamp(amount, -10, 10), pid);
      return game;
    }


    function getGovernmentModifiers(game, party, sid) {
      const pid = canonical(game, party);
      const federal = opinion(game, null);
      const local = sid ? opinion(game, sid) : {};
      const policy = game.government?.policy?.[sid];
      const fatigue = (federal.fatigue?.[pid]?.value || 0) * (pid === api.getPlayerPartyId(game) ? api.mandateFactor(game) : 1) + (local.fatigue?.[pid]?.value || 0);
      const support = pid === api.getPlayerPartyId(game) ? policy?.supportBoost || 0 : 0;
      const quality = local.party === pid ? local.quality || 0 : 0;
      const media = local.media?.[pid] || 0;
      const approval = quality * 5 + (federal.party === pid ? (federal.quality || 0) * 5 : 0)
        - (federal.backlash?.[pid] || 0) - (local.backlash?.[pid] || 0);
      let fervor = 0;
      for (const [id, effect] of Object.entries(policy?.factions || {}))
        if (effect.fervor && game.factions.some(f => f.id === id && f.partyId === pid)) fervor += effect.fervor;
      const mandate = local.overturn?.party === pid && game.year <= local.overturn.until ? local.overturn : null;
      const trust = mandate ? -mandate.trustLoss : 0;
      const weather = sid ? Number(game.electionDayWeatherPenalty?.[sid] ??
        (api.hash([game.seed, game.year, sid, 'weather'].join(':')) < .12 ? 3 : 0)) : 0;
      const working = game.factions?.some(f => f.partyId === pid && /labor|union|worker|working.class|blue.collar/i.test(f.id + ' ' + f.name));
      const turnout = (policy?.turnout || 0) + 4 * fervor - Math.min(24, fatigue * .5)
        + (policy?.mailVoting ? 2.5 : 0) + (policy?.earlyVoting && working ? 1.8 : 0)
        - (policy?.earlyVoting ? 0 : weather) - (mandate?.turnoutLoss || 0);
      return {
        approval, fatigue, media, turnout, trust,
        voteMultiplier: clamp(1 + (support + approval * .6 + trust * .4 + media + 4 * fervor - fatigue * 1.25) / 100, .08, 1.4),
        recruitment: 1 + .12 * quality + .02 * media + .15 * fervor,
        retention: quality * .15,
        fundraising: (1 + .05 * quality) * clamp(policy?.funding ?? 1, 0, 2),
      };
    }

    function finishGovernmentCycle(game, previous) {
      if (previous && previous.government?.crisisYear !== previous.year) {
        const missed = activeCrisis(previous);
        if (missed) changeMeters(game, null, missed.unanswered);
      }
      const drift = driftMap(game);
      for (const sid of [null, ...stateIds(game)]) {
        const book = game.government.statuteBook;
        const effective = api.getEffectiveLaws(game, sid);
        for (const entry of sid ? book.states[sid] : book.federal) {
          if (!effective.includes(entry)) continue;
          const spec = lawEffects(entry);
          applyStage(game, sid, spec?.perCycle, drift);
          for (const step of spec?.delayed || [])
            if (entry.rampProgress === step.afterCycles) applyStage(game, sid, step.effects, drift);
        }
      }
      refreshPolicy(game);
      game = govern(coolFactions(game), drift);
      game.partyApprovals = api.computeUnifiedPartyApproval(game);
      return game;
    }

    // Seeded once per election year so saving or opening a tab cannot reroll an event.
    function activeCrisis(game) {
      const meters = api.getConditionMeters(game);
      return crises.find(({ id, trigger }) => meters[trigger.meter] < trigger.below ||
        (opinion(game).cycles > 0 && api.hash([game.seed, game.year, id].join(':')) < trigger.chance));
    }

    function getGoverningCrisis(game) {
      if (!game.offCycle?.active || game.offCycle.resolved || game.government?.crisisYear === game.year) return null;
      const crisis = activeCrisis(game);
      if (!crisis) return null;
      return { ...crisis, responses: crisis.responses.filter(r =>
        api.canAffordFederalDebtChange(game, r.conditions.federalDebt || 0)) };
    }

    function respondToGoverningCrisis(game, id, responseId) {
      const crisis = getGoverningCrisis(game);
      const response = crisis?.responses.find(r => r.id === responseId);
      if (!response || id !== crisis.id || game.phase !== 'off-cycle-interlude') throw new Error('Unavailable crisis response');
      const next = { ...game, government: api.normalizeGovernment(game) };
      changeMeters(next, null, response.conditions);
      next.government.crisisYear = game.year;
      next.lastNote = crisis.title + ' • ' + response.label;
      return next;
    }

    return { referAmendment, applyFederalChanges, onLegislativeDecision, onPassage, refreshPolicy, coolFactions, finishGovernmentCycle, getGovernmentModifiers, getFactionFervor,
      getNationalIdeologicalCenter, getGoverningCrisis, respondToGoverningCrisis };
  }
  window.GovernmentEffects = { create };
})();
