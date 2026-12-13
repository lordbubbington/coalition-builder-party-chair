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
    majority: 'Majority', unilateral: 'Majority / Trifecta' };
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

  function overview(g, a, states) {
    const id = ui.sid, gov = g.government, fed = E.getConditionMeters(g);
    const ruler = (id ? g.governorships[id] : g.governingParty);
    const pid = ruler === 'player' ? E.getPlayerPartyId(g) : ruler;
    const fatigue = gov.opinion[id || 'federal']?.fatigue?.[pid]?.value || 0;
    const percent = Math.floor(a.percent * 100) / 100;
    return `<div class="gov-row">
      ${select('sid', 'Jurisdiction', { '': place(), ...states }, id)}
      <div><small class="eyebrow">Legitimacy</small><h2>${a.percent && !percent ? '&lt;0.01' : percent}%
        <span class="gov-badge">${modes[a.mode]}</span></h2></div>
      <div><small class="eyebrow">Ruling party</small><strong>${esc(party(g, pid))}</strong></div>
      <div><small class="eyebrow">${id ? 'State Fatigue' : 'Federal Voter Fatigue'}</small>
        <strong>${+fatigue.toFixed(1)}${id ? a.caretaker ? ' · Caretaker' : ' · Active' : ''}</strong></div>
    </div>
    ${id ? '<p>State conditions combine 50% federal and 50% local.</p>' : ''}
    <div class="gov-grid">${Object.entries(E.getConditionMeters(g, id || null)).map(([k, n]) =>
      `<div><b>${meters[k]} · ${+n.toFixed(2)}</b>
        <progress max="100" value="${n}" aria-label="${meters[k]}"></progress>
        ${id ? `<small>Federal ${fed[k]} · Local ${gov.conditions.local[id][k]}</small>` :
          k === 'economy' && fed.federalDebt > 70 ? `<small>Debt drag −${(fed.federalDebt - 70) / 2}</small>` : ''}</div>`).join('')}
    </div>`;
  }

  function picker(g, a, locked, entries) {
    const eligible = E.lawsCatalog.filter(l => (l.scope === 'both' || l.scope === (ui.sid ? 'state' : 'federal'))
      && !entries.some(e => e.id === l.id && e.id !== ui.replace)
      && !(l.isConstitutionalAmendment && (ui.replace || g.dcStatehood || g.constitutionalAmendments?.amendments?.dc_statehood)));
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
        const cost = a.tier === 1 ? (ui.sid ? 1 : 5) : Math.max(E.billProposalCost(l, tier, ui.sid),
          old ? E.billProposalCost(law(old.id), old.tier, ui.sid) : 0);
        return `<article><small class="eyebrow">${title(l.domain)} · ${filters('scope')[l.scope]}</small>
          <h3>${esc(l.name)}</h3>${impacts(g, l, tier)}
          <div class="gov-row">${select('strength', 'Strength', strengths(l), tier, l.id)}
          ${button('propose', (a.tier === 1 ? 'Symbolic bill' : a.tier === 3 ? 'Make offer' : 'Propose') + ' · ' + cost + ' PP', l.id, reason, true)}</div></article>`;
      }).join('') || '<p>No new bills match. Review active laws in the Statute Book.</p>'}</div>`;
  }

  function statutes(g, a, locked, entries, sid = ui.sid) {
    const effective = E.getEffectiveLaws(g, sid);
    const reason = locked || (a.tier < 3 ? 'Requires at least 5% legitimacy and a partner.' : '');
    return entries.map(e => {
      const l = law(e.id);
      const steps = l?.tiers[e.tier]?.effects.delayed || [];
      const end = Math.max(0, ...steps.map(s => s.afterCycles));
      return `<article class="gov-row"><div><strong>${esc(l?.name || e.id)} · ${title(e.tier)}</strong>
        <p>Passed ${e.passageCycle} · ${e.rampProgress >= end ? 'Ramp complete' : `Ramp ${e.rampProgress}/${end} cycles`}
        · ${effective.includes(e) ? 'Active' : 'Preempted by federal law'}</p></div>
        ${sid !== ui.sid ? button('inspect', 'Open ' + place(sid), sid) :
          l ? button('repeal', 'Repeal', e.id, reason) + button('replace', 'Replace', e.id, reason) : ''}</article>`;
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
        <h3>${esc(law(o.lawId).name)} · ${title(o.tier)}</h3><p>${esc(reward)}</p>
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

  function bargaining(g, a, r) {
    const pid = E.getPlayerPartyId(g);
    const parties = [...new Set(a.chambers.flatMap(c => Object.keys(c.seats)))].filter(id => id !== pid && g.parties[id]);
    const actions = { proactive: 'Proactive offer' };
    if (a.tier >= 4) Object.assign(actions, { forceFloor: 'Force floor vote', bundle: 'Bundle with larger partner' });
    if (['coalition', 'majority', 'unilateral'].includes(a.mode)) actions.agenda = 'Set agenda';
    return `<div class="gov-row">${select('action', 'Floor action', actions, r.action)}
      ${parties.map(id => {
        const terms = { '': 'No offer', pp: 'Pay PP', voteTrade: 'Promise a vote', nonAggression: 'Protect House districts next election' };
        for (const d of g.government.legislativeDeals.filter(d => d.partyId === id)) {
          if (d.type === 'chip') terms.chip = 'Spend bargaining chip';
          if (d.type === 'voteCredit' && d.stateId === r.stateId) terms.voteCredit = 'Redeem vote credit';
        }
        return select('partner', party(g, id), terms, r.offers.find(o => o.partyId === id)?.type || '', id);
      }).join('')}
      ${r.action === 'bundle' ? select('sponsor', 'Lead partner', { '': 'Select sponsor',
        ...Object.fromEntries(r.offers.map(o => [o.partyId, party(g, o.partyId)])) }, r.sponsor) : ''}</div>`;
  }

  function floor(g, a) {
    const r = ui.draft, l = law(r.lawId || r.repealId);
    let vote, error;
    try { vote = E.resolveLegislativeVotes(g, r); } catch (err) { error = err.message; }
    const tier = vote?.tier || r.tier;
    const canWeaken = r.lawId && !r.offerId && Object.keys(l.tiers).indexOf(r.tier) > 0;
    return `<dialog class="panel section-panel" aria-label="Floor vote">
      <div class="gov-row"><h2>${r.repealId ? r.lawId ? 'Replace ' + esc(law(r.repealId).name) + ' with ' : 'Repeal ' : ''}${esc(l.name)} · ${title(tier)}</h2>
      ${button('close', 'Close')}</div>
      ${r.lawId ? impacts(g, l, tier) : '<p>Ends ongoing effects. Past changes remain.</p>'}
      ${procedure(g, a, '')}
      ${canWeaken ? button('compromise', r.compromise ? 'Restore strength' : 'Compromise · step down') : ''}
      ${r.offerId || a.tier === 1 ? '' : bargaining(g, a, r)}
      ${error ? `<p role="alert">${esc(error)}</p>` : rollCall(g, vote, r)}
      <p role="status">${esc(ui.notice)}</p></dialog>`;
  }

  function rollCall(g, vote, r) {
    const symbolic = vote.action === 'symbolic';
    const pp = E.getPoliticalPower(g);
    return `<h3>${symbolic ? 'Symbolic bill · no floor vote' : vote.passed ? 'Projected to pass' : 'Projected to fail'}</h3>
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

  function render(g) {
    if (current !== g) { current = g; ui = fresh(); }
    const book = g.government.statuteBook;
    const states = Object.fromEntries(Object.keys(book.states).sort((a,b) => place(a).localeCompare(place(b))).map(id => [id, place(id)]));
    const a = E.getGoverningTier(g, ui.sid);
    const locked = !a.tier ? 'Read-Only · Gain legitimacy here to propose or negotiate.' :
      g.phase !== 'off-cycle-interlude' || !g.offCycle?.active || g.offCycle.resolved ? 'Legislative actions open during the Governing Phase.' : '';
    const offers = E.getIncomingOffers(g);
    const here = offers.filter(o => (o.stateId || '') === ui.sid);
    const elsewhere = offers.filter(o => !here.includes(o));
    const entries = ui.sid ? book.states[ui.sid] : book.federal;
    return `<section class="panel section-panel gov-panel">
      ${overview(g, a, states)}
      ${locked ? `<p>${locked}</p>` : ''}
      ${procedure(g, a, locked)}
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
    if (!panel) return;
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
        if (action === 'review') ui.draft = { ...offer, whips: {} };
        if (['accept', 'block', 'vote'].includes(action)) {
          const request = action === 'vote' ? ui.draft : action === 'block' ?
            { ...offer, action: 'block' } : E.previewIncomingOffer(g, offer).request;
          const { game, result } = E.submitLegislation(g, request);
          ui = { ...fresh(), sid: ui.sid, view: ui.view, notice: result.action === 'block' ? 'Bill blocked.' :
            result.action === 'symbolic' ? 'Symbolic bill introduced.' : result.passed ? 'Vote passed.' : 'Vote failed.' };
          return refresh(game);
        }
      } catch (err) { ui.notice = err.message; }
      refresh();
    };
  }
  window.GovernmentUI = { render, bind, badge };
})();
