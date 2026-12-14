const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const context = vm.createContext({
  console, atob, btoa, Blob, Response, DecompressionStream, setTimeout, clearTimeout,
  document: {
    addEventListener() {},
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
assert.equal(engine.lawsCatalog, context.LawsCatalog);
const game = engine.createGame({ baseTemplateId: 'people' });
const states = Object.keys(game.government.statuteBook.states);
const byState = fn => Object.fromEntries(states.map(id => [id, fn()]));
function vote(input, lawId, repealId, aligned = !!lawId) {
  const n = aligned ? 4 : 10;
  const g = engine.setPoliticalPower({
    ...input, phase: 'off-cycle-interlude', offCycle: { active: true },
    partyLegitimacy: { people: 100 }, governingParty: 'people',
    factions: [{ id: 'a', partyId: 'people', sliders: { economic: n, social: n, governance: n },
      caucusShare: 1, happiness: 50, keyIssues: ['voting-rights'] }],
    sittingMembers: input.sittingMembers.map(m => ({ ...m, party: 'people', caucus: 'people' })),
    stateHouseSeatCounts: byState(() => ({ people: 100 })),
    stateSenateSeatCounts: byState(() => ({ people: 50 })),
    governorships: byState(() => 'people'), stateLegislatures: byState(() => ['people', 'people']),
  }, 5000);
  const { game: next, result } = engine.submitLegislation(g, { lawId, repealId });
  assert.ok(result.passed, lawId || repealId);
  return next;
}
function parity(g, total) {
  assert.equal(g.federalReforms.totalHouseSeats, total);
  assert.equal(g.currentHouseMap.modelDistricts.length, total);
  assert.equal(g.representatives.length, total);
  assert.equal(g.sittingMembers.filter(m => m.office === 'house').length, total);
  assert.equal(Object.values(g.electoralVotesByState).reduce((a,b) => a+b), g.totalEv);
}
for (const bloc of engine.getDarkMoneyCatalog()) {
  for (const id of bloc.redLine.bills) {
    if (id !== 'corporate-pac-alliance') assert.ok(engine.lawsCatalog.some(l => l.id === id), id);
  }
}
const finance = 'wall_street_finance_pac';
const funded = engine.partnerWithDarkMoneyBloc({ ...game, player: { ...game.player, axes: { economic: 5 } } }, finance);
assert.ok(funded.darkMoneyBlocs.activeBlocs.includes(finance));
const tax = vote(funded, 'wealth-tax');
assert.equal(tax.darkMoneyBlocs.donorRevolts.length, 1);
assert.match(tax.darkMoneyBlocs.donorRevolts[0].breachReason, /wealth-tax/);
assert.ok(tax.darkMoneyBlocs.blocs[finance].revolted);
const wy = vote(game, 'wyoming_rule');
parity(wy, 573);
assert.throws(() => vote(wy, 'cube_root_rule'), /conflict/);
const cube = vote(wy, 'cube_root_rule', 'wyoming_rule');
parity(cube, 692);
const big = vote(cube, 'sabato_house_1000');
parity(big, 1000);
assert.ok(big.federalReforms.mandatoryNonpartisanRedistricting);
assert.ok(!engine.getEffectiveLaws(big).some(e => e.id === 'cube_root_rule'));
const restored = vote(big, null, 'sabato_house_1000');
parity(restored, 692);
assert.ok(!restored.federalReforms.mandatoryNonpartisanRedistricting);
parity(vote(restored, null, 'cube_root_rule'), 435);
const pr = vote(game, 'pr_statehood');
assert.ok(pr.prStatehood && !game.prStatehood);
parity(pr, 439);
const dc = vote(pr, 'dc_statehood');
assert.ok(dc.dcStatehood);
parity(dc, 440);
assert.equal(dc.totalSenateSeats, 104);
assert.equal(dc.totalEv, 544);
const reload = input => engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(input))));
const admitted = reload(dc);
parity(admitted, 440);
for (const id of ['dc_statehood', 'pr_statehood']) {
  assert.throws(() => vote(admitted, id), /conflict/);
  assert.equal(admitted.government.statuteBook.federal.filter(e => e.id === id).length, 1);
}
// Admission order cannot leave a third DC seat or lose either PR class.
for (const expanded of [vote(admitted, 'sabato_senate_136'),
  vote(vote(vote(game, 'sabato_senate_136'), 'pr_statehood'), 'dc_statehood')]) {
  const back = reload(expanded);
  const members = back.sittingMembers.filter(m => m.office === 'senate');
  assert.equal(new Set(members.map(m => m.seatId)).size, 139);
  assert.equal(members.length, 139);
  assert.equal(back.federalReforms.senateMajorityThreshold, 70);
  assert.equal(back.senateSeatsByState.DC, 2);
  assert.equal(back.senateSeatsByState.PR, 2);
}
const noDC = vote(admitted, null, 'dc_statehood');
parity(noDC, 439);
assert.equal(noDC.totalEv, 544);
assert.equal(noDC.electoralVotesByState.DC, 3);
const territories = reload(vote(noDC, null, 'pr_statehood'));
parity(territories, 435);
assert.equal(territories.totalEv, 538);
assert.equal(territories.totalSenateSeats, 100);
assert.ok(!territories.prStatehood && !territories.dcStatehood);
assert.ok(!territories.sittingMembers.some(m => ['PR','DC'].includes(m.stateId) && ['house','senate'].includes(m.office)));
assert.equal(territories.constitutionalAmendments.history.filter(h => h.id === 'dc_statehood').length, 2);
const dec = engine.runDecennialRedistricting(dc, 2030);
parity(dec, 435);
assert.equal(dec.totalEv, 539);
const regular = vote(vote(dec, null, 'pr_statehood'), null, 'dc_statehood');
parity(regular, 435);
assert.equal(regular.totalEv, 538);
const interim = vote(engine.runDecennialRedistricting(pr, 2030), 'dc_statehood');
const onlyDC = vote(interim, null, 'pr_statehood');
parity(onlyDC, 436);
assert.equal(onlyDC.temporaryHouseExpansion, 1);
let g = vote(game, 'sabato_term_cycle_overhaul');
assert.equal(g.federalReforms.presidentialTermYears, 6);
assert.equal(g.federalReforms.campaignBurnMultiplier, 1);
assert.ok(!g.federalReforms.syncedSenateCycles);
for (const id of ['sabato_synced_senate', 'sabato_congressional_term_limits', 'public_congressional_financing',
  'sabato_regional_primaries', 'compulsory_voting', 'sabato_senate_136', 'sabato_mended_ec']) g = vote(g, id);
