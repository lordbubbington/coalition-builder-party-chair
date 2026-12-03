'use strict';

const assert = require('assert');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

global.window = global;
const memStore = new Map();
global.localStorage = {
  getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => memStore.set(k, String(v)),
  removeItem: (k) => memStore.delete(k),
};

const LOAD_ORDER = [
  'data.js', 'factions-0.15.js', 'scenario-2028.js', 'issues-0.2.1.js', 'maps-0.3.js',
  'state-house-data-0.5.js', 'voter-model-0.5.js', 'demographic-migration-data.js',
  'demographics-0.9.js', 'political-trends-system.js', 'v07-scaffolding.js',
  'party-systems-data.js', 'party-systems-coalition.js', 'party-systems-robots.js',
  'party-systems-engine.js', 'ballot-access.js', 'election-uncertainty.js',
  'candidate-vetting.js', 'election-drift.js', 'election-night-engine.js',
  'media-shocks-system.js', 'campaign-overhaul.js', 'redistricting-ballot-system.js',
  'coalition-politics-system.js', 'faction-era-stability.js', 'presidential-primaries.js',
  'voting-reforms-core.js', 'trifecta-reforms-core.js', 'off-cycle-interlude.js',
  'engine.js',
];

for (const f of LOAD_ORDER) {
  require(path.join(ROOT, f));
}

const Eng = window.PartyChairEngine;
const OCI = window.OffCycleInterludeSystem;
const PP = window.PresidentialPrimariesEngine || Eng;

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('=== PP-1C RECRUITMENT PHASE OVERHAUL TEST SUITE ===');

test('1. Political Power resource helpers clamp [0, 9999] and enforce tier fallback', () => {
  const g0 = Eng.createGame('green', { seed: 101 }); // minor party
  assert.strictEqual(g0.actionsLeft, 0, 'createGame organizing starts with actionsLeft = 0');
  assert.strictEqual(g0.organizingActionsRemaining, 0, 'createGame starts with organizingActionsRemaining = 0');
  assert.ok(Number.isFinite(Eng.getPoliticalPower(g0)), 'starting PP is finite');

  const capped = Eng.setPoliticalPower(g0, 15000);
  assert.strictEqual(Eng.getPoliticalPower(capped), 9999, 'PP caps at 9999');

  const floored = Eng.addPoliticalPower(capped, -15000);
  assert.strictEqual(Eng.getPoliticalPower(floored), 0, 'PP floors at 0');

  const deny = Eng.spendRecruitmentPoliticalPower(Eng.setPoliticalPower(g0, 4), 5, 'test');
  assert.strictEqual(deny.ok, false);
  assert.strictEqual(Eng.getPoliticalPower(deny.game), 4, 'failed spend leaves PP unchanged');

  const tier3Mock = { partyTiers: { green: 3 }, player: { baseTemplateId: 'green' } };
  assert.strictEqual(Eng.getPoliticalPower(tier3Mock), 200, 'tier 3 fallback is 200 PP');
});

