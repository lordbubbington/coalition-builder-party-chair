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
const { getPoliticalPower: pp, setPoliticalPower: fund, runAIGoverning: run,
  submitLegislation: submit, resolveLegislativeVotes: preview } = engine;
const active = { ...game, phase: 'off-cycle-interlude', offCycle: { active: true, resolved: false } };
const faction = (partyId, x) => ({ id: partyId, partyId, voters: 100,
  sliders: { economic: x, social: x, governance: x } });
function split(percent, house = 200, senate = 45) {
  const members = (office, count, total) => Array.from({ length: total }, (_, i) => ({
    office, party: i < count ? 'people' : 'heritage', stateId: 'VA', districtId: 'VA-' + (i + 1),
  }));
  return { ...active, partyLegitimacy: { people: percent, heritage: 100 - percent },
    factions: [faction('people', 4), faction('heritage', 4)],
    sittingMembers: [...members('house', house, 435), ...members('senate', senate, 100)],
    stateHouseSeatCounts: {}, stateSenateSeatCounts: {} };
}
const world = engine.createGame({ baseTemplateId: 'green', seed: 42 });
const start = performance.now();
const governed = phase.initializeOffCycleInterlude({ ...world, phase: 'complete' });
console.log('Full governing phase initialization (ms)', Math.round(performance.now() - start));
assert.equal(Object.keys(governed.government.aiAgenda).length, 51);
assert.equal(run(governed), governed);
assert.equal(world.government.aiGoverningYear, null);
assert.ok(governed.government.aiAgenda.federal.lawId);
for (const a of Object.values(governed.government.aiAgenda)) {
  if (a.status === 'passed') assert.ok(a.votes.every(v => v.yes >= v.threshold));
}
const restored = engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(governed))));
assert.equal(run(restored), restored);
assert.equal(Object.keys(restored.government.aiAgenda).length, 51);

const live = phase.initializeOffCycleInterlude({ ...game, phase: 'complete' });
const loaded = engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(live))));
assert.ok(loaded.government.incomingOffers.length);
assert.equal(loaded.government.incomingOffers.length, live.government.incomingOffers.length);
for (const offer of engine.getIncomingOffers(loaded)) {
  assert.ok(preview(loaded, offer).pivotal);
  assert.ok(engine.previewIncomingOffer(loaded, offer).cost >= 0);
}
const pledged = submit(loaded, { action: 'proactive', lawId: 'equal_services',
  offers: [{ partyId: 'heritage', type: 'nonAggression' }] }).game;
const future = { ...pledged, year: pledged.year + 2 };
const tally = engine.calculateDistrictElection(future, future.year);
const protectedDistricts = pledged.government.legislativeDeals.find(d => d.type === 'nonAggression').districts;
let checked = 0;
for (const race of tally.districtResults) {
  const holder = protectedDistricts['house:' + race.districtId];
  if (!holder) continue;
  assert.ok(!Object.hasOwn(race.allShares, holder === 'people' ? 'heritage' : 'player'));
  checked++;
}
assert.ok(checked > 400);

const local = split(0, 435, 100);
local.stateHouseSeatCounts.VA = { total: 100, heritage: 100 };
local.stateSenateSeatCounts.VA = { total: 40, heritage: 40 };
const state = run(fund(local, 10, 'heritage'));
assert.equal(state.government.aiAgenda.VA.status, 'passed');
assert.equal(state.government.statuteBook.states.VA[0].id, state.government.aiAgenda.VA.lawId);
assert.ok(engine.lawsCatalog.some(l => l.scope !== 'federal' && l.id === state.government.aiAgenda.VA.lawId));
assert.equal(pp(state, 'heritage'), 0);
assert.equal(local.government.statuteBook.states.VA.length, 0);
assert.equal(run(fund(local, 0, 'heritage')).government.aiAgenda.VA.status, 'noPassableBill');
const next = run({ ...state, year: state.year + 2 });
assert.equal(next.government.aiGoverningYear, state.year + 2);

const divided = split(0, 0, 0);
divided.factions = [{ ...faction('heritage', 4), caucusShare: .3 },
  { ...faction('heritage', 9), id: 'dissent', voters: 1, caucusShare: .7 }];
divided.government = JSON.parse(JSON.stringify(game.government));
divided.government.conditions.federal.publicServices = 20;
divided.government.conditions.federal.federalDebt = 100;
const whipped = run(divided).government.aiAgenda.federal;
assert.equal(whipped.status, 'passed');
assert.ok(whipped.whips.includes('dissent'));
assert.ok(whipped.spend > engine.billProposalCost(engine.lawsCatalog.find(l => l.id === whipped.lawId), whipped.tier));

