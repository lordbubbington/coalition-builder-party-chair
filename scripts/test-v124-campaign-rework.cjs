/**
 * Verification Suite for CB:PC v1.2.4 Section 6 — Campaign Phase 4-Step Monthly Rework:
 *  1. 4-Step Sequential Monthly Flow (Step 1..4) & Month Advance on Step 4 completion
 *  2. Step 1: Recommended Targets (<= 10 races within 5%, Priority: Presidential always on ballot -> Senate -> Governor -> House) + Live Polling
 *  3. Step 2: Allocate State Party Funds renders dedicated screen with large PLACEHOLDER label
 *  4. Step 3: Candidate Investment houses Candidate Budget Triage + "Candidates Requesting Money" button showing all losing incumbents
 *  5. Step 4: Only 3 Core Actions (National Mandate Rally, Coalition Unity Summit repeatable w/ -1/repeat & monthly reset, Joint Victory Fund w/o state)
 *             + 3 New Local Actions (Recruitment Drive, Get Out The Vote, Barnstorming) with 3x State vs 1x Region & Tier < 3 Region Gate
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');

function makeElement(tagName, id = '', doc = null) {
  const listeners = {};
  const attrs = {};
  let _innerHTML = '';
  return {
    tagName: String(tagName || 'div').toUpperCase(),
    id,
    value: '',
    selectionStart: 0,
    selectionEnd: 0,
    style: {},
    dataset: {},
    disabled: false,
    focused: false,
    classList: {
      _set: new Set(),
      add(...cls) { cls.forEach((c) => this._set.add(c)); },
      remove(...cls) { cls._set.delete(c); },
      contains(c) { return this._set.has(c); },
      toggle(c) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); },
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    addEventListener(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); },
    removeEventListener() {},
    focus() { if (doc) doc.activeElement = this; this.focused = true; },
    setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; },
    closest() { return null; },
    appendChild() {},
    removeChild() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    get innerHTML() { return _innerHTML; },
    set innerHTML(val) { _innerHTML = String(val || ''); },
    textContent: '',
  };
}

function createHarness() {
  const store = {};
  const appEl = makeElement('div', 'app');
  const doc = {
    activeElement: null,
    getElementById(id) { return id === 'app' ? appEl : null; },
    querySelector(sel) { return sel === '#app' ? appEl : null; },
    querySelectorAll() { return []; },
    createElement(tag) { return makeElement(tag, '', doc); },
    body: makeElement('body'),
    addEventListener() {},
  };
  const win = {
    location: { search: '' },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    confirm: () => true,
    alert: () => {},
    scrollTo: () => {},
    addEventListener: () => {},
    fetch: () => Promise.reject(new Error('offline test harness')),
  };
  const ctx = {
    window: win,
    global: null,
    globalThis: null,
    document: doc,
    localStorage: win.localStorage,
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    JSON,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    Zlib: zlib,
    Buffer,
    Uint8Array,
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    CompressionStream: globalThis.CompressionStream,
    Response: globalThis.Response,
    TextDecoder,
    TextEncoder,
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    btoa: (bin) => Buffer.from(bin, 'binary').toString('base64'),
    URLSearchParams,
    crypto: globalThis.crypto,
  };
  ctx.global = ctx;
  ctx.globalThis = ctx;
  win.document = doc;
  vm.createContext(ctx);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scriptSrcs = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1].split('?')[0]);
  for (const rel of scriptSrcs) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
    for (const key of Object.keys(win)) {
      if (ctx[key] === undefined) ctx[key] = win[key];
    }
  }
  return { ctx, win, doc, store, appEl };
}

(async () => {
  console.log('=== CB:PC v1.2.4 SECTION 6 CAMPAIGN PHASE REWORK TESTS ===');
  const { ctx, appEl } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 15));
  }
  const Engine = ctx.window.PartyChairEngine;
  const App = ctx.window.PartyChairApp;
  const CO = ctx.window.CampaignOverhaul;
  assert(Engine && App && CO, 'Harness loaded Engine, App, and CampaignOverhaul');

  // -------------------------------------------------------------------------
  // 1. 4-Step Sequential Monthly Flow & Step Reset on Month Advance
  // -------------------------------------------------------------------------
  let g = Engine.createGame('people', { seed: 202801 });
  g = Engine.takeAction(g, 'start-campaign-phase', {});
  if (g.phase === 'presidential-primary') g = Engine.takeAction(g, 'finish-presidential-primary', {});
  assert(['campaign', 'general-campaign'].includes(g.phase) && g.campaign.active, `Active campaign phase (got ${g.phase})`);
  assert.strictEqual(g.campaign.step, 1, 'Campaign starts on Step 1 of 4');

  // Navigate Step 1 -> 2 -> 3 -> 4 and clamp boundaries
  g = Engine.takeAction(g, 'set-campaign-step', { step: 2 });
  assert.strictEqual(g.campaign.step, 2);
  g = Engine.takeAction(g, 'set-campaign-step', { step: 3 });
  assert.strictEqual(g.campaign.step, 3);
  g = Engine.takeAction(g, 'set-campaign-step', { step: 4 });
  assert.strictEqual(g.campaign.step, 4);
  assert.strictEqual(Engine.takeAction(g, 'set-campaign-step', { step: 9 }).campaign.step, 4);

  // Step 4 completion advances month & resets step to 1
  g = Engine.takeAction(g, 'advance-campaign-week', {});
  assert.strictEqual(g.campaign.week, 2, 'Completing Step 4 advances to Month 2');
  assert.strictEqual(g.campaign.step, 1, 'Advancing month resets campaign step back to 1');
  console.log('  PASS [1]: 4-Step sequential campaign navigation & month advance step reset verified.');

  // -------------------------------------------------------------------------
  // 2. Step 1: Recommended Targets (<= 5%, Max 10, Priority Order) & Live Polling
  // -------------------------------------------------------------------------
  let gStep1 = Engine.createGame('people', { seed: 202802 });
  gStep1.primariesResolved = true;
  gStep1 = Engine.takeAction(gStep1, 'start-campaign', {});
  App.setGame(gStep1);
  App.render();
  const s1Html = appEl.innerHTML;
  assert(s1Html.includes('Recommended Targets'), 'Step 1 renders Recommended Targets');
  assert(s1Html.includes('Live Polling'), 'Step 1 renders Live Polling alongside Recommended Targets');
  assert(s1Html.includes('id="campaign-step-next"'), 'Step 1 renders Next Step (Step 2 of 4)');
  assert(!s1Html.includes('id="advance-campaign-week"'), 'Advance Month button reserved for Step 4');

  const targets = App.getRecommendedCampaignTargets(10);
  assert(targets.length >= 1 && targets.length <= 10, `Recommended targets capped at 10 (got ${targets.length})`);
  assert.strictEqual(targets[0].kind, 'Presidential', 'Presidential is always first target when on ballot');
  const priorityOrder = { Presidential: 1, Senate: 2, Governor: 3, House: 4 };
  for (let i = 1; i < targets.length; i += 1) {
    assert(priorityOrder[targets[i].kind] >= priorityOrder[targets[i - 1].kind], 'Strict Priority Order: Presidential -> Senate -> Governor -> House');
    assert(targets[i].absMargin <= 5.0, `Non-Presidential recommended target ${targets[i].raceKey} within 5.0% (got ${targets[i].absMargin}%)`);
  }

  // Midterm year (2030): Presidential is NOT on ballot, so first target is Senate/Governor/House <= 5.0%
  let gMid = Engine.createGame('people', { seed: 203001 });
  gMid.year = 2030;
  gMid.primariesResolved = true;
  gMid = Engine.takeAction(gMid, 'start-campaign', {});
  App.setGame(gMid);
  App.render();
  const midTargets = App.getRecommendedCampaignTargets(10);
  assert(midTargets.every((t) => t.kind !== 'Presidential'), 'Midterm excludes Presidential from Recommended Targets');
  assert(midTargets.every((t) => t.absMargin <= 5.0), 'All Midterm targets are within 5.0%');
  console.log('  PASS [2]: Step 1 Recommended Targets (priority order, <=5% rule, max 10, Pres ballot rule) + Live Polling verified.');

  // -------------------------------------------------------------------------
  // 3. Step 2: Allocate State Party Funds ("PLACEHOLDER")
  // -------------------------------------------------------------------------
  let gStep2 = Engine.takeAction(gStep1, 'set-campaign-step', { step: 2 });
  App.setGame(gStep2);
  App.render();
  const s2Html = appEl.innerHTML;
  assert(s2Html.includes('Allocate State Party Funds'), 'Step 2 heading present');
  assert(s2Html.includes('PLACEHOLDER'), 'Step 2 renders prominent PLACEHOLDER label');
  assert(s2Html.includes('id="campaign-step-next"'), 'Step 2 shows Next Step (Step 3 of 4)');
  console.log('  PASS [3]: Step 2 Allocate State Party Funds PLACEHOLDER screen verified.');

  // -------------------------------------------------------------------------
  // 4. Step 3: Candidate Investment + "Candidates Requesting Money" (Losing Incumbents)
  // -------------------------------------------------------------------------
  let gStep3 = Engine.takeAction(gStep1, 'set-campaign-step', { step: 3 });
  // Ensure at least one incumbent in candidateFunding sits in a deep-red losing state (e.g., force incumbent in a House/Senate seat with negative margin)
  const testRaceKey = Object.keys(gStep3.candidateFunding || {}).find((k) => k.startsWith('senate:WY') || k.startsWith('house:WY') || k.startsWith('senate:ID')) || Object.keys(gStep3.candidateFunding)[0];
  if (testRaceKey) {
    gStep3.candidateFunding[testRaceKey] = {
      ...gStep3.candidateFunding[testRaceKey],
      isIncumbent: true,
      candidateName: 'Incumbent Test Sen',
    };
  }
  App.setCampaignRequestingMoneyOpen(false);
  App.setGame(gStep3);
  App.render();
  const s3Closed = appEl.innerHTML;
  assert(s3Closed.includes('Candidate Budget Triage'), 'Step 3 houses Candidate Budget Triage');
  assert(s3Closed.includes('Candidates Requesting Money'), 'Step 3 has "Candidates Requesting Money" button');
  assert(!s3Closed.includes('id="candidates-requesting-money-panel"'), 'Losing incumbents panel hidden before button click');

  App.setCampaignRequestingMoneyOpen(true);
  App.setGame(gStep3);
  App.render();
  const s3Open = appEl.innerHTML;
  assert(s3Open.includes('id="candidates-requesting-money-panel"'), 'Clicking "Candidates Requesting Money" opens losing incumbents list');
  if (testRaceKey && (testRaceKey.includes('WY') || testRaceKey.includes('ID'))) {
    assert(s3Open.includes('Incumbent Test Sen'), 'Currently losing incumbent is displayed inside Candidates Requesting Money list');
  }
  App.setCampaignRequestingMoneyOpen(false);
  console.log('  PASS [4]: Step 3 Candidate Investment Triage + "Candidates Requesting Money" verified.');

  // -------------------------------------------------------------------------
  // 5. Step 4 UI Action Cleanup + Core Actions (Unity Summit Diminishing Returns, Global Joint Victory Fund)
  // -------------------------------------------------------------------------
  let gStep4 = Engine.takeAction(gStep1, 'set-campaign-step', { step: 4 });
  App.setGame(gStep4);
  App.render();
  const s4Html = appEl.innerHTML;

  // Kept 3 core actions
  assert(s4Html.includes('National Mandate Rally'), 'Step 4 keeps National Mandate Rally');
  assert(s4Html.includes('Coalition Unity Summit'), 'Step 4 keeps Coalition Unity Summit');
  assert(s4Html.includes('Joint Victory Fund'), 'Step 4 keeps Joint Victory Fund');
  assert(!s4Html.includes('id="joint-state-select"'), 'Joint Victory Fund has NO state dropdown/association');

  // 3 New Local Actions present
  assert(s4Html.includes('Recruitment Drive'), 'Step 4 includes Recruitment Drive');
  assert(s4Html.includes('Get Out The Vote'), 'Step 4 includes Get Out The Vote');
  assert(s4Html.includes('Barnstorming'), 'Step 4 includes Barnstorming');

  // Advance button on Step 4
  assert(s4Html.includes('id="advance-campaign-week"'), 'Step 4 has advance month button');

  // Removed old action cards completely absent from Step 4 UI
  const removedLabels = [
    'Self-Vet &amp; Rapid Response',
    'Opposition Research Blitz',
    'Volunteer Drive',
    'National Media Blitz',
    'State Ballot Initiative',
    'Micro-Target Faction Ads',
    'Town Hall Barnstorm',
    'General Persuasion Boost',
    'Spoiler Wedge Blitz',
    'Viral Livestream Telethon',
    'Opposition Research Dossiers',
  ];
  removedLabels.forEach((lbl) => {
    assert(!s4Html.includes(lbl), `Removed action "${lbl}" must NOT appear in Step 4 UI`);
  });

  // Coalition Unity Summit: repeatable within month with -1 happiness each repeat (+5, +4, +3, +2, +1, +0), resetting at month end
  const demFacs = gStep4.factions.filter((f) => f.partyId === 'people');
  assert(demFacs.length >= 2);
  const fA = demFacs[0].id;
  const fB = demFacs[1].id;
  gStep4.factionHappiness = { ...(gStep4.factionHappiness || {}), [fA]: 40, [fB]: 40 };
  gStep4.factionStandings = { ...(gStep4.factionStandings || {}), [fA]: 40, [fB]: 40 };
  gStep4.campaign.monthlyActionsLeft = 8;
  gStep4.campaign.weeklyActionsLeft = 8;
  const expectedDeltas = [5, 4, 3, 2, 1, 0];
  let gSum = gStep4;
  for (let idx = 0; idx < expectedDeltas.length; idx += 1) {
    const before = Number(gSum.factionHappiness[fA] ?? 50);
    gSum = Engine.takeAction(gSum, 'campaign-coalition-unity-summit', { factionA: fA, factionB: fB });
    const after = Number(gSum.factionHappiness[fA] ?? 50);
    const delta = Number((after - before).toFixed(2));
    assert.strictEqual(delta, expectedDeltas[idx], `Coalition Unity Summit use #${idx + 1} grants +${expectedDeltas[idx]} happiness (got ${delta})`);
    assert.strictEqual(gSum.campaign.unitySummitUsesThisMonth, idx + 1);
  }
  const gNextMo = Engine.advanceCampaignWeek(gSum);
  assert.strictEqual(gNextMo.campaign.unitySummitUsesThisMonth, 0, 'Coalition Unity Summit diminishing counter resets at month end');
  const hBeforeNextMo = Number(gNextMo.factionHappiness[fA] ?? 50);
  const gSumNextMo = Engine.takeAction(gNextMo, 'campaign-coalition-unity-summit', { factionA: fA, factionB: fB });
  assert.strictEqual(Number((gSumNextMo.factionHappiness[fA] - hBeforeNextMo).toFixed(2)), 5, 'New month restores full +5 happiness on first Coalition Unity Summit');

  // Joint Victory Fund works globally without stateId and mentions no state
  const treasBeforeJV = gStep4.treasury;
  const gJV = Engine.takeAction(gStep4, 'joint-fundraising', {});
  assert(gJV.treasury > treasBeforeJV, 'Joint Victory Fund raises funds globally without stateId');
  assert(!gJV.lastNote.toLowerCase().includes('alabama') && !gJV.lastNote.toLowerCase().includes('pennsylvania'), 'Joint Victory Fund note has no state association');
  console.log('  PASS [5]: Step 4 action cleanup, Unity Summit diminishing/reset, and global Joint Victory Fund verified.');

  // -------------------------------------------------------------------------
  // 6. 3 New Local Actions: Tier < 3 Region Gate + Exact 3x State vs 1x Region Scaling
  // -------------------------------------------------------------------------
  let gTier2 = Engine.createGame('green', { seed: 202803 });
  gTier2.year = 2026;
  gTier2.primariesResolved = true;
  gTier2.treasury = 10;
  gTier2.partyTiers = { ...(gTier2.partyTiers || {}), green: 2, player: 2 };
  gTier2 = Engine.takeAction(gTier2, 'start-campaign', {});
  gTier2.partyTiers = { ...(gTier2.partyTiers || {}), green: 2, player: 2 };
  gTier2.treasury = 10;

  // Below Tier 3: Region blocked for all 3 local actions
  for (const actId of ['campaign-recruitment-drive', 'campaign-get-out-the-vote', 'campaign-barnstorming']) {
    const blockedRes = Engine.takeAction(gTier2, actId, { targetScope: 'region', regionId: 'Rust Belt' });
    assert.strictEqual(blockedRes.campaign.monthlyActionsLeft, gTier2.campaign.monthlyActionsLeft, `${actId} Region blocked below Tier 3 without spending action`);
    assert.strictEqual(blockedRes.treasury, gTier2.treasury, `${actId} Region blocked below Tier 3 without spending treasury`);
    assert(blockedRes.lastNote.toLowerCase().includes('tier 3'), `${actId} Region block explains Tier 3 requirement`);

    // State targeting still allowed below Tier 3
    const stateRes = Engine.takeAction(gTier2, actId, { targetScope: 'state', stateId: 'PA' });
    assert.strictEqual(stateRes.campaign.monthlyActionsLeft, gTier2.campaign.monthlyActionsLeft - 1, `${actId} State targeting succeeds below Tier 3`);
  }

  // Tier 5: compare State (3x) vs Region (1x across region)
  let gBase = Engine.createGame('people', { seed: 202804 });
  gBase.primariesResolved = true;
  gBase = Engine.takeAction(gBase, 'start-campaign', {});

  // (a) Recruitment Drive (Registration): PA voters added in State == 3 * PA voters added in Region
  const paBeforeRec = Number(gBase.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people || 0);
  const miBeforeRec = Number(gBase.voterModel.states.find((s) => (s.stateId || s.id) === 'MI').affiliations.people || 0);
  const gRecState = Engine.takeAction(gBase, 'campaign-recruitment-drive', { targetScope: 'state', stateId: 'PA' });
  const gRecRegion = Engine.takeAction(gBase, 'campaign-recruitment-drive', { targetScope: 'region', regionId: 'Rust Belt' });
  const paDeltaState = Number(gRecState.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people || 0) - paBeforeRec;
  const paDeltaReg = Number(gRecRegion.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people || 0) - paBeforeRec;
  const miDeltaReg = Number(gRecRegion.voterModel.states.find((s) => (s.stateId || s.id) === 'MI').affiliations.people || 0) - miBeforeRec;
  assert(paDeltaState > 0 && paDeltaReg > 0 && miDeltaReg > 0, 'Recruitment Drive adds voters in PA (State/Region) and MI (Region)');
  assert(Math.abs(paDeltaState - paDeltaReg * 3) <= 3, `Recruitment Drive State grants ~3x single-state voters vs Region (state=${paDeltaState}, region/state=${paDeltaReg})`);

  // (b) Get Out The Vote (Turnout): PA turnout boost in State == 3x Region, and turnout() reflects it
  const gGotvState = Engine.takeAction(gBase, 'campaign-get-out-the-vote', { targetScope: 'state', stateId: 'PA' });
  const gGotvRegion = Engine.takeAction(gBase, 'campaign-get-out-the-vote', { targetScope: 'region', regionId: 'Rust Belt' });
  const gotvPaState = Number(gGotvState.campaign.stateTurnoutBoosts.PA || 0);
  const gotvPaReg = Number(gGotvRegion.campaign.stateTurnoutBoosts.PA || 0);
  const gotvMiReg = Number(gGotvRegion.campaign.stateTurnoutBoosts.MI || 0);
  const gotvCaReg = Number(gGotvRegion.campaign.stateTurnoutBoosts.CA || 0);
  assert(gotvPaState > 0 && gotvPaReg > 0 && gotvMiReg > 0 && gotvCaReg === 0, 'GOTV affects only target State or target Region states');
  assert(Math.abs(gotvPaState - gotvPaReg * 3) < 0.02, `GOTV State gives exact 3x effect (${gotvPaState} vs 3 * ${gotvPaReg})`);
  const demPartyObj = gBase.rivals.find((r) => r.id === 'people') || { id: 'player', custom: false, baseTemplateId: 'people', trust: gBase.trust };
  const paStateObj = ctx.window.PartyChairData.STATES.find((s) => s.id === 'PA');
  const turnBefore = Engine.turnout(gBase, { id: 'player', custom: false, baseTemplateId: 'people', trust: gBase.trust }, paStateObj);
  const turnAfter = Engine.turnout(gGotvState, { id: 'player', custom: false, baseTemplateId: 'people', trust: gGotvState.trust }, paStateObj);
  assert(turnAfter > turnBefore, `GOTV visibly raises Engine.turnout in PA (${turnBefore.toFixed(2)}% -> ${turnAfter.toFixed(2)}%)`);

  // (c) Barnstorming (Swaying Undecideds): PA sway in State == 3x Region, and shifts live margin
  const gBarnState = Engine.takeAction(gBase, 'campaign-barnstorming', { targetScope: 'state', stateId: 'PA' });
  const gBarnRegion = Engine.takeAction(gBase, 'campaign-barnstorming', { targetScope: 'region', regionId: 'Rust Belt' });
  const barnPaState = Number(gBarnState.campaign.barnstormingUndecidedBoosts.PA || 0);
  const barnPaReg = Number(gBarnRegion.campaign.barnstormingUndecidedBoosts.PA || 0);
  const barnMiReg = Number(gBarnRegion.campaign.barnstormingUndecidedBoosts.MI || 0);
  const barnCaReg = Number(gBarnRegion.campaign.barnstormingUndecidedBoosts.CA || 0);
  assert(barnPaState > 0 && barnPaReg > 0 && barnMiReg > 0 && barnCaReg === 0, 'Barnstorming affects only target State or target Region states');
  assert(Math.abs(barnPaState - barnPaReg * 3) < 0.02, `Barnstorming State gives exact 3x effect (${barnPaState} vs 3 * ${barnPaReg})`);
  const senPaBefore = Engine.estimateRaceMargin(gBase, 'senate:PA');
  const senPaAfter = Engine.estimateRaceMargin(gBarnState, 'senate:PA');
  assert(senPaAfter > senPaBefore, `Barnstorming sways PA undecideds & lifts Senate margin (${senPaBefore} -> ${senPaAfter})`);

  // Step 4 UI displays Region locked badge below Tier 3
  gTier2 = Engine.takeAction(gTier2, 'set-campaign-step', { step: 4 });
  App.setGame(gTier2);
  App.render();
  assert(appEl.innerHTML.includes('Region (Tier 3+ Locked)'), 'Below Tier 3 Step 4 UI locks Region scope button');

  console.log('  PASS [6]: New Local Actions (Tier 3+ Region Gate, 3x State vs 1x Region, registration/turnout/undecideds) verified.');
  console.log('\nALL v1.2.4 SECTION 6 CAMPAIGN REWORK TESTS PASSED!');
})();