test('2. Candidate recruitment PP costs (House 2, Senate 5, Gov 8, Statewide 0) + Benched 70+ surcharge (+5) + $0 cash + 0 actions', () => {
  let g = Eng.createGame('green', { seed: 202 });
  g = Eng.setPoliticalPower(g, 100);
  g = { ...g, treasury: 0, actionsLeft: 0, organizingActionsRemaining: 0 };

  const houseCost = Eng.getCandidateRecruitmentPpCost(g, 'house:PA-07');
  const senateCost = Eng.getCandidateRecruitmentPpCost(g, 'senate:PA');
  const govCost = Eng.getCandidateRecruitmentPpCost(g, 'governor:PA');
  const swCost = Eng.getCandidateRecruitmentPpCost(g, 'statewide:PA-AG');
  const legCost = Eng.getCandidateRecruitmentPpCost(g, 'state-leg:PA');
  assert.strictEqual(houseCost, 2);
  assert.strictEqual(senateCost, 5);
  assert.strictEqual(govCost, 8);
  assert.strictEqual(swCost, 0);
  assert.strictEqual(legCost, 0);

  // Benched Politician surcharge hook (+5 extra PP when fame >= 70)
  assert.strictEqual(
    Eng.getCandidateRecruitmentPpCost(g, 'house:PA-07', { candidate: { isBenched: true, fame: 70 } }),
    7
  );
  assert.strictEqual(
    Eng.getCandidateRecruitmentPpCost(g, 'senate:PA', { candidate: { isBenchedPolitician: true, fame: 82 } }),
    10
  );
  assert.strictEqual(
    Eng.getCandidateRecruitmentPpCost(g, 'governor:PA', { candidate: { status: 'benched', fame: 90 } }),
    13
  );
  assert.strictEqual(
    Eng.getCandidateRecruitmentPpCost(g, 'senate:PA', { candidate: { isBenched: true, fame: 69 } }),
    5,
    'benched politician below 70 fame gets 0 surcharge'
  );

  // Execute live encourage-state-recruit across House, Senate, Governor, Statewide at $0 treasury and 0 actions
  const data = window.PartyChairData;
  const hRace = `house:${data.VERSION_01_HOUSE_DISTRICTS[0].id}`;
  const sRace = `senate:${(g.activeSenateRaces || data.VERSION_01_SENATE_RACES)[0].state}`;
  const gRace = `governor:${(g.activeGubernatorialStates || data.VERSION_01_GUBERNATORIAL_ELECTIONS)[0]}`;
  const onCycleSw = (data.STATEWIDE_OFFICES_REGISTRY || []).find((o) => !data.isStatewideOfficeOnCycle || data.isStatewideOfficeOnCycle(o, g.year || 2028));
  const swRace = onCycleSw ? `statewide:${onCycleSw.id}` : null;
  assert.ok(hRace && sRace && gRace, 'catalog contains house, senate, governor');

  let cur = Eng.takeAction(g, 'encourage-state-recruit', { raceId: hRace, partyId: 'green' });
  assert.strictEqual(Eng.getPoliticalPower(cur), 98, 'House recruit spent 2 PP');
  assert.strictEqual(cur.treasury, 0, 'House recruit spent $0');
  assert.strictEqual(cur.actionsLeft, 0);

  cur = Eng.takeAction(cur, 'encourage-state-recruit', { raceId: sRace, partyId: 'green' });
  assert.strictEqual(Eng.getPoliticalPower(cur), 93, 'Senate recruit spent 5 PP');
  assert.strictEqual(cur.treasury, 0);

  cur = Eng.takeAction(cur, 'encourage-state-recruit', { raceId: gRace, partyId: 'green' });
  assert.strictEqual(Eng.getPoliticalPower(cur), 85, 'Governor recruit spent 8 PP');
  assert.strictEqual(cur.treasury, 0);

  if (swRace) {
    cur = Eng.takeAction(cur, 'encourage-state-recruit', { raceId: swRace, partyId: 'green' });
    assert.strictEqual(Eng.getPoliticalPower(cur), 85, 'Statewide recruit spent 0 PP');
  }

  // Verify Benched 70+ fame deduction live on encourage-state-recruit
  const hRace2 = `house:${data.VERSION_01_HOUSE_DISTRICTS[1].id}`;
  if (hRace2) {
    const beforeB = Eng.getPoliticalPower(cur);
    cur = Eng.takeAction(cur, 'encourage-state-recruit', {
      raceId: hRace2,
      partyId: 'green',
      isBenchedPolitician: true,
      candidate: { isBenched: true, fame: 75 },
    });
    assert.strictEqual(Eng.getPoliticalPower(cur), beforeB - 7, 'House + 70+ fame Benched spent 2 + 5 = 7 PP');
  }

  // Insufficient PP blocks recruitment cleanly
  const broke = Eng.setPoliticalPower(cur, 1);
  const gRace2 = `governor:${(g.activeGubernatorialStates || data.VERSION_01_GUBERNATORIAL_ELECTIONS)[1]}`;
  if (gRace2) {
    const blocked = Eng.takeAction(broke, 'encourage-state-recruit', { raceId: gRace2, partyId: 'green' });
    assert.strictEqual(Eng.getPoliticalPower(blocked), 1);
    assert.ok(blocked.lastNote.includes('Political Power'));
  }

  // promote-state-legislator uses 2/5/8 PP and $0 money
  let ps = Eng.setPoliticalPower(g, 30);
  ps.treasury = 0;
  ps.stateLegStandouts = {
    green: [
      { id: 'sl-1', name: 'Alex Rivera', office: 'stateLeg', stateId: 'PA', quality: 8, fame: 40 },
    ],
  };
  ps = Eng.takeAction(ps, 'promote-state-legislator', { memberId: 'sl-1', targetOffice: 'senate' });
  assert.strictEqual(Eng.getPoliticalPower(ps), 25, 'promote-state-legislator to Senate spent 5 PP');
  assert.strictEqual(ps.treasury, 0, 'promote-state-legislator spent $0 money');
});

