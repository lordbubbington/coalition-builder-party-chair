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

const { getGoverningTier, resolveLegislativeVotes: preview, submitLegislation: submit,
  getPoliticalPower: pp, abolishFilibuster, getEffectiveLaws } = engine;
const bill = {
  id: 'schools', domain: 'education', size: 'standard', scope: 'both',
  ideologicalProfile: { econ: 2, social: 2, gov: 2 },
  tiers: { moderate: {}, standard: {}, bold: {} }, constitutionalDomain: 'federal_preempts',
};
engine.lawsCatalog.push(bill, { ...bill, id: 'budget', filibusterExempt: true },
  { ...bill, id: 'local', scope: 'state', conflictsWith: ['schools'] },
  { ...bill, id: 'reserved', scope: 'state', conflictsWith: ['schools'], constitutionalDomain: 'state_reserved' });
function faction(id, partyId, n, caucusShare) {
  return { id, partyId, sliders: { economic: n, social: n, governance: n },
    caucusShare, happiness: 50, keyIssues: ['education'] };
}
// Construct the roll-call fixtures before running the AI agenda.
const active = { ...game, phase: 'off-cycle-interlude', offCycle: { active: true } };
function fixture(percent = 55, senate = 60, house = 230) {
  const members = (office, count, total) => Array.from({ length: total }, (_, i) =>
    ({ party: i < count ? 'people' : 'heritage', office }));
  return { ...active, partyLegitimacy: { people: percent, heritage: 100 - percent },
    sittingMembers: [...members('house', house, 435), ...members('senate', senate, 100)],
    factions: [faction('a', 'people', 2, 0.8), faction('b', 'people', 5, 0.2), faction('c', 'heritage', 9, 1)],
    factionHappiness: { a: 50, b: 49 } };
}
const req = { lawId: 'schools' };
for (const [p, tier] of [[0,0],[0.99,1],[1,2],[4.99,2],[5,3],[10,4],[25,5],[49.99,5],[50,6]])
  assert.equal(getGoverningTier(fixture(p)).tier, tier);
