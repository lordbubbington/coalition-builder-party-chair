#!/usr/bin/env node
'use strict';
// Run from the repository root with node scripts/test-government-phase5.cjs.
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

const { getConditionMeters: meters, submitLegislation: submit, resolveLegislativeVotes: preview,
  getGoverningTier: access, setPoliticalPower: fund } = engine;
const clone = value => JSON.parse(JSON.stringify(value));
const federal = (g, percent) => ({ ...g, partyLegitimacy: { people: percent, heritage: 100 - percent } });
const open = g => phase.initializeOffCycleInterlude({ ...g, phase: 'complete', offCycle: null });
function roundTrip(g) {
  const saved = engine.migrateSave(clone(engine.compactGameForSave(g)));
  for (const key of ['statuteBook', 'conditions', 'promises', 'incomingOffers', 'opinion'])
    assert.deepEqual(clone(saved.government[key]), clone(g.government[key]), key);
  return saved;
}
function checkWorld(g) {
  const states = Object.keys(g.government.conditions.local);
  assert.equal(states.length, 50);
  for (const id of [null, ...states]) {
    const raw = id ? g.government.conditions.local[id] : g.government.conditions.federal;
    assert.equal(Object.keys(meters(g, id)).length, id ? 5 : 6);
    for (const n of [...Object.values(raw), ...Object.values(meters(g, id))])
      assert.ok(n >= 0 && n <= 100, id + ' meter ' + n);
    assert.ok(Number.isFinite(access(g, id).percent));
  }
  JSON.stringify(g.government, (key, value) => {
    if (typeof value === 'number') assert.ok(Number.isFinite(value), key);
    return value;
  });
}
const members = (office, n, party = 'people') => Array.from({ length: n }, () => ({ office, party }));
function control(g) {
  return fund(federal({ ...g, governingParty: 'people',
    sittingMembers: [...members('house', 435), ...members('senate', 100)],
    factions: g.factions.map(f => ({ ...f, caucusShare: Number(f.id === 'dem_liberal_establishment') })),
    stateHouseSeatCounts: { ...g.stateHouseSeatCounts, VA: { total: 100, people: 100 } },
    stateSenateSeatCounts: { ...g.stateSenateSeatCounts, VA: { total: 40, people: 40 } },
    governorships: { ...g.governorships, VA: 'people' },
  }, 60), 1000);
}
function enact(g, request) {
  const vote = preview(g, request);
  const whips = Object.fromEntries(Object.entries(vote.positions).filter(([, p]) => !p.aligned)
    .filter(([id]) => vote.chambers.some(c => c.votes.some(v => v.factionId === id && v.seats)))
    .map(([id]) => [id, 'pp']));
  const outcome = submit(g, { ...request, whips });
  assert.ok(outcome.result.passed);
  return outcome.game;
}
const active = { ...game, phase: 'off-cycle-interlude', offCycle: { active: true, resolved: false } };
const bill = { lawId: 'childcare' };
const pitch = { ...bill, action: 'proactive', offers: [{ partyId: 'heritage', type: 'pp' }] };
for (const [tier, percent] of [0, .99, 1, 5, 10, 25, 50].entries()) {
  const g = federal(active, percent);
  assert.equal(access(g).tier, tier);
  if (!tier) assert.throws(() => preview(g, bill), /Read-only/);
  if (tier === 1) assert.equal(preview(g, bill).action, 'symbolic');
  if (tier >= 2 && tier < 5) assert.throws(() => preview(g, bill), /agenda/);
  if (tier < 3) assert.throws(() => preview(g, pitch));
  else assert.equal(preview(g, pitch).action, 'proactive');
  const force = { ...bill, action: 'forceFloor' };
  if (tier < 4) assert.throws(() => preview(g, force));
  else assert.equal(preview(g, force).action, 'forceFloor');
  if (tier >= 5) assert.equal(preview(federal(control(g), percent), bill).action, 'agenda');
}
const debt = control(active);
debt.government = clone(game.government);
debt.government.conditions.federal.federalDebt = 100;
assert.equal(meters(debt).economy, meters(game).economy - 15);
assert.equal(meters(debt, 'VA').economy, meters(game, 'VA').economy - 7.5);
const amendment = enact({ ...control(active),
  governorships: Object.fromEntries(Object.keys(game.governorships).map(id => [id, 'heritage'])) },
  { lawId: 'dc_statehood' });
