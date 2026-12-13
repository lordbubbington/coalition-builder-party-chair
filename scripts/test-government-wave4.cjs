// Run the entire migration suite with node scripts/test-government-wave4.cjs.
for (const wave of [1, 2, 3]) require('./test-government-wave' + wave + '.cjs');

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
const roundTrip = g => engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(g))));
const legacy = {
  ...game, government: undefined, stateStatutesMigrated: undefined,
  pendingBill: { id: 'local-transit', stateId: 'OH', year: 2026, endorsements: ['labor'] },
  passedBills: [{ id: 'family-care', stateId: 'OH', boost: 2, year: 2024 }],
  pendingChamberReformChoice: { stateId: 'PA', currentSystem: 'plurality', year: 2026 },
  electoralReformHistory: [{ year: 2024, states: ['PA'], reformType: 'stv' }],
  priorities: { ...game.priorities, startingReformStates: ['AK'] },
  stateVotingLaws: { OH: ['strict-photo-id', 'early-voting-expansion', 'strict-photo-id'] },
  stateElectoralSystems: { OH: { general: 'approval', legislative: 'mmp', evRule: 'proportional_ev' },
    PA: 'stv', VA: { allRaces: 'open_list_pr' } },
  passedStateInitiatives: { NV: ['ranked_choice_voting'] },
  lastBallotInitiativeResults: [{ stateId: 'NV', archetypeId: 'ranked_choice_voting', passed: true, cycleYear: 2022 }],
  federalReforms: { history: ['wyoming_rule', 'cube_root_rule', 'compulsory_voting',
    'repeal_compulsory_voting', 'sabato_rotating_primaries'].map((reformId, i) => ({ reformId, year: 2018+i*2 })) },
  constitutionalAmendments: { amendments: {
    dc_statehood: { status: 'proposed', ratifiedStates: ['OH', 'PA'], proposedYear: 2024 },
    sabato_mended_ec: { status: 'ratified', ratifiedStates: ['AK', 'OR'], ratifiedYear: 2020 },
  }, history: [{ id: 'sabato_mended_ec', ratifiedYear: 2020 }] },
};
const migrated = roundTrip(legacy);
const book = migrated.government.statuteBook;
const ids = entries => Array.from(entries, e => e.id).sort();
assert.deepEqual(ids(book.states.OH), ['childcare','early-voting-expansion','legislative_mmp',
  'presidentialEvRule_proportional_ev','strict-photo-id','votingSystem_approval']);
assert.deepEqual(ids(book.states.PA), ['legislative_stv']);
assert.ok(ids(book.states.VA).includes('legislative_open_list_proportional'));
assert.equal(book.states.NV[0].enactedVia, 'ballot_initiative');
assert.equal(book.states.NV[0].passageCycle, 2022);
for (const sid of ['AK','ME','NE','CA']) assert.deepEqual(ids(book.states[sid]), ids(game.government.statuteBook.states[sid]));
assert.deepEqual(ids(book.federal), ['cube_root_rule','sabato_mended_ec','sabato_regional_primaries']);
assert.equal(book.federal.find(e => e.id === 'sabato_mended_ec').passageCycle, 2020);
assert.equal(migrated.totalHouseSeats, 692);
assert.deepEqual(ids(migrated.government.proposals), ['local-transit','ranked_ballots']);
assert.ok(migrated.government.proposalHistory.some(p => p.id === 'compulsory_voting' && p.status === 'repealed'));
assert.ok(migrated.government.proposalHistory.some(p => p.endorsements?.includes('labor')));
for (const key of ['pendingBill','passedBills','pendingChamberReformChoice']) assert.ok(!(key in migrated));
for (const [id, am] of Object.entries(legacy.constitutionalAmendments.amendments))
  assert.deepEqual(Array.from(migrated.constitutionalAmendments.amendments[id].ratifiedStates), am.ratifiedStates);
const again = roundTrip(migrated);
for (const key of ['statuteBook','proposalHistory','proposals'])
  assert.deepEqual(JSON.parse(JSON.stringify(again.government[key])), JSON.parse(JSON.stringify(migrated.government[key])), key);
assert.equal(again.constitutionalAmendments.history.length, 1);
assert.equal(again.memberships, game.memberships);
assert.deepEqual(Array.from(again.priorities.startingReformStates), ['AK']);
assert.ok(again.government.proposalHistory.some(p => p.id === 'legislative_stv' && p.year === 2024));
const preWave4 = roundTrip({ ...game, federalReforms: { ...game.federalReforms,
  history: [{ reformId: 'compulsory_voting', year: 2020 }] } });
assert.ok(!preWave4.federalReforms.compulsoryVoting);
const recovered = roundTrip({ ...legacy, constitutionalAmendments: {
  amendments: { dc_statehood: { status: 'ratified', ratifiedYear: 2024, ratifiedStates: ['OR'] } },
}, federalReforms: { history: [{ reformId: 'pr_statehood', year: 2022 }] } });
assert.ok(recovered.prStatehood && recovered.dcStatehood);
assert.equal(recovered.totalHouseSeats, 440);
assert.equal(recovered.totalSenateSeats, 104);
assert.equal(recovered.pendingMilestonePopups?.length || 0, game.pendingMilestonePopups?.length || 0);
const cleared = roundTrip({ ...again, government: { ...again.government, statuteBook: { ...book, federal: [] } } });
assert.equal(cleared.government.statuteBook.federal.length, 0);
assert.equal(cleared.federalReforms.regionalPrimaries, false);
console.log('Legacy save, ratifications, defaults and repeat loads passed.');

for (const file of ['app.js', 'index.html', 'ui-setup-views.js', 'engine.js', 'data.js']) {
  assert.doesNotMatch(read(file), /\bBILLS\b|introduce-bill|endorse-bill|pass-bill|chamberReformChoiceModalMarkup|resolve-chamber-reform/);
}
const cps = context.CoalitionPoliticsSystem;
assert.equal(cps.isPrimaryRulesEditable(game), false);
const midterm = { ...game, year: 2030, phase: 'organizing', treasury: 25, organizingActionsRemaining: 10, actionsLeft: 10 };
assert.match(cps.renderPrimaryRulesPanel(midterm), /Rules &amp; Bylaws Committee/);
const changed = engine.takeAction(midterm, 'update-primary-rules', {
  allocation: 'winner_take_all_states', superdelegatePct: 15, eligibility: 'open', votingMethod: 'rcv',
});
assert.equal(cps.getPartyPrimaryRules(roundTrip(changed), 'people').votingMethod, 'rcv');
assert.deepEqual(ids(changed.government.statuteBook.federal), []);
console.log('Retired handlers and Rules & Bylaws Committee passed.');

context.qaGame = again;
context.addEventListener = () => {};
const app = read('app.js').replace(/^render\(\);/m,
  'game = window.qaGame; game.turnStep = 5; return step4WorkMarkup();')
  .replace('catch (bootErr) {', 'catch (bootErr) { throw bootErr;');
vm.runInContext(app, context, { filename: 'app.js' }).then(html => {
  assert.match(html, /data-main-tab="governing">Open Legislation/);
  assert.doesNotMatch(html, /undefined|introduce-bill|endorse-bill|pass-bill/);
  const opened = engine.takeAction(again, 'set-active-tab', { tab: 'governing' });
  assert.equal(opened.activeTab, 'governing');
  assert.match(context.GovernmentUI.render(opened), /Review legislation/);
  console.log('Step 5 and Governing navigation passed.');
}).catch(error => { console.error(error); process.exitCode = 1; });
