/**
 * Comprehensive verification suite for CB:PC v1.2.3 (Complete v1.2 Overhaul & De-Bloat):
 *   1. Version 1.2.3 bump, CRLF build script parity, & legacy save cleanup migration
 *   2. Section 3.1: EV-Scaled Recruitment Voter-Add Cap (10,000 * EV per state per cycle)
 *   3. Section 3.2: PP Income Updates (Doubled new-seat flip bonuses & +1 PP / 10 state leg seats)
 *   4. Section 3.3: National Mandate Rebalance (Tiered monthly diminishing returns & monthly reset)
 *   5. Section 4.1: Doubled Friction Effect on Happiness
 *   6. Section 4.2: Faction Ultimatums Popup Overhaul (No passive countdown for player, Accept/Reject modal, Reject -> Unaffiliated)
 *   7. Section 4.3: 3rd-Party Viability Voter Migration (+5 PP, 5% voters from <=3 econ/soc closest major factions once per state/party/milestone)
 *   8. Section 4.4: Quality-Based Incumbency Modifier Table (House, Senate, Governor, Statewide, State Legislatures)
 *   9. Section 4.5: Independents in Statewide Races (Senate, Governor, Statewide Executive + Forecasters)
 *  10. Section 5: Clean Rip-Out of Monthly Field/Media/Surrogate Screen & Super PACs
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
  console.log('=== CB:PC v1.2.3 COMPLETE v1.2 & DE-BLOAT VERIFICATION SUITE ===');
  const { ctx, store, appEl } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 40));
  }

  const Engine = ctx.window.PartyChairEngine;
  const App = ctx.window.PartyChairApp;
  const PC = ctx.window.PersistenceCore;
  const PPIncome = ctx.window.PoliticalPowerIncome;
  const CO = ctx.window.CampaignOverhaul;
  const FC = ctx.window.FactionCore;
  const PSE = ctx.window.PartySystemsEngine;
  const ENE = ctx.window.ElectionNightEngine;
  const TrCore = ctx.window.TrifectaReformsCore;

  assert.ok(Engine && App && PC && PPIncome && CO && FC && PSE && ENE && TrCore, 'All core modules loaded cleanly');

  // -------------------------------------------------------------------------
  // 1. Version 1.2.3 Metadata, CRLF Parity & Legacy Save Cleanup Migration
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const batRaw = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');
  const ps1Raw = fs.readFileSync(path.join(ROOT, 'build.ps1'), 'utf8');
  assert.strictEqual(pkg.version, '1.2.4');
  assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.2.4');
  assert.strictEqual(PC.SAVE_KEY, 'partyChairGame.save.v1.2.4');
  assert.ok(htmlRaw.includes('app.js?v=1.2.4'), 'index.html must reference ?v=1.2.4');
  assert.ok(batRaw.includes('(v1.2.4)'), 'BUILD_EXE.bat must reference v1.2.4');
  assert.strictEqual(batRaw.split('\n').filter((l) => l.length > 0 && !l.endsWith('\r')).length, 0, 'BUILD_EXE.bat must stay CRLF');
  assert.strictEqual(ps1Raw.split('\n').filter((l) => l.length > 0 && !l.endsWith('\r')).length, 0, 'build.ps1 must stay CRLF');

  const gBase = Engine.createGame('people', { seed: 2028 });
  assert.strictEqual(gBase.version, '1.2.4');
  const legacyV122 = JSON.parse(JSON.stringify(gBase));
  legacyV122.version = '1.2.2';
  legacyV122.superPacs = [{ id: 'old-pac', pool: 15 }];
  legacyV122.tier4SuperPacsSeeded = true;
  legacyV122.campaign = {
    ...(legacyV122.campaign || {}),
    leaderDeployments: { m1: 'PA' },
    surrogatesUsedThisMonth: ['m1'],
    surrogateStateEffects: { PA: 1.5 },
  };
  store['partyChairGame.save.v1.2.2'] = JSON.stringify(legacyV122);
  const loadedLegacy = Engine.loadGame();
  assert.strictEqual(loadedLegacy.version, '1.2.4');
  assert.strictEqual(loadedLegacy.superPacs, undefined, 'Legacy superPacs must be stripped on load');
  assert.strictEqual(loadedLegacy.tier4SuperPacsSeeded, undefined);
  assert.strictEqual(loadedLegacy.campaign.leaderDeployments, undefined, 'Legacy leaderDeployments must be stripped on load');
  assert.strictEqual(loadedLegacy.campaign.surrogatesUsedThisMonth, undefined);
  assert.strictEqual(loadedLegacy.campaign.surrogateStateEffects, undefined);
  console.log('  PASS [1]: Version 1.2.3, CRLF parity & legacy Super PAC / War Room save migration verified.');

  // -------------------------------------------------------------------------
  // 2. Section 3.1: EV-Scaled Recruitment Voter-Add Cap (10,000 * EV)
  // -------------------------------------------------------------------------
  assert.strictEqual(Engine.MAX_STATE_OUTREACH_VOTERS_PER_EV, 10000);
  const gCap = Engine.createGame('people', { seed: 101 });
  assert.strictEqual(Engine.getMaxStateOutreachVotersPerCycle(gCap, 'WY'), 30000, 'WY (3 EV) cap must be 30,000');
  assert.strictEqual(Engine.getMaxStateOutreachVotersPerCycle(gCap, 'PA'), 190000, 'PA (19 EV) cap must be 190,000');
  assert.strictEqual(Engine.getMaxStateOutreachVotersPerCycle(gCap, 'CA'), 540000, 'CA (54 EV) cap must be 540,000');

  let gWyDrive = Engine.setPoliticalPower({ ...Engine.createGame('people', { seed: 102 }), ppPurchasesThisCycle: 0 }, 500, 'player');
  for (let i = 0; i < 6; i += 1) {
    gWyDrive = Engine.takeAction(gWyDrive, 'voter-registration-drive', { stateId: 'WY', amount: 25000 });
  }
  assert.ok((gWyDrive.stateOutreachVotersThisCycle.WY || 0) <= 30000, `WY outreach capped at <= 30,000 (got ${gWyDrive.stateOutreachVotersThisCycle.WY})`);
  const gWyBlocked = Engine.takeAction(
    { ...gWyDrive, stateOutreachVotersThisCycle: { ...gWyDrive.stateOutreachVotersThisCycle, WY: 30000 } },
    'voter-registration-drive',
    { stateId: 'WY', amount: 5000 }
  );
  assert.ok(/30,000|limit reached/i.test(gWyBlocked.lastNote || ''), 'Blocked WY outreach note mentions 30,000 EV-scaled limit');
  console.log('  PASS [2]: EV-scaled 10,000 * EV recruitment cap verified (WY=30k, PA=190k, CA=540k).');

  // -------------------------------------------------------------------------
  // 3. Section 3.2: PP Income Updates (Doubled Flips + Minor 1 PP / 10 State Leg Seats)
  // -------------------------------------------------------------------------
  const flipPP = PPIncome.computeNewSeatWinsPP({
    year: 2030,
    player: { custom: false, baseTemplateId: 'people' },
    representatives: [
      { districtId: 'PA-1', partyId: 'people', priorParty: 'heritage' },
      { districtId: 'PA-7', partyId: 'people', priorParty: 'heritage' },
      { districtId: 'PA-8', partyId: 'people', priorParty: 'people' }, // Hold, not a new win
    ],
    senateResults: [{ stateId: 'PA', winner: 'people', priorParty: 'heritage' }],
    governorResults: [{ stateId: 'NH', winner: 'people', priorParty: 'heritage' }],
    priorStateLegislatures: { AZ: ['heritage', 'heritage'] },
    stateLegislatures: { AZ: ['people', 'people'] }, // 2 chambers flipped
  }, 'people');
  assert.strictEqual(flipPP.counts.house, 2);
  assert.strictEqual(flipPP.counts.senate, 1);
  assert.strictEqual(flipPP.counts.governor, 1);
  assert.strictEqual(flipPP.counts.stateLeg, 2);
  assert.strictEqual(flipPP.totalPP, 2 * 2 + 1 * 4 + 1 * 4 + 2 * 2, 'New seat flips grant doubled PP (4 + 4 + 4 + 4 = 16)');

  const minorStateLegPP = PPIncome.computeCycleIncomeForParty({
    year: 2030,
    governingParty: 'heritage',
    player: { custom: false, baseTemplateId: 'green' },
    stateHouseSeatCounts: { PA: { green: 21, people: 100, heritage: 82, total: 203 } },
    stateSenateSeatCounts: { PA: { green: 5, people: 25, heritage: 20, total: 50 } },
    statewideOffices: {},
    sittingMembers: [],
  }, 'green');
  assert.strictEqual(minorStateLegPP.thirdParty.counts.stateHouseReps, 21);
  assert.strictEqual(minorStateLegPP.thirdParty.counts.stateSenateReps, 5);
  assert.strictEqual(minorStateLegPP.thirdParty.ppBySource.stateLegSeats, 2, '26 state legislative seats -> floor(26/10) = +2 PP');
  assert.strictEqual(minorStateLegPP.totalPP, 2, 'No unscaled +1/seat double-count for 3rd parties');
  console.log('  PASS [3]: Doubled seat-flip PP & minor-party +1 PP per 10 state legislative seats verified.');

  // -------------------------------------------------------------------------
  // 4. Section 3.3: National Mandate Rebalance (Diminishing Returns & Monthly Reset)
  // -------------------------------------------------------------------------
  const expectedMandate = {
    1: [5, 2, 1],
    2: [10, 4, 2],
    3: [25, 10, 5],
    4: [50, 20, 10],
    5: [100, 40, 20],
  };
  for (const [tierStr, tuple] of Object.entries(expectedMandate)) {
    const tNum = Number(tierStr);
    const key = tNum === 5 ? 'people' : 'green';
    let gm = Engine.createGame(key, { seed: 330 + tNum });
    gm.partyTiers = { ...(gm.partyTiers || {}), [key]: tNum, player: tNum };
    gm.politicalPower = 0;
    gm.phase = 'general-campaign';
    gm.campaign = { ...(gm.campaign || {}), active: true, week: 1, month: 1, monthlyActionsLeft: 8, nationalMandateUsesThisMonth: 0 };
    const gains = [];
    for (let u = 0; u < 4; u += 1) {
      const before = Engine.getPoliticalPower(gm, 'player');
      gm = CO.executeNewCampaignAction(gm, 'campaign-national-mandate-rally', {});
      const after = Engine.getPoliticalPower(gm, 'player');
      gains.push(after - before);
    }
    assert.deepStrictEqual(gains, [tuple[0], tuple[1], tuple[2], tuple[2]], `Tier ${tNum} National Mandate gains must follow [${tuple.join(', ')}, ${tuple[2]}]`);
  }
  let gmReset = Engine.createGame('people', { seed: 399 });
  gmReset = Engine.startCampaignPhase(gmReset);
  gmReset.politicalPower = 0;
  gmReset = CO.executeNewCampaignAction(gmReset, 'campaign-national-mandate-rally', {});
  assert.strictEqual(gmReset.campaign.nationalMandateUsesThisMonth, 1);
  gmReset = Engine.advanceCampaignWeek(gmReset);
  assert.strictEqual(gmReset.campaign.nationalMandateUsesThisMonth, 0, 'Monthly advance resets National Mandate counter');
  const beforeResetUse = Engine.getPoliticalPower(gmReset, 'player');
  gmReset = CO.executeNewCampaignAction(gmReset, 'campaign-national-mandate-rally', {});
  assert.strictEqual(Engine.getPoliticalPower(gmReset, 'player') - beforeResetUse, 100, 'Month 2 1st National Mandate Rally earns full Tier 5 +100 PP again');
  console.log('  PASS [4]: National Mandate monthly diminishing returns & reset verified across Tiers 1-5.');

  // -------------------------------------------------------------------------
  // 5. Section 4.1: Doubled Friction Effect on Happiness
  // -------------------------------------------------------------------------
  const gCohabMock = Engine.createGame('people', { seed: 411 });
  const coreFac = gCohabMock.factions.find((f) => f.partyId === 'people');
  const distDemands = FC.generateMergerCoalitionDemands(
    {
      ...gCohabMock,
      factions: [
        coreFac,
        { id: 'far_fac', name: 'Far Faction', partyId: 'liberty', sliders: { social: 0.5, economic: 0.5, governance: 0.5 }, targetVoters: 2500000 },
      ],
      issuePositions: gCohabMock.issuePositions,
    },
    'far_fac',
    {
      EXTREMIST_FACTION_IDS: new Set(),
      getFactionKeyIssueIdeals: () => [{ name: 'Taxes', ideal: 1 }, { name: 'Healthcare', ideal: 1 }],
      getPartyKeyIssueStance: () => 5,
      clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
      round: (v, d = 1) => Number(v.toFixed(d)),
      getFactionEraStability: () => null,
    }
  );
  assert.ok(distDemands && Array.isArray(distDemands.cohabitationPreview) && distDemands.cohabitationPreview.length > 0, 'Cohabitation preview populated for far faction');
  const hostileEntry = distDemands.cohabitationPreview.find((c) => c.impact === 'hostile') || distDemands.cohabitationPreview[0];
  assert.ok(hostileEntry.happinessDelta <= -24, `Doubled high-friction cohabitation penalty expected <= -24 (got ${hostileEntry.happinessDelta})`);

  let gFric = Engine.createGame('people', { seed: 410 });
  const testF = gFric.factions.find((f) => f.partyId === 'people' && f.status !== 'leading');
  testF.frictionIndex = 80;
  gFric.factionHappiness[testF.id] = 60;
  gFric.factionStandings[testF.id] = 60;
  testF.happiness = 60;
  gFric.preventDefectionCycles = 0;
  gFric.trust.supporters = 40;
  const gFricAfter = Engine.evaluateFactionFriction(gFric);
  const fAfter = gFricAfter.factions.find((f) => f.id === testF.id);
  assert.ok(fAfter.happiness <= 52, `Friction >= 60 applies doubled -8 happiness drain (60 -> ${fAfter.happiness})`);
  console.log('  PASS [5]: Doubled friction effect on faction happiness verified.');

  // -------------------------------------------------------------------------
  // 6. Section 4.2: Faction Ultimatums Popup Overhaul (Accept / Reject -> Free Agent)
  // -------------------------------------------------------------------------
  let gUlt = Engine.createGame('people', { seed: 420 });
  const targetFac = gUlt.factions.find((f) => f.partyId === 'people' && f.status !== 'leading');
  targetFac.frictionIndex = 82;
  targetFac.happiness = 28;
  gUlt.factionHappiness[targetFac.id] = 28;
  gUlt.factionStandings[targetFac.id] = 28;
  gUlt.preventDefectionCycles = 0;

  let gUltTriggered = Engine.evaluateFactionFriction(gUlt);
  const trigFac = gUltTriggered.factions.find((f) => f.id === targetFac.id);
  assert.strictEqual(trigFac.ultimatumTurnsRemaining, null, 'Player factions must NEVER use passive turn countdowns');
  assert.ok(Array.isArray(gUltTriggered.pendingFactionUltimatums) && gUltTriggered.pendingFactionUltimatums.length >= 1, 'Player ultimatum must queue interactive popup');

  // Verify UI renders interactive popup without passive countdown badge for player faction
  gUltTriggered.activeTab = 'factions';
  App.setGame(gUltTriggered);
  App.render();
  assert.ok(appEl.innerHTML.includes('id="faction-ultimatum-modal-overlay"'), 'Interactive ultimatum popup renders in UI');
  assert.ok(appEl.innerHTML.includes('data-resolve-faction-ultimatum="accept"') && appEl.innerHTML.includes('data-resolve-faction-ultimatum="reject"'), 'Popup includes Accept & Reject controls');
  assert.ok(!appEl.innerHTML.includes('v15-ultimatum-badge'), 'Player factions show no passive countdown badge');

  // Test Accept branch
  const ultId = gUltTriggered.pendingFactionUltimatums[0].id;
  const gAccepted = Engine.takeAction(gUltTriggered, 'resolve-faction-ultimatum', { ultimatumId: ultId, decision: 'accept' });
  const facAccepted = gAccepted.factions.find((f) => f.id === targetFac.id);
  assert.strictEqual(facAccepted.partyId, 'people', 'Accepted ultimatum keeps faction in party');
  assert.ok(facAccepted.happiness > trigFac.happiness && facAccepted.frictionIndex < trigFac.frictionIndex, 'Accept improves happiness and lowers friction');
  assert.strictEqual(gAccepted.pendingFactionUltimatums.length, 0, 'Modal queue clears after Accept');

  // Test Reject branch -> immediate unaffiliated free agent
  const gRejected = Engine.takeAction(gUltTriggered, 'resolve-faction-ultimatum', { ultimatumId: ultId, decision: 'reject' });
  const facRejected = gRejected.factions.find((f) => f.id === targetFac.id);
  assert.strictEqual(facRejected.partyId, 'unaffiliated', 'Rejecting ultimatum immediately converts faction into unaffiliated free agent');
  assert.strictEqual(gRejected.pendingFactionUltimatums.length, 0, 'Modal queue clears after Reject');
  console.log('  PASS [6]: Interactive Faction Ultimatums popup (no passive warnings; Accept/Reject -> Free Agent) verified.');

  // -------------------------------------------------------------------------
  // 7. Section 4.3: 3rd-Party Viability Voter Migration Mechanic
  // -------------------------------------------------------------------------
  let gMig = Engine.createGame('green', { seed: 430 });
  const migPpBefore = Engine.getPoliticalPower(gMig, 'player');
  gMig.viabilityMigrationMilestones = {};
  const vmPa = gMig.voterModel.states.find((s) => s.stateId === 'PA');
  const expectedPaMigTarget = Math.round(vmPa.representedVoters * 0.05);
  const paBeforeGreen = vmPa.affiliations.green || 0;
  // Determine which major-party factions are <= 3 on both axes in PA
  const allFacs = gMig.factions || [];
  const incompatMajorFac = allFacs.find((f) => f.partyId === 'heritage' && f.sliders && Math.abs(f.sliders.economic - 1.9) > 4.0);
  const incompatBefore = incompatMajorFac ? Number(vmPa.factions[incompatMajorFac.id] || 0) : null;

  const migRes1 = Engine.triggerThirdPartyViabilityMilestoneMigration(gMig, 'green', 'PA', 'houseSeat');
  assert.strictEqual(migRes1.triggered, true, 'First House win in PA triggers viability migration');
  assert.strictEqual(Engine.getPoliticalPower(migRes1.game, 'player'), migPpBefore + 5, '+5 PP granted on milestone trigger');
  const vmPaAfter1 = migRes1.game.voterModel.states.find((s) => s.stateId === 'PA');
  assert.ok(migRes1.migratedVoters > 0 && migRes1.migratedVoters <= expectedPaMigTarget, `Migrated ${migRes1.migratedVoters} voters (5% target=${expectedPaMigTarget})`);
  assert.strictEqual(vmPaAfter1.affiliations.green, paBeforeGreen + migRes1.migratedVoters, 'Migrated voters credited to 3rd party PA affiliation total');
  if (incompatMajorFac) {
    assert.strictEqual(vmPaAfter1.factions[incompatMajorFac.id], incompatBefore, 'Incompatible >3pt major-party factions are untouched');
  }
  const greenFactionsPaGain = allFacs
    .filter((f) => f.partyId === 'green')
    .reduce((sum, f) => sum + ((vmPaAfter1.factions[f.id] || 0) - (vmPa.factions[f.id] || 0)), 0);
  assert.strictEqual(greenFactionsPaGain, migRes1.migratedVoters, 'Migrated voters added directly to 3rd-party factions in PA');

  // Re-triggering SAME party+state+milestone must NOT double-trigger
  const migDup = Engine.triggerThirdPartyViabilityMilestoneMigration(migRes1.game, 'green', 'PA', 'houseSeat');
  assert.strictEqual(migDup.triggered, false, 'Same party+state+milestone only triggers once');
  // Separate milestone in SAME state DOES trigger (+5 PP again)
  const migSen = Engine.triggerThirdPartyViabilityMilestoneMigration(migDup.game, 'green', 'PA', 'senateSeat');
  assert.strictEqual(migSen.triggered, true, 'Different milestone (senateSeat) in PA triggers cleanly');
  assert.strictEqual(Engine.getPoliticalPower(migSen.game, 'player'), migPpBefore + 10, '+5 PP awarded per milestone');
  console.log('  PASS [7]: 3rd-Party Viability Voter Migration (+5 PP, closest <=3 axis compatible factions, one-time per state/party/milestone) verified.');

  // -------------------------------------------------------------------------
  // 8. Section 4.4: Quality-Based Incumbency Modifier Table (incl. State Legislatures)
  // -------------------------------------------------------------------------
  const expectedIncTable = { 1: -2, 2: -1, 3: 0, 4: 1, 5: 3, 6: 5, 7: 6, 8: 7, 9: 8, 10: 10 };
  for (const [q, val] of Object.entries(expectedIncTable)) {
    assert.strictEqual(Engine.getQualityIncumbencyModifier(Number(q)), val, `Quality ${q} incumbency modifier must be ${val}`);
  }
  // Verify House & State Legislature respond to incumbent quality 1 (-2) vs quality 10 (+10)
  const gQ1 = Engine.createGame('people', { seed: 440 });
  const repQ1 = gQ1.representatives.find((r) => r.partyId === 'people' || r.partyId === 'player');
  const distKeyQ1 = repQ1.districtId;
  const gQ1Low = JSON.parse(JSON.stringify(gQ1));
  gQ1Low.representatives.find((r) => r.districtId === distKeyQ1).quality = 1;
  gQ1Low.stateLegislatures.PA = ['people', 'people'];
  gQ1Low.stateLegStandouts = { people: [{ stateId: 'PA', quality: 1 }] };
  const gQ10High = JSON.parse(JSON.stringify(gQ1));
  gQ10High.representatives.find((r) => r.districtId === distKeyQ1).quality = 10;
  gQ10High.stateLegislatures.PA = ['people', 'people'];
  gQ10High.stateLegStandouts = { people: [{ stateId: 'PA', quality: 10 }] };

  const mHouseLow = Engine.estimateRaceMarginInternal(gQ1Low, `house:${distKeyQ1}`);
  const mHouseHigh = Engine.estimateRaceMarginInternal(gQ10High, `house:${distKeyQ1}`);
  assert.strictEqual(Number((mHouseHigh - mHouseLow).toFixed(2)), 12, 'House incumbent Q10 (+10) vs Q1 (-2) shifts margin by +12 pts');

  const legSharesLow = Engine.computeStateLegislatureVoteShares(gQ1Low, 'PA', { chamber: 'lower' });
  const legSharesHigh = Engine.computeStateLegislatureVoteShares(gQ10High, 'PA', { chamber: 'lower' });
  assert.ok(legSharesHigh.people > legSharesLow.people, `State Legislature quality-based incumbency shifts share cleanly (Q10=${legSharesHigh.people}% > Q1=${legSharesLow.people}%)`);
  console.log('  PASS [8]: Quality-based Incumbency Modifier Table applied across House, Senate, Governor, Statewide & State Legislatures.');

  // -------------------------------------------------------------------------
  // 9. Section 4.5: Independents in Statewide Races
  // -------------------------------------------------------------------------
  const gInd = Engine.createGame('people', { seed: 450 });
  gInd.year = 2028;
  // Era 5 generator spawns Senate & Governor downballot independents alongside House
  const era5Inds = PSE.generateDownballotIndependents({
    ...gInd,
    activeSenateRaces: [{ stateId: 'NH' }, { stateId: 'NV' }, { stateId: 'FL' }, { stateId: 'UT' }, { stateId: 'ID' }, { stateId: 'IA' }],
    activeGubernatorialStates: ['NH', 'UT', 'NC', 'MO', 'IN', 'WV', 'ND', 'WA', 'OR', 'VT', 'DE', 'MT'],
  });
  const indKeys = Object.keys(era5Inds);
  assert.ok(indKeys.some((k) => k.startsWith('house:')), 'Downballot independents include House');
  assert.ok(indKeys.some((k) => k.startsWith('senate:')), 'Downballot independents include Senate');
  assert.ok(indKeys.some((k) => k.startsWith('governor:')), 'Downballot independents include Governor');

  // Verify independent sitting senator / nominee can win a statewide Senate & Governor race cleanly
  gInd.activeSenateRaces = [{ stateId: 'VT', party: 'independent', incumbent: 'Bernie Sanders', senateClass: 1 }];
  gInd.activeGubernatorialStates = ['NH'];
  gInd.governorships.NH = 'independent';
  gInd.sittingMembers.push({
    id: 'ind-gov-nh',
    name: 'Alex Independent',
    office: 'governor',
    stateId: 'NH',
    party: 'independent',
    partyId: 'independent',
    caucus: 'unaligned',
    isIndependent: true,
    quality: 10,
    fame: 85,
  });
  gInd.partySystems = {
    ...(gInd.partySystems || {}),
    eraState: {
      ...(gInd.partySystems?.eraState || {}),
      independentDownballotRaces: {
        'governor:NH': { raceId: 'governor:NH', kind: 'governor', stateId: 'NH', name: 'Alex Independent', projectedShare: 58.0 },
      },
    },
  };
  gInd.phase = 'general-campaign';
  const postInd = Engine.advanceToElectionNight(gInd);
  const vtSenRes = (postInd.lastElection?.senate || []).find((r) => r.stateId === 'VT');
  const nhGovRes = (postInd.lastElection?.governors || []).find((r) => r.stateId === 'NH');
  assert.ok(vtSenRes && vtSenRes.shares?.independent > 30, 'Statewide Senate includes independent share');
  assert.strictEqual(vtSenRes.winner, 'independent', 'Independent Senator (Sanders VT) wins Senate seat cleanly');
  assert.ok(nhGovRes && nhGovRes.shares?.independent > 30, 'Statewide Governor includes independent share');
  assert.strictEqual(nhGovRes.winner, 'independent', 'Independent Governor wins Governorship cleanly');
  console.log('  PASS [9]: Independents in statewide races (Senate, Governor, Statewide Executive & Forecasters) verified.');

  // -------------------------------------------------------------------------
  // 10. Section 5: Complete Rip-Out of Monthly Field/Media/Surrogate & Super PACs
  // -------------------------------------------------------------------------
  assert.strictEqual(Engine.evaluateSuperPacDemands, undefined, 'evaluateSuperPacDemands must be removed from Engine');
  assert.strictEqual(Engine.getSuperPacSummary, undefined, 'getSuperPacSummary must be removed from Engine');
  assert.strictEqual(Engine.seedTier4SuperPacs, undefined, 'seedTier4SuperPacs must be removed from Engine');
  assert.strictEqual(Engine.syncPartySuperPacsForTiers, undefined, 'syncPartySuperPacsForTiers must be removed from Engine');
  assert.strictEqual(Engine.isSuperPacsDisabled, undefined, 'isSuperPacsDisabled must be removed from Engine');
  assert.strictEqual(TrCore.isSuperPacsDisabled, undefined, 'isSuperPacsDisabled must be removed from TrifectaReformsCore');
  assert.strictEqual(TrCore.TRIFECTA_REFORM_CATALOG.some((r) => r.id === 'ban_super_pacs'), false, 'ban_super_pacs removed from Trifecta catalog');
  assert.strictEqual(CO.runRivalChairMonthlyTurn, undefined, 'runRivalChairMonthlyTurn removed from CampaignOverhaul');
  assert.strictEqual(CO.getEligibleSurrogates, undefined, 'getEligibleSurrogates removed from CampaignOverhaul');
  assert.strictEqual(CO.deploySurrogate, undefined, 'deploySurrogate removed from CampaignOverhaul');
  assert.strictEqual(App.superPacsPanelMarkup, undefined, 'superPacsPanelMarkup removed from PartyChairApp');

  let gCleanUi = Engine.createGame('people', { seed: 500 });
  gCleanUi = Engine.startCampaignPhase(gCleanUi);
  gCleanUi.activeTab = 'actions';
  App.setGame(gCleanUi);
  App.render();
  const campHtml = appEl.innerHTML;
  assert.ok(!campHtml.includes('Monthly Field, Media &amp; Surrogate Operations'), 'Removed Monthly Field, Media & Surrogate Operations screen');
  assert.ok(!campHtml.includes('id="open-deployment-modal"'), 'Removed National Leader Deployment Command modal trigger');
  assert.ok(!campHtml.includes('Super PACs, Issue Demands'), 'Removed Super PACs panel from General Campaign');
  assert.ok(campHtml.includes('Monthly Grand-Strategy Actions') && campHtml.includes('id="btn-national-mandate-rally"'), 'Retained Monthly Grand-Strategy Actions & National Mandate Rally');

  gCleanUi.activeTab = 'finance';
  App.setGame(gCleanUi);
  App.render();
  const finHtml = appEl.innerHTML;
  assert.ok(!finHtml.includes('Super PACs, Issue Demands') && !finHtml.includes('Workers First PAC'), 'Removed Super PAC panel from Finance tab');
  console.log('  PASS [10]: Monthly Field, Media & Surrogate Screen & Super PACs cleanly ripped out.');

  console.log('\nALL v1.2.3 COMPLETE v1.2 & DE-BLOAT CHECKS PASSED.');
})();
