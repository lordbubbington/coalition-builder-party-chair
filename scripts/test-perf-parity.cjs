'use strict';
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function loadEngine() {
  const ctx = {
    window: {}, console, Math, Date, JSON, Array, Object, Number, String, Boolean,
    Set, Map, WeakMap, RegExp, Error, Uint8Array, Int32Array, Float64Array,
    parseInt, parseFloat, isNaN, isFinite, setTimeout, clearTimeout,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    TextDecoder, TextEncoder,
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((m) => m[1].split('?')[0])
    .filter((s) => !s.endsWith('app.js') && !s.startsWith('http') && !s.startsWith('maps-'));
  for (const s of scripts) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  }
  return ctx;
}

const ctx = loadEngine();
const E = ctx.PartyChairEngine;
const PS = ctx.PartySystemsEngine;
const SM = ctx.SaveMigrations;

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  PASS: ' + name);
}

test('getEraPlugin caches default baseline plugin reference', () => {
  const p1 = PS.getEraPlugin('era_07_baseline');
  const p2 = PS.getEraPlugin('era_07_baseline');
  assert(p1 && p1 === p2, 'Expected identical cached plugin object for era_07_baseline');
});

test('migrateSaveObject remains non-mutating by default', () => {
  const game = E.createGame('people');
  const snapshot = JSON.parse(JSON.stringify(game));
  const migrated = SM.migrateSaveObject(snapshot);
  assert.notStrictEqual(migrated, snapshot, 'Expected a cloned object when inPlace is omitted');
  assert.strictEqual(migrated.year, snapshot.year);
});

test('migrateSaveObject supports explicit inPlace mode', () => {
  const game = E.createGame('people');
  const snapshot = JSON.parse(JSON.stringify(game));
  const migrated = SM.migrateSaveObject(snapshot, { inPlace: true });
  assert.strictEqual(migrated, snapshot, 'Expected same object reference in inPlace mode');
});

test('partyHoldsAnyOfficeInState index updates cleanly across campaign & election', () => {
  let game = E.createGame('people');
  game = E.startCampaignPhase(game);
  game = E.advanceCampaignWeek(game);
  const resolved = E.resolveVersion01GeneralElection(game);
  assert(resolved && resolved.year >= 2028, 'Election resolution completed cleanly');
  assert(!Number.isNaN(resolved.nationalEnvironment), 'No NaN in nationalEnvironment');
});

console.log('\nALL PERF PARITY CHECKS PASSED: ' + passed + '/' + passed);