test('3. Filtering Support (1 PP House, 2 PP Senate/Gov, 0 PP other, $0 money, 0 actions)', () => {
  let g = Eng.createGame('people', { seed: 303 });
  g = Eng.setPoliticalPower(g, 50);
  g = { ...g, treasury: 0, actionsLeft: 0, organizingActionsRemaining: 0 };

  const data = window.PartyChairData;
  const hRace = `house:${data.VERSION_01_HOUSE_DISTRICTS[0].id}`;
  const sRace = `senate:${(g.activeSenateRaces || data.VERSION_01_SENATE_RACES)[0].state}`;
  const gRace = `governor:${(g.activeGubernatorialStates || data.VERSION_01_GUBERNATORIAL_ELECTIONS)[0]}`;
  const onCycleSw = (data.STATEWIDE_OFFICES_REGISTRY || []).find((o) => !data.isStatewideOfficeOnCycle || data.isStatewideOfficeOnCycle(o, g.year || 2028));
  const swRace = onCycleSw ? `statewide:${onCycleSw.id}` : null;

  const hCand = Eng.version01CandidateField(g, hRace, 'people')[0];
  let cur = Eng.takeAction(g, 'candidate-endorse', { raceId: hRace, candidateId: hCand.id });
  assert.strictEqual(Eng.getPoliticalPower(cur), 49, 'Filtering Support in House spent 1 PP');
  assert.strictEqual(cur.treasury, 0, 'Filtering Support spent $0 treasury');

  const sCand = Eng.version01CandidateField(cur, sRace, 'people')[0];
  cur = Eng.takeAction(cur, 'candidate-endorse', { raceId: sRace, candidateId: sCand.id });
  assert.strictEqual(Eng.getPoliticalPower(cur), 47, 'Filtering Support in Senate spent 2 PP');

  const gCand = Eng.version01CandidateField(cur, gRace, 'people')[0];
  cur = Eng.takeAction(cur, 'candidate-endorse', { raceId: gRace, candidateId: gCand.id });
  assert.strictEqual(Eng.getPoliticalPower(cur), 45, 'Filtering Support in Governor spent 2 PP');

  if (swRace) {
    const swCand = Eng.version01CandidateField(cur, swRace, 'people')[0];
    if (swCand) {
      cur = Eng.takeAction(cur, 'candidate-endorse', { raceId: swRace, candidateId: swCand.id });
      assert.strictEqual(Eng.getPoliticalPower(cur), 45, 'Filtering Support in Minor Statewide spent 0 PP');
    }
  }
});

test('4. Direct Primary Influence actions spend 5 PP (neutrality 0 PP, 0 actions)', () => {
  let g = Eng.createGame('heritage', { seed: 404 });
  g = Eng.setPoliticalPower(g, 40);
  g.actionsLeft = 0;
  g.organizingActionsRemaining = 0;
  g.treasury = 10;

  // Step-Aside Dilemma: 5 PP
  g = Eng.takeAction(g, 'presidential-primary-step-aside');
  assert.strictEqual(Eng.getPoliticalPower(g), 35, 'pressureIncumbentStepAside spent 5 PP');
  assert.strictEqual(g.presidentialPrimaries.incumbentSteppedAside, true);

  // Chair Primary Strategy: neutrality = 0 PP, back_candidate = 5 PP, broker_lane = 5 PP
  g.presidentialPrimaries.active = true;
  const field = g.presidentialPrimaries.primaryFieldByParty.heritage;
  assert.ok(field.length >= 2);
  g = Eng.takeAction(g, 'presidential-primary-chair-strategy', { strategy: 'neutrality' });
  assert.strictEqual(Eng.getPoliticalPower(g), 35, 'neutrality spent 0 PP');

  g = Eng.takeAction(g, 'presidential-primary-chair-strategy', { strategy: 'back_candidate', candidateId: field[0].id });
  assert.strictEqual(Eng.getPoliticalPower(g), 30, 'back_candidate spent 5 PP');
  assert.strictEqual(g.treasury, 7, 'back_candidate kept $3M committee spend');

  if (field.length >= 2) {
    field[0].delegates = 200;
    const targetDrop = field[field.length - 1];
    targetDrop.status = 'active';
    targetDrop.delegates = 10;
    g = Eng.takeAction(g, 'presidential-primary-chair-strategy', { strategy: 'broker_lane', candidateId: targetDrop.id });
    assert.strictEqual(Eng.getPoliticalPower(g), 25, 'broker_lane spent 5 PP with actionsLeft === 0');
    assert.strictEqual(targetDrop.status, 'withdrawn');
  }

  // Direct Primary Influence (filter-primary-support)
  let pri = Eng.startPresidentialPrimary(Eng.setPoliticalPower(Eng.createGame('people', { seed: 405 }), 25));
  const cand = pri.activePresidentialPrimary.candidates[0];
  pri = Eng.takeAction(pri, 'filter-primary-support', {
    candidateId: cand.id,
    assets: { staffSupport: true },
  });
  assert.strictEqual(Eng.getPoliticalPower(pri), 20, 'filter-primary-support spent 5 PP');

  // Legacy primary-campaign action -> 5 PP
  let pc = Eng.setPoliticalPower(Eng.createGame('people', { seed: 406 }), 20);
  const memberId = pc.roster[0];
  if (memberId) {
    pc = Eng.takeAction(pc, 'primary-campaign', { memberId });
    assert.strictEqual(Eng.getPoliticalPower(pc), 15, 'primary-campaign spent 5 PP');
  }
});