assert.equal(amendment.constitutionalAmendments.amendments.dc_statehood.status, 'proposed');
for (const [gain, total, cost] of [[2, 21, 30], [2, 20, 15], [1, 10, 15], [1, 5, 15]]) {
  const g = { ...active, stateHouseSeatCounts: { VA: { total: 100, people: 30, heritage: 70 } },
    stateSenateSeatCounts: { VA: { total: 40, people: 12, heritage: 28 } },
    representatives: Array.from({ length: total }, (_, i) => ({ stateId: 'VA', partyId: 'people',
      allShares: i < gain ? { player: 41, heritage: 40, constitution: 19 } : { player: 60, heritage: 40 } })) };
  assert.equal(preview(g, { ...pitch, stateId: 'VA', lawId: 'ranked_ballots' }).cost, cost);
}
const live = open(game);
assert.ok(engine.getIncomingOffers(live).length);
const federalOffer = engine.getIncomingOffers(live).find(o => !o.stateId);
assert.ok(federalOffer);
assert.throws(() => preview(federal(live, .99), federalOffer), /Symbolic/);
assert.ok(preview(federal(live, 1), federalOffer).pivotal);
assert.throws(() => preview(federal(live, 5), { ...federalOffer, action: 'block' }), /Cannot block/);
assert.equal(preview(federal(live, 10), { ...federalOffer, action: 'block' }).action, 'block');
const pledged = control(live);
pledged.factions = pledged.factions.map(f => f.id === 'dem_liberal_establishment'
  ? { ...f, topPriority: 'health-coverage', sliders: { economic: 1, social: 1, governance: 1 } } : f);
const promised = submit(pledged, { lawId: 'tax_relief', whips: { dem_liberal_establishment: 'promise' } }).game;
assert.ok(promised.government.promises.length && promised.government.incomingOffers.length);
roundTrip(promised);

