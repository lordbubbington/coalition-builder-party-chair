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

assert.equal(engine.lawsCatalog.length, 67);
assert.equal(new Set(engine.lawsCatalog.map(l => l.id)).size, engine.lawsCatalog.length);
assert.ok(engine.lawsCatalog.find(l => l.id === 'ranked_ballots').isVotingLaw);
const { getGovernmentModifiers: modifiers, getConditionMeters: meters, getStateIdeologicalCenter: center,
  getStateNonVotingPopulations: population, getStateNonVoterRecruitmentModifier: recruitment } = engine;
const clone = obj => JSON.parse(JSON.stringify(obj));
// Keep the policy fixtures independent of which bills the AI selects.
const active = { ...game, phase: 'off-cycle-interlude',
  offCycle: phase.initializeOffCycleInterlude({ ...game, phase: 'complete' }).offCycle };
const members = (office, count) => Array.from({ length: count }, () => ({ office, party: 'people' }));
function fixture() {
  return engine.setPoliticalPower({ ...active, governingParty: 'people',
    government: clone(active.government), partyLegitimacy: { people: 100 },
    sittingMembers: [...members('senate', 100), ...members('house', 435)],
    stateHouseSeatCounts: { ...game.stateHouseSeatCounts, VA: { total: 100, people: 100 } },
    stateSenateSeatCounts: { ...game.stateSenateSeatCounts, VA: { total: 40, people: 40 } },
    governorships: { VA: 'people' },
    factions: game.factions.map(f => ({ ...f, caucusShare: f.id === 'dem_liberal_establishment' ? 1 : 0 })),
  }, 1000);
}
function enact(g, lawId, tier = 'standard', stateId) {
  const request = { lawId, tier, stateId };
  const { positions } = engine.resolveLegislativeVotes(g, request);
  if (!positions.dem_liberal_establishment.aligned) request.whips = { dem_liberal_establishment: 'pp' };
  const { result, game: next } = engine.submitLegislation(g, request);
  assert.ok(result.passed, lawId);
  return next;
}
// Isolate the government step for long horizons without simulating unrelated
// campaigns, migration, generational turnover or organic faction drift.
const effects = context.GovernmentEffects.create({ ...engine, hash: () => 1, computeUnifiedPartyApproval: g => g.partyApprovals });
function tick(g) {
  const government = clone(g.government);
  const book = government.statuteBook;
  for (const entry of [...book.federal, ...Object.values(book.states).flat()]) entry.rampProgress++;
  return effects.finishGovernmentCycle({ ...g, year: g.year + 2, government }, g);
}
const federal = fixture();
federal.government.conditions.federal.federalDebt = 70;
const tax = enact(federal, 'tax_relief', 'bold');
assert.equal(meters(federal).economy, 55);
assert.equal(meters(tax).federalDebt, 88);
assert.equal(meters(tax).economy, 52);
assert.equal(meters(tax, 'VA').economy, 53.5);
assert.equal(meters(tick(tick(tax))).economy, 53);
assert.ok(tax.presidentialApproval < federal.presidentialApproval);
const other = fixture();
other.government.conditions.federal.federalDebt = 70;
other.government.opinion = Object.fromEntries(other.voterModel.states.map(s =>
  [s.stateId, { shift: { economic: 3, social: 0, governance: 1 } }]));
const aligned = enact(other, 'tax_relief', 'bold');
assert.equal(meters(aligned).economy, meters(tax).economy);
assert.ok(aligned.presidentialApproval > tax.presidentialApproval);
other.government.conditions.federal.federalDebt = 99;
assert.throws(() => enact(other, 'tax_relief'), /debt limit/);

const state = fixture();
const child = enact(state, 'childcare', 'standard', 'VA');
assert.equal(population(child, 'VA').minors, population(state, 'VA').minors + 1000);
assert.equal(population(child, 'PA').minors, population(state, 'PA').minors);
assert.equal(child.nonVotingPopulations.VA.minors, population(child, 'VA').minors);
assert.equal(meters(child, 'VA').publicServices, 53);
assert.equal(child.government.policy.VA.birthRate, .004);
const first = tick(child);
assert.equal(meters(first, 'VA').publicServices, 54);
assert.equal(first.government.policy.VA.turnout, 1);
assert.ok(center(first, 'VA').economic < center(child, 'VA').economic);
const second = tick(first);
assert.equal(second.government.policy.VA.turnout, 2);
assert.equal(tick(second).government.policy.VA.birthRate, .02);
assert.equal(engine.turnout(second, game.player, { id: 'VA' }) - engine.turnout({ ...second,
  government: { ...second.government, policy: {} } }, game.player, { id: 'VA' }), 2);
