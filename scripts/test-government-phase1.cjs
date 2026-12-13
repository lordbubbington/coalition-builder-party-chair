const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const listeners = [];
const context = vm.createContext({
  console, atob, btoa, Blob, Response, DecompressionStream, setTimeout, clearTimeout,
  document: {
    addEventListener(type, cb) { if (type === 'click') listeners.push(cb); },
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
  },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
});
context.window = context;
for (const [, file] of read('index.html').matchAll(/<script src="([\w.-]+\.js)/g)) {
  if (file === 'app.js') break;
  vm.runInContext(read(file), context, { filename: file });
}
const engine = context.PartyChairEngine;
const phase = context.OffCycleInterludeSystem;
assert.equal(engine.lawsCatalog, context.LawsCatalog);
const game = engine.createGame({ baseTemplateId: 'people' });
const { conditions, statuteBook } = game.government;
const meters = engine.getConditionMeters;
assert.equal(Object.keys(meters(game)).length, 6);
assert.equal(Object.keys(conditions.local).length, 50);
for (const id of Object.keys(conditions.local)) {
  assert.equal(Object.keys(meters(game, id)).length, 5);
  const expected = [
    ...(id === 'AK' ? ['ranked_ballots'] : []),
    ...(['ME', 'NE'].includes(id) ? ['presidentialEvRule_district_split'] : []),
    ...(game.npvicStates.includes(id) ? ['npvic'] : []),
  ];
  assert.deepEqual(Array.from(statuteBook.states[id], e => e.id).sort(), expected.sort());
  assert.ok(!('federalDebt' in meters(game, id)));
}
const federal = conditions.federal;
for (const key of Object.keys(conditions.local.VA)) {
  federal[key] = 80;
  conditions.local.VA[key] = 40;
  assert.equal(meters(game, 'VA')[key], 60);
  assert.notEqual(conditions.local.PA[key], 40);
}
assert.equal(engine.canAffordFederalDebtChange(game, 50), true);
assert.equal(engine.canAffordFederalDebtChange(game, 51), false);
federal.federalDebt = 100;
assert.equal(engine.canAffordFederalDebtChange(game, -1), true);
assert.equal(engine.canAffordFederalDebtChange(game, 1), false);
assert.equal(meters(game).economy, 65);
assert.equal(meters(game, 'VA').economy, 52.5);
assert.equal(federal.economy, 80);
conditions.local.VA.environment = -10;
federal.environment = 110;
assert.equal(meters(game, 'VA').environment, 50);

const statute = { id: 'fixture', tier: 'bold', passageCycle: game.year - 2, rampProgress: 1 };
statuteBook.federal.push(statute);
statuteBook.states.VA.push({ ...statute, tier: 'moderate' });
const active = phase.initializeOffCycleInterlude({ ...game, phase: 'complete' });
const saved = JSON.parse(JSON.stringify(engine.compactGameForSave(active)));
const loaded = engine.migrateSave(saved);
assert.equal(loaded.phase, 'off-cycle-interlude');
assert.equal(loaded.government.conditions.local.VA.environment, 0);
assert.equal(loaded.government.conditions.federal.environment, 100);
assert.equal(loaded.government.statuteBook.federal[0].rampProgress, 1);
assert.equal(loaded.government.statuteBook.states.VA[0].tier, 'moderate');
assert.equal(meters(loaded, 'VA').economy, 52.5);
const legacy = engine.migrateSave({ ...saved, government: undefined, lastNote: 'Off-Cycle Interlude begins' });
assert.equal(Object.keys(legacy.government.conditions.local).length, 50);
assert.equal(legacy.government.statuteBook.federal.length, 0);
assert.equal(legacy.lastNote, 'Governing Phase begins');

let screen = phase.renderScreen(loaded);
assert.match(screen, /Governing Phase/);
assert.match(screen, /Political Actions/);
assert.match(screen, /Legislation/);
assert.match(screen, /oc-chapter-drive/);
phase.bindUI(loaded, { render() { screen = phase.renderScreen(loaded); } });
function selectTab(tab) {
  for (const click of listeners) click({ target: {
    closest: selector => selector === '[data-oc-tab]' ? { getAttribute: () => tab } : null,
  } });
}
selectTab('governing');
assert.match(screen, /Incoming offers/);
selectTab('actions');
assert.match(screen, /oc-chapter-drive/);
const resolved = phase.resolveOffCycleInterlude(loaded);
assert.ok(phase.renderScreen(resolved).includes('data-oc-action="oc-complete"'));
const next = phase.completeOffCycleInterlude(resolved);
assert.equal(next.year, game.year + 2);
assert.equal(next.government.statuteBook.federal[0].rampProgress, 2);
assert.equal(next.government.statuteBook.states.VA[0].rampProgress, 2);
assert.equal(loaded.government.statuteBook.federal[0].rampProgress, 1);
console.log('Government Phase 1 checks passed.');
