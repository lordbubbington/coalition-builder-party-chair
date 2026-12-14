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
const sid = 'OH';
const book = g => g.government.statuteBook.states[sid];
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
const quests = id => context.PartyChairData.OVERALL_PRIORITY_QUESTS.find(q => q.id === id);
const save = g => engine.migrateSave(JSON.parse(JSON.stringify(engine.compactGameForSave(g))));
assert.equal(context.PartyChairData.BILLS, undefined);
for (const action of ['introduce-bill', 'endorse-bill', 'pass-bill']) {
  const attempted = engine.takeAction(game, action, { stateId: sid, billId: 'local-transit' });
  assert.equal(engine.getPoliticalPower(attempted), engine.getPoliticalPower(game));
  assert.ok(!attempted.pendingBill);
}
const first = engine.applyQuestCompletionRewards(game, ['win-first-state-legislature'], {});
assert.equal(engine.getPoliticalPower(first), engine.getPoliticalPower(game) + 5);
const pending = save({ ...game, pendingBill: { id: 'local-transit', stateId: sid } });
assert.equal(pending.government.proposals[0].id, 'local-transit');
assert.equal(book(pending).length, 0);
const old = save({ ...game, passedBills: [{ id: 'family-care', stateId: sid, boost: 2, year: game.year }] });
assert.equal(book(old)[0].id, 'childcare');
assert.equal(old.government.policy.OH.supportBoost, 2);
assert.equal(old.passedBills, undefined);
assert.equal(save(old).government.policy.OH.supportBoost, 2);
for (const [id, domain] of Object.entries({
  'local-transit': 'transportation', 'clean-industry': 'climate', 'small-business': 'business-regulation',
  'open-records': 'corruption-ethics', childcare: 'childcare', 'civic-compact': 'state-federal',
})) {
  const law = engine.lawsCatalog.find(l => l.id === id);
  assert.equal(law.domain, domain);
  const enacted = vote(fixture(game), id).game;
  assert.equal(enacted.memberships, game.memberships + 4);
  assert.ok(book(enacted)[0].supportBoost);
  assert.equal(enacted.government.policy.OH.supportBoost, book(enacted)[0].supportBoost);
  const repealed = vote(enacted, undefined, id).game;
  assert.equal(repealed.government.policy.OH?.supportBoost, undefined);
  assert.equal(book(game).length, 0);
}
const deal = engine.resolveKingmakerNegotiation({ ...game, pendingKingmakerNegotiations: [
  { id: 'oh-alliance', chamber: 'stateLeg', stateId: sid, playerSeats: 1, canKingmakeRep: true }] }, { chamber: 'stateLeg', stateId: sid, partner: 'heritage',
  concession: 'electoral_reform', reformType: 'rcv' });
assert.equal(deal.ballotAccess.people.senate.OH, true);
assert.equal(book(deal).length, 0);
const alliance = quests('forge-unlikely-alliance');
assert.equal(alliance.checkCompletion(deal), false);
engine.queueVotingBill(deal, sid, 'mmp');
engine.queueVotingBill(deal, sid, 'mmp');
assert.equal(deal.government.proposals.length, 2);
const ready = fixture(save(deal));
assert.equal(ready.government.proposals.length, 2);
assert.match(context.GovernmentUI.render(ready), /Review legislation/);
assert.equal(engine.quotePartner(ready, { stateId: sid, lawId: 'ranked_ballots' }, 'heritage').amount, 0);
const passed = vote(ready, 'ranked_ballots').game;
assert.equal(alliance.checkCompletion(passed), true);
assert.equal(passed.government.proposals.length, 1);
assert.equal(alliance.checkCompletion(vote(passed, undefined, 'ranked_ballots').game), false);
const contingent = engine.resolveContingentElection({ ...game, pendingContingentElection: {} },
  { endorseParty: 'heritage', concession: 'electoral_reform', reformType: 'approval', targetStates: ['OH', 'OH'] });