const national = enact(child, 'childcare');
assert.equal(tick(national).government.policy.VA.turnout, 1);
assert.equal(meters(tick(national), 'VA').publicServices, 55);
const demoSpec = engine.lawsCatalog.find(l => l.id === 'childcare').tiers.standard.effects.immediate.demographics;
demoSpec.nonCitizens = -1e12;
demoSpec.turnout = 1000;
const clamped = enact(state, 'childcare', 'standard', 'VA');
delete demoSpec.nonCitizens;
delete demoSpec.turnout;
assert.equal(population(clamped, 'VA').nonCitizens, 0);
assert.equal(clamped.government.policy.VA.turnout, 20);
assert.ok(population(state, 'VA').nonCitizens > 0);

const ballot = enact(state, 'ranked_ballots', 'bold', 'VA');
assert.equal(engine.getStateElectoralSystem(ballot, 'VA').effectiveSystem, 'rcv');
assert.ok(engine.hasBallotAccess(ballot, 'green', 'presidential:VA'));
assert.equal(modifiers(ballot, 'people', 'VA').fundraising, 1.05);
assert.equal(modifiers(ballot, 'people', 'PA').fundraising, 1);
const repeal = engine.submitLegislation(ballot, { repealId: 'ranked_ballots', stateId: 'VA',
  whips: { dem_liberal_establishment: 'pp' } });
assert.ok(repeal.result.passed);
assert.equal(engine.getStateElectoralSystem(repeal.game, 'VA').effectiveSystem,
  engine.getStateElectoralSystem(state, 'VA').effectiveSystem);
assert.equal(modifiers(repeal.game, 'people', 'VA').fundraising, 1);

const social = enact(state, 'equal_services', 'bold');
const left = 'dem_capital_l_left', right = 'gop_faith_and_flag';
const faction = (g, id) => g.factions.find(f => f.id === id);
const count = (g, id) => g.voterModel.factions[id];
const stateTotals = g => g.voterModel.states.map(st => Object.values(st.factions).reduce((a, b) => a + b, 0));
assert.ok(count(social, left) < count(state, left));
assert.deepEqual(stateTotals(social), stateTotals(state));
assert.ok(modifiers(social, 'heritage', 'VA').turnout > 0);
assert.ok(recruitment(social, 'heritage', 'VA').factionFitWeights[right] > recruitment(state, 'heritage', 'VA').factionFitWeights[right]);
assert.ok(engine.computeEffectiveFactionHappinessGain(social, faction(social, right), 10).effectiveGain < 10);
let cooled = tick(social);
assert.equal(meters(cooled).publicServices, meters(social).publicServices + 1);
assert.ok(count(cooled, left) < count(social, left));
assert.ok(count(cooled, left) / count(social, left) < count(cooled, right) / count(social, right));
assert.ok(faction(cooled, left).sliders.social > faction(social, left).sliders.social);
assert.ok(faction(cooled, right).sliders.social < faction(social, right).sliders.social);
for (let i = 1; i < 6; i++) cooled = tick(cooled);
assert.ok(!faction(cooled, left) && faction(cooled, right));
for (let i = 6; i < 24; i++) cooled = tick(cooled);
assert.ok(!faction(cooled, right));
assert.deepEqual(stateTotals(cooled), stateTotals(social));
assert.ok(faction(social, left) && !social.dissolvedFactions?.some(f => f.id === left));


