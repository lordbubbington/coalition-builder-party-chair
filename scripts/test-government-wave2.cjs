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
const maps = context.RedistrictingBallotSystem;
const sid = 'OH';
const book = g => g.government.statuteBook.states[sid];
const all = maps.BALLOT_INITIATIVE_ARCHETYPES;
function resolve(g, archetypeId, margin = 60) {
  return maps.resolveElectionNightBallotInitiatives({ ...g, states: [{ id: sid, leanPercent: 0 }], activeBallotInitiatives: [
    { stateId: sid, cycleYear: g.year, archetypeId, counterFundingMarginDelta: margin },
  ] });
}
for (const { id } of all) {
  const g = resolve(game, id);
  const entry = book(g).find(e => e.enactedVia === 'ballot_initiative');
  assert.ok(entry, id);
  assert.equal(entry.id, id === 'ranked_choice_voting' ? 'ranked_ballots' : id);
  assert.equal(entry.passageCycle, game.year);
  assert.ok(engine.lawsCatalog.find(l => l.id === entry.id && l.scope === 'state'));
}
assert.equal(book(resolve(game, 'min_wage_hike', -60)).length, 0);
assert.equal(book(game).length, 0);
function fixture(input, governor = 'people', seats = 100) {
  return engine.setPoliticalPower({ ...input, phase: 'off-cycle-interlude', offCycle: { active: true },
    governorships: { ...input.governorships, OH: governor },
    stateHouseSeatCounts: { OH: { people: seats, total: 100 } },
    stateSenateSeatCounts: { OH: { people: 40, total: 40 } },
    factions: [{ id: 'a', partyId: 'people', caucusShare: 1, happiness: 60,
      sliders: { economic: 5, social: 4, governance: 4 } }] }, 5000);
}
function vote(g, lawId, repealId) {
  const request = { lawId, repealId, stateId: sid };
  const preview = engine.resolveLegislativeVotes(g, request);
  if (!preview.positions.a.aligned) request.whips = { a: 'pp' };
  return engine.submitLegislation(g, request);
}
const rcv = resolve(game, 'ranked_choice_voting');
const saved = engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(rcv))));
assert.equal(book(saved)[0].enactedVia, 'ballot_initiative');
assert.ok(engine.reformStates(saved).includes(sid));
for (const replacement of [undefined, 'votingSystem_approval']) {
  const blocked = vote(fixture(saved, 'heritage'), replacement, 'ranked_ballots');
  assert.equal(blocked.result.passed, false);
  assert.equal(blocked.result.governorApproved, false);
  const short = vote(fixture(saved, 'people', 66), replacement, 'ranked_ballots');
  assert.equal(short.result.passed, false);
  assert.equal(short.result.chambers[0].threshold, 67);
  assert.equal(short.result.chambers[1].threshold, 27);
  const senateShort = fixture(saved);
  senateShort.stateSenateSeatCounts.OH.people = 26;
  assert.equal(vote(senateShort, replacement, 'ranked_ballots').result.passed, false);
  const approved = vote(fixture(saved, 'people', 67), replacement, 'ranked_ballots');
  assert.ok(approved.result.passed);
  const m = engine.getGovernmentModifiers(approved.game, 'people', sid);
  assert.ok(m.approval <= -30 && m.trust === -25 && m.turnout <= -15);
  assert.equal(engine.getGovernmentModifiers(approved.game, 'people', 'PA').trust, 0);
  assert.equal(engine.getStateElectoralSystem(approved.game, sid).allRaces, replacement ? 'approval' : 'plurality');
}
// The larger partner sponsors the repeal and provides executive assent.
const bundled = fixture(saved, 'heritage', 45);
bundled.stateHouseSeatCounts.OH.heritage = 55;
bundled.stateSenateSeatCounts.OH = { people: 18, heritage: 22, total: 40 };
const repeal = { action: 'bundle', stateId: sid, repealId: 'ranked_ballots', sponsor: 'heritage',
  offers: [{ partyId: 'heritage', type: 'pp' }] };
if (!engine.resolveLegislativeVotes(bundled, repeal).positions.a.aligned) repeal.whips = { a: 'pp' };
const sponsored = engine.submitLegislation(bundled, repeal);
assert.ok(sponsored.result.passed);
assert.equal(sponsored.game.government.opinion.OH.overturn.party, 'heritage');
assert.equal(engine.getGovernmentModifiers(sponsored.game, 'people', sid).trust, 0);
const mature = vote(fixture({ ...saved, year: saved.year + 10 }), undefined, 'ranked_ballots');
assert.ok(mature.result.passed);
assert.equal(engine.getGovernmentModifiers(mature.game, 'people', sid).trust, 0);
const policy = resolve(game, 'min_wage_hike');
assert.equal(vote(fixture(policy, 'heritage'), undefined, 'min_wage_hike').result.passed, false);
const base = fixture(game);
const enact = (g, id) => {
  const out = vote(g, id);
  assert.ok(out.result.passed, id);
  return out.game;
};
const mixed = enact(enact(enact(base, 'legislative_mmp'), 'votingSystem_approval'), 'presidentialEvRule_proportional_ev');
assert.equal(engine.getStateElectoralSystem(mixed, sid, 'stateLeg').effectiveSystem, 'mmp');
assert.equal(engine.getStateElectoralSystem(mixed, sid, 'presidential').effectiveSystem, 'approval');
assert.equal(engine.getStateElectoralSystem(mixed, sid, 'presidential').presidentialEvRule, 'proportional_ev');
assert.throws(() => enact(mixed, 'legislative_stv'), /conflict/);
const compact = enact(base, 'npvic');
assert.ok(engine.getNpvicTotalEV(compact) > engine.getNpvicTotalEV(base));
assert.ok(!vote(compact, undefined, 'npvic').game.npvicStates.includes(sid));
const mail = enact(resolve(base, 'auto_voter_registration'), 'universal-vote-by-mail');
assert.equal(mail.government.policy.OH.autoVoterRegistration, true);
assert.equal(engine.getGovernmentModifiers(mail, 'people', sid).turnout -
  engine.getGovernmentModifiers(base, 'people', sid).turnout, 2.5);