const crisis = split(0, 0, 0);
crisis.government = JSON.parse(JSON.stringify(game.government));
crisis.government.conditions.federal.economy = 20;
assert.equal(run(crisis).government.aiAgenda.federal.lawId, 'tax_relief');
crisis.government.conditions.federal.federalDebt = 100;
assert.notEqual(run(crisis).government.aiAgenda.federal.lawId, 'tax_relief');

function incoming(percent, cash) {
  const g = split(percent);
  // The sponsor has 55 senators. Childcare needs 60 with a filibuster.
  for (let seed = 0; seed < 50; seed++) {
    const result = run({ ...g, seed });
    const offer = result.government.incomingOffers[0];
    if (offer && (offer.reward.type === 'pp') === cash) return [result, offer];
  }
  assert.fail('Missing reward');
}
const [low, cash] = incoming(1, true);
assert.equal(cash.lawId, 'childcare');
assert.equal(low.government.aiAgenda.federal.votes[1].threshold, 60);
assert.equal(run({ ...split(1), government: { ...game.government, filibuster: false } }).government.aiAgenda.federal.status, 'passed');
assert.equal(run(split(.99)).government.incomingOffers.length, 0);
const paid = phase.handleAction(low, 'oc-offer', { offerId: cash.offerId, choice: 'accept' });
assert.equal(pp(paid), pp(low) + cash.reward.amount);
assert.equal(pp(paid, 'heritage'), pp(low, 'heritage') - cash.reward.amount);
assert.equal(paid.government.incomingOffers.length, 0);
assert.throws(() => submit(paid, cash));
assert.throws(() => submit(low, { ...cash, lawId: 'tax_relief' }));
assert.throws(() => submit(low, { ...cash, action: 'block' }));
const declined = engine.declineIncomingOffer(low, cash.offerId);
assert.equal(declined.government.aiAgenda.federal.status, 'declined');
assert.throws(() => submit(declined, cash));
const [minor, pact] = incoming(4.99, false);
assert.equal(pact.reward.type, 'nonCompete');
const signed = submit(minor, pact).game;
const election = { ...signed, year: signed.year + 2 };
for (const [party, district, expected] of [['player', 201, false], ['heritage', 1, false],
  ['people', 1, true], ['heritage', 201, true]]) {
  assert.equal(engine.hasOfficialCandidateRunning(election, party, 'house:VA-' + district), expected);
}
assert.ok(engine.hasOfficialCandidateRunning({ ...election, year: election.year + 2 }, 'people', 'house:VA-201'));
assert.ok(incoming(5, true)[1].reward.amount > cash.reward.amount);
const [high, trade] = incoming(10, false);
assert.equal(trade.reward.type, 'voteTrade');
assert.equal(submit(high, { ...trade, action: 'block' }).game.government.aiAgenda.federal.status, 'blocked');
const credit = submit(high, trade).game;
const pitch = { action: 'proactive', lawId: 'tax_relief', offers: [{ partyId: 'heritage', type: 'voteCredit' }] };
assert.equal(submit(credit, pitch).game.government.legislativeDeals.length, 0);
assert.throws(() => submit(high, pitch));
const promised = submit(high, { ...pitch, offers: [{ partyId: 'heritage', type: 'voteTrade' }] }).game;
const honored = run({ ...promised, year: promised.year + 2, government: { ...promised.government, incomingOffers: [] } });
assert.equal(honored.government.legislativeDeals.length, 0);
assert.equal(honored.government.aiAgenda.federal.status, 'passed');

const ranked = { stateId: 'VA', lawId: 'ranked_ballots', action: 'proactive',
  offers: [{ partyId: 'heritage', type: 'pp' }] };
const reform = split(5);
reform.stateHouseSeatCounts.VA = { total: 100, people: 30, heritage: 70 };
reform.stateSenateSeatCounts.VA = { total: 40, people: 12, heritage: 28 };
function price(gains, count) {
  const representatives = Array.from({ length: count }, (_, i) => ({ stateId: 'VA', partyId: 'people',
    allShares: i < gains ? { player: 41, heritage: 40, constitution: 19 } : { player: 60, heritage: 40 } }));
  return preview({ ...reform, representatives }, ranked).cost;
}
assert.equal(price(1, 5), 15);
assert.equal(price(2, 21), 30);
assert.equal(price(2, 20), 15);
assert.throws(() => preview(reform, { ...ranked, offers: [{ partyId: 'heritage', type: 'voteTrade' }] }), /voting reform/);
assert.throws(() => preview(split(25, 220, 45), { lawId: 'childcare' }), /Coalition/);
assert.ok(preview(split(25, 230, 65), { lawId: 'childcare' }).passed);
console.log('Government Phase 4 checks passed.');
