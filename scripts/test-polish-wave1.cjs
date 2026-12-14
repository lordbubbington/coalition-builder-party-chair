'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const context = vm.createContext({ console, atob, btoa, Blob, Response, DecompressionStream, setTimeout, clearTimeout });
context.window = context;
for (const [, file] of fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([\w.-]+\.js)/g)) {
  if (file === 'app.js') break;
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
const E = context.PartyChairEngine;
const g = E.createGame({ baseTemplateId: 'people' });
const quest = id => context.PartyChairData.OVERALL_PRIORITY_QUESTS.find(q => q.id === id);

const accept = (id, game = g) => E.applyQuestAcceptanceBonus(game, id);
const reward = (id, game = g) => E.applyQuestCompletionRewards(game, [id], {});
const mandate = reward('win-re-election', { ...g, governingParty: 'people' });
assert.equal(E.mandateFactor({ ...mandate, year: 2030 }), 0.5);
assert.equal(E.mandateFactor({ ...mandate, year: 2032 }), 1);
assert.equal(E.mandateFactor({ ...mandate, governingParty: 'heritage' }), 1);
assert.equal(reward('improving-brand', reward('winning-swing-voters')).transferAppealBonus, 0.1);

const swing = quest('winning-swing-voters');
const trusted = { ...g, trust: { independents: 65 } };
assert.equal(swing.checkCompletion(trusted, { independentVotes: { people: 3, heritage: 3 } }), false);
assert.equal(swing.checkCompletion(trusted, { independentVotes: { people: 4, heritage: 3 } }), true);
const issueGame = { ...g, priorities: { main: ['push-our-issues'], additional:
  ['voting-rules', 'climate-action', 'business-regulation'].map(targetId => ({ type: 'issue', targetId })) },
  passedBills: [{ id: 'clean-industry', stateId: 'VA' }, { id: 'family-care', stateId: 'CA' }],
  government: { statuteBook: { states: { VA: [] } } } };
assert.equal(quest('push-our-issues').checkCompletion(issueGame), false);
issueGame.government.statuteBook.states.VA.push({ id: 'ranked_ballots', passageCycle: g.year, playerBacked: true });
assert.equal(quest('push-our-issues').checkCompletion(issueGame), false);
issueGame.government.statuteBook.states.VA.push({ id: 'clean-industry', passageCycle: g.year, playerBacked: true });
assert.equal(E.evaluateQuestCompletionAtElection(issueGame, {}).totalPpAwarded, 15);

const expanded = { ...g, federalReforms: { totalHouseSeats: 440, totalSenateSeats: 104 } };
const control = quest('holding-the-trifecta');
const won = { presidentialWinner: 'people', seats: { people: 221 }, senateSeats: { people: 52 } };
assert.equal(control.checkCompletion(expanded, won), true);
assert.equal(control.checkCompletion(expanded, { ...won, seats: { people: 220 } }), false);
assert.equal(control.checkCompletion(expanded, { ...won, senateSeats: { people: 51 } }), false);
const pres = quest('win-re-election');
const incumbent = { id: 'incumbent', name: 'Incumbent' };
const defense = accept('win-re-election', { ...g, governingParty: 'people', currentPresident: incumbent });
const draw = { totalEv: 544, evByParty: { people: 270, heritage: 270, green: 4 }, winningPresident: incumbent };
assert.equal(pres.checkCompletion(defense, draw), false);
assert.equal(pres.checkCompletion(defense, { ...draw, contingentResolution: { electedParty: 'people' } }), true);
const majority = { ...draw, evByParty: { people: 273 } };
assert.equal(pres.checkCompletion(defense, majority), true);
assert.equal(pres.checkCompletion(defense, { ...majority, winningPresident: { id: 'successor' } }), false);

const senate = accept('win-the-senate');
assert.equal(senate.senatePriorityTargets.length, 5);
const key = senate.senatePriorityTargets[0];
const margin = (game, race) => E.estimateRaceMargin(game, race, { fundamentalsOnly: true });
assert.ok(Math.abs(margin(senate, key) - margin(g, key) - 2) < 0.001);
assert.ok(Math.abs(margin(accept('win-the-house'), 'house:PA-01') - margin(g, 'house:PA-01') - 3) < 0.001);

function drive(game, limit) {
  const vm = structuredClone(game.voterModel);
  const pa = vm.states.find(s => s.stateId === 'PA');
  pa.nonVotingPopulations.nonVoters = limit;
  const before = pa.representedVoters;
  const next = E.executeRegistrationDrive({ ...game, voterModel: vm }, { stateId: 'PA' });
  return next.voterModel.states.find(s => s.stateId === 'PA').representedVoters - before;
}
const doubled = accept('building-brand');
assert.equal(drive(doubled, 100000), drive(g, 100000) * 2);
assert.equal(drive(doubled, 100), 100);
for (const [count, expected] of [[15, 500000], [2, 70000]]) {
  const voterModel = structuredClone(g.voterModel);
  let available = count;
  for (const s of voterModel.states) s.nonVotingPopulations.nonVoters = s.stateId !== 'DC' && available-- > 0 ? 50000 : 0;
  const next = reward('building-brand', { ...g, voterModel });
  assert.equal(next.brandRegistrations, expected);
  assert.equal(next.voterModel.representedVoters - g.voterModel.representedVoters, expected);
}

const effects = context.GovernmentEffects.create(E);
const capped = { factions: ['source', 'a', 'b', 'c'].map((id, i) => ({ id, partyId: 'people',
  sliders: { economic: i, social: 5, governance: 5 } })),
  government: { policy: { VA: { factions: { source: { remaining: 1 } } } } },
  voterModel: { states: [{ stateId: 'VA', factions: { source: 600, a: 19999995, b: 20000000, c: 10 } }] } };
const cooled = effects.coolFactions(capped).voterModel.states[0].factions;
assert.equal(cooled.a, 20000000);
assert.equal(cooled.b, 20000000);
assert.equal(cooled.c, 305);
assert.equal(cooled.source, 300);

const deadlock = quest('force-12th-amendment-deadlock');
assert.equal(deadlock.checkCompletion(g, draw), true);
assert.equal(deadlock.checkCompletion(g, { ...draw, evByParty: { people: 200, heritage: 70, green: 274 } }), false);

const donor = reward('satisfying-base', { ...g, trust: { ...g.trust, supporters: 80 },
  pendingAutopsyOptions: [{ id: 'donor', effects: { politicalPower: 6, supporterTrust: -15 } }] });
const apply = year => context.AutopsySystem.applyAutopsyOption({ ...donor, year }, 'donor');
assert.equal(apply(2030).trust.supporters, 80);
assert.equal(apply(2032).trust.supporters, 65);
assert.equal(E.getPoliticalPower(apply(2030)), E.getPoliticalPower(donor) + 6);

const minor = E.createGame({ baseTemplateId: 'green' });
const empty = { ...minor, seats: 0, sittingMembers: [], governorships: {},
  stateHouseSeatCounts: {}, stateSenateSeatCounts: {}, stateLegislatures: { PA: ['green', 'green'] } };
const upper = { PA: { green: 6, total: 10, people: 4 } };
const foothold = { ...empty, stateSenateSeatCounts: upper };
assert.equal(E.evaluateAscensionGauntlet(foothold, 'player').stateLegSeats, 6);
assert.ok(context.AutopsySystem.evaluateAutopsyMilestones(foothold, 'player').newlyEarnedIds.includes('firstStateLegSeat'));
const first = quest('win-first-seat');
assert.equal(first.checkCompletion(empty, { seats: { green: 1 } }), false);
assert.equal(first.checkCompletion(empty, foothold), true);
assert.equal(first.checkCompletion(foothold, foothold), false);
for (const id of ['win-first-house-seat', 'win-first-senate-seat', 'win-first-governorship']) {
  assert.equal(quest(id).checkEligibility(empty), false);
  assert.equal(quest(id).checkEligibility(foothold), true);
  assert.equal(quest(id).checkEligibility({ ...empty, stateHouseSeatCounts: { PA: { green: 5, total: 10 } } }), false);
}
const senateOnly = { ...minor, contestedStateSenateSlates: { PA: 5 }, contestedStateHouseSlates: {}, contestedStateLegSlates: {} };
const target = E.findClosestRaceForCategory(senateOnly, 'stateLeg');
assert.match(target.raceId, /^PA-SD-/);
const pct = game => E.resolveStateLegislatureDistricts(game, 'PA', 'upper').seats.find(s => s.districtId === target.raceId).playerPct;
assert.ok(Math.abs(pct(accept('win-first-seat', senateOnly)) - pct(senateOnly) - 5) < 1e-6);

const future = { ...g, year: 2050, governingParty: 'heritage', federalReforms: { nextPresidentialYear: 2050 },
  partyApprovals: { people: { genericBallot: 30 } } };
assert.equal(quest('win-white-house').checkEligibility(future), true);
assert.equal(quest('take-back-white-house').checkEligibility(future), false);
future.elections = [{ year: 2030, type: 'presidential', presidentialWinner: 'people' }];
assert.equal(quest('take-back-white-house').checkEligibility(future), true);
assert.equal(quest('win-white-house').checkEligibility(future), false);
const expandedSenate = { ...g, federalReforms: { senateExpanded136: true } };
for (const people of [60, 68, 69]) {
  assert.equal(quest('win-filibuster-proof-majority').checkCompletion(expandedSenate, { senateSeats: { people } }), people >= 69);
}
const count = st => Object.values(st.factions).reduce((a, b) => a + b, 0);
for (const id of ['win-300-seats', 'win-filibuster-proof-majority', 'impeach-sitting-president']) {
  const after = reward(id, minor).voterModel;
  for (const [i, st] of after.states.entries()) {
    const old = minor.voterModel.states[i], before = old.affiliations, now = st.affiliations;
    assert.equal(count(old), count(st));
    for (const p of ['people', 'heritage']) assert.equal(now[p], st.stateId === 'DC' ? before[p] : Math.ceil(before[p] / 2));
    assert.equal(now.people + now.heritage + now.independent, before.people + before.heritage + before.independent);
  }
  for (const p of ['people', 'heritage', 'independent']) {
    assert.equal(after.affiliations[p].representedVoters, after.states.reduce((n, st) => n + st.affiliations[p], 0));
  }
}
minor.partyTiers.green = 2;
const endorse = game => E.offerFusionEndorsement(game, { raceId: 'senate:PA', partnerPartyId: 'people' });
const fused = endorse(minor);
assert.equal(fused.government.legislativeDeals[0].type, 'chip');
assert.ok(fused.government.proposals.some(p => p.stateId === 'PA' && p.id === 'ranked_ballots' &&
  p.tier === 'bold' && p.sponsor === 'people'));
assert.ok(!fused.government.statuteBook.states.PA.some(e => e.id === 'ranked_ballots'));
assert.equal(fused.government.legislativeDeals[0].partyId, 'people');
assert.equal(endorse(fused).government.legislativeDeals.length, 1);

const brand = quest('building-brand');
const states = g.voterModel.states.filter(st => st.stateId !== 'DC');
const brandGame = n => ({ player: minor.player, stateChapters: {}, sittingMembers: [], governorships: {}, stateLegislatures: {},
  representatives: [], stateHouseSeatCounts: {}, stateSenateSeatCounts: {},
  ballotAccess: { green: { presidential: Object.fromEntries(states.slice(0, n).map(s => [s.stateId, true])) } },
  voterModel: { voterScale: '1:1', states: states.map(s => ({ stateId: s.stateId,
    affiliations: { green: 100000, people: 2500000 } })) } });
assert.equal(brand.checkCompletion(brandGame(39)), false);
assert.equal(brand.checkCompletion(brandGame(40)), true);
const short = brandGame(40);
short.voterModel.states[0].affiliations.green--;
assert.equal(brand.checkCompletion(short), false);

const election = E.resolveVersion01GeneralElection(reward('improving-brand', {
  ...g, priorities: { ...g.priorities, main: ['winning-swing-voters'] },
  trust: { ...g.trust, independents: 80 },
})).lastElection;
const allocated = Object.values(election.legislature.independentVotes).reduce((a, b) => a + b, 0);
const voters = election.states.reduce((sum, s) => sum + s.participatingVoters, 0);
const votes = election.states.reduce((sum, s) => sum + s.shares.people * s.participatingVoters, 0);
assert.ok(Math.abs(election.nationalVote.people - votes / voters) <= .0051);
assert.ok(allocated > 0);
assert.equal(election.questOutcomes[0].completed, swing.checkCompletion(trusted, election));
console.log('Wave 1 checks passed.');