// Drive the delegated UI handlers without a browser or packaged application.
const ui = context.GovernmentUI;
assert.match(ui.badge(live), /pending offers/);
assert.match(ui.render(federal(active, 0)), /disabled title="Read-Only/);
const panel = { querySelector: () => null, replaceWith() {} };
context.document.createElement = () => ({
  set innerHTML(markup) { html = markup; }, content: { firstElementChild: panel },
});
context.document.querySelector = selector => selector === '.gov-panel' ? panel : null;
let html;
function show(g) {
  html = ui.render(g);
  ui.bind(g, show);
}
const click = (gov, key) => panel.onclick({ target: { closest: () => ({ dataset: { gov, key } }) } });
const change = (field, value, key) => panel.onchange({ target: { dataset: { field, key }, value } });
assert.match(ui.dossier(active, 'VA'), /State Fatigue[\s\S]*Local/);
assert.match(ui.render(debt), /Lower is better/);
assert.match(ui.render(promised), /healthcare by 2030[\s\S]*Projected breach/);
show(live);
const first = engine.getIncomingOffers(live)[0];
click('jump', first.stateId || '');
assert.match(html, /data-gov="accept"/);
click('review', first.offerId);
const suggested = engine.previewIncomingOffer(live, first).request.whips;
assert.equal((html.match(/value="pp" selected/g) || []).length, Object.keys(suggested).length);
click('close');
click('decline', first.offerId);
assert.ok(!html.includes(first.offerId));
show(control(active));
assert.equal(html.split('</select>')[0].match(/<option /g).length, 51);
assert.equal(html.match(/<progress /g).length, 6);
assert.match(html, /Legitimacy Points[\s\S]*Legitimacy Share \(%\)[\s\S]*Unilateral Authority[\s\S]*Trifecta:/);
click('propose', 'childcare');
assert.match(html, /Projected to pass/);
click('compromise');
assert.match(html, /Moderate/);
click('vote');
assert.match(html, /House \d+ yes.*Senate \d+ yes.*PP spent.*Happiness:.*Conditions:.*Public Services/);
click('view', 'Statute Book');
assert.match(html, /Passed 2028/);
assert.match(html, /Active modifiers[\s\S]*Upcoming effects · In 1 cycle/);
change('sid', 'VA');
assert.equal(html.match(/<progress /g).length, 5);
assert.match(html, /50% local/);
click('view', 'Laws');
click('propose', 'childcare');
click('vote');
click('view', 'Statute Book');
assert.match(html, /Preempted by federal law/);
assert.match(html, /All other jurisdictions/);
click('inspect', '');
click('replace', 'childcare');
click('propose', 'equal_services');
assert.match(html, /Replace Childcare Allowance/);
click('close');
show(federal(active, 5));
click('propose', 'childcare');
assert.match(html, /Partner required/);
change('partner', 'pp', 'heritage');
assert.match(html, /Call vote/);

assert.match(html, /Pay 50 PP/);
change('partner', 'dropSpoiler', 'heritage');
assert.match(html, /Withdraw from Race/);
assert.doesNotMatch(html, /value="presidential:/);
const race = html.match(/value="(house:[^"]+)"/)[1];
change('race', race, 'heritage');
assert.match(html, /Call vote/);
assert.ok(html.includes(`value="${race}" selected`));
const reserved = { ...active, government: { ...active.government,
  legislativeDeals: [{ type: 'dropSpoiler', partyId: 'other', raceId: race, year: active.year }] } };
show(federal(reserved, 5));
click('propose', 'childcare');
change('partner', 'dropSpoiler', 'heritage');
assert.ok(!html.includes(`value="${race}"`));
click('close');
change('sid', 'VA');
click('propose', 'ranked_ballots');
assert.match(html, /Voting-law resistance premium/);
const pactOffer = { ...federalOffer, reward: { type: 'nonCompete' } };
show({ ...live, government: { ...live.government, incomingOffers: [pactOffer] } });
assert.match(html, /protected incumbents and recruitment[\s\S]*cannot recruit here/);

let world = game;
const fatigue = [0];
const congress = [...members('house', 300), ...members('house', 135, 'heritage'),
  ...members('senate', 70), ...members('senate', 30, 'heritage')];
let federalOffers = 0;
for (let cycle = 1; cycle <= 20; cycle++) {
  const before = world.government.opinion;
  // Hold Congress fixed to isolate governing effects from campaign randomness.
  world = open({ ...control(world), sittingMembers: congress, governingParty: cycle <= 4 ? 'people' : 'heritage' });
  if (world.government.aiAgenda.federal.status === 'pending') federalOffers++;
  assert.equal(Object.keys(world.government.aiAgenda).length, 51);
  if (cycle === 1) {
    assert.ok(Object.values(world.government.aiAgenda).some(a => a.status === 'passed'));
    const minors = engine.getStateNonVotingPopulations(world, 'VA').minors;
    world = enact(world, { lawId: 'childcare', stateId: 'VA' });
    assert.equal(engine.getStateNonVotingPopulations(world, 'VA').minors, minors + 1000);
    world = enact(world, { lawId: 'ranked_ballots', stateId: 'VA', tier: 'bold' });
    assert.equal(engine.getStateElectoralSystem(world, 'VA').effectiveSystem, 'rcv');
    const left = world.voterModel.factions.dem_capital_l_left;
    world = enact(world, { lawId: 'equal_services', tier: 'bold' });
    assert.ok(world.voterModel.factions.dem_capital_l_left < left);
    assert.ok(engine.getGovernmentModifiers(world, 'heritage', 'VA').turnout > 0);
    assert.ok(meters(world).publicServices > meters(game).publicServices);
  }
  world = enact(world, cycle % 2 ? { lawId: 'childcare' } : { repealId: 'childcare' });
  checkWorld(world);
  if (cycle === 2) world = roundTrip(world);
  const year = world.year;
  world = engine.advanceGovernmentCycle(world, { ...world, year: year + 2 });
  assert.equal(world.year, year + 2);
  checkWorld(world);
  for (const id of Object.keys(world.government.conditions.local)) {
    const shift = world.government.opinion[id].shift;
    for (const [axis, n] of Object.entries(shift))
      assert.ok(Math.abs(n - (before[id]?.shift?.[axis] || 0)) < .3, id + ' ' + axis);
    if (cycle === 1 && id === 'VA') assert.ok(shift.economic < 0);
  }
  fatigue.push(world.government.opinion.federal.fatigue.people?.value || 0);
  console.log('Cycle', cycle, 'federal fatigue (people)', fatigue.at(-1));
}
assert.ok(federalOffers > 0);
assert.ok(fatigue[3] - fatigue[2] > 2 * (fatigue[2] - fatigue[1]));
assert.ok(fatigue[4] - fatigue[3] > 2 * (fatigue[2] - fatigue[1]));
const cleared = fatigue.findIndex((v, i) => i > 4 && v === 0);
assert.ok(cleared >= 6 && cleared <= 8);
for (let i = 5; i <= cleared; i++) assert.ok(fatigue[i] < fatigue[i - 1]);

console.log('Government Phase 5 checks passed.');
