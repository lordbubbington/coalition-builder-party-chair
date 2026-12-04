'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function createHarness() {
  const lsMap = new Map();
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    WeakMap,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    Promise,
    Uint8Array,
    Int32Array,
    Float64Array,
    TextEncoder,
    TextDecoder,
    Blob: globalThis.Blob,
    CompressionStream: globalThis.CompressionStream,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
    structuredClone: globalThis.structuredClone,
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k),
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.global = sandbox;
  const ctx = vm.createContext(sandbox);

  const loadScript = (rel) => {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  };

  [
    'data.js',
    'factions-0.15.js',
    'scenario-2028.js',
    'issues-0.2.1.js',
    'maps-0.3.js',
    'state-house-data-0.5.js',
    'voter-model-0.5.js',
    'demographic-migration-data.js',
    'demographics-0.9.js',
    'political-trends-system.js',
    'v07-scaffolding.js',
    'party-systems-data.js',
    'party-systems-coalition.js',
    'party-systems-robots.js',
    'party-systems-engine.js',
    'ballot-access.js',
    'election-uncertainty.js',
    'candidate-vetting.js',
    'election-drift.js',
    'election-night-engine.js',
    'media-shocks-system.js',
    'campaign-overhaul.js',
    'redistricting-ballot-system.js',
    'coalition-politics-system.js',
    'faction-era-stability.js',
    'presidential-primaries.js',
    'voting-reforms-core.js',
    'trifecta-reforms-core.js',
    'save-migrations.js',
    'persistence-core.js',
    'custom-party-core.js',
    'faction-core.js',
    'political-power-income.js',
    'off-cycle-interlude.js',
    'engine.js',
  ].forEach(loadScript);

  return {
    sandbox,
    Engine: sandbox.window.PartyChairEngine,
    PSE: sandbox.window.PartySystemsEngine,
    PSD: sandbox.window.PartySystemsData,
    lsMap,
  };
}

console.log('=== EVOLUTION ENGINE (v1.1.0 / ee-1a-core) TEST SUITE ===');
const { Engine, PSE, PSD, lsMap } = createHarness();

// 1. Version 1.1.0 & Registry Verification
{
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.strictEqual(pkg.version, '1.1.0', 'package.json version must be 1.1.0');
  assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.1.0');
  assert.strictEqual(PSE.EVOLUTION_ENGINE_VERSION, '1.1.0');

  const enginesList = PSE.listRegisteredPartySystemEngines();
  assert(enginesList.includes(7), 'Party System 7 must be registered in PARTY_SYSTEM_ENGINES');
  const sys7 = PSE.getPartySystemEngine(7);
  assert.strictEqual(sys7.systemNumber, 7);

  const gopReg = PSE.get7thSystemFutureRegistry('heritage');
  const demReg = PSE.get7thSystemFutureRegistry('people');
  assert.strictEqual(gopReg.length, 7, 'Republican 7th System registry must contain 7 futures');
  assert.strictEqual(demReg.length, 7, 'Democratic 7th System registry must contain 7 futures');
  const gopSum = gopReg.reduce((s, f) => s + Number(f.weight || 0), 0);
  const demSum = demReg.reduce((s, f) => s + Number(f.weight || 0), 0);
  assert.strictEqual(gopSum, 100, 'Republican futures base weights must sum to 100');
  assert.strictEqual(demSum, 100, 'Democratic futures base weights must sum to 100');

  // Verify extensibility: registering future engine (System 8) & adding a future entry works without rewriting core
  let sys8HookCalled = false;
  PSE.registerPartySystemEngine(8, {
    name: 'Test 8th Party System',
    curve: { divergenceStartYear: 2040, midpointYear: 2048, endYear: 2056 },
    futures: {
      heritage: [{ id: 'ps8_gop_default', name: 'GOP 8', weight: 100 }],
      people: [{ id: 'ps8_dem_default', name: 'Dem 8', weight: 100 }],
    },
    onCycleStart: (g) => { sys8HookCalled = true; return g; },
  });
  assert(PSE.listRegisteredPartySystemEngines().includes(8), 'System 8 registered dynamically');
  let g8 = Engine.createGame('people', { seed: 8008 });
  const era8Meta = Object.values(PSD.ALL_ERAS_BY_ID || {}).find((e) => e.id !== 'era_07_baseline');
  g8 = PSE.transitionToPartySystem(g8, era8Meta, 2042);
  g8.phase = 'organizing';
  g8 = PSE.advanceEvolutionEngine(g8, { phase: 'organizing', year: 2042 });
  assert.strictEqual(sys8HookCalled, true, 'Registered System 8 engine lifecycle hook executes automatically');

  // Clean up test System 8 engine so later checks stay baseline-clean
  PSE.PARTY_SYSTEM_ENGINES.delete(8);
  console.log('  PASS [1]: Version 1.1.0 & extensible Party System / Future registries verified.');
}