function performance(score) {
  const g = fixture();
  const { federal, local } = g.government.conditions;
  for (const row of [federal, local.VA])
    for (const k of Object.keys(local.VA)) row[k] = score;
  return g;
}
const good = tick(performance(90)), bad = tick(performance(20)), neutral = tick(fixture());
const local = g => g.government.opinion.VA;
const fatigue = (g, pid = 'people') => g.government.opinion.federal.fatigue[pid]?.value || 0;
assert.ok(fatigue(good) > 0 && fatigue(good) < fatigue(neutral) && fatigue(neutral) < fatigue(bad));
assert.ok(!local(good).fatigue.people);
assert.ok(local(bad).fatigue.people.value > local(neutral).fatigue.people.value);
assert.ok(fatigue(tick(tax)) > fatigue(neutral));
assert.ok(local(tick(ballot)).fatigue.people.value > local(neutral).fatigue.people.value);
assert.ok(!local(tick(enact(performance(90), 'ranked_ballots', 'bold', 'VA'))).fatigue.people);
assert.equal(modifiers(bad, 'heritage', 'VA').fatigue, 0);
assert.ok(modifiers(good, 'people', 'VA').approval > 0 && modifiers(bad, 'people', 'VA').approval < 0);
assert.ok(modifiers(good, 'people', 'VA').retention > 0);
assert.ok(modifiers(good, 'people', 'MD').media > 0);
assert.ok(modifiers(good, 'people', 'VA').fundraising > 1);
assert.ok(engine.getPoliticalPower(good) > engine.getPoliticalPower(bad));
assert.ok(recruitment(good, 'people', 'VA').finalMultiplier > recruitment(bad, 'people', 'VA').finalMultiplier);
assert.ok(local(neutral).swing.economic > 0);
assert.ok(engine.getNationalIdeologicalCenter(good).economic < engine.getNationalIdeologicalCenter(bad).economic);
for (const g of [good, bad]) for (const [sid, row] of Object.entries(g.government.opinion)) {
  if (sid === 'federal') continue;
  for (const n of Object.values(row.shift)) assert.ok(Math.abs(n) < .3);
}
assert.ok(local(good).shift.economic < 0 && local(bad).shift.economic > 0);
const two = tick(neutral), three = tick(two), four = tick(three);
assert.ok(fatigue(three) - fatigue(two) > 3 * fatigue(neutral));
assert.ok(fatigue(four) - fatigue(three) > 3 * fatigue(neutral));
assert.ok(modifiers(four, 'people', 'VA').turnout < 0);
assert.ok(modifiers(four, 'people', 'VA').voteMultiplier < 1);
const va = context.PartyChairData.STATES.find(s => s.id === 'VA');
assert.ok(engine.supportByState(four, va).player < engine.supportByState(state, va).player);
assert.ok(engine.presidentialStateMargin(four, 'VA') <
  engine.presidentialStateMargin({ ...four, government: state.government }, 'VA'));
const out = tick({ ...two, governingParty: 'heritage', governorships: { VA: 'heritage' } });
assert.ok(fatigue(out) > 0 && fatigue(out) < fatigue(two));
assert.equal(fatigue(tick(out)), 0);
assert.equal(fatigue(out, 'heritage'), fatigue(neutral));
let extreme = good;
for (let i = 1; i < 8; i++) extreme = tick(extreme);
assert.ok(modifiers(extreme, 'people', 'PA').voteMultiplier < .4);
assert.notEqual(engine.presidentialForecast(extreme).winner, 'people');
extreme = { ...extreme, governingParty: 'heritage' };
for (let i = 0; i < 4; i++) {
  assert.ok(fatigue(extreme) > 0);
  extreme = tick(extreme);
}
assert.equal(fatigue(extreme), 0);

const recession = performance(30);
const crisis = engine.getGoverningCrisis(recession);
assert.equal(crisis.responses.length, 3);
assert.equal(meters(tick(recession)).economy, 24);
assert.ok(phase.renderScreen(recession).includes('Legislation • Crisis'));
let works;
phase.bindUI(recession, { setGame(g) { works = g; }, render() {} });
for (const click of listeners) click({ target: {
  closest: selector => selector === '[data-oc-tab]' ? { getAttribute: () => 'governing' } : null,
} });
assert.match(phase.renderScreen(recession), /data-oc-action="oc-crisis-response"/);
const attrs = { 'data-oc-action': 'oc-crisis-response', 'data-crisis': crisis.id, 'data-response': 'works' };
for (const click of listeners) click({ preventDefault() {}, target: {
  closest: selector => selector === '[data-oc-action]' ? { getAttribute: key => attrs[key] } : null,
} });
const relief = engine.respondToGoverningCrisis(recession, crisis.id, 'relief');
assert.equal(meters(tick(relief)).economy, meters(relief).economy);
assert.ok(meters(works).publicServices > meters(relief).publicServices);
assert.ok(meters(works).federalDebt > meters(relief).federalDebt);
assert.throws(() => engine.respondToGoverningCrisis(works, crisis.id, 'relief'));
assert.equal(meters(recession).economy, 30);
recession.government.conditions.federal.federalDebt = 100;
assert.equal(engine.getGoverningCrisis(recession).responses.length, 1);
assert.throws(() => engine.respondToGoverningCrisis(recession, crisis.id, 'works'));

// Full game path, including the normal save format and actual two-year transition.
const roundTrip = g => engine.migrateSave(clone(engine.compactGameForSave(g)));
const played = phase.completeOffCycleInterlude(phase.resolveOffCycleInterlude(roundTrip(child)));
assert.equal(played.year, child.year + 2);
assert.equal(played.government.policy.VA.turnout, 1);
assert.equal(meters(played, 'VA').publicServices, 54);
assert.ok(population(played, 'VA').minors > population(child, 'VA').minors);
const restored = roundTrip(played);
assert.equal(fatigue(restored), fatigue(played));
assert.equal(restored.government.policy.VA.turnout, 1);
assert.equal(meters(restored, 'VA').publicServices, 54);
console.log('Government Phase 3 checks passed.');