assert.equal(g.federalReforms.campaignBurnMultiplier, .75);
assert.equal(g.totalSenateSeats, 136);
assert.equal(g.totalEv, 649);
const loaded = engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(g))));
assert.equal(loaded.federalReforms.campaignBurnMultiplier, .75);
assert.equal(loaded.federalReforms.congressionalTermLimits.houseMaxTerms, 4);
assert.ok(loaded.federalReforms.syncedSenateCycles && loaded.federalReforms.compulsoryVoting);
let undone = loaded;
for (const id of ['sabato_senate_136', 'sabato_mended_ec', 'sabato_synced_senate',
  'sabato_congressional_term_limits', 'sabato_term_cycle_overhaul']) {
  assert.throws(() => vote(undone, id), /conflict/);
  undone = vote(undone, null, id);
  engine.evaluateConstitutionalAmendmentsCycle(undone, undone.year);
  assert.equal(undone.constitutionalAmendments.amendments[id].status, 'repealed');
  assert.equal(undone.constitutionalAmendments.history.filter(h => h.id === id).length, 2);
}
assert.equal(undone.totalSenateSeats, 100);
assert.equal(undone.totalEv, 538);
assert.ok(!reload(undone).government.statuteBook.federal.some(e => e.id.startsWith('sabato_') && e.id !== 'sabato_regional_primaries'));
const mmp = vote(game, 'nationwide_mmp');
assert.equal(engine.getStateElectoralSystem(mmp, 'AK', 'house').effectiveSystem, 'mmp');
assert.equal(engine.getStateElectoralSystem(vote(mmp, null, 'nationwide_mmp'), 'AK', 'house').effectiveSystem,
  engine.getStateElectoralSystem(game, 'AK', 'house').effectiveSystem);

const era = context.PartySystemsEngine.transitionToPartySystem(game, context.PartySystemsData.ALL_ERAS_BY_ID.era_18_party_coalition, 2040);
assert.equal(era.government.statuteBook.federal.filter(e => e.id === 'nationwide_mmp').length, 1);
assert.ok(era.partySystems.coalitionSystem.twoFactionCapEnforced);
const post = vote(era, null, 'nationwide_mmp');
assert.equal(post.partySystems.coalitionSystem.mmpActive, false);
assert.ok(post.partySystems.coalitionSystem.twoFactionCapEnforced);
assert.equal(engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(post)))).partySystems.coalitionSystem.mmpActive, false);
const discount = { ...game, federalBillDiscount: true };
const law = id => engine.lawsCatalog.find(l => l.id === id);
assert.equal(engine.billProposalCost(law('compulsory_voting'), 'standard', null, discount), 150);
assert.equal(engine.billProposalCost(law('ranked_ballots'), 'standard', 'VA', discount), 10);
const testLaw = { ...law('sabato_mended_ec'), id: 'test_amendment', tiers: {
  standard: { directionalPreview: [], effects: { immediate: { structuralRules: { ballotAccess: 'open' } } } },
} };
engine.lawsCatalog.push(testLaw);
const testGame = vote(game, testLaw.id);
assert.equal(testGame.government.policy.VA.ballotAccess, 'open');
assert.equal(vote(testGame, null, testLaw.id).government.policy.VA?.ballotAccess, undefined);
assert.match(context.VotingReformsUI.renderFederalLawsPanel(wy), /Wyoming Rule/);
assert.match(context.GovernmentUI.render(game), /Puerto Rico Admission Act/);
const legacy = engine.migrateSave({ ...engine.compactGameForSave(game),
  federalReforms: { ...game.federalReforms, enactedIds: ['sabato_rotating_primaries'] } });
assert.ok(legacy.federalReforms.regionalPrimaries);
const repealed = vote(legacy, null, 'sabato_regional_primaries');
assert.ok(!engine.migrateSave(engine.compactGameForSave(repealed)).federalReforms.regionalPrimaries);
const pending = structuredClone(game);
pending.stateHouseSeatCounts = pending.stateSenateSeatCounts = {};
pending.government.promises = [{ factionId: 'a', priority: 'voting-rights', dueYear: pending.year + 2 }];
engine.evaluateConstitutionalAmendmentsCycle(pending, pending.year, {
  lawId: 'sabato_synced_senate', congressionalVote: { house: 435, senate: 100 } });
const amendment = pending.constitutionalAmendments.amendments.sabato_synced_senate;
assert.equal(amendment.status, 'proposed');
assert.equal(pending.government.promises.length, 1);
amendment.ratifiedStates = states.slice(0, amendment.requiredStates);
engine.evaluateConstitutionalAmendmentsCycle(pending, pending.year + 2);
assert.equal(amendment.status, 'ratified');
assert.equal(pending.government.promises.length, 0);
console.log('Federal migration checks passed.');
