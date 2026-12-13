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
const dec = engine.runDecennialRedistricting(dc, 2030);
parity(dec, 435);
assert.equal(dec.totalEv, 539);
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
assert.equal(vote(loaded, null, 'sabato_senate_136').totalSenateSeats, 100);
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
console.log('Federal migration checks passed.');
