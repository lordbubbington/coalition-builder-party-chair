/**
 * Verification Suite for CB:PC v1.2.5:
 *  1. Version bump to 1.2.5 across package.json, index.html, engine.js, persistence-core.js, app.js
 *  2. 5-Step Monthly Campaign Phase with NEW Step 3 (Low-Happiness Faction Management)
 *     - Stable state ("All party factions stable" + Continue to Step 4)
 *     - Flagged state (Happiness, Friction, Bolt Risk, Misery cycles, Tier 4+ -50% Repair Penalty indicator)
 *     - Targeted concessions (with -50% penalty & zero-sum opposing wing backlash) vs Hold Firm
 *     - Shifted Step 4 (Candidate Investment) and Step 5 (Reworked Campaign Actions + Month Advance)
 *  3. Low-Happiness Faction Bolt Mechanics:
 *     - Hard Bolt Floor (<= 20 Happiness -> guaranteed bolt, no RNG escape; direct jump to close Tier 4+ rival or Free Agent)
 *     - Escalating Bolt Curve (21-40 Happiness: 15% at 40H -> 65% at 25H, 2x with closer Tier 4+ rival)
 *     - 2-Cycle Misery Cap (2 consecutive cycles < 35 Happiness -> guaranteed bolt, persisted across save/load)
 *  4. Curbing Major-Party Repair Spam Against Tier 4+ Challengers:
 *     - Tier 4+ Credible Alternative Repair Penalty (-50% Healing)
 *     - Passive "Viable Challenger" Drain (-5 to -8 Happiness & +5 Friction/cycle)
 *     - Zero-Sum Repair Between Competing Wings (Step 3, Unity Summit, Ultimatums)
 *     - Cap AI Major-Party Repair Spam (at most 1 repair/summit action per cycle)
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
  console.log('=== CB:PC v1.2.5 CAMPAIGN STEP 3, BOLT CURVES & TIER 4+ REPAIR BALANCE TESTS ===');
  const { ctx, appEl } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 15));
  }
  const Engine = ctx.window.PartyChairEngine;
  const App = ctx.window.PartyChairApp;
  const CO = ctx.window.CampaignOverhaul;
  const Robots = ctx.window.PartySystemsRobots;
  assert(Engine && App && CO && Robots, 'Harness loaded Engine, App, CampaignOverhaul, and PartySystemsRobots');

  // -------------------------------------------------------------------------
  // 1. Version Bump Verification (1.2.5)
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(['1.2.5', '1.2.5.1', '1.2.6', '1.2.6.1', '1.2.6.2', '1.2.6.3', '1.2.6.4', '1.2.7'].includes(pkg.version), 'package.json version is 1.2.5+');
  assert(((htmlRaw.includes('?v=1.2.7') || htmlRaw.includes('?v=1.2.6')) || htmlRaw.includes('?v=1.2.5.1') || htmlRaw.includes('?v=1.2.5')) && !htmlRaw.includes('?v=1.2.4'), 'index.html cache-busters updated to 1.2.5+');
  let g = Engine.createGame('people', { seed: 202850 });
  assert.ok(['1.2.5', '1.2.5.1', '1.2.6', '1.2.6.1', '1.2.6.2', '1.2.6.3', '1.2.6.4', '1.2.7'].includes(g.version), 'New game state version is 1.2.5+');
  console.log('  PASS [1]: Version bump to 1.2.5 verified across metadata, assets, and game state.');

  // -------------------------------------------------------------------------
  // 2. 5-Step Campaign Phase & New Step 3 (Low-Happiness Faction Management)
  // -------------------------------------------------------------------------
  assert.strictEqual(CO.CAMPAIGN_STEP_DEFS.length, 5, 'Campaign Phase has 5 sequential steps');
  assert.strictEqual(CO.CAMPAIGN_STEP_DEFS[2].id, 'low-happiness-factions', 'Step 3 is Low-Happiness Faction Management');
  assert.strictEqual(CO.CAMPAIGN_STEP_DEFS[3].id, 'candidate-investment', 'Step 4 is Candidate Investment');
  assert.strictEqual(CO.CAMPAIGN_STEP_DEFS[4].id, 'reworked-actions', 'Step 5 is Campaign Actions');

  g.primariesResolved = true;
  g = Engine.takeAction(g, 'start-campaign', {});
  assert.strictEqual(g.campaign.step, 1, 'Campaign starts at Step 1 of 5');
  g = Engine.takeAction(g, 'set-campaign-step', { step: 3 });
  assert.strictEqual(g.campaign.step, 3, 'Can navigate to Step 3');
  g = Engine.takeAction(g, 'set-campaign-step', { step: 5 });
  assert.strictEqual(g.campaign.step, 5, 'Can navigate to Step 5');
  assert.strictEqual(Engine.takeAction(g, 'set-campaign-step', { step: 99 }).campaign.step, 5, 'Campaign step clamps at 5');

  // Step 3 Stable State (all party factions healthy)
  let gStable = Engine.createGame('people', { seed: 202851 });
  gStable.primariesResolved = true;
  gStable.factions.forEach((f) => {
    if (f.partyId === 'people') {
      f.happiness = 72;
      f.frictionIndex = 5;
      f.consecutiveLowHappinessCycles = 0;
      f.chronicLowTurns = 0;
      gStable.factionHappiness[f.id] = 72;
      gStable.factionStandings[f.id] = 72;
    }
  });
  gStable = Engine.takeAction(gStable, 'start-campaign', {});
  gStable = Engine.takeAction(gStable, 'set-campaign-step', { step: 3 });
  App.setGame(gStable);
  App.render();
  assert(appEl.innerHTML.includes('All party factions stable'), 'Step 3 renders clean stable state when no factions are low-happiness');
  assert(appEl.innerHTML.includes('id="btn-step3-continue-step4"'), 'Step 3 stable state renders immediate continue button to Step 4');

  // Step 3 Flagged State with Tier 4+ rival pull & concessions vs Hold Firm
  let gFlag = Engine.createGame('people', { seed: 202852 });
  gFlag.primariesResolved = true;
  gFlag.treasury = 50;
  gFlag.partyTiers = { ...(gFlag.partyTiers || {}), socialist: 4 };
  const bernie = gFlag.factions.find((f) => f.id === 'dem_bernie_bros');
  const blueDog = gFlag.factions.find((f) => f.id === 'dem_blue_dog');
  assert(bernie && blueDog, 'Found opposing Democratic wings (dem_bernie_bros and dem_blue_dog)');
  bernie.happiness = 34;
  bernie.frictionIndex = 45;
  bernie.consecutiveLowHappinessCycles = 1;
  gFlag.factionHappiness[bernie.id] = 34;
  gFlag.factionStandings[bernie.id] = 34;
  blueDog.happiness = 68;
  blueDog.frictionIndex = 10;
  gFlag.factionHappiness[blueDog.id] = 68;
  gFlag.factionStandings[blueDog.id] = 68;

  gFlag = Engine.takeAction(gFlag, 'start-campaign', {});
  gFlag = Engine.takeAction(gFlag, 'set-campaign-step', { step: 3 });
  App.setGame(gFlag);
  App.render();
  const s3Html = appEl.innerHTML;
  assert(s3Html.includes('Low-Happiness Faction Management'), 'Step 3 renders Low-Happiness Faction Management heading');
  assert(s3Html.includes('Bernie Bros'), 'Step 3 surfaces flagged low-happiness faction');
  assert(s3Html.includes('-50% Repair Penalty'), 'Step 3 displays Tier 4+ rival pull -50% repair penalty indicator');
  assert(s3Html.includes('Misery: 1/2 cycles'), 'Step 3 displays consecutive low-happiness cycles');

  // Execute Funding Concession in Step 3: +14 raw -> +7 effective due to Tier 4+ socialist rival, plus zero-sum backlash on Blue Dogs!
  const beforeBlueDogH = gFlag.factionHappiness[blueDog.id];
  const beforeBlueDogF = gFlag.factions.find((f) => f.id === blueDog.id).frictionIndex;
  const gAfterConcession = Engine.takeAction(gFlag, 'campaign-step3-faction-action', { factionId: bernie.id, mode: 'funding-concession' });
  const afterBernieH = gAfterConcession.factionHappiness[bernie.id];
  const afterBlueDogH = gAfterConcession.factionHappiness[blueDog.id];
  const afterBlueDogF = gAfterConcession.factions.find((f) => f.id === blueDog.id).frictionIndex;
  assert.strictEqual(afterBernieH, 41, `Funding Concession cut by 50% due to Tier 4+ rival (34 + 7 = 41, got ${afterBernieH})`);
  assert(afterBlueDogH < beforeBlueDogH, `Opposing wing Blue Dogs lost Happiness (${beforeBlueDogH} -> ${afterBlueDogH})`);
  assert(afterBlueDogF > beforeBlueDogF, `Opposing wing Blue Dogs gained Friction (${beforeBlueDogF} -> ${afterBlueDogF})`);

  // Hold Firm causes no backlash on opposing wings and adds +5 friction to target
  const gAfterHold = Engine.takeAction(gFlag, 'campaign-step3-faction-action', { factionId: bernie.id, mode: 'hold-firm' });
  assert.strictEqual(gAfterHold.factionHappiness[blueDog.id], beforeBlueDogH, 'Hold Firm causes zero Happiness backlash on opposing wings');
  assert.strictEqual(gAfterHold.factions.find((f) => f.id === bernie.id).frictionIndex, 50, 'Hold Firm adds +5 Friction');

  // Step 4 (Candidate Investment) & Step 5 (Reworked Campaign Actions + Month Advance)
  const gStep4 = Engine.takeAction(gFlag, 'set-campaign-step', { step: 4 });
  App.setGame(gStep4);
  App.render();
  assert(appEl.innerHTML.includes('Step 4 of 5 · Candidate Budget Triage'), 'Step 4 houses Candidate Investment');
  assert(appEl.innerHTML.includes('Candidates Requesting Money'), 'Step 4 keeps Candidates Requesting Money button');
  assert(!appEl.innerHTML.includes('id="advance-campaign-week"'), 'Advance Month button is NOT on Step 4');

  const gStep5 = Engine.takeAction(gStep4, 'set-campaign-step', { step: 5 });
  App.setGame(gStep5);
  App.render();
  assert(appEl.innerHTML.includes('Step 5 of 5 · Core National & Local Operations'), 'Step 5 houses Reworked Campaign Actions');
  assert(appEl.innerHTML.includes('id="advance-campaign-week"'), 'Step 5 renders Advance Month button');
  const gMonth2 = Engine.takeAction(gStep5, 'advance-campaign-week', {});
  assert.strictEqual(gMonth2.campaign.week, 2, 'Completing Step 5 advances to Month 2');
  assert.strictEqual(gMonth2.campaign.step, 1, 'Advancing month resets campaign step back to 1');
  console.log('  PASS [2]: 5-Step Campaign Phase & Step 3 Low-Happiness Faction Management verified.');

  // -------------------------------------------------------------------------
  // 3. Low-Happiness Faction Bolt Mechanics (Hard Floor, Curve, 2x Rival, 2-Cycle Cap)
  // -------------------------------------------------------------------------
  // 3a. Escalating Bolt Curve math (no Tier 4+ rival vs closer Tier 4+ rival)
  let gCurve = Engine.createGame('people', { seed: 202853 });
  gCurve.partyTiers = { ...(gCurve.partyTiers || {}), green: 1, socialist: 1, liberty: 1, constitution: 1 };
  const testFac = gCurve.factions.find((f) => f.id === 'dem_bernie_bros');
  testFac.consecutiveLowHappinessCycles = 0;
  testFac.chronicLowTurns = 0;

  const p40 = Engine.computeFactionBoltProbability(gCurve, testFac, 40);
  const p25 = Engine.computeFactionBoltProbability(gCurve, testFac, 25);
  const p20 = Engine.computeFactionBoltProbability(gCurve, testFac, 20);
  assert.strictEqual(p40.probability, 0.15, `At 40H without Tier 4+ rival, bolt prob is 15% (got ${p40.probability})`);
  assert.strictEqual(p25.probability, 0.65, `At 25H without Tier 4+ rival, bolt prob is 65% (got ${p25.probability})`);
  assert.strictEqual(p20.probability, 1.0, 'At <= 20H, Hard Bolt Floor gives 100% autoBolt');
  assert.strictEqual(p20.autoBolt, true, 'At <= 20H, autoBolt is true');

  // With Tier 4+ socialist rival closer -> 2x multiplier
  gCurve.partyTiers.socialist = 4;
  const p40Rival = Engine.computeFactionBoltProbability(gCurve, testFac, 40);
  const p25Rival = Engine.computeFactionBoltProbability(gCurve, testFac, 25);
  assert.strictEqual(p40Rival.hasCloserTier4Rival, true, 'Tier 4 socialist rival is ideologically closer to dem_bernie_bros');
  assert.strictEqual(p40Rival.probability, 0.30, `2x bolt curve at 40H with closer Tier 4+ rival = 30% (got ${p40Rival.probability})`);
  assert.strictEqual(p25Rival.probability, 1.0, `2x bolt curve at 25H with closer Tier 4+ rival caps at 100% (got ${p25Rival.probability})`);

  // 3b. Hard Bolt Floor (<= 20H) forces automatic bolt with no RNG escape & jumps directly to close Tier 4+ rival
  let gFloor = Engine.createGame('people', { seed: 202854 });
  gFloor.partyTiers = { ...(gFloor.partyTiers || {}), socialist: 4 };
  const floorFac = gFloor.factions.find((f) => f.id === 'dem_bernie_bros');
  floorFac.happiness = 18;
  gFloor.factionHappiness[floorFac.id] = 18;
  gFloor.factionStandings[floorFac.id] = 18;
  gFloor = Engine.evaluateFactionFriction(gFloor, { rng: () => 0.9999 });
  assert.strictEqual(gFloor.factions.find((f) => f.id === 'dem_bernie_bros').partyId, 'socialist', 'Hard Bolt Floor (<=20H) auto-bolts with no RNG escape and jumps directly to close Tier 4+ rival');

  // Hard Bolt Floor without Tier 4+ rival -> bolts to Free Agent ('unaffiliated')
  let gFloorFree = Engine.createGame('people', { seed: 202855 });
  gFloorFree.partyTiers = { ...(gFloorFree.partyTiers || {}), green: 1, socialist: 1, liberty: 1, constitution: 1 };
  const floorFac2 = gFloorFree.factions.find((f) => f.id === 'dem_bernie_bros');
  floorFac2.happiness = 19;
  gFloorFree.factionHappiness[floorFac2.id] = 19;
  gFloorFree.factionStandings[floorFac2.id] = 19;
  gFloorFree = Engine.evaluateFactionFriction(gFloorFree, { rng: () => 0.9999 });
  assert.strictEqual(gFloorFree.factions.find((f) => f.id === 'dem_bernie_bros').partyId, 'unaffiliated', 'Hard Bolt Floor without close Tier 4+ rival bolts to Free Agent');

  // 3c. 2-Cycle Misery Cap (< 35 Happiness for 2 consecutive cycles -> forced bolt regardless of RNG) + Save/Load persistence
  let gMisery = Engine.createGame('people', { seed: 202856 });
  gMisery.partyTiers = { ...(gMisery.partyTiers || {}), green: 1, socialist: 1, liberty: 1, constitution: 1 };
  const misFac = gMisery.factions.find((f) => f.id === 'dem_blue_dog');
  misFac.happiness = 32;
  misFac.frictionIndex = 0;
  misFac.consecutiveLowHappinessCycles = 0;
  gMisery.factionHappiness[misFac.id] = 32;
  gMisery.factionStandings[misFac.id] = 32;
  // Cycle 1 (< 35H, rng=0.9999 avoids probabilistic curve)
  gMisery = Engine.evaluateFactionFriction(gMisery, { rng: () => 0.9999 });
  const misAfter1 = gMisery.factions.find((f) => f.id === 'dem_blue_dog');
  assert.strictEqual(misAfter1.partyId, 'people', 'Survives Cycle 1 at <35H when roll escapes');
  assert.strictEqual(misAfter1.consecutiveLowHappinessCycles, 1, 'Tracks 1 consecutive low-happiness cycle');
  // Verify save/load roundtrip preserves consecutiveLowHappinessCycles
  const serialized = JSON.stringify(gMisery);
  const reloaded = JSON.parse(serialized);
  assert.strictEqual(reloaded.factions.find((f) => f.id === 'dem_blue_dog').consecutiveLowHappinessCycles, 1, 'consecutiveLowHappinessCycles persists cleanly in save state');
  // Cycle 2 (< 35H, rng=0.9999) -> 2-Cycle Misery Cap forces automatic bolt!
  reloaded.factionHappiness[misFac.id] = 31;
  reloaded.factions.find((f) => f.id === 'dem_blue_dog').happiness = 31;
  const gMisery2 = Engine.evaluateFactionFriction(reloaded, { rng: () => 0.9999 });
  const misAfter2Pid = gMisery2.factions.find((f) => f.id === 'dem_blue_dog').partyId;
  assert.notStrictEqual(misAfter2Pid, 'people', '2-Cycle Misery Cap forces automatic bolt out of parent party on 2nd consecutive cycle < 35H regardless of rolls');
  assert(['unaffiliated', 'heritage'].includes(misAfter2Pid), `Bolted Blue Dogs became Free Agent or jumped to close Tier 4+ rival (got ${misAfter2Pid})`);
  console.log('  PASS [3]: Hard Bolt Floor, Escalating Bolt Curve (2x w/ Tier 4+ rival), Direct Jump, & 2-Cycle Misery Cap verified.');

  // -------------------------------------------------------------------------
  // 4. Curb Major-Party Repair Spam Against Tier 4+ Challengers
  // -------------------------------------------------------------------------
  // 4a. Passive "Viable Challenger" Drain (-5 to -8 Happiness, +5 Friction)
  let gDrainBase = Engine.createGame('people', { seed: 202857 });
  let gDrainRival = Engine.createGame('people', { seed: 202857 });
  gDrainBase.partyTiers = { ...(gDrainBase.partyTiers || {}), socialist: 1, green: 1 };
  gDrainRival.partyTiers = { ...(gDrainRival.partyTiers || {}), socialist: 4, green: 1 };
  const fBase = gDrainBase.factions.find((f) => f.id === 'dem_bernie_bros');
  const fRival = gDrainRival.factions.find((f) => f.id === 'dem_bernie_bros');
  fBase.happiness = 60; fBase.frictionIndex = 25; gDrainBase.factionHappiness[fBase.id] = 60;
  fRival.happiness = 60; fRival.frictionIndex = 25; gDrainRival.factionHappiness[fRival.id] = 60;
  gDrainBase = Engine.evaluateFactionFriction(gDrainBase, { rng: () => 0.9999 });
  gDrainRival = Engine.evaluateFactionFriction(gDrainRival, { rng: () => 0.9999 });
  const hDiff = gDrainBase.factionHappiness['dem_bernie_bros'] - gDrainRival.factionHappiness['dem_bernie_bros'];
  const fDiff = gDrainRival.factions.find((f) => f.id === 'dem_bernie_bros').frictionIndex - gDrainBase.factions.find((f) => f.id === 'dem_bernie_bros').frictionIndex;
  assert(hDiff >= 5 && hDiff <= 10, `Passive Viable Challenger drain reduced Happiness by 5-8+ pts (diff=${hDiff})`);
  assert(fDiff >= 5, `Passive Viable Challenger drain added +5 Friction (diff=${fDiff})`);

  // 4b. Coalition Unity Summit applies -50% penalty & zero-sum backlash
  let gSummit = Engine.createGame('people', { seed: 202858 });
  gSummit.primariesResolved = true;
  gSummit.partyTiers = { ...(gSummit.partyTiers || {}), socialist: 4 };
  gSummit = Engine.takeAction(gSummit, 'start-campaign', {});
  const sBernie = gSummit.factions.find((f) => f.id === 'dem_bernie_bros');
  const sBlue = gSummit.factions.find((f) => f.id === 'dem_blue_dog');
  sBernie.happiness = 50; gSummit.factionHappiness[sBernie.id] = 50; gSummit.factionStandings[sBernie.id] = 50;
  sBlue.happiness = 65; sBlue.frictionIndex = 10; gSummit.factionHappiness[sBlue.id] = 65; gSummit.factionStandings[sBlue.id] = 65;
  const gSummitAfter = Engine.takeAction(gSummit, 'campaign-coalition-unity-summit', { factionA: sBernie.id, factionB: sBernie.id });
  assert.strictEqual(gSummitAfter.factionHappiness[sBernie.id], 52.5, `Coalition Unity Summit gain cut 50% (+5 -> +2.5) due to Tier 4+ rival (got ${gSummitAfter.factionHappiness[sBernie.id]})`);
  assert(gSummitAfter.factionHappiness[sBlue.id] < 65, 'Coalition Unity Summit triggers zero-sum Happiness loss on opposing wing');
  assert(gSummitAfter.factions.find((f) => f.id === sBlue.id).frictionIndex > 10, 'Coalition Unity Summit triggers zero-sum Friction gain on opposing wing');

  // 4c. Cap AI Major-Party Repair Spam to at most 1 repair action per cycle
  let gAiCap = Engine.createGame('people', { seed: 202859 });
  gAiCap.partyTiers = { ...(gAiCap.partyTiers || {}), liberty: 4 };
  if (gAiCap.parties?.heritage) {
    gAiCap.parties.heritage.treasury = 100;
    gAiCap.parties.heritage.repairSummitsUsedThisCycle = 0;
  }
  if (gAiCap.organizations?.heritage) {
    gAiCap.organizations.heritage.treasury = 100;
    gAiCap.organizations.heritage.repairSummitsUsedThisCycle = 0;
  }
  const gopWing1 = gAiCap.factions.find((f) => f.id === 'gop_western_mavericks');
  const gopWing2 = gAiCap.factions.find((f) => f.id === 'gop_suburban_moderates');
  gopWing1.happiness = 30; gAiCap.factionHappiness[gopWing1.id] = 30;
  gopWing2.happiness = 32; gAiCap.factionHappiness[gopWing2.id] = 32;

  const r1 = Robots.evaluateRivalChairUltimatumResponse(gAiCap, gopWing1, 'heritage');
  assert.strictEqual(r1.action, 'appease', 'AI major party can perform its 1st repair action in a cycle');
  assert.strictEqual(r1.penalized, true, 'AI major party repair suffers -50% penalty against closer Tier 4+ Libertarian Party');
  assert.strictEqual(r1.effectiveGain, 9, `AI major party repair gain cut 50% (+18 -> +9, got ${r1.effectiveGain})`);

  const r2 = Robots.evaluateRivalChairUltimatumResponse(gAiCap, gopWing2, 'heritage');
  assert.strictEqual(r2.action, 'refuse', 'AI major party is capped at 1 repair action per cycle');
  assert.strictEqual(r2.reason, 'major_party_repair_cap_reached', 'Second AI major-party repair in same cycle returns cap reason');
  console.log('  PASS [4]: Tier 4+ -50% repair penalty, passive viable challenger drain, zero-sum wing backlash, and AI 1/cycle repair cap verified.');

  console.log('\nALL v1.2.5 TESTS PASSED!');
})().catch((err) => {
  console.error('v1.2.5 TEST FAILED:', err);
  process.exit(1);
});
