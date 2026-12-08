/**
 * Comprehensive verification suite for CB:PC v1.2.2:
 *   1. Version 1.2.2 bump, build script CRLF parity, save migration from v1.2.0 / v1.1.1
 *   2. 3rd-Party Map & Seat Bar Color Parity (Trifectas, State Leg Largest-Party, Pres/House/Senate/Gov/Election Night bars)
 *   3. Major-Party AI PP Spending & 1/3rd Newly Generated Voter Population + Faction Growth
 *   4. 3rd-Party Plurality Negotiation (3 fusion demands from closest major party, Accept / Negotiate knock-off-1 / Decline -> Minority Gov with No Control)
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
      remove(...cls) { cls.forEach((c) => this._set.delete(c)); },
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
  console.log('=== CB:PC v1.2.2 PARITY, GROWTH & PLURALITY NEGOTIATION SUITE ===');
  const { ctx, store, appEl } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 40));
  }
  const Engine = ctx.window.PartyChairEngine;
  const App = ctx.window.PartyChairApp;
  const PC = ctx.window.PersistenceCore;
  const TrCore = ctx.window.TrifectaReformsCore;
  const BA = ctx.window.BallotAccess;
  assert.ok(Engine && App && PC && TrCore && BA, 'Core modules loaded cleanly');

  // -------------------------------------------------------------------------
  // 1. Version 1.2.2 Bump, Script Parity & Backward-Compatible Save Migration
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const batRaw = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');
  const ps1Raw = fs.readFileSync(path.join(ROOT, 'build.ps1'), 'utf8');

  assert.strictEqual(pkg.version, '1.2.4', 'package.json version must be 1.2.4');
  assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.2.4', 'Engine SAVE_KEY must be v1.2.4');
  assert.strictEqual(PC.SAVE_KEY, 'partyChairGame.save.v1.2.4', 'PersistenceCore SAVE_KEY must be v1.2.4');
  assert.ok(htmlRaw.includes('app.js?v=1.2.4'), 'index.html script tags must use ?v=1.2.4');
  assert.ok(batRaw.includes('(v1.2.4)'), 'BUILD_EXE.bat must label v1.2.4');
  assert.ok(ps1Raw.includes("political-power-income.js"), 'build.ps1 must package political-power-income.js');
  assert.strictEqual(batRaw.split('\n').filter((l) => l.length > 0 && !l.endsWith('\r')).length, 0, 'BUILD_EXE.bat must keep CRLF line endings');
  assert.strictEqual(ps1Raw.split('\n').filter((l) => l.length > 0 && !l.endsWith('\r')).length, 0, 'build.ps1 must keep CRLF line endings');

  const g122 = Engine.createGame('people', { seed: 2028 });
  assert.strictEqual(g122.version, '1.2.4');
  const legacy120 = JSON.parse(JSON.stringify(g122));
  legacy120.version = '1.2.0';
  delete legacy120.minorityGovernments;
  delete legacy120.pluralityAccords;
  delete legacy120.activeFusionMandates;
  store['partyChairGame.save.v1.2.0'] = JSON.stringify(legacy120);
  const migrated = Engine.loadGame();
  assert.strictEqual(migrated.version, '1.2.4');
  assert.ok(migrated.minorityGovernments && migrated.minorityGovernments.active === false, 'v1.2.0 save initializes minorityGovernments');
  assert.ok(Array.isArray(migrated.pluralityAccords) && Array.isArray(migrated.activeFusionMandates), 'v1.2.0 save initializes plurality/fusion arrays');
  console.log('  PASS [1]: Version 1.2.2 metadata, CRLF scripts & v1.2.0 save migration verified.');

  // -------------------------------------------------------------------------
  // 2. 3rd-Party Map & Seat Bar Color Parity
  // -------------------------------------------------------------------------
  let parityGame = Engine.createGame('liberty', { seed: 4040 });
  parityGame.activeTab = 'map';
  parityGame.phase = 'complete';
  parityGame.year = 2028;

  // Give distinct 3rd parties trifectas (VT = Green, NH = Libertarian, MT = Constitution) & minority in NV
  parityGame.governorships.VT = 'green';
  parityGame.stateLegislatures.VT = ['green', 'green'];
  parityGame.governorships.NH = 'liberty';
  parityGame.stateLegislatures.NH = ['liberty', 'liberty'];
  parityGame.governorships.MT = 'constitution';
  parityGame.stateLegislatures.MT = ['constitution', 'constitution'];
  parityGame.governorships.NM = 'socialist';
  parityGame.stateLegislatures.NM = ['people', 'people'];
  parityGame.governorships.NV = 'liberty';
  parityGame.stateLegislatures.NV = ['liberty', 'liberty'];
  parityGame.minorityGovernments = { active: true, byChamber: {}, stateChambers: { NV: 'liberty' }, history: [] };

  // Give PA mixed chamber control but largest legislative seat count to Libertarian; OR largest to Green
  parityGame.stateLegislatures.PA = ['people', 'heritage'];
  parityGame.stateHouseSeatCounts.PA = { people: 55, heritage: 60, liberty: 88, total: 203 };
  parityGame.stateSenateSeatCounts.PA = { people: 15, heritage: 15, liberty: 20, total: 50 };
  parityGame.stateLegislatures.OR = ['people', 'heritage'];
  parityGame.stateHouseSeatCounts.OR = { people: 15, heritage: 12, green: 33, total: 60 };
  parityGame.stateSenateSeatCounts.OR = { people: 8, heritage: 7, green: 15, total: 30 };

  // Give House, Senate Class, Presidential distinct 3rd-party winners
  parityGame.lastElection = {
    year: 2028,
    presidentialResults: {
      CA: { winner: 'people' },
      TX: { winner: 'heritage' },
      NH: { winner: 'liberty' },
      VT: { winner: 'green' },
      MT: { winner: 'constitution' },
    },
  };
  parityGame.representatives = (parityGame.representatives || []).map((r, i) => {
    if (i < 12) return { ...r, partyId: 'liberty', party: 'liberty' };
    if (i < 22) return { ...r, partyId: 'green', party: 'green' };
    if (i < 28) return { ...r, partyId: 'constitution', party: 'constitution' };
    return r;
  });
  parityGame.sittingMembers = (parityGame.sittingMembers || []).map((m) => {
    if (m.office === 'house' && (m.districtId === 'NH-1' || m.districtId === 'NH-2')) return { ...m, party: 'liberty', partyId: 'liberty', caucus: 'liberty' };
    if (m.office === 'house' && m.districtId === 'VT-1') return { ...m, party: 'green', partyId: 'green', caucus: 'green' };
    if (m.office === 'senate' && m.stateId === 'NH') return { ...m, party: 'liberty', partyId: 'liberty', caucus: 'liberty' };
    if (m.office === 'senate' && m.stateId === 'VT') return { ...m, party: 'green', partyId: 'green', caucus: 'green' };
    return m;
  });

  const renderMode = (mapMode) => {
    App.setActiveMap(mapMode);
    App.setGame(parityGame);
    App.render();
    return appEl.innerHTML;
  };

  // 2a. Trifectas Map
  const triHtml = renderMode('trifectas');
  assert.ok(triHtml.includes('Green Trifecta (Gov + Both Chambers)') && triHtml.includes('fill:#22c55e'), 'Trifectas map must display Green trifecta in #22c55e');
  assert.ok(triHtml.includes('Libertarian Trifecta (Gov + Both Chambers)') && triHtml.includes('fill:#eab308'), 'Trifectas map must display Libertarian trifecta in #eab308');
  assert.ok(triHtml.includes('Constitution Trifecta (Gov + Both Chambers)') && triHtml.includes('fill:#a855f7'), 'Trifectas map must display Constitution trifecta in #a855f7');
  assert.ok(triHtml.includes('NV) · Minority Government (No Party Control)'), 'Minority state government must not display as a trifecta');

  // 2b. State Legislature Map Largest-Party Coloring
  const legHtml = renderMode('state-legislatures');
  assert.ok(/style="fill:#eab308"[^>]*>[^<]*<title>PA: .*Largest Party: Libertarian/.test(legHtml), 'State Leg map must color PA by largest party Libertarian (#eab308)');
  assert.ok(/style="fill:#22c55e"[^>]*>[^<]*<title>OR: .*Largest Party: Green/.test(legHtml), 'State Leg map must color OR by largest party Green (#22c55e)');

  // 2c. Distinct 3rd-Party Main Colors Across All Bars (Presidential, House, Senate Class, Combined Senate, Governors, State Leg, Election Night)
  const presHtml = renderMode('presidential');
  assert.ok(presHtml.includes('data-party-bar="liberty" style="width:') && presHtml.includes('background:#eab308'), 'Presidential EV bar must render Libertarian segment in #eab308');
  assert.ok(presHtml.includes('data-party-bar="green" style="width:') && presHtml.includes('background:#22c55e'), 'Presidential EV bar must render Green segment in #22c55e');
  assert.ok(presHtml.includes('data-party-bar="constitution" style="width:') && presHtml.includes('background:#a855f7'), 'Presidential EV bar must render Constitution segment in #a855f7');

  const houseHtml = renderMode('house');
  assert.ok(houseHtml.includes('data-party-bar="liberty"') && houseHtml.includes('data-party-bar="green"'), 'House bar must show distinct Libertarian & Green segments');

  const senClassHtml = renderMode('senate-class');
  assert.ok(senClassHtml.includes('data-party-bar="') && senClassHtml.includes('v122-seat-bar'), 'Senate Class tab must render multi-party seat bar');

  const senCombHtml = renderMode('senate-combined');
  assert.ok(senCombHtml.includes('data-party-bar="liberty"') && senCombHtml.includes('data-party-bar="green"'), 'Combined Senate bar must show distinct Libertarian & Green segments');

  const govHtml = renderMode('governors');
  assert.ok(govHtml.includes('data-party-bar="liberty"') && govHtml.includes('data-party-bar="green"') && govHtml.includes('data-party-bar="socialist"'), 'Governors bar must show distinct 3rd-party segments');

  // 2d. Election Night Stacked Scoreboard Bar
  const enGame = Engine.createGame('liberty', { seed: 4041 });
  enGame.phase = 'election-night';
  enGame.electionNight = {
    active: true,
    year: 2028,
    cycleType: 'presidential',
    elapsedMinutes: 540,
    speed: 4,
    paused: true,
    activeTab: 'house',
    timeline: {
      year: 2028,
      isPresidential: true,
      totalEv: 538,
      evMajorityThreshold: 270,
      totalSenateSeats: 100,
      totalHouseSeats: 435,
      totalOfficesUp: 10,
      startMinute: 0,
      end: 540,
      races: [
        { id: 'h-pa1', raceKind: 'house', stateId: 'PA', code: 'PA-1', name: 'PA-1', seats: 1, closeMinutes: 60, endMinutes: 240, callMinutes: 120, finalWinner: 'liberty', finalWinningMargin: 5, finalShares: { liberty: 50, people: 45, heritage: 5 }, finalVotes: { liberty: 50, people: 45, heritage: 5 } },
        { id: 'h-or3', raceKind: 'house', stateId: 'OR', code: 'OR-3', name: 'OR-3', seats: 1, closeMinutes: 60, endMinutes: 240, callMinutes: 120, finalWinner: 'green', finalWinningMargin: 6, finalShares: { green: 52, people: 44, heritage: 4 }, finalVotes: { green: 52, people: 44, heritage: 4 } },
        { id: 'h-tx1', raceKind: 'house', stateId: 'TX', code: 'TX-1', name: 'TX-1', seats: 1, closeMinutes: 60, endMinutes: 240, callMinutes: 120, finalWinner: 'heritage', finalWinningMargin: 20, finalShares: { heritage: 60, people: 40 }, finalVotes: { heritage: 60, people: 40 } },
      ],
    },
  };
  App.setGame(enGame);
  App.render();
  const enHtml = appEl.innerHTML;
  assert.ok(enHtml.includes('data-en-seg="liberty"') && enHtml.includes('background:#eab308'), 'Election Night bar must show Libertarian segment in main color');
  assert.ok(enHtml.includes('data-en-seg="green"') && enHtml.includes('background:#22c55e'), 'Election Night bar must show Green segment in main color');
  assert.ok(!enHtml.includes('width:2%;background:var(--gold)'), 'Election Night bar must never collapse 3rd parties into one generic gold segment');
  console.log('  PASS [2]: Trifecta 3rd-party parity, State Leg largest-party coloring & all seat/control bars verified.');

  // -------------------------------------------------------------------------
  // 3. Major-Party AI PP Spending & 1/3rd Newly Generated Voters + Factions
  // -------------------------------------------------------------------------
  const aiStart = Engine.createGame('liberty', { seed: 5050 });
  const demPpBefore = Engine.getPoliticalPower(aiStart, 'people');
  const repPpBefore = Engine.getPoliticalPower(aiStart, 'heritage');
  const popBeforeAi = aiStart.voterModel.states.reduce((s, st) => s + Number(st.cvap || st.representedVoters || 0), 0);
  const aiSimmed = Engine.simulateOpponentPhase(aiStart, 'organizing');
  const demPpAfter = Engine.getPoliticalPower(aiSimmed, 'people');
  const repPpAfter = Engine.getPoliticalPower(aiSimmed, 'heritage');
  const popAfterAi = aiSimmed.voterModel.states.reduce((s, st) => s + Number(st.cvap || st.representedVoters || 0), 0);

  assert.ok(demPpAfter < demPpBefore, `Democratic AI must actively spend PP on voter recruitment (before=${demPpBefore}, after=${demPpAfter})`);
  assert.ok(repPpAfter < repPpBefore, `Republican AI must actively spend PP on voter recruitment (before=${repPpBefore}, after=${repPpAfter})`);
  assert.ok((aiSimmed.parties.people.ppSpentOnVoterRecruitment || 0) > 0, 'Democratic AI ppSpentOnVoterRecruitment recorded');
  assert.ok((aiSimmed.parties.heritage.ppSpentOnVoterRecruitment || 0) > 0, 'Republican AI ppSpentOnVoterRecruitment recorded');
  assert.ok(popAfterAi > popBeforeAi, `AI voter recruitment must grow overall population (~1/3 newly created): before=${popBeforeAi}, after=${popAfterAi}`);

  // Exact 1/3 new vs 2/3 converted + faction totals verification on direct helper & player action
  const gSplit = Engine.createGame('green', { seed: 5051 });
  const ohBefore = JSON.parse(JSON.stringify(gSplit.voterModel.states.find((s) => s.stateId === 'OH')));
  const natCvapBefore = Number(gSplit.voterModel.cvap || 0);
  const greenFacIds = gSplit.factions.filter((f) => f.partyId === 'green').map((f) => f.id);
  const sumGreenFacBefore = greenFacIds.reduce((s, id) => s + Number(ohBefore.factions[id] || 0), 0);

  const splitRes = Engine.applySplitVoterRecruitment(gSplit.voterModel, 'OH', 9000, 'green', { factions: gSplit.factions });
  const ohAfter = gSplit.voterModel.states.find((s) => s.stateId === 'OH');
  const sumGreenFacAfter = greenFacIds.reduce((s, id) => s + Number(ohAfter.factions[id] || 0), 0);
  assert.strictEqual(splitRes.newVotersAdded, 3000, '1/3 (~33%) of 9,000 recruited voters must be newly created population');
  assert.strictEqual(splitRes.transferred, 6000, '2/3 (~67%) of 9,000 recruited voters must come from existing conversion pools');
  assert.strictEqual(ohAfter.cvap - ohBefore.cvap, 3000, 'State CVAP increases by newly generated 1/3 share');
  assert.strictEqual(ohAfter.representedVoters - ohBefore.representedVoters, 3000, 'State representedVoters increases by newly generated 1/3 share');
  const regBefore = Number(ohBefore.registeredVoters ?? ohBefore.representedVoters ?? 0);
  assert.strictEqual(ohAfter.registeredVoters - regBefore, 3000, 'State registeredVoters increases by newly generated 1/3 share');
  assert.strictEqual(sumGreenFacAfter - sumGreenFacBefore, 9000, 'All 9,000 recruited (new + converted) voters must be added to recruiting party factions');

  // Verify player 'voter-registration-drive' honors split growth too
  const gPlayerReg = Engine.setPoliticalPower(Engine.createGame('people', { seed: 5052 }), 200, 'player');
  const txCvapBefore = gPlayerReg.voterModel.states.find((s) => s.stateId === 'TX').cvap;
  const gPlayerAfter = Engine.takeAction(gPlayerReg, 'voter-registration-drive', { stateId: 'TX' });
  const txCvapAfter = gPlayerAfter.voterModel.states.find((s) => s.stateId === 'TX').cvap;
  const expectedNewTx = Math.round(10000 / 3); // Tier 5 yields 10,000 -> 3,333 new voters
  assert.strictEqual(txCvapAfter - txCvapBefore, expectedNewTx, `Player voter-registration-drive must add ~1/3 net-new voters (${expectedNewTx})`);
  console.log('  PASS [3]: Major-party AI PP spending, ~1/3 population growth & faction voter credits verified.');

  // -------------------------------------------------------------------------
  // 4. 3rd-Party Plurality Negotiation & Minority Governments
  // -------------------------------------------------------------------------
  const gGreenPlu = Engine.createGame('green', { seed: 6060 });
  const hungRes = Engine.detectHungChambers(
    gGreenPlu,
    { green: 195, people: 155, heritage: 85 }, // Green wins House plurality (<218)
    { green: 42, people: 35, heritage: 23 },   // Green wins Senate plurality (<51)
    { PA: { green: 90, people: 70, heritage: 43, total: 203 } }
  );
  assert.ok(hungRes.negotiations.length >= 2, 'Plurality detection emits negotiations for Green House & Senate pluralities');
  const housePlu = hungRes.negotiations.find((n) => n.chamber === 'house');
  assert.strictEqual(housePlu.isThirdPartyPlurality, true);
  assert.strictEqual(housePlu.negotiatingPartnerId, 'people', 'Closest major party to Green is Democratic (people)');
  assert.strictEqual(housePlu.demands.length, 3, 'Must present 3 initial demands');
  assert.strictEqual(JSON.stringify(housePlu.demands.map((d) => [d.office, d.count])), JSON.stringify([['senate', 2], ['governor', 2], ['house', 5]]));

  // Also check Libertarian closest major party = heritage
  const gLibPlu = Engine.createGame('liberty', { seed: 6061 });
  const libHung = Engine.detectHungChambers(gLibPlu, { liberty: 195, heritage: 150, people: 90 }, { liberty: 44, heritage: 36, people: 20 }, null);
  assert.strictEqual(libHung.negotiations[0].negotiatingPartnerId, 'heritage', 'Closest major party to Libertarian is Republican (heritage)');

  // Render Plurality Negotiation modal in App
  let gModal = Engine.createGame('green', { seed: 6062 });
  gModal.pendingKingmakerNegotiations = [JSON.parse(JSON.stringify(housePlu))];
  App.setGame(gModal);
  App.render();
  const modalHtml = appEl.innerHTML;
  assert.ok(modalHtml.includes('Plurality Negotiation: U.S. House of Representatives'), 'Modal title shows Plurality Negotiation');
  assert.ok(modalHtml.includes('Two fusion tickets in the Senate') && modalHtml.includes('Two fusion tickets in Governorships') && modalHtml.includes('Five fusion tickets in House seats'), 'Modal displays all 3 initial demands');
  assert.ok(modalHtml.includes('id="btn-plurality-accept"') && modalHtml.includes('id="btn-plurality-negotiate"') && modalHtml.includes('id="btn-plurality-decline"'), 'Modal renders Accept, Negotiate, and Decline controls');

  // Test Negotiate (knock off 1 condition) then Accept
  let gAfterNeg = Engine.takeAction(gModal, 'knock-off-plurality-demand', { chamber: 'house', demandId: 'governor_fusion_2' });
  assert.strictEqual(gAfterNeg.pendingKingmakerNegotiations[0].negotiatedKnockOffUsed, true);
  assert.strictEqual(gAfterNeg.pendingKingmakerNegotiations[0].demands.filter((d) => !d.knockedOff).length, 2, 'Negotiate removes 1 condition leaving 2 active demands');
  const gSecondNeg = Engine.takeAction(gAfterNeg, 'knock-off-plurality-demand', { chamber: 'house', demandId: 'senate_fusion_2' });
  assert.strictEqual(gSecondNeg.pendingKingmakerNegotiations[0].demands.filter((d) => !d.knockedOff).length, 2, 'Cannot knock off a second condition');

  const gAccepted = Engine.takeAction(gAfterNeg, 'resolve-kingmaker-negotiation', { chamber: 'house', partner: 'people', decision: 'accept' });
  assert.strictEqual(gAccepted.pendingKingmakerNegotiations.length, 0);
  assert.strictEqual(gAccepted.pluralityAccords.length, 1);
  assert.strictEqual(gAccepted.pluralityAccords[0].partnerPartyId, 'people');
  assert.strictEqual(gAccepted.activeFusionMandates.filter((m) => m.office === 'senate')[0].count, 2);
  assert.strictEqual(gAccepted.activeFusionMandates.filter((m) => m.office === 'house')[0].count, 5);
  assert.strictEqual(gAccepted.activeFusionMandates.filter((m) => m.office === 'governor').length, 0, 'Knocked-off Governor demand is omitted');

  // Test Decline -> Minority Government (No Party Control)
  let gForDecline = Engine.createGame('green', { seed: 6063 });
  gForDecline.year = 2028;
  gForDecline.governingParty = 'green';
  gForDecline.houseMajority = 'green';
  gForDecline.senateMajority = 'people';
  gForDecline.sittingMembers = (gForDecline.sittingMembers || []).map((m, idx) => {
    if (m.office === 'house' && idx < 225) return { ...m, party: 'green', partyId: 'green', caucus: 'green' };
    return m;
  });
  gForDecline.pendingKingmakerNegotiations = [
    JSON.parse(JSON.stringify(housePlu)),
    JSON.parse(JSON.stringify(hungRes.negotiations.find((n) => n.chamber === 'stateLeg'))),
  ];
  let gDeclined = Engine.takeAction(gForDecline, 'resolve-kingmaker-negotiation', { chamber: 'house', decision: 'decline', partner: 'minority' });
  gDeclined = Engine.takeAction(gDeclined, 'resolve-kingmaker-negotiation', { chamber: 'stateLeg', stateId: 'PA', decision: 'decline', partner: 'minority' });

  assert.strictEqual(gDeclined.minorityGovernments.active, true, 'Declining forms active Minority Government');
  assert.strictEqual(gDeclined.houseMajority, null, 'Declined House clears houseMajority');
  assert.strictEqual(TrCore.hasNationwideTrifecta(gDeclined, 'green'), false, 'Minority Government denies nationwide trifecta to 3rd party');
  assert.strictEqual(TrCore.hasNationwideTrifecta(gDeclined, 'people'), false, 'Minority Government denies nationwide trifecta to major party');
  gDeclined.governorships.PA = 'green';
  gDeclined.stateLegislatures.PA = ['green', 'green'];
  assert.strictEqual(BA.hasPartyStateTrifecta(gDeclined, 'PA', 'green'), false, 'Minority PA state chamber denies state trifecta bonus');

  const ctrlSnap = Engine.computeSeatAndControlSnapshot(gDeclined, { year: 2028 });
  assert.strictEqual(ctrlSnap.control.house.status, 'minority', 'Control tracker records Minority Government status');
  assert.strictEqual(ctrlSnap.control.house.controller, null, 'Minority Government sets controller = null (No Party in Control)');
  assert.strictEqual(ctrlSnap.control.house.noPartyControl, true);

  gDeclined.activeTab = 'party-info';
  App.setGame(gDeclined);
  App.render();
  const minUiHtml = appEl.innerHTML;
  assert.ok(minUiHtml.includes('Minority Gov · No Party Control'), 'HUD badge shows Minority Gov · No Party Control');
  assert.ok(minUiHtml.includes('data-ctrl-status="minority"') && minUiHtml.includes('Plurality · No Party Control)'), 'History Tracker renders minority control bar cleanly');
  console.log('  PASS [4]: 3rd-Party Plurality 3 fusion demands, Negotiate knock-off-1, Accept, Decline -> Minority Gov (No Party Control) verified.');

  console.log('\nALL v1.2.2 CHECKS PASSED!');
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
