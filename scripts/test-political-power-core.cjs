#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function createHarness() {
  const lsMap = new Map();
  const sandbox = {
    window: {},
    document: { querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {} },
    localStorage: {
      getItem: (k) => (lsMap.has(String(k)) ? lsMap.get(String(k)) : null),
      setItem: (k, v) => { lsMap.set(String(k), String(v)); },
      removeItem: (k) => { lsMap.delete(String(k)); },
      clear: () => lsMap.clear(),
    },
    console,
    setTimeout,
    clearTimeout,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Infinity,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    Date,
    Set,
    Map,
    Uint8Array,
    TextEncoder,
    TextDecoder,
    Blob: globalThis.Blob,
    CompressionStream: globalThis.CompressionStream,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
    structuredClone: globalThis.structuredClone,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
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
    'campaign-overhaul.js',
    'save-migrations.js',
    'persistence-core.js',
    'custom-party-core.js',
    'faction-core.js',
    'off-cycle-interlude.js',
    'engine.js',
  ].forEach(loadScript);

  return { sandbox, Engine: sandbox.window.PartyChairEngine, PC: sandbox.window.PersistenceCore, lsMap };
}

(async () => {
  console.log('=== POLITICAL POWER CORE (v1.0.2) UNIT TEST SUITE ===');
  const { Engine, PC, lsMap } = createHarness();

  // 1. Version 1.0.2 checks
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.strictEqual(pkg.version, '1.0.2', 'package.json version must be 1.0.2');
  assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.0.2', 'Engine SAVE_KEY must be v1.0.2');
  assert.strictEqual(PC.SAVE_KEY, 'partyChairGame.save.v1.0.2', 'PersistenceCore SAVE_KEY must match v1.0.2');
  assert.ok(!html.includes('0.19.6.4'), 'index.html must not contain stale 0.19.6.4 cache tags');
  console.log('  PASS: Version 1.0.2 & SAVE_KEY synced across package.json, index.html, engine.js, persistence-core.js');

  // 2. Starting PP by tier
  assert.strictEqual(Engine.MAX_POLITICAL_POWER, 9999);
  assert.strictEqual(Engine.getStartingPoliticalPowerForTier(5), 500);
  assert.strictEqual(Engine.getStartingPoliticalPowerForTier(1), 50);
  assert.strictEqual(Engine.getStartingPoliticalPowerForTier(0), 5);

  const gDem = Engine.createGame('people', { seed: 101 });
  assert.strictEqual(gDem.version, '1.0.2');
  assert.strictEqual(Engine.getPoliticalPower(gDem, 'player'), 500, 'Tier 5 people starts at 500 PP');
  assert.strictEqual(Engine.getPoliticalPower(gDem, 'heritage'), 500, 'Tier 5 heritage starts at 500 PP');
  assert.strictEqual(Engine.getPoliticalPower(gDem, 'liberty'), 50, 'Tier 1 liberty starts at 50 PP');
  assert.strictEqual(Engine.getPoliticalPower(gDem, 'constitution'), 5, 'Tier 0 constitution starts at 5 PP');

  const gLib = Engine.createGame('liberty', { seed: 102 });
  assert.strictEqual(Engine.getPoliticalPower(gLib, 'player'), 50, 'Tier 1 liberty player starts at 50 PP');

  const gSoc = Engine.createGame('socialist', { seed: 103 });
  assert.strictEqual(Engine.getPoliticalPower(gSoc, 'player'), 5, 'Tier 0 socialist player starts at 5 PP');
  console.log('  PASS: Starting Political Power initialized by tier (T5=500, T1=50, T0=5)');

  // 3. Get / Add (cap 9,999) / Afford / Spend (floor 0) helpers
  let g = Engine.addPoliticalPower(gSoc, 90);
  assert.strictEqual(Engine.getPoliticalPower(g, 'player'), 95);
  assert.strictEqual(g.parties.socialist.politicalPower, 95);
  assert.strictEqual(g.politicalPower, 95);

  g = Engine.addPoliticalPower(g, 15000);
  assert.strictEqual(Engine.getPoliticalPower(g, 'player'), 9999, 'addPoliticalPower must clamp at 9999');

  assert.strictEqual(Engine.canAffordPoliticalPower(g, 9999), true);
  assert.strictEqual(Engine.canAffordPoliticalPower(g, 10000), false);

  g = Engine.spendPoliticalPower(g, 9990);
  assert.strictEqual(Engine.getPoliticalPower(g, 'player'), 9);

  const badAttempt = Engine.trySpendPoliticalPower(g, 25);
  assert.strictEqual(badAttempt.ok, false);
  assert.strictEqual(Engine.getPoliticalPower(badAttempt.game, 'player'), 9);

  g = Engine.spendPoliticalPower(g, 500);
  assert.strictEqual(Engine.getPoliticalPower(g, 'player'), 0, 'spendPoliticalPower must floor at 0');
  console.log('  PASS: get/add (cap 9999)/canAfford/spend (floor 0)/trySpendPoliticalPower verified');

  // 4. Save / Load & older-save migration defaults
  Engine.saveGame(Engine.setPoliticalPower(gLib, 245, 'player'));
  const reloaded = Engine.loadGame();
  assert.ok(reloaded, 'Saved v1.0.2 game loads cleanly');
  assert.strictEqual(Engine.getPoliticalPower(reloaded, 'player'), 245, 'PP persists through save/load');

  // Simulate older v19.3 save lacking politicalPower completely
  const legacySave = JSON.parse(JSON.stringify(gDem));
  legacySave.version = '0.19.6.4';
  delete legacySave.politicalPower;
  Object.values(legacySave.parties || {}).forEach((p) => { if (p) delete p.politicalPower; });
  lsMap.clear();
  lsMap.set('partyChairGame.save.v19.3', JSON.stringify(legacySave));
  const migrated = Engine.loadGame();
  assert.ok(migrated, 'Legacy v19.3 save without politicalPower loads cleanly');
  assert.strictEqual(migrated.version, '1.0.2');
  assert.strictEqual(Engine.getPoliticalPower(migrated, 'player'), 500, 'Migrated Tier 5 save defaults safely to 500 PP');
  console.log('  PASS: Save/load persistence and older save migration defaults verified');

  // 5. Cycle rollover verification
  let preRollover = Engine.setPoliticalPower(gLib, 137, 'player');
  preRollover.phase = 'complete';
  preRollover.lastElection = { year: 2028, type: 'presidential', nationalVote: { people: 48, heritage: 49, liberty: 3 } };
  const nextCycle = Engine.startNextCycle(preRollover);
  assert.strictEqual(nextCycle.year, 2030);
  assert.strictEqual(Engine.getPoliticalPower(nextCycle, 'player'), 137, 'Political Power must roll over cleanly across cycles');
  console.log('  PASS: Political Power rolls over identically across cycles');

  console.log('ALL POLITICAL POWER CORE TESTS PASSED!');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
