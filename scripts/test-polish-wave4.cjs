'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const context = vm.createContext({ console, atob, btoa, Blob, Response, DecompressionStream, setTimeout, clearTimeout });
context.window = context;
// Game creation seeds the simulation from the clock. Keep boundary cases reproducible.
vm.runInContext('Date.now = () => 1800000000000', context);
for (const [, file] of fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([\w.-]+\.js)/g)) {
  if (file === 'app.js') break;
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
const E = context.PartyChairEngine, D = context.PartyChairData, core = context.TrifectaReformsCore;
const player = { baseTemplateId: 'green' };
const first = D.OVERALL_PRIORITY_QUESTS.find(q => q.id === 'win-first-seat');
const house = { seats: { green: 1 }, legislature: { districts: [{ stateId: 'OH', winner: 'green' }] } };
assert.equal(first.checkCompletion({ player }, house), false);
assert.equal(first.checkCompletion({ player }, { stateSenateSeatCounts: { OH: { green: 1 } } }), true);
for (const [share, tier] of [[14.99, 3], [15, 4]]) {
  const elections = [{ type: 'presidential', year: 2028, nationalVote: { green: share } }];
  assert.equal(E.computePartyInstitutionalTierRaw({ player, elections, year: 2028 }, 'green'), tier);
}
const ballot = E.applyAutomaticBallotRetention({ player, partyTiers: { green: 2 },
  ballotAccess: { green: { OH: true, presidential: { OH: true }, leg: { OH: true } } } },
  { type: 'midterm', presidentialResults: { OH: { shares: { green: 50 } } } });
assert.equal(E.hasBallotAccess(ballot, 'green', 'presidential:OH'), false);
assert.ok(!ballot.ballotAccess.green.leg.OH);

const base = E.createGame({ baseTemplateId: 'people', seed: 12345 });
assert.equal(base.version, '1.2.9');
assert.equal(E.SAVE_KEY, 'partyChairGame.save.v1.2.9');
const reload = g => E.migrateSave(JSON.parse(JSON.stringify(E.compactGameForSave(g))));
const reform = { ...base.federalReforms, presidentialTermYears: 6, termCycleOverhaul: true,
  nextPresidentialYear: 2034, presidentialRetentionReferendum: true, senateExpanded136: true };
const amended = { ...base, year: 2034, federalReforms: reform, prStatehood: true, dcStatehood: true,
  governingParty: 'heritage', currentPresident: { partyId: 'heritage', terms: 1, name: 'Incumbent', electedYear: 2028 } };
for (const [prStatehood, dcStatehood, total, majority] of [
  [false, false, 136, 69], [true, false, 138, 70], [false, true, 137, 69], [true, true, 139, 70],
]) {
  const g = { ...amended, prStatehood, dcStatehood };
  const staggered = [2030, 2032, 2034].flatMap(y => E.getActiveSenateRaces(g, y));
  assert.equal(staggered.length, total);
  assert.equal(new Set(staggered.map(r => r.seatId)).size, total);
  assert.equal(core.getSenateTotalSeats(g), total);
  assert.equal(core.getSenateMajorityThreshold(g), majority);
  const classes = id => staggered.filter(r => r.stateId === id).map(r => r.senateClass).sort();
  assert.deepEqual(classes('PR'), prStatehood ? [1, 2] : []);
  assert.deepEqual(classes('DC'), dcStatehood ? [2, 3] : [1]);
  const sync = { ...g, federalReforms: { ...reform, syncedSenateCycles: true } };
  assert.equal(E.getActiveSenateRaces(sync, 2032).length, 0);
  const races = E.getActiveSenateRaces(sync, 2034);
  assert.equal(new Set(races.map(r => r.raceKey)).size, total);
  assert.deepEqual(new Set(races.map(r => r.seatId)), new Set(staggered.map(r => r.seatId)));
}
const synced = { ...amended, federalReforms: { ...reform, syncedSenateCycles: true }, presidentialApproval: 51 };
const result = E.resolveVersion01GeneralElection(structuredClone(synced));
const certified = result.lastElection;
assert.equal(certified.type, 'retention');
assert.equal(certified.presidentialRetentionReferendum.retained, true);
assert.equal(result.currentPresident.name, 'Incumbent');
assert.equal(result.currentPresident.terms, 1);
assert.equal(result.federalReforms.nextPresidentialYear, 2036);
assert.equal(result.senateMajorityThreshold, 70);
assert.equal(certified.senate.length, 139);
const holders = g => new Map(g.sittingMembers.filter(m => m.office === 'senate').map(m => [m.seatId, m]));
const senators = holders(result);
assert.equal(senators.size, 139);
for (const race of certified.senate) {
  const m = senators.get(race.seatId);
  assert.equal(m.stateId, race.stateId);
  assert.equal(m.senateClass, race.senateClass);
  assert.equal(m.party, race.winner);
  assert.equal(m.electionYear, 2034);
}
const calls = result.electionNight.timeline.races.filter(r => r.raceKind === 'senate');
assert.equal(new Set(calls.map(c => c.id)).size, 139);
assert.equal(Object.keys(result.electionNight.timeline.senateHoldovers.byParty).length, 0);
assert.equal(result.partyLegitimacy.people, E.computePartyLegitimacy(result, 'people').legitimacy);
assert.equal(result.statePartyLegitimacy.DC.people, E.computePartyLegitimacy(result, 'people', 'DC').legitimacy);
const saved = reload(result);
assert.equal(holders(saved).size, 139);
assert.equal(saved.federalReforms.retentionExtensionUntil, 2036);
const open = E.holdElection({ ...saved, year: 2036, presidentialApproval: 80 });
assert.equal(open.lastElection.type, 'presidential');
assert.equal(open.lastElection.presidentialRetentionReferendum, undefined);
assert.equal(open.federalReforms.nextPresidentialYear, 2042);
const rejected = E.resolveVersion01GeneralElection({ ...structuredClone(amended), presidentialApproval: 50 });
assert.equal(rejected.lastElection.presidentialRetentionReferendum.retained, false);
assert.equal(rejected.lastElection.type, 'presidential');
assert.equal(rejected.federalReforms.nextPresidentialYear, 2040);
assert.ok(rejected.electionNight.timeline.isPresidential);
const contested = new Set(rejected.lastElection.senate.map(r => r.seatId));
assert.equal(contested.size, E.getActiveSenateRaces(amended, 2034).length);
for (const [id, m] of holders(rejected)) assert.equal(m.electionYear === 2034, contested.has(id), id);
const mid = E.holdElection({ ...synced, year: 2032 });
assert.equal(mid.lastElection.type, 'midterm');
assert.equal(mid.lastElection.winningPresident, undefined);

const cross = { ...base, sittingMembers: [{ office: 'senate', stateId: 'OH', party: 'people', caucus: 'green' }] };
assert.equal(E.computePartyLegitimacy(cross, 'people').breakdown.senate, 0);
assert.ok(E.computePartyLegitimacy(cross, 'green').breakdown.senate > 0);
const gov = E.initializeOffCycleInterlude({ ...cross, partyLegitimacy: { green: 0 } });
assert.equal(gov.partyLegitimacy.green, E.computePartyLegitimacy(gov, 'green').legitimacy);
const power = E.auditFactionOfficeholderPower({ ...cross, stateLegislatures: { OH: ['people', 'people'] },
  governingParty: 'heritage', currentPresident: { partyId: 'people' } }, 'people');
assert.equal(power.totalOfficePower, 10.1);
for (const dcStatehood of [false, true]) {
  const marks = E.buildInitialPpMilestones({ player, dcStatehood, stateLegislatures: { DC: ['green', 'green'] } });
  assert.equal(marks.green.firstStateHouseChamber, dcStatehood);
  assert.equal(marks.green.firstStateSenateChamber, dcStatehood);
}
const migrations = E.applyThirdPartyViabilityMigration(amended, { senate: [
  { stateId: 'DC', winner: 'green' }, { stateId: 'PR', winner: 'green' }] });
for (const id of ['DC', 'PR']) assert.ok(migrations.game.viabilityMigrationMilestones.green[id].senateSeat);
assert.equal(E.promiseDomain({ keyIssues: ['taxes-spending'] }), 'taxes');
assert.equal(E.promiseDomain({ topPriority: 'racial-equity' }), 'civil-rights');
assert.equal(E.promiseDomain({ topPriority: 'missing', keyIssues: ['clean-industry'] }), 'climate');
assert.equal(E.promiseDomain({ topPriority: 'missing' }), null);

const fid = 'dem_blue_dog';
const wing = g => g.factions.find(f => f.id === fid);
function friction(h, prior = 0, protectedCycles = 0) {
  const g = structuredClone(base);
  Object.assign(wing(g), { keyIssues: [], sliders: { economic: 4, social: 4, governance: 5 },
    frictionIndex: 0, consecutiveLowHappinessCycles: prior, accordGraceCycles: protectedCycles });
  g.factionHappiness[fid] = h;
  assert.equal(E.computeFactionKeyIssuesDistance(g, wing(g)), 0);
  return E.evaluateFactionFriction(g, { rng: () => 1 });
}
const recovered = wing(friction(34, 1));
assert.equal(recovered.happiness, 35);
assert.equal(recovered.consecutiveLowHappinessCycles, 0);
assert.equal(wing(friction(20, 1, 1)).partyId, 'people');
assert.notEqual(wing(friction(22)).partyId, 'people'); // Drain to 20 before recovery.
const low = friction(32);
assert.equal(wing(low).consecutiveLowHappinessCycles, 1);
assert.notEqual(wing(E.evaluateFactionFriction({ ...low, year: 2030 }, { rng: () => 1 })).partyId, 'people');
const ult = { ...base, treasury: 2, pendingFactionUltimatums: [{ id: 'u', factionId: fid, costTreasury: 3 }] };
assert.equal(E.resolveFactionUltimatum(ult, 'bad', 'reject'), ult);
assert.equal(E.resolveFactionUltimatum(ult, 'u'), ult);
assert.equal(E.resolveFactionUltimatum({ ...ult, treasury: 3 }, 'u').treasury, 0);

const t = structuredClone(base);
t.factions = [
  { id: 'left', partyId: 'green', voters: 5000000, sliders: { economic: 1, social: 1 } },
  { id: 'lead', partyId: 'people', voters: 10000000, sliders: { economic: 5, social: 5 } },
  { id: 'move', partyId: 'people', voters: 1999999, sliders: { economic: 1, social: 1 } },
];
t.voterModel = null;
const before = { people: 5, green: 2 };
assert.equal(E.evaluateTier3RealignmentMilestone(t, before, { green: 3 }).length, 0);
assert.ok(!t.tier3RealignmentFired.green);
t.factions[2].voters = 2000000;
for (const tier of [3, 5]) {
  const g = structuredClone(t);
  const after = { green: tier };
  const events = E.evaluateTier3RealignmentMilestone(g, before, after);
  assert.equal(events.length, 1);
  assert.equal(g.factions[2].partyId, 'green');
  assert.equal(g.tier3RealignmentFired.green, g.year);
  assert.equal(E.evaluateTier3RealignmentMilestone(g, before, after).length, 0);
}
// The party may already show Tier 5 when the election is certified.
const promoted = E.createGame({ baseTemplateId: 'green', seed: 126004 });
promoted.enteringPartyTiers.green = 2;
promoted.partyTiers.green = 5;
promoted.promotedToMajorParty = true;
E.getPartyLeadingFactionObj(promoted, 'green').sliders = { economic: 1, social: 1, governance: 9 };
promoted.factions.find(f => f.id === 'dem_capital_l_left').sliders = { economic: 1, social: 1, governance: 1 };
promoted.voterModel.factions.dem_capital_l_left = 5000000;
const breakthrough = E.resolveVersion01GeneralElection(promoted);
assert.equal(breakthrough.tier3RealignmentFired.green, promoted.year);
assert.equal(breakthrough.pendingTier3RealignmentModal.factionId, 'dem_capital_l_left');

const era = (id, g) => context.PartySystemsEngine.evaluateEraTrigger({ id }, g);
assert.ok(era('era_08_ideologies_cool', { player, parties: { heritage: { platformStances: [4, 4, 4, 4] } } }));
const left = { player, issuePositions: { a: 1 }, governingParty: 'heritage', federalReforms: { totalHouseSeats: 1000 } };
assert.equal(era('era_06_left_replacement', { ...left, seats: 500 }), false);
assert.equal(era('era_06_left_replacement', { ...left, seats: 501 }), true);
for (const count of [69, 70]) {
  const sittingMembers = Array.from({ length: count }, () => ({ office: 'senate', party: 'liberty' }));
  const right = { ...amended, parties: {}, player: { baseTemplateId: 'liberty' }, issuePositions: { a: 9 }, seats: 0,
    governingParty: 'people', sittingMembers };
  assert.equal(era('era_07_right_replacement', right), count === 70);
}
const landslide = 'era_04_landslide_realignment';
const rows = [
  { stateId: 'OH', winner: 'people', margin: 60, shares: { people: 80, heritage: 20 }, participatingVoters: 300 },
  { stateId: 'PA', winner: 'heritage', margin: 60, shares: { people: 20, heritage: 80 }, participatingVoters: 100 },
];
const weighted = E.holdElection(base, { winner: 'people', states: rows, evByParty: { people: 300, heritage: 238 },
  totalEv: 538, nationalPopularVoteShares: { people: 50, heritage: 50 } });
assert.equal(weighted.lastElection.nationalVote.people, 65);
assert.ok(era(landslide, weighted));
assert.ok(era(landslide, { player, lastElection: { type: 'presidential',
  presidential: { nationalPopularVoteShares: { green: 60, player: 60, people: 40 } } } }));
assert.ok(!era(landslide, { player, lastElection: { type: 'midterm', nationalVote: { green: 59, people: 41 },
  presidential: { nationalPopularVoteShares: { green: 80, people: 20 } } } }));
console.log('Wave 4 trigger, governing, faction, constitutional and statehood checks passed.');
