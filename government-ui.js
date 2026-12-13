// Both navigation paths use the same panel. Draft votes stay outside the save.
(function () {
  const E = window.PartyChairEngine;
  const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const title = s => esc(s.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase()));
  const law = id => E.lawsCatalog.find(l => l.id === id);
  const names = Object.fromEntries(window.PartyChairData.STATES.map(s => [s.id, s.name]));
  const place = id => id ? names[id] || id : 'Federal Government';
  const meters = { economy: 'Economy', publicServices: 'Public Services',
    publicSafetyStability: 'Public Safety & Stability', environment: 'Environment',
    civilLibertiesInstitutions: 'Civil Liberties & Institutions', federalDebt: 'Federal Debt' };
  const modes = { readOnly: 'Read-Only', symbolic: 'Symbolic', incoming: 'Incoming offers',
    proactive: 'Proactive offers', kingmaker: 'Kingmaker', coalition: 'Coalition',
    majority: 'Majority', unilateral: 'Unilateral Authority' };
  const fresh = () => ({ sid: '', view: 'Laws', domain: '', scope: '', strengths: {}, notice: '' });
  let ui = fresh(), current;
  const option = (value, label, selected) =>
    `<option value="${esc(value)}" ${selected === value ? 'selected' : ''}>${esc(label)}</option>`;
  const select = (field, label, options, value, key = '') =>
    `<label>${esc(label)}<select class="v07-select" data-field="${field}" data-key="${esc(key)}">
      ${Object.entries(options).map(([id, text]) => option(id, text, value)).join('')}</select></label>`;
  const button = (action, text, key = '', reason = '', gold = false) =>
    `<button type="button" class="button button-small ${gold ? 'button-gold' : ''}" data-gov="${action}"
      data-key="${esc(key)}" ${reason ? `disabled title="${esc(reason)}"` : ''}>${esc(text)}</button>`;
  const party = (g, id) => g.parties?.[id]?.name || id || 'Vacant';
  const faction = (g, id) => g.factions.find(f => f.id === id)?.name || id;
  const strengths = l => Object.fromEntries(Object.keys(l.tiers).map(t => [t, title(t)]));
  function badge(g) {
    const n = E.getIncomingOffers(g).length;
    return n ? ` <span class="gov-badge" aria-label="${n} pending offers">${n}</span>` : '';
  }

  function impacts(g, l, tier) {
    const spec = l.tiers[tier], now = spec.effects.immediate;
    const signs = Object.entries(now.conditions || {}).map(([id, n]) =>
      (n > 0 ? '+' : '−').repeat(Math.abs(n) >= 5 ? 2 : 1) + ' ' + meters[id]);
    for (const [id, effect] of Object.entries(now.factions || {})) {
      if (effect.cooling) signs.push('Cools: ' + faction(g, id));
      if (effect.fervor) signs.push('Inflames: ' + faction(g, id));
    }
    return `<p>${[...signs, ...spec.directionalPreview].map(esc).join(' · ')}</p>`;
  }

  const signed = n => (n > 0 ? '+' : '') + Number(n.toFixed(3));
  const share = n => n > 0 && n < .01 ? '&lt;0.01%' : Math.floor(n * 100) / 100 + '%';
  function standing(a) {
    return `<span>Legitimacy Points <b>${a.points.toFixed(2)}</b></span> ·
      <span>Legitimacy Share (%) <b>${share(a.percent)}</b></span>`;
  }

  function progress(a) {
    const next = [
      [0, 'Introduce symbolic bills'], [1, 'Respond to incoming offers'],
      [5, 'Make proactive offers'], [10, 'Force votes, bundle bills and block eligible offers'],
      [25, 'Set the agenda with a chamber plurality and partner, or with legislative majorities'],
      [50, 'Unilateral Authority · Set the agenda without a partner. Vote thresholds still apply.'],
    ][a.tier];
    if (!next) return '<p>Highest tier reached · Floor votes still require chamber approval.</p>';
    const [goal, power] = next;
    return `<p>Next Legitimacy Share threshold · ${goal || 'Above 0'}% — ${power}</p>
      <meter aria-label="Legitimacy Share progress" min="0" max="${goal || 1}" value="${a.percent}"></meter>`;
  }

  function fatigueInfo(g, sid, pid) {
    const record = g.government.opinion[sid || 'federal']?.fatigue?.[pid];
    const value = record?.value || 0;
    const cycles = record?.left ?? (!value ? 0 : record.peak >= 35 ? 4 : record.peak >= 20 ? 3 : 2);
    const total = pid ? E.getGovernmentModifiers(g, pid, sid || null).fatigue : 0;
    const tip = `${sid ? 'Combined federal and state' : 'Federal'} fatigue penalties before final caps: turnout −${+Math.min(24, total * .5).toFixed(2)} points, electoral support −${+(total * 1.25).toFixed(2)}%. Recovery: ${cycles} cycles out of ${sid ? 'state' : 'federal'} office.`;
    return `<strong tabindex="0" title="${esc(tip)}">${+value.toFixed(1)} ⓘ</strong>`;
  }

  function conditionGrid(g, id) {
    const fed = E.getConditionMeters(g);
    return `<div class="gov-grid">${Object.entries(E.getConditionMeters(g, id || null)).map(([k, n]) => {
      const debt = k === 'federalDebt';
      const tip = debt ? 'Above 70, each 2 debt points reduce Economy by 1. Bills cannot raise debt above 100.'
        : 'Average of five core meters: below 50 hurts governing quality, 50–60 is neutral, above 60 helps.'
          + (!id && k === 'economy' ? ' Below 40 risks recession.' : '');
      return `<div tabindex="0" class="${debt && n > 70 ? 'gov-debt-warning' : ''}" title="${tip}"><b>${meters[k]} · ${+n.toFixed(2)}</b>
        <progress max="100" value="${n}" aria-label="${meters[k]}"></progress>
        <small>${debt ? '↓ Lower is better' : '↑ Higher is better'}${id ? ` · Local ${g.government.conditions.local[id][k]} · Federal ${fed[k]}` :
          k === 'economy' && fed.federalDebt > 70 ? ` · Debt drag −${(fed.federalDebt - 70) / 2}` : ''}</small></div>`;
    }).join('')}</div>`;
  }

  function dossier(g, id) {
    if (!g.government?.conditions?.local?.[id]) return '';
    const pid = E.getPlayerPartyId(g);
    const governor = g.governorships?.[id] === 'player' ? pid : g.governorships?.[id];
    const mods = E.getGovernmentModifiers(g, pid, id);
    const labels = { trust: 'Trust', approval: 'Approval', turnout: 'Turnout', media: 'Media', voteMultiplier: 'Vote weight',
      recruitment: 'Recruitment', retention: 'Retention', fundraising: 'Fundraising' };
    const changes = Object.entries(labels).flatMap(([key, label]) => {
      const factor = ['voteMultiplier', 'recruitment', 'fundraising'].includes(key);
      const delta = mods[key] - Number(factor);
      return delta ? [label + ' ' + (factor || key === 'retention' ? signed(delta * 100) + '%' : signed(delta))] : [];
    });
    const policy = g.government.policy?.[id];
    if (policy?.votingSystem) changes.push('Voting system · ' + policy.votingSystem.toUpperCase());
    const rule = E.getStatutoryBallotRule(id, g);
    if (rule) changes.push(rule.signaturesRequired.toLocaleString() + ' signatures · ' + rule.retentionThresholdPct + '% retention');
    if (policy?.ballotAccess) changes.push('Ballot access · ' + policy.ballotAccess);
    return `<section class="gov-panel gov-dossier"><h3>Conditions &amp; Government</h3>
      <p>State Fatigue · ${esc(party(g, governor))} ${fatigueInfo(g, id, governor)}
        ${governor !== pid ? ` · Your party ${fatigueInfo(g, id, pid)}` : ''}</p>
      <p>${esc(party(g, pid))} · ${esc(changes.join(' · ') || 'No active modifiers')}</p>
      <small>Effective conditions · 50% federal and 50% local</small>${conditionGrid(g, id)}</section>`;
  }

  function overview(g, a, states) {
    const id = ui.sid;
    const ruler = id ? g.governorships[id] : g.governingParty;
    const pid = ruler === 'player' ? E.getPlayerPartyId(g) : ruler;
    const unified = id ? pid && a.chambers.length && a.chambers.every(c => c.seats[pid] > c.total / 2)
      : pid && window.TrifectaReformsCore.hasNationwideTrifecta(g, pid);
    return `<div class="gov-row">
      ${select('sid', 'Jurisdiction', { '': place(), ...states }, id)}
      ${standing(a)}<span class="gov-badge">${modes[a.mode]}</span>
      <div><small>Ruling party</small><strong>${esc(party(g, pid))}</strong> · Trifecta: ${unified ? 'Yes' : 'No'}</div>
      <div><small>${id ? 'State Fatigue' : 'Federal Voter Fatigue'}</small>
        ${fatigueInfo(g, id, pid)}${id ? a.caretaker ? ' · Caretaker' : ' · Active' : ''}</div>
    </div>
    ${progress(a)}
    ${id ? '<p>State conditions combine 50% federal and 50% local.</p>' : ''}
    ${conditionGrid(g, id)}`;
  }

  function picker(g, a, locked, entries) {
    const eligible = E.lawsCatalog.filter(l => E.canProposeLaw(g, l, ui.sid, ui.replace));
    const filters = key => Object.fromEntries(eligible.map(l => [l[key], l[key] === 'both' ? 'Federal & state' : title(l[key])]));
    const reason = locked || (a.tier === 2 ? 'At 1–5% you can respond to incoming offers.' : '');
    return `<div class="gov-row">
      ${select('domain', 'Domain', { '': 'All domains', ...filters('domain') }, ui.domain)}
      ${select('scope', 'Scope', { '': 'All applicable scopes', ...filters('scope') }, ui.scope)}
      ${ui.replace ? button('cancel', 'Cancel replacement of ' + law(ui.replace).name) : ''}
      ${a.tier === 2 ? esc(reason) : ''}</div>
      <div class="gov-grid">${eligible.filter(l => (!ui.domain || ui.domain === l.domain) && (!ui.scope || l.scope === ui.scope)).map(l => {
        const tier = ui.strengths[l.id] || 'standard';
        const old = entries.find(e => e.id === ui.replace);
        const cost = a.tier === 1 ? (ui.sid ? 1 : 5) : Math.max(E.billProposalCost(l, tier, ui.sid, g),
          old ? E.billProposalCost(law(old.id), old.tier, ui.sid, g) : 0);
        return `<article><small class="eyebrow">${title(l.domain)} · ${filters('scope')[l.scope]}</small>
          <h3>${esc(l.name)}</h3>${impacts(g, l, tier)}
          <div class="gov-row">${select('strength', 'Strength', strengths(l), tier, l.id)}
          ${button('propose', (a.tier === 1 ? 'Symbolic bill' : a.tier === 3 ? 'Make offer' : 'Propose') + ' · ' + cost + ' PP', l.id, reason, true)}</div></article>`;
      }).join('') || '<p>No new bills match. Review active laws in the Statute Book.</p>'}</div>`;
  }

  function effectSummary(g, entry, spec, active) {
    if (!spec) return '';
    if (!active) return '<details><summary>Effects</summary>No active modifiers. Federal preemption pauses future effects.</details>';
    const current = [], future = [], applied = [];
    function describe(effects, age, target) {
      const ongoing = target || current, once = target || applied;
      for (const [key, n] of Object.entries(effects.conditions || {})) once.push(meters[key] + ' ' + signed(n));
      for (const [key, n] of Object.entries(effects.ideologicalDrift || {})) once.push(title(key) + ' drift ' + signed(n));
      for (const [key, n] of Object.entries(effects.demographics || {})) {
        if (key === 'birthRate') ongoing.push('Birth rate ' + signed(n * 100) + '%');
        else if (key === 'turnout') ongoing.push('Turnout ' + signed(n));
        else once.push((key === 'minors' ? 'Minors ' : 'Non-citizens ') + signed(n));
      }
      for (const [key, value] of Object.entries(effects.structuralRules || {})) {
        const label = { votingSystem: 'Voting system', ballotAccess: 'Ballot access', funding: 'Funding ×', amendment: 'Amendment' };
        (key === 'admission' ? once : ongoing).push((label[key] || title(key)) + ' ' +
          (key === 'congressionalTermLimits' ? '4 House terms, 2 Senate terms' : value));
      }
      for (const [id, f] of Object.entries(effects.factions || {})) {
        if (f.cooling > age) ongoing.push(faction(g, id) + ' cooling · ' + (f.cooling - age) + ' cycles left');
        if (f.fervor) ongoing.push(faction(g, id) + ' fervor ' + signed(f.fervor));
      }
    }
    describe(spec.immediate, entry.rampProgress);
    for (const step of spec.delayed || []) {
      const age = entry.rampProgress - step.afterCycles;
      if (age >= 0) describe(step.effects, age);
      else {
        const items = [];
        describe(step.effects, 0, items);
        future.push(`In ${-age} cycle${age === -1 ? '' : 's'}: ${items.join(', ')}`);
      }
    }
    if (spec.perCycle) {
      const items = [];
      describe(spec.perCycle, 0, items);
      current.push('Each cycle: ' + items.join(', '));
    }
    return `<details><summary>Effects</summary>
      <p>Active modifiers · ${esc(current.join(' · ') || 'None')}</p>
      <p>Upcoming effects · ${esc(future.join(' · ') || 'None')}</p>
      ${applied.length ? `<small>Already applied · ${esc(applied.join(' · '))}</small>` : ''}</details>`;
  }

  function statutes(g, a, locked, entries, sid = ui.sid) {
    const effective = E.getEffectiveLaws(g, sid);
    const reason = locked || (a.tier < 3 ? 'Requires at least 5% Legitimacy Share and a partner.' : '');
    return entries.map(e => {
      const l = law(e.id);
      const steps = l?.tiers[e.tier]?.effects?.delayed || [];
      const end = Math.max(0, ...steps.map(s => s.afterCycles));
      return `<article class="gov-row"><div><strong>${esc(l?.name || e.id)} · ${title(e.tier)}</strong>
        ${e.enactedVia === 'ballot_initiative' ? '<p>Ballot initiative · Repeal or replacement requires two-thirds of each chamber and governor approval.</p>' : ''}
        <p>Passed ${e.passageCycle} · ${e.rampProgress >= end ? 'Ramp complete' : `Ramp ${e.rampProgress}/${end} cycles`}
        · ${effective.includes(e) ? 'Active' : 'Preempted by federal law'}</p>
        ${e.coalitionConcession ? '<p>Coalition concession enacted</p>' : ''}
        ${e.supportBoost != null && effective.includes(e) ? `<p>State support ${e.supportBoost > 0 ? '+' : ''}${e.supportBoost.toFixed(1)}%</p>` : ''}
        ${effectSummary(g, e, l?.tiers[e.tier]?.effects, effective.includes(e))}</div>
        ${sid !== ui.sid ? button('inspect', 'Open ' + place(sid), sid) :
          l && !l.permanent ? button('repeal', l.isConstitutionalAmendment ? 'Propose repeal amendment' : 'Repeal', e.id,
            g.constitutionalAmendments?.amendments?.[e.id]?.status === 'proposed' ? 'Awaiting ratification' : reason) +
            (l.isConstitutionalAmendment ? '' : button('replace', 'Replace', e.id, reason)) : ''}</article>`;
    }).join('') || '<p>No laws enacted here.</p>';
  }

  function statuteBook(g, a, locked, entries, states) {
    const book = g.government.statuteBook;
    const groups = { '': book.federal, ...book.states };
    const other = ['', ...Object.keys(states)].filter(id => id !== ui.sid && groups[id].length);
    return `<h3>${esc(place(ui.sid))}</h3>${statutes(g, a, locked, entries)}
      ${other.length ? `<details><summary>All other jurisdictions (${other.length})</summary>
        ${other.map(id => `<h3>${esc(place(id))}</h3>${statutes(g, a, locked, groups[id], id)}`).join('')}
      </details>` : ''}`;
  }

  function pactDetails(g, o) {
    if (o.reward.type !== 'nonCompete') return '';
    const { districts } = E.previewPact(g, o.sponsor, o.stateId, o.reward.type);
    const members = new Map(g.sittingMembers.filter(m => m.office === 'house' && !m.vacant).map(m => [m.districtId, m.name]));
    const rows = Object.entries(districts).sort().map(([race, holder]) => {
      const district = race.slice(6);
      const restriction = holder === o.sponsor ? 'You cannot recruit here' : 'Protected from sponsor recruitment';
      return `<li>${esc(district)} · ${esc(members.get(district) || 'Incumbent')} (${esc(party(g, holder))}) — ${restriction}</li>`;
    });
    return `<details><summary>${g.year + 2} protected incumbents and recruitment (${rows.length})</summary>
      <ul>${rows.join('') || '<li>No affected districts</li>'}</ul></details>`;
  }

  function incoming(g, offers, locked) {
    return offers.map(o => {
      const reward = o.reward.type === 'pp' ? '+' + o.reward.amount + ' PP on passage' :
        o.reward.type === 'voteTrade' ? 'Support on a future bill here' :
          'Non-Compete warning — neither party can contest the other’s current House districts next election.';
      let controls;
      const local = (o.stateId || '') === ui.sid;
      if (!local) controls = button('jump', 'Review offer', o.stateId || '');
      else try {
        const q = E.previewIncomingOffer(g, o);
        controls = button('accept', 'Accept · ' + q.cost + ' PP to whip', o.offerId, locked || (q.canAccept ? '' : 'Insufficient PP'), true)
          + button('review', 'Review votes', o.offerId, locked)
          + (q.canBlock ? button('block', 'Block', o.offerId, locked) : '');
      } catch (err) { controls = esc(err.message); }
      return `<article><small class="eyebrow">${esc(place(o.stateId))} · ${esc(party(g, o.sponsor))}</small>
        <h3>${esc(law(o.lawId).name)} · ${title(o.tier)}</h3><p>${esc(reward)}</p>${pactDetails(g, o)}
        <div class="gov-row">${controls}${local ? button('decline', 'Decline', o.offerId, locked) : ''}</div></article>`;
    }).join('');
  }

  function procedure(g, a, locked) {
    if (ui.sid) return '';
    if (!g.government.filibuster) return '<p>Senate filibuster abolished.</p>';
    const senate = a.chambers.find(c => c.office === 'senate');
    const seats = senate.seats[E.getPlayerPartyId(g)] || 0;
    const can = a.tier >= 2 && seats >= Math.max(51, Math.floor(senate.total / 2) + 1);
    return `<p>Senate filibuster active · 60 votes for non-exempt bills · ${seats} seats held</p>
      ${can ? `<p>At ${seats} seats, abolition costs ${40 * Math.max(0, 67 - seats) / 16} points each in civil liberties and independent trust.</p>
        ${button('abolish', 'Abolish Filibuster', '', locked)}` : ''}`;
  }

  function withdrawalRaces(g, r, partner) {
    const year = g.year + 2, fed = g.federalReforms;
    const presidential = fed?.presidentialTermYears === 6 ? year === Number(fed.nextPresidentialYear) : year % 4 === 0;
    const next = { ...g, year };
    const reserved = new Set([...g.government.legislativeDeals, ...r.offers.filter(o => o.partyId !== partner)].map(d => d.raceId));
    const races = {};
    function add(kind, sid, target = sid) {
      const key = kind + ':' + target;
      if ((r.stateId && sid !== r.stateId) || reserved.has(key) ||
          E.isRaceRestricted(next, 'player', key)) return;
      if (kind !== 'house' && !Object.hasOwn(g.government.statuteBook.states, sid)) return;
      races[key] = kind === 'house' ? 'House · ' + target : title(kind) + ' · ' + place(sid);
    }
    for (const { stateId } of E.getActiveSenateRaces(g, year)) add('senate', stateId);
    for (const sid of E.getActiveGubernatorialStates(year)) add('governor', sid);
    if (presidential) for (const sid of Object.keys(g.government.statuteBook.states)) add('presidential', sid);
    for (const d of E.legislativeDistricts(g)) add('house', d.stateId, d.id);
    return races;
  }

  function bargaining(g, a, r) {
    const pid = E.getPlayerPartyId(g);
    const parties = [...new Set(a.chambers.flatMap(c => Object.keys(c.seats)))].filter(id => id !== pid && g.parties[id]);
    const actions = { proactive: 'Proactive offer' };
    if (a.tier >= 4) Object.assign(actions, { forceFloor: 'Force floor vote', bundle: 'Bundle with larger partner' });
    if (['coalition', 'majority', 'unilateral'].includes(a.mode)) actions.agenda = 'Set agenda';
    return `<div class="gov-row">${select('action', 'Floor action', actions, r.action)}
      ${parties.map(id => {
        const { amount, resistant } = E.quotePartner(g, r, id);
        const terms = { '': 'No offer', pp: amount === 0 ? 'Call in sponsorship · 0 PP' : `Pay ${amount} PP${resistant ? ' · Voting-law resistance premium (2× bill cost)' : ''}` };
        const prior = g.government.legislativeDeals.filter(d => d.partyId === id);
        const committed = type => prior.some(d => d.type === type && d.stateId === r.stateId);
        const offer = r.offers.find(o => o.partyId === id);
        if (!resistant) {
          if (!committed('voteTrade')) terms.voteTrade = 'Promise a vote';
          if (!committed('nonAggression')) terms.nonAggression = 'Protect House districts next election';
          if (!committed('dropSpoiler')) terms.dropSpoiler = 'Withdraw from Race';
          if (prior.some(d => d.type === 'chip')) terms.chip = 'Spend bargaining chip';
          if (committed('voteCredit')) terms.voteCredit = 'Redeem vote credit';
        }
        const label = party(g, id) + ' · ' + amount + ' PP' + (resistant ? ' · Voting-law premium' : '');
        let controls = select('partner', label, terms, offer?.type || '', id);
        if (offer?.type === 'dropSpoiler') {
          const races = withdrawalRaces(g, r, id);
          controls += select('race', `${g.year + 2} withdrawal for ${party(g, id)}`,
            { '': Object.keys(races).length ? 'Select contest' : 'No eligible contests', ...races }, offer.raceId || '', id);
        }
        return controls;
      }).join('')}
      ${r.action === 'bundle' ? select('sponsor', 'Lead partner', { '': 'Select sponsor',
        ...Object.fromEntries(r.offers.map(o => [o.partyId, party(g, o.partyId)])) }, r.sponsor) : ''}</div>`;
  }

  function repealWarning(g, r) {
    const old = g.government.statuteBook.states[r.stateId]?.find(e => e.id === r.repealId);
    if (old?.enactedVia !== 'ballot_initiative') return '';
    const recent = g.year - old.passageCycle < 10;
    return `Overturn ${law(old.id).name} in ${place(r.stateId)}? Voters passed it in ${old.passageCycle}. Requires two-thirds in every chamber and governor approval.` +
      (recent ? ' Repealing within 10 years triggers massive local backlash (−30 approval, −25 trust, −15 turnout).' : '');
  }

  function floor(g, a) {
    const r = ui.draft, l = law(r.lawId || r.repealId);
    let vote, error, negotiation = '';
    try { vote = E.resolveLegislativeVotes(g, r); } catch (err) { error = err.message; }
    if (!r.offerId && a.tier > 1) {
      try { negotiation = bargaining(g, a, r); }
      catch (err) { error = err.message; }
    }
    const tier = vote?.tier || r.tier;
    const canWeaken = r.lawId && !r.offerId && Object.keys(l.tiers).indexOf(r.tier) > 0;
    return `<dialog class="panel section-panel" aria-label="Floor vote">
      <div class="gov-row"><h2>${r.repealId ? r.lawId ? 'Replace ' + esc(law(r.repealId).name) + ' with ' : 'Repeal ' : ''}${esc(l.name)} · ${title(tier)}</h2>
      ${button('close', 'Close')}</div>
      ${repealWarning(g, r) ? `<p role="alert">${esc(repealWarning(g, r))} ${vote?.governorApproved === false ? 'The governor opposes this bill.' : ''}</p>` : ''}
      ${r.lawId ? impacts(g, l, tier) : '<p>Ends ongoing effects. Past changes remain.</p>'}
      ${procedure(g, a, '')}
      ${canWeaken ? button('compromise', r.compromise ? 'Restore strength' : 'Compromise · step down') : ''}
      ${negotiation}
      ${error ? `<p role="alert">${esc(error)}</p>` : rollCall(g, vote, r)}
      <p role="status">${esc(ui.notice)}</p></dialog>`;
  }

  function rollCall(g, vote, r) {
    const symbolic = vote.action === 'symbolic';
    const pp = E.getPoliticalPower(g);
    return `<h3>${symbolic ? 'Symbolic bill · no floor vote' : vote.passed ? 'Projected to pass' : 'Projected to fail'}</h3>
      ${vote.signoff?.required && !vote.signoff.canPass ? `<p>Tripartite signoff needs ${vote.signoff.missing.join(' and ')} support. Whip dissenters or negotiate with a partner.</p>` : ''}
      <div class="gov-row">${vote.chambers.map(c => `<strong>${title(c.office)} · ${c.yes} yes / ${c.threshold} needed · ${c.outside} outside</strong>`).join('')}</div>
      ${Object.entries(vote.positions).map(([id, p]) => {
        const f = g.factions.find(item => item.id === id);
        const priority = f.topPriority || f.keyIssues?.[0];
        const options = { '': 'No whip', pp: 'Whip · ' + p.whipCost + ' PP' };
        if (priority && !g.government.promises.some(item => item.factionId === id))
          options.promise = 'Future promise · ' + priority + ' by ' + (g.year + 2);
        return `<article class="gov-row"><strong>${esc(faction(g, id))}</strong>
          ${vote.chambers.map(c => {
            const v = c.votes.find(v => v.factionId === id);
            return `<span>${title(c.office)} ${v?.yes || 0}/${v?.seats || 0} yes</span>`;
          }).join('')}
          ${p.aligned || symbolic ? p.aligned ? 'Supports' : 'Opposes' : select('whip', 'Hesitant', options, r.whips[id], id)}</article>`;
      }).join('')}
      <p>${vote.cost + (vote.penalty || 0)} PP total · ${vote.cost - (vote.whipCost || 0) - (vote.partnerCost || 0)} base and ${vote.whipCost || 0} whip PP nonrefundable
        ${vote.partnerCost ? ' · ' + vote.partnerCost + ' PP to partners on passage' : ''}
        ${vote.penalty ? ' · ' + vote.penalty + ' PP failure penalty' : ''} · ${pp} PP available</p>
      ${symbolic && !vote.rewarded ? '<p>Already introduced here this cycle. No further trust or happiness reward.</p>' : ''}
      ${button('vote', symbolic ? 'Introduce symbolic bill' : 'Call vote', '', pp < vote.cost + (vote.penalty || 0) ? 'Insufficient PP' : '', true)}`;
  }

  function commitments(g) {
    return `<article><h3>Commitments</h3>${(g.government.proposals || []).map((p, i) =>
      `<p>${esc(place(p.stateId))} · ${esc(law(p.id).name)} (${p.tier}) · ${esc(p.source)}${p.sponsor ? ' · ' + esc(p.sponsor) : ''} · Awaiting passage ${button('pledge', 'Review legislation', String(i))}</p>`
    ).join('')}${g.government.promises.map(p => {
      const f = g.factions.find(f => f.id === p.factionId);
      const loss = Math.min(30, g.factionHappiness?.[p.factionId] ?? f?.happiness ?? 50);
      const friction = Math.min(45, 100 - (f?.frictionIndex || 0));
      return `<p><b>${esc(faction(g, p.factionId))}</b> · Pass ${esc(law(p.priority)?.name || p.priority)} in ${p.dueYear}
        · Projected breach: −${loss} happiness, +${friction} friction</p>`;
    }).join('') || '<small>No outstanding faction promises.</small>'}</article>`;
  }

  function voteSummary(before, after, result, sid) {
    if (result.action === 'block') return 'Bill blocked.';
    const outcome = result.action === 'symbolic' ? 'Symbolic bill introduced' : result.passed ? 'Vote passed' : 'Vote failed';
    const { chambers } = E.getGoverningTier(before, sid);
    const totals = result.chambers.map(c => {
      const seats = chambers.find(chamber => chamber.office === c.office).seats;
      const occupied = Object.values(seats).reduce((sum, n) => sum + n, 0);
      return `${title(c.office)} ${c.yes} yes / ${occupied - c.yes} no (${c.threshold} needed)`;
    });
    const happiness = (g, f) => g.factionHappiness?.[f.id] ?? f.happiness ?? 50;
    const updated = new Map(after.factions.map(f => [f.id, f]));
    const shifts = before.factions.flatMap(f => {
      const next = updated.get(f.id);
      const delta = next && happiness(after, next) - happiness(before, f);
      return delta ? [f.name + ' ' + signed(delta)] : [];
    });
    const old = E.getConditionMeters(before, sid || null);
    const changes = Object.entries(E.getConditionMeters(after, sid || null)).flatMap(([k, n]) =>
      n === old[k] ? [] : [meters[k] + ' ' + signed(n - old[k])]);
    return [outcome, ...totals, (result.cost + (result.penalty || 0)) + ' PP spent',
      'Happiness: ' + (shifts.join(', ') || 'unchanged'), 'Conditions: ' + (changes.join(', ') || 'unchanged')].join(' · ');
  }

  function render(g) {
    if (current !== g) { current = g; ui = fresh(); }
    if (pendingState) {
      ui = { ...fresh(), sid: g.government.statuteBook.states[pendingState] ? pendingState : '' };
      pendingState = '';
    }
    const book = g.government.statuteBook;
    const states = Object.fromEntries(Object.keys(book.states).sort((a,b) => place(a).localeCompare(place(b))).map(id => [id, place(id)]));
    const a = E.getGoverningTier(g, ui.sid);
    const locked = !a.tier ? 'Read-Only · Gain Legitimacy Points here to propose or negotiate.' :
      g.phase !== 'off-cycle-interlude' || !g.offCycle?.active || g.offCycle.resolved ? 'Legislative actions open during the Governing Phase.' : '';
    const offers = E.getIncomingOffers(g);
    const here = offers.filter(o => (o.stateId || '') === ui.sid);
    const elsewhere = offers.filter(o => !here.includes(o));
    const entries = ui.sid ? book.states[ui.sid] : book.federal;
    return `<section class="panel section-panel gov-panel">
      ${Object.entries(g.government.aiAgenda || {}).filter(([sid, bill]) => bill.lawId && bill.status === 'passed' &&
        law(bill.lawId)?.scope === 'state' && (!ui.sid || sid === ui.sid)).map(([sid, bill]) =>
          `<p>${esc(place(sid))} · ${esc(bill.sponsor)} passed ${esc(law(bill.lawId).name)}</p>`).join('')}
      ${overview(g, a, states)}
      ${locked ? `<p>${locked}</p>` : ''}
      ${procedure(g, a, locked)}
      ${commitments(g)}
      <div class="gov-row">${['Laws', 'Statute Book'].map(v => button('view', v, v, '', ui.view === v)).join('')}
      <strong>${E.getPoliticalPower(g)} PP</strong><span role="status">${esc(ui.notice)}</span></div>
      ${offers.length ? `<h3>Incoming offers</h3><div class="gov-grid">${incoming(g, here, locked)}</div>
        ${elsewhere.length ? `<details><summary>Other jurisdictions (${elsewhere.length})</summary>
          <div class="gov-grid">${incoming(g, elsewhere, locked)}</div></details>` : ''}` : ''}
      ${ui.view === 'Laws' ? picker(g, a, locked, entries) : statuteBook(g, a, locked, entries, states)}
      ${ui.draft && !locked ? floor(g, a) : ''}</section>`;
  }


  function bind(g, update) {
    const panel = document.querySelector('.gov-panel');
    if (!panel || panel.classList?.contains('gov-dossier')) return;
    const dialog = panel.querySelector('dialog');
    if (dialog) {
      dialog.oncancel = () => { ui.draft = null; };
      dialog.showModal();
    }
    function refresh(next = g) {
      current = next;
      if (next === g) {
        // Keep browsing and draft edits local. Only game changes trigger autosave.
        const scroll = dialog?.scrollTop || 0;
        const focus = document.activeElement?.dataset;
        const template = document.createElement('template');
        template.innerHTML = render(g);
        const replacement = template.content.firstElementChild;
        panel.replaceWith(replacement);
        bind(g, update);
        const modal = replacement.querySelector('dialog');
        if (modal) modal.scrollTop = scroll;
        if (focus?.field) Array.from(replacement.querySelectorAll('select')).find(el =>
          el.dataset.field === focus.field && el.dataset.key === focus.key)?.focus({ preventScroll: true });
        return;
      }
      update(next);
    }
    panel.onchange = event => {
      const { field, key } = event.target.dataset;
      const value = event.target.value, r = ui.draft;
      ui.notice = '';
      if (field === 'sid') ui = { ...fresh(), view: ui.view, sid: value };
      else if (field === 'strength') ui.strengths[key] = value;
      else if (field === 'whip') {
        if (value) r.whips[key] = value;
        else delete r.whips[key];
      } else if (field === 'partner') {
        r.offers = r.offers.filter(o => o.partyId !== key);
        if (value) r.offers.push({ partyId: key, type: value });
        else if (r.sponsor === key) delete r.sponsor;
      } else if (field === 'race') {
        r.offers.find(o => o.partyId === key).raceId = value;
      } else if (field === 'action') {
        r.action = value;
        delete r.sponsor;
      } else if (field === 'sponsor') r.sponsor = value;
      else if (['domain', 'scope'].includes(field)) ui[field] = value;
      refresh();
    };
    panel.onclick = event => {
      const target = event.target.closest('[data-gov]');
      if (!target || target.disabled) return;
      const { gov: action, key } = target.dataset;
      const offer = E.getIncomingOffers(g).find(o => o.offerId === key);
      const stateId = ui.sid || undefined;
      ui.notice = '';
      try {
        if (action === 'jump') ui = { ...fresh(), sid: key };
        if (action === 'pledge') {
          const p = g.government.proposals[Number(key)];
          const target = law(p.id);
          const entries = p.stateId ? g.government.statuteBook.states[p.stateId] : g.government.statuteBook.federal;
          const previous = entries.find(e => e.id === p.id ||
            (target.exclusiveGroup && law(e.id)?.exclusiveGroup === target.exclusiveGroup));
          ui = { ...fresh(), sid: p.stateId || '', domain: target.domain, strengths: { [p.id]: p.tier }, replace: previous?.id };
        }
        if (action === 'inspect') ui = { ...fresh(), sid: key, view: 'Statute Book' };
        if (action === 'view' || action === 'cancel' || action === 'replace')
          ui = { ...fresh(), sid: ui.sid, view: action === 'view' ? key : 'Laws', replace: action === 'replace' ? key : undefined };
        if (action === 'close') ui.draft = null;
        if (action === 'compromise') {
          ui.draft.compromise = !ui.draft.compromise;
          ui.draft.whips = {};
        }
        if (action === 'abolish') {
          if (!window.confirm('Abolish the Senate filibuster and apply the displayed backlash?')) return;
          ui.notice = 'Filibuster abolished.';
          return refresh(E.abolishFilibuster(g).game);
        }
        if (action === 'propose' || action === 'repeal') {
          const a = E.getGoverningTier(g, stateId);
          const book = g.government.statuteBook;
          const repeal = action === 'repeal';
          ui.draft = { stateId, lawId: repeal ? undefined : key, repealId: repeal ? key : ui.replace,
            tier: repeal ? (stateId ? book.states[stateId] : book.federal).find(e => e.id === key).tier : ui.strengths[key] || 'standard',
            action: a.tier === 1 ? 'symbolic' : a.tier === 3 ? 'proactive' : a.mode === 'kingmaker' ? 'forceFloor' : 'agenda',
            whips: {}, offers: [] };
        }
        if (action === 'decline') return refresh(E.declineIncomingOffer(g, key));
        if (action === 'review') ui.draft = E.previewIncomingOffer(g, offer).request;
        if (['accept', 'block', 'vote'].includes(action)) {
          const request = action === 'vote' ? ui.draft : action === 'block' ?
            { ...offer, action: 'block' } : E.previewIncomingOffer(g, offer).request;
          const warning = repealWarning(g, request);
          if (warning && !window.confirm(warning)) return;
          const { game, result } = E.submitLegislation(g, request);
          ui = { ...fresh(), sid: ui.sid, view: ui.view, notice: voteSummary(g, game, result, stateId) };
          return refresh(game);
        }
      } catch (err) { ui.notice = err.message; }
      refresh();
    };
  }
  let pendingState = '';
  window.GovernmentUI = { openState: sid => { pendingState = sid; }, resetJurisdiction: () => { ui = fresh(); }, render, bind, badge, dossier, standing, share };
})();