const early = enact({ ...base, electionDayWeatherPenalty: { OH: 5 },
  factions: [{ ...base.factions[0], name: 'Union workers' }] }, 'early-voting-expansion');
assert.equal(engine.getGovernmentModifiers(early, 'people', sid).turnout, 1.8);
const eased = enact(base, 'ballot_access_eased');
const standard = engine.getStatutoryBallotRule(sid, base);
const lower = engine.getStatutoryBallotRule(sid, eased);
assert.equal(lower.signaturesRequired, Math.ceil(standard.signaturesRequired / 2));
assert.equal(lower.retentionThresholdPct, standard.retentionThresholdPct / 2);
assert.deepEqual(base.ballotAccess, eased.ballotAccess);
console.log('Wave 2 state legislation and ballot protections passed.');
const priority = context.PartyChairData.OVERALL_PRIORITY_QUESTS.find(q => q.id === 'break-the-duopoly-reform');
const priorities = { startingReformStates: engine.reformStates(game) };
assert.equal(priority.checkCompletion({ ...game, priorities }), false);
assert.equal(priority.checkCompletion({ ...rcv, priorities }), true);
assert.equal(priority.checkCompletion({ ...compact, priorities }), false);
assert.equal(engine.getStatutoryBallotRule(sid, enact(base, 'strict-photo-id')).signaturesRequired,
  Math.ceil(standard.signaturesRequired * 1.2));
const ui = context.GovernmentUI;
ui.openState(sid);
assert.match(ui.render(base), /Nonpartisan Top Four/);
const ai = (x, extra) => engine.runAIGoverning(engine.setPoliticalPower({ ...base,
  stateHouseSeatCounts: { OH: { heritage: 100 } }, stateSenateSeatCounts: { OH: { heritage: 40 } },
  factions: [{ id: 'heritage', partyId: 'heritage', voters: 100, caucusShare: 1,
    sliders: { economic: x, social: x, governance: x } }], ...extra }, 1000, 'heritage'));
const strict = ai(7, { stateBillRequests: { OH: { sponsor: 'heritage', id: 'strict-photo-id' } } });
assert.equal(strict.government.aiAgenda.OH.lawId, 'strict-photo-id');
assert.ok(strict.government.policy.OH.photoId);
const map = { active: false, year: 2030, controlledStates: [
  { stateId: sid, controllingParty: 'heritage', controlType: 'rival_trifecta' },
], selections: { OH: 'fair_compact' } };
const rival = ai(5, { year: 2030, redistrictingWarRoom: map });
assert.equal(rival.government.aiAgenda.OH.lawId, 'map_fair_compact');
assert.ok(book(rival).some(e => e.id === 'map_fair_compact'));
const locked = { ...base, year: 2030, redistrictingWarRoom: map, redistrictingCommissions: { OH: true } };
assert.throws(() => enact(locked, 'map_fair_compact'), /conflict/);
const independent = { ...locked, redistrictingCommissions: {}, federalReforms: { mandatoryNonpartisanRedistricting: true } };
assert.throws(() => enact(independent, 'map_fair_compact'), /conflict/);
console.log('Wave 2 priority, AI and commission checks passed.');
const census = engine.runDecennialRedistricting({ ...base, year: 2030,
  stateLegislatures: { ...base.stateLegislatures, OH: ['people', 'people'] } }, 2030);
const draft = maps.commitDecadeMap(census, { forceFairCompact: true });
assert.equal(draft.redistrictingWarRoom.selections.OH, 'nonpartisan');
assert.ok(!book(draft).some(e => e.id.startsWith('map_')));
ui.openState(sid);
assert.match(ui.render(draft), /Non-Partisan Redistricting/);
const enactedMap = enact(fixture(draft), 'map_nonpartisan');
assert.ok(book(enactedMap).some(e => e.id === 'map_nonpartisan'));
assert.throws(() => enact(enactedMap, 'map_nonpartisan'), /conflict/);
assert.equal(enactedMap.currentHouseMap.modelDistricts.length, census.totalHouseSeats);
assert.match(maps.REDISTRICTING_STRATEGIES.nonpartisan.description, /all political parties excluded/);
console.log('Decennial player vote and nonpartisan map passed.');
const markup = context.VotingReformsUI.renderElectoralSystemsVisualMap(mixed, 'legislative', sid);
assert.match(markup, /data-state-laws="OH"/);
assert.doesNotMatch(markup, /<select|toggle-npvic/);
const panel = { querySelector: () => null, replaceWith() {} };
const template = { content: { firstElementChild: panel } };
context.document.querySelector = () => panel;
context.document.createElement = () => template;
const protectedGame = fixture(rcv);
ui.openState(sid);
ui.render(protectedGame);
ui.bind(protectedGame, () => assert.fail('Cancelled repeal was submitted'));
const click = (gov, key) => panel.onclick({ target: { closest: () => ({ dataset: { gov, key } }) } });
click('repeal', 'ranked_ballots');
assert.match(template.innerHTML, /massive local backlash/);
let warning;
context.confirm = text => { warning = text; return false; };
click('vote');
assert.match(warning, /two-thirds.*governor approval.*10 years.*approval.*trust.*turnout/);
console.log('Read-only map and repeal confirmation passed.');