assert.equal(getGoverningTier(fixture(25)).mode, 'majority');
assert.equal(getGoverningTier(fixture(25, 48)).mode, 'coalition');
assert.throws(() => submit(game, req), /closed/);
assert.throws(() => submit(fixture(0), req), /Read-only/);
const symbolic = submit(fixture(0.5), req);
assert.equal(symbolic.game.government.statuteBook.federal.length, 0);
assert.equal(symbolic.game.factionHappiness.a, 51);
assert.equal(symbolic.result.cost, 5);
const repeat = submit(symbolic.game, req);
assert.equal(repeat.game.factionHappiness.a, 51);
assert.equal(repeat.game.trust.supporters, symbolic.game.trust.supporters);
assert.equal(submit({ ...repeat.game, year: game.year + 2 }, req).game.factionHappiness.a, 52);
assert.throws(() => submit(fixture(0.5), { ...req, offers: [{}] }));
assert.throws(() => submit(fixture(1), req), /agenda/);
assert.equal(engine.billProposalCost(bill, 'standard'), 100);
assert.equal(engine.billProposalCost(bill, 'standard', 'VA'), 10);
assert.equal(engine.billProposalCost({ ...bill, size: 'landmark' }, 'bold'), 600);
const g = fixture();
const failed = submit(g, req);
assert.equal(failed.result.chambers[1].yes, 48);
assert.equal(failed.result.passed, false);
assert.equal(pp(g) - pp(failed.game), 125);
assert.throws(() => submit(engine.setPoliticalPower(g, 124), req), /Insufficient PP/);
assert.equal(pp(submit(engine.setPoliticalPower(g, 125), req).game), 0);
const failedPromise = submit(fixture(55, 59), { ...req, whips: { b: 'promise' } });
assert.equal(failedPromise.game.government.promises.length, 0);
assert.equal(failed.game.factionHappiness.a, 47);
assert.equal(g.factionHappiness.a, 50);
const whipped = submit(g, { ...req, whips: { b: 'pp' } });
assert.ok(whipped.result.passed && whipped.result.whipCost > 0);
assert.equal(whipped.game.factionHappiness.b, 44);
assert.equal(whipped.game.factionHappiness.a, 54);
assert.equal(g.government.statuteBook.federal.length, 0);
assert.equal(preview(g, { ...req, compromise: true }).passed, true);
assert.equal(preview(fixture(55, 59), { ...req, compromise: true }).passed, false);
assert.equal(preview(fixture(55, 59), { lawId: 'budget', compromise: true }).passed, true);
const pledged = submit(g, { ...req, whips: { b: 'promise' } }).game;
assert.equal(submit(pledged, { lawId: 'budget', compromise: true }).game.government.promises.length, 0);
const due = { ...pledged, year: g.year + 2, government: { ...pledged.government, legislativeActivity: {} } };
assert.equal(engine.finishLegislativeCycle(pledged, { ...due, government: { ...due.government } }).government.promises.length, 1);
const broken = engine.finishLegislativeCycle(due, { ...due, government: { ...due.government } });
assert.equal(broken.factionHappiness.b, 14);
assert.equal(broken.factions[1].frictionIndex, 45);
assert.equal(submit(due, { lawId: 'budget', compromise: true }).game.government.promises.length, 0);
const ignored = engine.finishLegislativeCycle({ ...g, government: { ...g.government, legislativeActivity: { VA: ['other'] } } }, fixture());
assert.equal(ignored.factionHappiness.a, 50);
assert.equal(ignored.factionHappiness.b, 46);
assert.equal(engine.finishLegislativeCycle(g, fixture()).factionHappiness.b, 49);
for (const [n, amount] of [[51,40],[59,20],[67,0],[70,0]]) {
  const vote = abolishFilibuster(fixture(55, n));
  assert.equal(vote.backlash, amount);
  assert.equal(vote.game.government.filibuster, false);
  assert.equal(vote.game.government.conditions.federal.civilLibertiesInstitutions, 58 - amount);
}
assert.throws(() => abolishFilibuster(fixture(55, 50)));
const divided = fixture(5, 20, 100);
const deal = { ...req, action: 'proactive', offers: [{ partyId: 'heritage', type: 'pp' }] };
assert.equal(submit(divided, deal).result.passed, true);
assert.throws(() => submit(engine.setPoliticalPower(divided, 149), deal), /Insufficient/);
const traded = submit(divided, { ...deal, offers: [{ partyId: 'heritage', type: 'voteTrade' }] }).game;
assert.equal(traded.government.legislativeDeals[0].type, 'voteTrade');
const withdrawal = submit(divided, { ...deal, offers: [{ partyId: 'heritage', type: 'dropSpoiler', raceId: 'senate:VA' }] }).game;
assert.equal(engine.hasOfficialCandidateRunning({ ...withdrawal, year: withdrawal.year + 2 }, 'player', 'senate:VA'), false);
assert.equal(engine.hasOfficialCandidateRunning({ ...withdrawal, year: withdrawal.year + 2 }, 'player', 'senate:PA'), true);
assert.ok(submit(fixture(10, 20, 100), { ...deal, sponsor: 'heritage', action: 'bundle' }).result.passed);
assert.equal(submit(fixture(10), { ...req, action: 'forceFloor', compromise: true }).result.passed, true);
assert.throws(() => submit(fixture(4), deal));
let swing = fixture(1, 45, 220);
swing.factions[2] = faction('c', 'heritage', 2, 1);
swing = engine.runAIGoverning(swing);
const offer = engine.getIncomingOffers(swing).find(o => o.lawId === bill.id);
assert.ok(offer);
assert.ok(['pp', 'nonCompete'].includes(offer.reward.type));
assert.equal(submit(swing, offer).game.government.aiAgenda.federal.status, 'accepted');
assert.throws(() => submit(swing, { ...offer, action: 'block' }));
swing.partyLegitimacy = { people: 10, heritage: 90 };
assert.equal(submit(swing, { ...offer, action: 'block' }).result.passed, false);
const pact = submit(swing, { ...deal, lawId: 'budget', offers: [{ partyId: 'heritage', type: 'nonAggression' }] }).game;
assert.throws(() => submit(pact, { ...offer, action: 'block' }), /agreement/);
const chip = engine.grantBargainingChip(swing, 'heritage');
const spent = submit(chip, { ...deal, lawId: 'budget', offers: [{ partyId: 'heritage', type: 'chip' }] }).game;
assert.equal(spent.government.legislativeDeals.length, 0);
assert.throws(() => submit(g, offer), /Unavailable/);
assert.throws(() => submit({ ...divided, government: swing.government, factions: swing.factions }, offer), /pivotal/);
const state = fixture();
state.stateHouseSeatCounts = { VA: { people: 100, total: 100 } };
state.stateSenateSeatCounts = { VA: { people: 30, total: 30 } };
state.governorships = { VA: 'people' };
assert.equal(getGoverningTier(state, 'VA').percent, 100);
assert.ok(getGoverningTier(state, 'VA').caretaker);
const local = submit(state, { stateId: 'VA', lawId: 'local' }).game;
assert.ok(!getGoverningTier(local, 'VA').caretaker);
const reserved = submit(local, { stateId: 'VA', lawId: 'reserved' }).game;
const national = submit(reserved, { ...req, compromise: true }).game;
assert.equal(getEffectiveLaws(national, 'VA').map(l => l.id).join(), 'schools,reserved');
const repeal = submit(national, { repealId: 'schools', offers: deal.offers });
assert.equal(repeal.result.passed, false);
assert.equal(repeal.result.cost, 75);
assert.equal(pp(national) - pp(repeal.game), 75 + 19);
assert.equal(pp(repeal.game, 'heritage'), pp(national, 'heritage'));
const unspent = submit(engine.grantBargainingChip(national, 'heritage'),
  { repealId: 'schools', offers: [{ partyId: 'heritage', type: 'chip' }] });