// 2. Gradual Crescendo Intensity Curve & 2028 Campaign Divergence Start
{
  const preCamp = PSE.computeGradualCrescendoIntensity(2028, { phase: 'organizing', campaignActive: false, week: 0 });
  assert.strictEqual(preCamp.divergenceActive, false, '2028 organizing pre-campaign must not diverge yet');
  assert.strictEqual(preCamp.intensity, 0);

  const m1 = PSE.computeGradualCrescendoIntensity(2028, { phase: 'general-campaign', campaignActive: true, week: 1 });
  const m3 = PSE.computeGradualCrescendoIntensity(2028, { phase: 'general-campaign', campaignActive: true, week: 3 });
  const m5 = PSE.computeGradualCrescendoIntensity(2028, { phase: 'general-campaign', campaignActive: true, week: 5 });
  const y2030 = PSE.computeGradualCrescendoIntensity(2030, { phase: 'organizing' });
  const y2032 = PSE.computeGradualCrescendoIntensity(2032, { phase: 'organizing' });
  const y2034 = PSE.computeGradualCrescendoIntensity(2034, { phase: 'organizing' });
  const y2036 = PSE.computeGradualCrescendoIntensity(2036, { phase: 'organizing' });
  const y2040 = PSE.computeGradualCrescendoIntensity(2040, { phase: 'organizing' });
  const y2044 = PSE.computeGradualCrescendoIntensity(2044, { phase: 'organizing' });

  assert.strictEqual(m1.divergenceActive, true, '2028 Campaign Month 1 activates divergence');
  assert(m1.intensity > 0 && m1.intensity < 0.1, `Starts gently without sudden shock (got ${m1.intensity})`);
  assert(m1.intensity < m3.intensity && m3.intensity < m5.intensity, 'Builds smoothly across 2028 campaign months');
  assert(m5.intensity < y2030.intensity && y2030.intensity < y2032.intensity && y2032.intensity < y2034.intensity, 'Gradually builds momentum across early cycles');
  assert.strictEqual(y2036.intensity, 1.0, 'Crescendos to peak 1.0 at halfway point (2036)');
  assert(y2036.intensity > y2040.intensity && y2040.intensity >= y2044.intensity, 'Tapers smoothly in later half of era');

  // Verify live engine hook wires 2028 organizing -> 2028 campaign -> campaign months cleanly
  let gLive = Engine.createGame('people', { seed: 1101 });
  assert.strictEqual(gLive.partySystems.evolutionEngine.divergenceActive, false);
  assert.strictEqual(gLive.partySystems.evolutionEngine.intensity, 0);
  gLive = Engine.startCampaignPhase(gLive);
  const eeCamp = PSE.getEvolutionEngineState(gLive);
  assert.strictEqual(eeCamp.divergenceActive, true, 'startCampaignPhase activates 2028 Evolution Engine divergence');
  assert(eeCamp.intensity > 0 && eeCamp.intensity < 0.1, `2028 Campaign Month 1 starts smoothly (got ${eeCamp.intensity})`);
  const gWeek2 = Engine.advanceCampaignWeek(gLive);
  assert(gWeek2.partySystems.evolutionEngine.intensity > eeCamp.intensity, 'Advancing campaign months increases intensity');
  console.log('  PASS [2]: Smooth Gradual Crescendo Curve & 2028 campaign-phase divergence verified.');
}

// 3. Pre-Game GOP -> Dem Roll Order & Cross-Party Overrides
{
  const sys7 = PSE.getPartySystemEngine(7);

  // (a) Incumbency Hurts 100% joint lock + never standalone for Dem
  const jointCheck = sys7.rollFutures({ seed: 1 }, { forceGopFuture: 'gop_incumbency_hurts', demRollOverride: 0.0 });
  assert.strictEqual(jointCheck.gopFutureId, 'gop_incumbency_hurts');
  assert.strictEqual(jointCheck.demFutureId, 'dem_incumbency_hurts', 'GOP Incumbency Hurts must force Dem Incumbency Hurts at 100%');
  assert.strictEqual(jointCheck.demOverrideApplied, 'incumbency_hurts_joint');

  const demOnlyLow = sys7.rollFutures({ seed: 2 }, { forceGopFuture: 'gop_refuse_to_change', demRollOverride: 0.999 });
  assert.notStrictEqual(demOnlyLow.demFutureId, 'dem_incumbency_hurts', 'Incumbency Hurts cannot trigger standalone for Democrats');

  // (b) Republicans Fracture -> 80% weight override for The Democrats Break
  const gopFracEntry = sys7.getFutureEntry('heritage', 'gop_fracture');
  const overrideRes = PSE.resolveCrossPartyWeightOverrides(gopFracEntry, sys7.futures.people);
  const breakEntry = overrideRes.effectiveEntries.find((e) => e.id === 'dem_the_democrats_break');
  const totalOverriddenWeight = overrideRes.effectiveEntries.reduce((s, e) => s + Number(e.effectiveWeight || 0), 0);
  assert.strictEqual(breakEntry.effectiveWeight, 80, 'GOP Fracture must set The Democrats Break weight to 80');
  assert(Math.abs(totalOverriddenWeight - 100) < 1e-6, `Overridden Dem weights must sum to 100 (got ${totalOverriddenWeight})`);

  const fracRoll75 = sys7.rollFutures({ seed: 3 }, { forceGopFuture: 'gop_fracture', demRollOverride: 0.75 });
  assert.strictEqual(fracRoll75.demOverrideApplied, 'gop_fracture_80pct');
  const fracBreakHit = sys7.rollFutures({ seed: 4 }, { forceGopFuture: 'gop_fracture', demRollOverride: 0.25 });
  assert.strictEqual(fracBreakHit.demFutureId, 'dem_the_democrats_break', 'The Democrats Break must trigger under overridden 80% bracket');
  console.log('  PASS [3]: GOP-first -> Dem-second roll order and cross-party dependency overrides verified.');
}

