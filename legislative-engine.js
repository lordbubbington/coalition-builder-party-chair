// Pure previews and copy-on-write governing actions. No UI or campaign side effects.
(function () {
  const strengths = ['moderate', 'standard', 'bold'];
  const sizes = { small: 0.5, standard: 1, major: 2, landmark: 4 };
  const modes = ['readOnly', 'symbolic', 'incoming', 'proactive', 'kingmaker', 'coalition', 'unilateral'];
  const clamp = n => Math.max(0, Math.min(100, n));
  const priority = f => f.topPriority || f.keyIssues?.[0];
  const sum = values => values.reduce((a, b) => a + b, 0);
  class LegislativeRuleError extends Error {}
  function check(condition, message) {
    if (!condition) throw new LegislativeRuleError(message);
  }

  function billProposalCost(law, tier, stateId = null) {
    check(law.tiers[tier] && strengths.includes(tier) && Object.hasOwn(sizes, law.size), 'Invalid size or strength');
    return Math.ceil((stateId ? 10 : 100) * sizes[law.size] * [0.75, 1, 1.5][strengths.indexOf(tier)]);
  }

  function create(api) {
    const { getPlayerPartyId, getPoliticalPower, setPoliticalPower } = api;
    const lookup = id => api.lawsCatalog.find(l => l.id === id);
    const caucus = (game, pid) => game.factions.filter(f => f.partyId === pid && !f.inactive && !f.locked);

    function chamber(game, stateId, office) {
      const senate = office === 'senate';
      if (stateId) {
        const rec = (senate ? game.stateSenateSeatCounts : game.stateHouseSeatCounts)?.[stateId] || {};
        const seats = Object.fromEntries(Object.entries(rec).filter(([key, n]) =>
          !['total', 'unallocated'].includes(key) && Number.isInteger(n) && n > 0));
        return { office, seats, total: rec.total || sum(Object.values(seats)), members: [] };
      }
      const members = (game.sittingMembers || []).filter(m => m.office === office && !m.vacant);
      const seats = {};
      for (const m of members) {
        const pid = m.caucus || m.party || m.partyId;
        seats[pid] = (seats[pid] || 0) + 1;
      }
      const core = api.getTrifectaReformsCore();
      const total = senate ? core?.getSenateTotalSeats(game) || 100 : core?.getHouseTotalSeats(game) || 435;
      return { office, seats, total, members };
    }

    function getGoverningTier(game, stateId = null) {
      if (stateId) check(Object.hasOwn(game.government.statuteBook.states, stateId), 'Inactive state');
      const pid = getPlayerPartyId(game);
      const points = stateId ? Object.fromEntries(api.getActivePartyIdsForIdeology(game).map(id =>
        [id, api.computePartyLegitimacy(game, id, stateId).legitimacy])) : game.partyLegitimacy;
      const total = sum(Object.values(points));
      const percent = total ? (points[pid] || 0) * 100 / total : 0;
      const tier = percent === 0 ? 0 : 1 + [1, 5, 10, 25, 50].filter(n => percent >= n).length;
      const offices = stateId && game.stateHouseSeatCounts?.[stateId]?.chamber === 'unicameral'
        ? ['house'] : ['house', 'senate'];
      const chambers = offices.map(office => chamber(game, stateId, office)).filter(c => c.total);
      const majority = chambers.length > 0 && chambers.every(c => c.seats[pid] > c.total / 2);
      const plurality = chambers.some(c => c.seats[pid] === Math.max(...Object.values(c.seats)));
      let mode = modes[tier];
      if (tier === 5) mode = majority ? 'majority' : plurality ? 'coalition' : 'kingmaker';
      return { percent, tier, mode, majority, plurality, chambers,
        caretaker: !!stateId && !game.government.legislativeActivity[stateId] };
    }

    // Assign whole seats by largest remainder. Explicit caucus shares supersede
    // roster counts. Only unattributed seats use voter weights.
    function factionSeats(factions, c, pid) {
      const count = c.seats[pid] || 0;
      const explicit = factions.some(f => f.caucusShare > 0);
      const rows = factions.map(f => ({
        f, seats: explicit ? 0 : c.members.filter(m => (m.caucus || m.party || m.partyId) === pid && m.factionId === f.id).length,
        weight: Math.max(0, explicit ? f.caucusShare || 0 : f.voters ?? f.targetVoters ?? 1),
      }));
      const remaining = count - sum(rows.map(r => r.seats));
      const total = sum(rows.map(r => r.weight));
      for (const row of rows) {
        const quota = remaining * (total ? row.weight / total : 1 / rows.length);
        row.seats += Math.floor(quota);
        row.remainder = quota % 1;
      }
      const extra = count - sum(rows.map(r => r.seats));
      rows.sort((a, b) => b.remainder - a.remainder).slice(0, extra).forEach(r => r.seats++);
      return rows;
    }

    function stance(f, law, tier, repeal) {
      const p = law.ideologicalProfile;
      const s = f.sliders;
      const distance = Math.hypot(s.economic - p.econ, s.social - p.social, s.governance - p.gov) / Math.sqrt(3);
      const gap = distance - [3.5, 2.75, 2][strengths.indexOf(tier)];
      return { aligned: repeal ? gap > 0 : gap <= 0, distance, whipCost: Math.ceil(5 * (1 + Math.abs(gap)) ** 2) };
    }

    function getEffectiveLaws(game, stateId) {
      const { federal, states } = game.government.statuteBook;
      if (!stateId) return [...federal];
      return [...federal, ...states[stateId].filter(entry => {
        const local = lookup(entry.id);
        return !local || local.constitutionalDomain === 'state_reserved' || !federal.some(f => {
          const national = lookup(f.id);
          return national && national.constitutionalDomain !== 'state_reserved' &&
            (national.id === local.id || national.conflictsWith?.includes(local.id) ||
             local.conflictsWith?.includes(national.id));
        });
      })];
    }

    function proposal(game, request) {
      const { stateId, repealId, lawId, compromise } = request;
      const book = game.government.statuteBook;
      const entries = stateId ? book.states[stateId] : book.federal;
      const old = repealId && entries.find(e => e.id === repealId);
      check(!repealId || old, 'No such active law');
      const law = lookup(lawId || repealId);
      check(law && (law.scope === 'both' || law.scope === (stateId ? 'state' : 'federal')), 'Invalid law or jurisdiction');
      check(!entries.some(e => e.id === lawId && e !== old), 'Already enacted');
      check(!law.isConstitutionalAmendment || (law.id === 'dc_statehood' && !stateId && !old &&
        !game.dcStatehood && !game.constitutionalAmendments?.amendments?.dc_statehood), 'Invalid amendment');
      const repeal = !lawId && !!old;
      let tier = repeal ? old.tier : request.tier || 'standard';
      check(strengths.includes(tier) && law.tiers[tier], 'Unavailable strength');
      if (compromise) {
        check(!repeal, 'Cannot weaken a repeal');
        tier = strengths.slice(0, strengths.indexOf(tier)).reverse().find(t => law.tiers[t]);
        check(tier, 'No weaker strength');
      }
      const cost = billProposalCost(law, tier, stateId);
      return { law, tier, repeal, old, cost: old ? Math.max(cost, billProposalCost(lookup(old.id), old.tier, stateId)) : cost };
    }

    // A deal commits a partner's caucus. The player must still whip their own votes.
    function negotiate(game, access, request, cost) {
      const pid = getPlayerPartyId(game);
      const partners = new Set();
      const contracts = [];
      let price = 0;
      for (const { partyId, type, raceId } of request.offers || []) {
        check(access.tier >= 3 && partyId !== pid && !partners.has(partyId) &&
          access.chambers.some(c => c.seats[partyId]) && game.parties?.[partyId], 'Invalid proactive offer');
        const prior = game.government.legislativeDeals.filter(d => d.partyId === partyId);
        const amount = Math.ceil(cost / 2);
        if (type === 'pp') price += amount;
        else if (type === 'chip') check(prior.some(d => d.type === 'chip'), 'No bargaining chip');
        else {
          check(['voteTrade', 'dropSpoiler', 'nonAggression'].includes(type), 'Unknown terms');
          check(!prior.some(d => d.type === type && d.stateId === request.stateId), 'Already committed');
          if (type === 'dropSpoiler') {
            check(/^(house|senate|governor|presidential):[A-Z]{2}(-[\w]+)?$/.test(raceId) &&
              (!request.stateId || raceId.split(':')[1].startsWith(request.stateId)) &&
              !game.government.legislativeDeals.some(d => d.raceId === raceId) &&
              !contracts.some(d => d.raceId === raceId), 'Specify an uncommitted race');
          }
        }
        partners.add(partyId);
        contracts.push({ partyId, type, amount, stateId: request.stateId, year: game.year,
          ...(type === 'dropSpoiler' ? { raceId } : {}) });
      }
      return { partners, contracts, price };
    }

    /**
     * Preview a roll call without spending PP. Omit stateId for Congress.
     * Supply repealId alone to repeal or alongside lawId to replace.
     * @param {object} game
     * @param {{lawId?: string, repealId?: string, stateId?: string, tier?: string,
     *   action?: 'agenda'|'symbolic'|'incoming'|'proactive'|'forceFloor'|'bundle'|'block',
     *   sponsor?: string, compromise?: boolean, whips?: Record<string,'pp'|'promise'>,
     *   offers?: Array<{partyId: string, type: 'pp'|'chip'|'voteTrade'|'nonAggression'|'dropSpoiler', raceId?: string}>}} request
     */
    function resolveLegislativeVotes(game, request) {
      const { stateId, sponsor, whips = {}, action = 'agenda' } = request;
      const pid = getPlayerPartyId(game);
      const access = getGoverningTier(game, stateId);
      check(access.tier, 'Read-only');
      const { law, tier, repeal, old, cost } = proposal(game, request);
      const factions = caucus(game, pid);
      const positions = Object.fromEntries(factions.map(f => [f.id, stance(f, law, tier, repeal)]));
      if (action === 'symbolic' || access.tier === 1) {
        check(!sponsor && !old && !request.offers?.length && !Object.keys(whips).length &&
          ['symbolic', 'agenda'].includes(action), 'Symbolic bills cannot negotiate');
        return { action: 'symbolic', tier, positions, passed: false, cost: stateId ? 1 : 5, chambers: [] };
      }
      const incoming = action === 'incoming' || action === 'block';
      if (!stateId && !repeal && action !== 'block') {
        const debt = law.tiers[tier].effects?.immediate?.conditions?.federalDebt ?? 0;
        check(api.canAffordFederalDebtChange(game, debt), 'Federal debt limit exceeded');
      }
      const deal = negotiate(game, access, request, cost);
      if (incoming) {
        check(sponsor && sponsor !== pid && game.parties?.[sponsor] && !deal.partners.size &&
          access.chambers.some(c => c.seats[sponsor]), 'Invalid incoming sponsor');
        check(caucus(game, sponsor).some(f => stance(f, law, tier, repeal).aligned), 'Sponsor opposes bill');
        check(action !== 'block' || (access.tier >= 4 && !Object.keys(whips).length), 'Cannot block');
        if (action === 'block') check(!game.government.legislativeDeals.some(d =>
          d.partyId === sponsor && (!d.stateId || d.stateId === stateId) &&
          ['nonAggression', 'voteTrade'].includes(d.type)), 'Legislative agreement prevents a veto');
      } else if (action === 'bundle') {
        check(access.tier >= 4 && deal.partners.has(sponsor) &&
          sum(access.chambers.map(c => c.seats[sponsor] || 0)) > sum(access.chambers.map(c => c.seats[pid] || 0)), 'Larger partner required');
      } else if (action === 'forceFloor') check(access.tier >= 4, 'Cannot force a vote');
      else if (action === 'proactive') check(deal.partners.size, 'Partner required');
      else check(action === 'agenda' && ['coalition', 'majority', 'unilateral'].includes(access.mode), 'No agenda control');

      const promises = [];
      let whipCost = 0;
      for (const [id, method] of Object.entries(whips)) {
        const f = factions.find(f => f.id === id);
        check(f && !positions[id].aligned, 'Invalid whip target');
        if (method === 'pp') whipCost += positions[id].whipCost;
        else {
          check(method === 'promise' && priority(f) && !game.government.promises.some(p => p.factionId === id), 'Unavailable promise');
          promises.push({ factionId: id, priority: priority(f), dueYear: game.year + 2 });
        }
      }

      const chambers = access.chambers.map(c => {
        const majority = Math.floor(c.total / 2) + 1;
        let threshold = majority;
        if (law.isConstitutionalAmendment) threshold = Math.ceil(c.total * 2 / 3);
        else if (!stateId && c.office === 'senate' && game.government.filibuster &&
          (!law.filibusterExempt || (old && !lookup(old.id).filibusterExempt)))
          threshold = Math.max(60, majority);
        const votes = factionSeats(factions, c, pid).map(({ f, seats }) => ({
          factionId: f.id, seats, yes: action !== 'block' && (positions[f.id].aligned || !!whips[f.id]) ? seats : 0,
        }));
        const own = sum(votes.map(v => v.yes));
        const outside = sum(Object.entries(c.seats).map(([id, seats]) => {
          if (id === pid) return 0;
          if (deal.partners.has(id)) return seats;
          return sum(factionSeats(caucus(game, id), c, id).map(({ f, seats: n }) =>
            stance(f, law, tier, repeal).aligned ? n : 0));
        }));
        const potential = outside + (c.seats[pid] || 0);
        return { office: c.office, threshold, votes, yes: own + outside, outside, potential };
      });
      check(chambers.length, 'No legislature');
      const pivotal = chambers.every(c => c.potential >= c.threshold) && chambers.some(c => c.outside < c.threshold);
      if (incoming) check(pivotal, 'Seats are not pivotal');
      const passed = chambers.every(c => c.yes >= c.threshold);
      const penalty = !passed && action !== 'block' ? Math.ceil(cost / 4) : 0;
      return { action, tier, repeal, positions, promises, chambers, pivotal, passed, penalty,
        cost: (incoming ? 0 : cost) + whipCost + deal.price, whipCost, contracts: deal.contracts };
    }

    function getIncomingOffers(game, stateId) {
      const access = getGoverningTier(game, stateId);
      if (access.tier < 2) return [];
      const offers = [];
      for (const sponsor of api.getActivePartyIdsForIdeology(game)) {
        if (sponsor === getPlayerPartyId(game)) continue;
        for (const law of api.lawsCatalog) {
          const tier = law.tiers.standard ? 'standard' : 'moderate';
          const request = { action: 'incoming', sponsor, stateId, lawId: law.id, tier };
          try {
            resolveLegislativeVotes(game, request);
            offers.push(request);
          } catch (err) {
            if (!(err instanceof LegislativeRuleError)) throw err;
          }
        }
      }
      return offers;
    }

    function changeFactions(game, deltas, broken = new Set()) {
      const happiness = { ...game.factionHappiness };
      const factions = game.factions.map(f => {
        if (!deltas[f.id]) return f;
        const delta = deltas[f.id] > 0 ? deltas[f.id] * (1 - .5 * api.effects.getFactionFervor(game, f.id)) : deltas[f.id];
        happiness[f.id] = clamp((happiness[f.id] ?? f.happiness ?? 50) + delta);
        return { ...f, happiness: happiness[f.id],
          ...(broken.has(f.id) ? { frictionIndex: clamp((f.frictionIndex || 0) + 45) } : {}) };
      });
      return { ...game, factions, factionHappiness: happiness };
    }

    function finishLegislativeCycle(game, next) {
      next = { ...next, government: { ...next.government } };
      next.government.legislativeDeals = next.government.legislativeDeals.filter(d =>
        !['nonAggression', 'dropSpoiler'].includes(d.type) || d.year + 2 >= next.year);
      const activity = Object.values(game.government.legislativeActivity);
      const broken = new Set(next.government.promises.filter(p => p.dueYear <= game.year).map(p => p.factionId));
      next.government.promises = next.government.promises.filter(p => p.dueYear > game.year);
      const deltas = {};
      for (const f of caucus(game, getPlayerPartyId(game))) {
        if (broken.has(f.id)) deltas[f.id] = -30;
        else if (activity.length && priority(f) && !activity.some(a => a.includes(priority(f))) &&
          (game.factionHappiness?.[f.id] ?? f.happiness ?? 50) < 50) deltas[f.id] = -3;
      }
      return changeFactions(next, deltas, broken);
    }

    function requireGoverningPhase(game) {
      check(game.phase === 'off-cycle-interlude' && game.offCycle?.active && !game.offCycle.resolved, 'Governing phase closed');
    }

    function submitLegislation(game, request) {
      requireGoverningPhase(game);
      const result = resolveLegislativeVotes(game, request);
      const { stateId, sponsor } = request;
      const { law, old, repeal, tier } = proposal(game, request);
      const { action, cost, passed, positions } = result;
      const balance = getPoliticalPower(game);
      check(balance >= cost, 'Insufficient PP');
      let next = setPoliticalPower(game, balance - cost - (result.penalty || 0));
      const gov = next.government = api.normalizeGovernment(game);
      const key = stateId || 'federal';
      const issues = new Set(gov.legislativeActivity[key] || []);
      const deltas = {};
      if (action === 'symbolic') {
        for (const [id, p] of Object.entries(positions)) if (p.aligned) deltas[id] = 1;
        next.trust = { ...next.trust, supporters: clamp((next.trust?.supporters ?? 50) + 1) };
      } else if (action !== 'block') {
        gov.promises.push(...result.promises);
        for (const contract of result.contracts) {
          const { partyId, type, amount } = contract;
          if (type === 'pp') next = setPoliticalPower(next, getPoliticalPower(next, partyId) + amount, partyId);
          else if (type === 'chip') {
            gov.legislativeDeals.splice(gov.legislativeDeals.findIndex(d => d.partyId === partyId && d.type === type), 1);
          } else gov.legislativeDeals.push(contract);
        }
        for (const [id, p] of Object.entries(positions)) deltas[id] = passed ? (p.aligned ? 4 : -5) : -3;
        if (passed) {
          if (action === 'incoming') {
            const owed = gov.legislativeDeals.findIndex(d => d.partyId === sponsor && d.type === 'voteTrade' && d.stateId === stateId);
            if (owed >= 0) gov.legislativeDeals.splice(owed, 1);
            else gov.legislativeDeals.push({ partyId: sponsor, type: 'chip', year: game.year });
          }
          if (!repeal) {
            issues.add(law.domain);
            issues.add(law.id);
            gov.promises = gov.promises.filter(p => p.dueYear !== game.year || ![law.domain, law.id].includes(p.priority));
          }
          if (!law.isConstitutionalAmendment) {
            const entries = stateId ? gov.statuteBook.states[stateId] : gov.statuteBook.federal;
            if (old) entries.splice(entries.findIndex(e => e.id === old.id), 1);
            if (!repeal) entries.push({ id: law.id, tier, passageCycle: game.year, rampProgress: 0 });
          }
          if (!repeal) next = api.effects.onPassage(next, law, tier, stateId, result.chambers);
          api.effects.refreshPolicy(next);
          const factions = law.tiers[tier].effects?.immediate?.factions;
          if (!repeal && factions) next = api.effects.coolFactions(next, factions, stateId);
          next.partyApprovals = api.computeUnifiedPartyApproval(next);
        }
      }
      next.government.legislativeActivity[key] = [...issues];
      return { game: changeFactions(next, deltas), result };
    }

    function abolishFilibuster(game, yesVotes) {
      requireGoverningPhase(game);
      const { tier, chambers } = getGoverningTier(game);
      const senate = chambers.find(c => c.office === 'senate');
      const seats = senate.seats[getPlayerPartyId(game)] || 0;
      const yes = yesVotes ?? seats;
      check(tier >= 2 && game.government.filibuster && Number.isInteger(yes) &&
        yes <= seats && yes >= Math.max(51, Math.floor(senate.total / 2) + 1), 'Senate majority required');
      const backlash = 40 * Math.max(0, 67 - seats) / 16;
      const government = api.normalizeGovernment(game);
      government.filibuster = false;
      const meters = government.conditions.federal;
      meters.civilLibertiesInstitutions = clamp(meters.civilLibertiesInstitutions - backlash);
      const trust = { ...game.trust, independents: clamp((game.trust?.independents ?? 50) - backlash) };
      return { game: { ...game, government, trust }, backlash };
    }

    return { getGoverningTier, billProposalCost, getIncomingOffers, resolveLegislativeVotes,
      submitLegislation, abolishFilibuster, getEffectiveLaws, finishLegislativeCycle };
  }
  window.LegislativeEngine = { create };
})();