assert.equal(contingent.government.proposals.length, 4);
assert.equal(book(contingent).length, 0);
for (const event of context.PartyChairData.OCTOBER_SURPRISES.filter(e => e.choices.some(c => c.lawId))) {
  const g = engine.applyCampaignEventChoice({ ...game, campaign: { currentEvent: event, week: 4 } }, 0);
  assert.equal(g.government.proposals[0].id, event.choices[0].lawId);
  assert.equal(g.government.statuteBook.federal.length, 0);
}
const autopsy = context.AutopsySystem.applyAutopsyOption({ ...game,
  pendingAutopsyOptions: [{ id: 'test', resolvedStateIds: [sid], effects: { enactReform: 'approval' } }],
}, 'test');
assert.equal(autopsy.government.proposals[0].id, 'votingSystem_approval');
assert.equal(book(autopsy).length, 0);
const campaign = { ...game, campaignEvents: { pendingEvent: { id: 'ev_t2_05', context: { stateId: sid },
  choices: [{ id: 'co_sponsor_rcv' }], month: 1, year: game.year } } };
context.CampaignEventsSystem.resolveCampaignEvent(campaign, 'co_sponsor_rcv');
assert.equal(campaign.government.proposals[0].id, 'ranked_ballots');
assert.equal(book(campaign).length, 0);
const wing = { ...game.factions.find(f => f.partyId === 'people'), keyIssues: ['Climate Action'], stateId: sid };
const manage = mode => context.CampaignOverhaul.resolveStep3FactionManagement({
  ...game, campaign: { active: true }, factions: [wing],
}, { mode, factionId: wing.id });
assert.equal(manage('funding-concession').government.proposals.length, 0);
assert.equal(manage('policy-concession').government.proposals[0].id, 'clean-industry');
const target = { ...game };
engine.queuePolicyConcession(target, { keyIssues: ['Climate Action'], stateId: sid });
assert.equal(target.government.proposals[0].id, 'clean-industry');
const coalition = fixture({ ...game, partySystems: { ...game.partySystems, coalitionSystem: {
  mmpActive: true, stability: 70, playerRole: 'senior', activeAccords: [{ axis: 'economic', direction: 'min', threshold: 5 }],
} } });
const crossed = vote(coalition, 'local-transit').game;
assert.equal(crossed.partySystems.coalitionSystem.stability, 50);
assert.equal(vote(crossed, undefined, 'local-transit').game.partySystems.coalitionSystem.stability, 56);
const era = context.PartySystemsEngine.transitionToPartySystem(fixture(game),
  context.PartySystemsData.ALL_ERAS_BY_ID.era_14_tripartite_corporatist, 2040);
const labor = { ...era.factions[0], name: 'Labor' };
const check = factions => engine.resolveLegislativeVotes({ ...era, factions }, { lawId: 'local-transit', stateId: sid });
assert.equal(check([labor]).passed, false);
assert.equal(check([labor, { ...labor, id: 'b', name: 'Business' }]).passed, true);
const priorities = { additional: ['local-transit', 'climate-action', 'family-care'].map(targetId => ({ type: 'issue', targetId })) };
const transport = vote(fixture({ ...game, priorities }), 'local-transit').game;
const pushIssues = quests('push-our-issues');
assert.equal(pushIssues.checkCompletion(transport), false);
assert.equal(pushIssues.checkCompletion(save(vote(transport, 'clean-industry').game)), true);
const energy = 'energy_independence_pac';
const funded = fixture({ ...game, player: { ...game.player, axes: { climate: 8 } },
  darkMoneyBlocs: { activeBlocs: [energy], blocs: {}, donorRevolts: [] } });
const revolt = vote(funded, 'local-transit').game;
assert.ok(revolt.darkMoneyBlocs.blocs[energy].revolted);
assert.equal(vote(revolt, 'open-records').game.darkMoneyBlocs.donorRevolts.length, 1);
console.log('Wave 3 Governing migration checks passed.');