test('5. All 12 Migrated Strategic Actions charge exact PP costs and never spend organizing actions', () => {
  // 5a. Enact Voting Trifecta Reform (10 PP on both enact-trifecta-reform and enact-state-voting-law)
  let g = Eng.createGame('people', { seed: 505 });
  g = Eng.setPoliticalPower(g, 200);
  g.treasury = 50;
  g.actionsLeft = 0;
  g.organizingActionsRemaining = 0;
  g.governingParty = 'people';
  g.seats = 230;
  g.senateSeats = 55;

  let cur = Eng.takeAction(g, 'enact-trifecta-reform', { reformId: 'compulsory_voting', partyId: 'people' });
  assert.strictEqual(Eng.getPoliticalPower(cur), 190, 'enact-trifecta-reform spent 10 PP');

  // State Trifecta voting law in NY (or any eligible state)
  const triStates = window.BallotAccess.getEligibleTrifectaStates(cur, 'people');
  if (triStates.length > 0) {
    cur = Eng.takeAction(cur, 'enact-state-voting-law', { stateId: triStates[0].id, billId: 'early-voting-expansion' });
    assert.strictEqual(Eng.getPoliticalPower(cur), 180, 'enact-state-voting-law spent 10 PP');
  } else {
    cur = Eng.setPoliticalPower(cur, 180);
  }

  // 5b. Sponsor Ballot Initiative (3 PP + cash)
  const tBeforeInit = cur.treasury;
  cur = Eng.takeAction(cur, 'sponsor-ballot-initiative', { stateId: 'AZ', archetypeId: 'ranked_choice_voting' });
  assert.strictEqual(Eng.getPoliticalPower(cur), 177, 'sponsor-ballot-initiative spent 3 PP');
  assert.ok(cur.treasury < tBeforeInit, 'sponsor-ballot-initiative kept cash cost ($3-6M)');

  // 5c. Contesting Slates (10 PP, preserves tier-scaled slate formula)
  let gMinor = Eng.setPoliticalPower(Eng.createGame('green', { seed: 506 }), 120);
  gMinor.treasury = 40;
  gMinor.actionsLeft = 0;
  gMinor.organizingActionsRemaining = 0;
  const initPool = Number(gMinor.stateLegSlatePool || 0);
  gMinor = Eng.takeAction(gMinor, 'convert-action-to-state-leg-slates', {});
  const tierM = Eng.getPartyInstitutionalTier(gMinor, 'player');
  const expectedSlates = Eng.getSlatesAddedPerAction(tierM);
  assert.strictEqual(Eng.getPoliticalPower(gMinor), 110, 'convert-action-to-state-leg-slates spent 10 PP');
  assert.strictEqual(gMinor.stateLegSlatePool, initPool + expectedSlates, 'slate pool incremented by exact tier formula');

  // 5d. Court Politician to Caucus in Recruitment (50 PP)
  const courtTarget = (cur.sittingMembers || []).find((m) => {
    if (!m || m.vacant || m.party === 'people') return false;
    return (cur.sittingMembers && Eng.isPoliticianIdeologicallyCompatibleForDefection
      ? Eng.isPoliticianIdeologicallyCompatibleForDefection(cur, m, 2.0)
      : true);
  });
  let cGame = { ...cur };
  if (courtTarget) {
    cGame.sittingMembers = cGame.sittingMembers.map((m) => (m.id === courtTarget.id ? { ...m, happiness: 5 } : m));
    const ppBeforeCourt = Eng.getPoliticalPower(cGame);
    cGame = Eng.takeAction(cGame, 'persuade-independent-caucus', { memberId: courtTarget.id });
    if (cGame.partySwitchLog?.some((l) => l.memberId === courtTarget.id)) {
      assert.strictEqual(Eng.getPoliticalPower(cGame), ppBeforeCourt - 50, 'court-politician in Recruitment spent 50 PP');
      cur = cGame;
    }
  }

  // Check insufficient PP (< 50) blocks court-politician cleanly
  if (courtTarget) {
    let lowCourt = Eng.setPoliticalPower({ ...cur }, 49);
    const untouched = (lowCourt.sittingMembers || []).find((m) => m && !m.vacant && m.party !== 'people');
    if (untouched) {
      lowCourt = Eng.takeAction(lowCourt, 'court-politician', { memberId: untouched.id });
      assert.strictEqual(Eng.getPoliticalPower(lowCourt), 49, 'court-politician rejected cleanly at 49 PP');
    }
  }

  // 5e. State-Targeted Policy Bill: introduce-bill (5 PP), endorse-bill (0 PP), pass-bill (0 PP)
  const billsList = window.PartyChairData.BILLS || window.PartyChairData.VERSION_01_BILLS || [];
  const eligibleBillState = window.PartyChairData.STATES.find((s) => window.PartyChairV07.canIntroduceBillInState(cur, s.id, 'people'));
  assert.ok(billsList.length > 0 && eligibleBillState, 'bills and eligible state exist');
  const firstBill = billsList[0];
  const ppBeforeBill = Eng.getPoliticalPower(cur);
  cur = Eng.takeAction(cur, 'introduce-bill', { stateId: eligibleBillState.id, billId: firstBill.id });
  assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeBill - 5, 'introduce-bill spent 5 PP');
  assert.ok(cur.pendingBill, 'pendingBill created');
  const sup1 = firstBill.supporters[0];
  cur = Eng.takeAction(cur, 'endorse-bill', { factionId: sup1 });
  assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeBill - 5, 'endorse-bill spent 0 PP');
  // Test pass-bill continuation step also spends 0 PP (unlocks once endorsements >= 2)
  cur = Eng.takeAction(cur, 'endorse-bill', { factionId: firstBill.supporters[1] || 'organizers' });
  if (cur.pendingBill && cur.pendingBill.endorsements.length >= 2) {
    cur.sittingMemberHappiness = 85;
    cur = Eng.takeAction(cur, 'pass-bill', {});
    assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeBill - 5, 'pass-bill spent 0 PP');
  }

  // 5f. Statewide Voter Registration & Outreach (10 PP at Tier 5, Free $0M)
  const ppBeforeReg = Eng.getPoliticalPower(cur);
  const trBeforeReg = cur.treasury;
  cur = Eng.takeAction(cur, 'voter-registration-drive', { stateId: 'PA' });
  assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeReg - 10, 'voter-registration-drive spent 10 PP (2 PP * Tier 5)');
  assert.strictEqual(cur.treasury, trBeforeReg, 'voter-registration-drive has $0M monetary cost');

  // 5g. Small-Donor Drive (fundraise: 3 PP)
  const ppBeforeFund = Eng.getPoliticalPower(cur);
  const trBeforeFund = cur.treasury;
  cur = Eng.takeAction(cur, 'fundraise', { stateId: 'PA' });
  assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeFund - 3, 'fundraise spent 3 PP');
  assert.ok(cur.treasury > trBeforeFund, 'fundraise increased treasury');

  // 5h. Send a Leader on State Tour (4 PP)
  const tourMemberId = cur.roster[0] || cur.sittingMembers.find((m) => m.party === 'people')?.id;
  if (tourMemberId && cur.roster.includes(tourMemberId)) {
    const ppBeforeTour = Eng.getPoliticalPower(cur);
    cur = Eng.takeAction(cur, 'member-tour', { memberId: tourMemberId, stateId: 'PA' });
    assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeTour - 4, 'member-tour spent 4 PP');
  }

  // 5i. Launch Presidential Ballot Access Petition (5 PP + cash)
  const ppBeforePet = Eng.getPoliticalPower(gMinor);
  const trBeforePet = gMinor.treasury;
  gMinor = Eng.takeAction(gMinor, 'launch-petition-drive', { bufferTier: 'prudent' });
  assert.strictEqual(Eng.getPoliticalPower(gMinor), ppBeforePet - 5, 'launch-petition-drive spent 5 PP');
  assert.ok(gMinor.treasury < trBeforePet, 'launch-petition-drive kept statutory cash cost');

  // 5j. Media Ecosystem: invest-media-channel (8 PP) & launch-counter-narrative (8 PP)
  const ppBeforeMed1 = Eng.getPoliticalPower(cur);
  const trBeforeMed1 = cur.treasury;
  cur = Eng.takeAction(cur, 'invest-media-channel', { channel: 'digital' });
  assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeMed1 - 8, 'invest-media-channel spent 8 PP');
  assert.ok(cur.treasury < trBeforeMed1, 'invest-media-channel kept cash cost');

  const ppBeforeMed2 = Eng.getPoliticalPower(cur);
  const trBeforeMed2 = cur.treasury;
  cur = Eng.takeAction(cur, 'launch-counter-narrative', { channel: 'broadcast', targetPartyId: 'heritage' });
  assert.strictEqual(Eng.getPoliticalPower(cur), ppBeforeMed2 - 8, 'launch-counter-narrative spent 8 PP');
  assert.strictEqual(cur.treasury, Number((trBeforeMed2 - 4).toFixed(2)), 'launch-counter-narrative kept $4M cost');

  // 5k. Candidate Mentorship (mentor-prospect: 10 PP + $0 money!)
  let mentorGame = Eng.setPoliticalPower(Eng.createGame('people', { seed: 507 }), 25);
  mentorGame.treasury = 0; // Verify $0 treasury works!
  mentorGame.actionsLeft = 0;
  mentorGame.stateLegStandouts = {
    people: [
      { id: 'prot-1', name: 'Jordan Morales', office: 'stateLeg', stateId: 'MI', quality: 6, fame: 30, party: 'people' },
    ],
  };
  mentorGame = Eng.takeAction(mentorGame, 'mentor-prospect', { politicianId: 'prot-1' });
  assert.strictEqual(Eng.getPoliticalPower(mentorGame), 15, 'mentor-prospect spent 10 PP');
  assert.strictEqual(mentorGame.treasury, 0, 'mentor-prospect removed $2.0M cost');
  assert.ok(mentorGame.partyProteges.includes('prot-1'), 'prot-1 designated as Party Protege');

  // Confirm actionsLeft / organizingActionsRemaining stayed 0 across all actions
  assert.strictEqual(cur.actionsLeft, 0);
  assert.strictEqual(cur.organizingActionsRemaining, 0);
});