assert.ok(unspent.game.government.legislativeDeals.some(d => d.type === 'chip'));
assert.equal(getEffectiveLaws(repeal.game, 'VA').length, 2);
const replaced = submit(national, { repealId: 'schools', lawId: 'budget', compromise: true });
assert.equal(replaced.game.government.statuteBook.federal[0].id, 'budget');
assert.equal(replaced.result.cost, 75);
let busy = state;
for (const id of ['VA','CA','NY','PA','OR']) {
  busy = { ...busy, stateHouseSeatCounts: { ...busy.stateHouseSeatCounts, [id]: { people: 100, total: 100 } },
    stateSenateSeatCounts: { ...busy.stateSenateSeatCounts, [id]: { people: 30, total: 30 } } };
  busy = submit(busy, { ...req, stateId: id }).game;
}
assert.equal(pp(state) - pp(busy), 50);
const amendment = fixture(60, 67, 290);
amendment.factions = [faction('a', 'people', 3, 1), faction('c', 'heritage', 9, 1)];
amendment.governorships = Object.fromEntries(Object.keys(game.governorships).map(id => [id, 'heritage']));
const proposed = submit(amendment, { lawId: 'dc_statehood' }).game;
assert.equal(proposed.constitutionalAmendments.amendments.dc_statehood.status, 'proposed');
assert.equal(proposed.government.statuteBook.federal.length, 0);
assert.ok(!amendment.constitutionalAmendments.amendments.dc_statehood);
const loaded = engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(abolishFilibuster(pledged).game))));
assert.equal(loaded.government.filibuster, false);
assert.equal(loaded.government.promises[0].priority, 'education');
console.log('Government Phase 2 checks passed.');
