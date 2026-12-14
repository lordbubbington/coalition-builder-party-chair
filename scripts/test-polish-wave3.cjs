'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const context = vm.createContext({ console, atob, btoa, Blob, Response, DecompressionStream, setTimeout, clearTimeout });
context.window = context;
for (const [, file] of fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([\w.-]+\.js)/g)) {
  if (file === 'app.js') break;
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
const E = context.PartyChairEngine, D = context.PartyChairData, A = context.AutopsySystem;
const party = { baseTemplateId: 'green' };
const pres = share => ({ year: 2028, type: 'presidential', nationalVote: { green: share } });
const sample = share => ({ player: party, year: 2028, elections: [pres(share)] });
const raw = share => E.computePartyInstitutionalTierRaw(sample(share), 'green');
assert.equal(raw(2.49), 1);
assert.equal(raw(2.5), 2);
assert.equal(raw(14.99), 3);
assert.equal(raw(15), 4);
const scaled = E.evaluateAscensionGauntlet({ player: party, voterModel: { states: [
  { affiliations: { heritage: 180000000 } }
] } });
assert.ok(scaled.requirement.includes(scaled.paths.grassroots_expansion.absoluteTarget.toLocaleString('en-US')));
const active = { ...sample(5), phase: 'general-campaign', campaign: { active: true }, lastNationalPoll: { player: 15 } };
assert.equal(E.computePartyInstitutionalTierRaw(active, 'green'), 4);
assert.equal(E.computePartyInstitutionalTierRaw({ ...active, campaign: { active: false } }, 'green'), 3);
assert.equal(E.computePartyInstitutionalTierRaw({ ...active, year: 2030 }, 'green'), 3);
const offices = { ...sample(15), seats: 100, sittingMembers: Array.from({ length: 10 }, () => ({ office: 'senate', party: 'green' })),
  governorships: Object.fromEntries(D.STATES.slice(0, 10).map(st => [st.id, 'green'])) };
assert.equal(E.computePartyInstitutionalTierRaw(offices, 'green'), 5);
assert.equal(E.computePartyInstitutionalTierRaw({ ...offices, seats: 99 }, 'green'), 4);
const cap = { ...sample(15), partyTiers: { green: 0 }, enteringPartyTiers: { green: 0 } };
for (let i = 0; i < 2; i++) {
  cap.partyTiers = E.evaluatePartyInstitutionalTiers(cap);
  assert.equal(cap.partyTiers.green, 1);
}
const drop = { ...sample(1), year: 2032, partyTiers: { green: 4 } };
assert.equal(E.evaluatePartyInstitutionalTiers(drop).green, 4);
drop.elections.push({ ...pres(1), year: 2032 });
drop.partyTiers = E.evaluatePartyInstitutionalTiers(drop);
assert.equal(drop.partyTiers.green, 3);
assert.equal(E.evaluatePartyInstitutionalTiers(drop).green, 3);
const funds = (tier, share) => E.computeFecMatchingFunds({
  ...sample(share), partyTiers: { green: tier }, lastNationalPoll: { player: 20 }
}).eligible;
assert.equal(funds(2, 5), false);
assert.equal(funds(3, 4.99), false);
assert.equal(funds(3, 5), true);
const mid = { type: 'midterm', presidentialWinner: 'green', nationalVote: { green: 60 },
  presidentialResults: { AL: { shares: { green: 25 } } }, governors: [{ stateId: 'TX', winner: 'green' }] };
const old = { player: party, partyTiers: { green: 2 }, ballotAccess: { green: {
  AL: true, presidential: { AL: true }, house: { 'AL-01': true }, leg: { AL: true }
} } };
const expired = E.applyAutomaticBallotRetention(old, mid);
assert.equal(E.hasBallotAccess(expired, 'green', 'presidential:AL'), false);
assert.ok(expired.ballotAccess.green.TX);
assert.ok(!expired.ballotAccessStatutory.green.AL.qualified);
assert.ok(!expired.ballotAccess.green.house['AL-01'] && !expired.ballotAccess.green.leg.AL);
assert.ok(E.applyAutomaticBallotRetention({ ...old, ballotRetentionLockedCycles: 1 }, mid).ballotAccess.green.AL);
assert.ok(E.applyAutomaticBallotRetention(old, { ...mid, type: 'presidential' }).ballotAccess.green.AL);
const events = E.evaluateViabilityBreakthroughs(old, mid).viabilityBreakthroughs.green;
assert.ok(!events.AL && events.TX);
assert.equal(E.applyPostElectionFactionAutopsy({ ...old, voterModel: {} }, mid).autopsyVerdict, 'Standard Cycle Turnover');
const expanded = { ...old, federalReforms: { totalHouseSeats: 500, totalSenateSeats: 110 } };
const result = { presidentialWinner: 'green', seats: { green: 251 }, senateSeats: { green: 55 } };
const scenario = outcome => A.determineMajorPartyScenario(expanded, outcome, { achievedPriorities: 3 });
assert.equal(scenario(result), 'M10');
assert.equal(scenario({ ...result, seats: { green: 250 } }), 'M9');
assert.equal(scenario({ ...result, senateSeats: { green: 54 } }), 'M9');

const game = E.createGame({ baseTemplateId: 'green', seed: 12345 });
game.presidentialTicket = { people: 'Blue', heritage: 'Red', green: 'Green' };
const offline = E.checkTier4Milestones({ ...game, partyTiers: { green: 4 } });
assert.ok(!offline.pendingDebateStageEvent);
const uncertainty = context.ElectionUncertainty;
context.ElectionUncertainty = { ...uncertainty, evaluateCloseMarginRecounts: (g, input) =>
  uncertainty.evaluateCloseMarginRecounts(g, input, { fixedDelta: -0.1 }) };
const row = { stateId: 'AZ', winner: 'people', margin: 0.05, ev: 11, shares: { people: 50, heritage: 50 } };
const flipped = E.holdElection(game, { winner: 'people', winnerNominee: 'Blue', ticket: game.presidentialTicket,
  states: [row], byState: { AZ: row }, evByParty: { people: 271, heritage: 267 }, totalEv: 538 });
assert.equal(flipped.lastElection.presidentialWinner, 'heritage');
assert.equal(flipped.lastElection.presidentialResults.AZ.winner, 'heritage');
assert.equal(flipped.currentPresident.name, 'Red');
assert.equal(flipped.presidentialTerms.Blue, undefined);

context.ElectionUncertainty.evaluateCloseMarginRecounts = () => ({
  recounts: [], flippedStates: [], evByParty: { people: 260, heritage: 260, green: 18 }
});
game.priorities.main = game.priorities.lockedMainPriorities = ['win-white-house', 'force-12th-amendment-deadlock'];
game.priorities.handLocked = true;
let draw = E.resolveVersion01GeneralElection(game);
assert.ok(draw.pendingContingentElection);
assert.ok(!draw.pendingAutopsy && !draw.lastElection.autopsyReport && !draw.lastElection.presidentialWinner);
draw = E.takeAction(draw, 'election-night-complete');
assert.ok(!draw.pendingAutopsy && !draw.activeAutopsyModal);
const final = E.resolveContingentElection(draw, { endorseParty: 'green', concession: 'none' });
assert.equal(final.currentPresident.name, 'Green');
assert.equal(final.presidentialTerms.Green, 1);
assert.equal(final.lastElection.playerWon, true);
assert.equal(final.lastElection.presidential.winner, 'green');
assert.equal(final.elections.at(-1).winningPresident.name, 'Green');
assert.equal(final.lastElection.questOutcomes[0].completed, true);
assert.equal(final.lastElection.currentTier, final.partyTiers.green);
assert.equal(final.lastElection.totalPpAwarded, final.lastElection.questOutcomes.reduce((sum, q) => sum + q.ppAwarded, 0));
assert.equal(final.presidency.president, 'Green');
assert.ok(final.pendingAutopsy && final.lastElection.autopsyReport);
let fallback;
context.AutopsySystem = { ...A, buildPendingAutopsy: (g, outcome, options) => {
  fallback = options;
  return A.buildPendingAutopsy(g, outcome, options);
} };
E.takeAction({ ...final, pendingAutopsyOptions: [], electionNight: { active: true },
  lastElection: { ...final.lastElection, questOutcomes: [{ completed: true }, { completed: false }, { completed: true }] }
}, 'election-night-complete');
assert.equal(fallback.achievedPriorities, 2);
assert.equal(fallback.currentTier, final.partyTiers.green);
console.log('Wave 3 trigger checks passed.');