test('6. Off-Cycle Interlude Exclusion: Off-Cycle actions + court-politician stay on offCycle.actionsRemaining and 0 PP', () => {
  let g = Eng.createGame('people', { seed: 606 });
  g.treasury = 80;
  g = OCI.initializeOffCycleInterlude({ ...g, phase: 'complete' }, 2029);
  g = Eng.setPoliticalPower(g, 15);
  g = Eng.takeAction(g, 'off-cycle-set-posture', { posture: 'party_building' });
  const startOcActs = g.offCycle.actionsRemaining;
  assert.strictEqual(startOcActs, 5);

  g = Eng.takeAction(g, 'off-cycle-donor-retreat');
  assert.strictEqual(g.offCycle.actionsRemaining, 4, 'Off-Cycle donor retreat spent 1 Off-Cycle action');
  assert.strictEqual(Eng.getPoliticalPower(g), 15, 'Off-Cycle donor retreat spent 0 PP');

  g = Eng.takeAction(g, 'off-cycle-media-buildout', { channel: 'broadcast' });
  assert.strictEqual(g.offCycle.actionsRemaining, 3, 'Off-Cycle media buildout spent 1 Off-Cycle action');
  assert.strictEqual(Eng.getPoliticalPower(g), 15, 'Off-Cycle media buildout spent 0 PP');

  // Shared court-politician inside Off-Cycle Interlude keeps Off-Cycle action cost & 0 PP even when PP < 50!
  const target = (g.sittingMembers || []).find((m) => m && !m.vacant && m.party !== 'people' && Eng.isPoliticianIdeologicallyCompatibleForDefection(g, m, 2.0));
  if (target) {
    g.sittingMembers = g.sittingMembers.map((m) => (m.id === target.id ? { ...m, happiness: 5 } : m));
    g = Eng.takeAction(g, 'court-politician', { memberId: target.id });
    assert.strictEqual(Eng.getPoliticalPower(g), 15, 'Off-Cycle court-politician spent 0 PP');
  }
});

console.log(`\nALL ${passed} TESTS PASSED.`);