// 4. Republican No Control (10% fallback) Steps Back
{
  const gNoCtrl = Engine.createGame('people', { seed: 555 });
  const sys7 = PSE.getPartySystemEngine(7);
  gNoCtrl.partySystems.evolutionEngine.systems[7] = sys7.rollFutures(gNoCtrl, { forceGopFuture: 'gop_no_control', demRollOverride: 0.30 });
  assert.strictEqual(gNoCtrl.partySystems.evolutionEngine.systems[7].gopFutureId, 'gop_no_control');
  assert.strictEqual(gNoCtrl.partySystems.evolutionEngine.systems[7].gopEngineControlled, false);
  assert.strictEqual(PSE.isGopEvolutionControlled(gNoCtrl), false, 'isGopEvolutionControlled must return false under No Control');

  // Advancing campaign leaves GOP state under normal game mechanics (zero forced overrides)
  const treasBefore = gNoCtrl.organizations.heritage.treasury;
  const gAfterCamp = Engine.startCampaignPhase(gNoCtrl);
  assert.strictEqual(PSE.isGopEvolutionControlled(gAfterCamp), false);
  assert.ok(gAfterCamp.organizations.heritage.treasury >= treasBefore, 'No Control lets standard campaign mechanics run normally');
  console.log('  PASS [4]: Republican No Control (10% fallback) cleanly steps back.');
}

// 5. Save/Load Persistence & Legacy Migration
{
  let gSave = Engine.createGame('people', { seed: 9191 });
  gSave = Engine.startCampaignPhase(gSave);
  gSave.partySystems.evolutionEngine.systems[7].flags.customFlagCheck = true;
  const rolledGop = gSave.partySystems.evolutionEngine.systems[7].gopFutureId;
  const rolledDem = gSave.partySystems.evolutionEngine.systems[7].demFutureId;
  const savedIntensity = gSave.partySystems.evolutionEngine.intensity;

  Engine.saveGame(gSave);
  const reloaded = Engine.loadGame();
  assert.ok(reloaded && reloaded.partySystems?.evolutionEngine, 'Saved Evolution Engine state loads cleanly');
  assert.strictEqual(reloaded.version, '1.1.0');
  assert.strictEqual(reloaded.partySystems.evolutionEngine.systems[7].gopFutureId, rolledGop, 'Rolled GOP future persists across save/load');
  assert.strictEqual(reloaded.partySystems.evolutionEngine.systems[7].demFutureId, rolledDem, 'Rolled Dem future persists across save/load');
  assert.strictEqual(reloaded.partySystems.evolutionEngine.systems[7].flags.customFlagCheck, true, 'Runtime flags persist across save/load');
  assert.strictEqual(reloaded.partySystems.evolutionEngine.intensity, savedIntensity, 'Curve intensity persists across save/load');

  // Legacy v1.0.3 save without evolutionEngine migrates cleanly
  const legacy = JSON.parse(JSON.stringify(gSave));
  legacy.version = '1.0.3';
  delete legacy.partySystems.evolutionEngine;
  lsMap.clear();
  lsMap.set('partyChairGame.save.v1.0.3', JSON.stringify(legacy));
  const migrated = Engine.loadGame();
  assert.ok(migrated.partySystems?.evolutionEngine?.systems?.[7]?.gopFutureId, 'Legacy v1.0.3 save backfills 7th System evolutionEngine');
  assert.strictEqual(migrated.version, '1.1.0');
  console.log('  PASS [5]: Save/load persistence and legacy v1.0.3 migration verified.');
}

console.log('ALL EVOLUTION ENGINE CORE (ee-1a-core) TESTS PASSED!');
