/**
 * Verification Test Suite: Political Power Income Module (Branch pp-1b-income)
 * Tests:
 *   1. End-of-cycle Office Control PP payouts (+1 House, +2 Senate, +1 SH chamber, +1 SS chamber, +2 Gov, +25 Pres)
 *   2. Third-party between-cycle income (+1 SH rep cap 10, +1 SS rep cap 10, +1 minor statewide cap 10; 0 for major parties)
 *   3. State chapter income (+1 PP on open/build, +10 PP instead when hitting max level)
 *   4. Hard cap 999 PP clamp & external core PP adapter hook
 *   5. Idempotent end-of-cycle application & combined cash+PP breakdown formatter
 */

const assert = require('assert');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PPIncome = require(path.join(ROOT, 'political-power-income.js'));

function buildMajorTestGame() {
  const sittingMembers = [];
  for (let i = 0; i < 222; i += 1) sittingMembers.push({ id: `h_p_${i}`, office: 'house', party: 'people' });
  for (let i = 0; i < 213; i += 1) sittingMembers.push({ id: `h_r_${i}`, office: 'house', party: 'heritage' });
  for (let i = 0; i < 53; i += 1) sittingMembers.push({ id: `s_p_${i}`, office: 'senate', party: 'people' });
  for (let i = 0; i < 47; i += 1) sittingMembers.push({ id: `s_r_${i}`, office: 'senate', party: 'heritage' });

  const stateLegislatures = {
    CA: ['people', 'people'],
    NY: ['people', 'people'],
    PA: ['people', 'heritage'],
    TX: ['heritage', 'heritage'],
    NE: ['other', 'other'], // NE unicameral should not count as a partisan State House or State Senate
  };

  const governorships = {
    CA: 'people',
    NY: 'people',
    PA: 'people',
    MI: 'people',
    TX: 'heritage',
  };

  return {
    year: 2028,
    governingParty: 'people',
    politicalPower: 100,
    player: { custom: false, baseTemplateId: 'people' },
    sittingMembers,
    stateLegislatures,
    governorships,
    stateHouseSeatCounts: {
      CA: { people: 60, heritage: 20, total: 80 },
      PA: { people: 102, heritage: 101, total: 203 },
    },
    stateSenateSeatCounts: {
      CA: { people: 30, heritage: 10, total: 40 },
    },
    statewideOffices: {
      'CA-ag': 'people',
      'NY-ag': 'people',
    },
    rivals: [
      { id: 'heritage', politicalPower: 50 },
      { id: 'liberty', politicalPower: 10 },
    ],
  };
}

function runAllTests() {
  assert(PPIncome && typeof PPIncome.computeCycleIncomeForParty === 'function', 'Module exports missing');

  // --------------------------------------------------------------------------
  // TEST 1: Major-Party End-of-Cycle Office Control Payouts (Exact Rates, No Nerfs)
  // --------------------------------------------------------------------------
  const majorGame = buildMajorTestGame();
  const demIncome = PPIncome.computeCycleIncomeForParty(majorGame, 'people');

  // House: 222 * 1 = 222
  // Senate: 53 * 2 = 106
  // State House chambers: CA, NY, PA = 3 * 1 = 3
  // State Senate chambers: CA, NY = 2 * 1 = 2
  // Governorships: CA, NY, PA, MI = 4 * 2 = 8
  // Presidency: people = +25
  // Total = 222 + 106 + 3 + 2 + 8 + 25 = 366 PP (3rd-party bonus = 0 for major party)
  assert.strictEqual(demIncome.isThirdParty, false, 'Major party must not receive third-party between-cycle income');
  assert.strictEqual(demIncome.thirdParty.totalPP, 0);
  assert.strictEqual(demIncome.officeControl.ppBySource.houseSeats, 222);
  assert.strictEqual(demIncome.officeControl.ppBySource.senateSeats, 106);
  assert.strictEqual(demIncome.officeControl.ppBySource.stateHouseChambers, 3);
  assert.strictEqual(demIncome.officeControl.ppBySource.stateSenateChambers, 2);
  assert.strictEqual(demIncome.officeControl.ppBySource.governorships, 8);
  assert.strictEqual(demIncome.officeControl.ppBySource.presidency, 25);
  assert.strictEqual(demIncome.stateTrifectas.count, 2, 'Dem has CA and NY trifectas');
  assert.strictEqual(demIncome.stateTrifectas.totalPP, 10, '2 State Trifectas = +10 PP');
  assert.strictEqual(demIncome.totalPP, 376, `Expected 376 PP for major party, got ${demIncome.totalPP}`);

  // Republican rival office control payout:
  // House 213 (+213), Senate 47 (+94), SH 1 (+1), SS 2 (+2: PA & TX), Gov 1 (+2), Pres 0, TX trifecta (+5) = 317 PP
  const gopIncome = PPIncome.computeCycleIncomeForParty(majorGame, 'heritage');
  assert.strictEqual(gopIncome.stateTrifectas.count, 1, 'GOP has TX trifecta');
  assert.strictEqual(gopIncome.totalPP, 317, `Expected 317 PP for GOP rival, got ${gopIncome.totalPP}`);

  console.log('PASS [Test 1] Major-party office control + State Trifecta payouts verified cleanly (Dem=376 PP, GOP=317 PP).');

  // --------------------------------------------------------------------------
  // TEST 2: 3rd-Party Between-Cycle Income & Per-Category Caps of 10
  // --------------------------------------------------------------------------
  const thirdPartyGame = {
    year: 2030,
    governingParty: 'heritage',
    politicalPower: 50,
    player: { custom: false, baseTemplateId: 'liberty' },
    sittingMembers: [],
    stateLegislatures: {
      NH: ['people', 'heritage'],
      ME: ['people', 'people'],
      NE: ['other', 'other'],
    },
    stateHouseSeatCounts: {
      NH: { people: 200, heritage: 185, liberty: 15, total: 400 },
      ME: { people: 85, heritage: 60, liberty: 6, total: 151 },
    },
    stateSenateSeatCounts: {
      NH: { people: 11, heritage: 11, liberty: 2, total: 24 },
      ME: { people: 20, heritage: 12, liberty: 3, total: 35 },
      NE: { liberty: 99, total: 49 }, // NE unicameral excluded from State Senate rep count
    },
    statewideOffices: {
      'NH-sos': 'liberty',
      'NH-tr': 'liberty',
      'MT-ag': 'liberty',
      'MT-sos': 'liberty',
      'WY-tr': 'liberty',
      'WY-sos': 'liberty',
      'WY-aud': 'liberty',
      'AK-lg': 'liberty',
      'VT-tr': 'liberty',
      'VT-aud': 'liberty',
      'ID-tr': 'liberty',
      'ID-sos': 'liberty', // 12 statewide officials total -> must cap at 10!
    },
  };

  const libIncome = PPIncome.computeCycleIncomeForParty(thirdPartyGame, 'liberty');
  assert.strictEqual(libIncome.isThirdParty, true);
  assert.strictEqual(libIncome.thirdParty.counts.stateHouseReps, 21);
  assert.strictEqual(libIncome.thirdParty.ppBySource.stateHouseReps, 10, 'State House reps PP must cap at 10');
  assert.strictEqual(libIncome.thirdParty.counts.stateSenateReps, 5);
  assert.strictEqual(libIncome.thirdParty.ppBySource.stateSenateReps, 5, '5 State Senate reps should grant +5 PP');
  assert.strictEqual(libIncome.thirdParty.counts.minorStatewideOfficials, 12);
  assert.strictEqual(libIncome.thirdParty.ppBySource.minorStatewideOfficials, 10, 'Minor statewide officials PP must cap at 10');
  assert.strictEqual(libIncome.tierPerformance.ppBySource.tier1StateLegSeats, 26, 'Tier 1 earns +1 PP per State Leg seat won (21+5)');
  assert.strictEqual(libIncome.totalPP, 51, `Expected 51 PP (25 3rd-party + 26 Tier 1 seats) for Libertarian, got ${libIncome.totalPP}`);

  // Also test custom third party under caps
  const customSmallGame = {
    year: 2030,
    governingParty: 'people',
    politicalPower: 5,
    player: { custom: true, id: 'player', name: 'Reform Coalition' },
    stateHouseSeatCounts: { PA: { player: 4, people: 100, heritage: 99, total: 203 } },
    stateSenateSeatCounts: { PA: { player: 2, people: 24, heritage: 24, total: 50 } },
    statewideOffices: { 'PA-aud': 'player' },
  };
  const custIncome = PPIncome.computeCycleIncomeForParty(customSmallGame, 'player');
  assert.strictEqual(custIncome.totalPP, 4 + 2 + 1, 'Custom party below caps should get 4+2+1 = 7 PP');

  console.log('PASS [Test 2] 3rd-party between-cycle income & strict per-category cap of 10 verified.');

  // --------------------------------------------------------------------------
  // TEST 3: State Chapter Income (+1 PP open/build, +10 PP instead on max level)
  // --------------------------------------------------------------------------
  let chGame = {
    year: 2028,
    politicalPower: 20,
    player: { custom: false, baseTemplateId: 'people' },
    stateChapters: { PA: 0, OH: 24, CA: 25 },
  };

  // Opening/building below max (0 -> 1) grants +1 PP
  const chOpen = PPIncome.applyStateChapterIncome(chGame, 'PA', { prevLevel: 0, nextLevel: 1, maxLevel: 25 });
  assert.strictEqual(chOpen.ppGranted, 1);
  assert.strictEqual(chOpen.hitMaxLevel, false);
  assert.strictEqual(PPIncome.getPoliticalPower(chOpen.game), 21);

  // Hitting max level (24 -> 25) grants +10 PP instead of +1 PP
  const chMax = PPIncome.applyStateChapterIncome(chOpen.game, 'OH', { prevLevel: 24, nextLevel: 25, maxLevel: 25 });
  assert.strictEqual(chMax.ppGranted, 10);
  assert.strictEqual(chMax.hitMaxLevel, true);
  assert.strictEqual(PPIncome.getPoliticalPower(chMax.game), 31);

  // Already at max level (25 -> 25) grants 0 PP
  const chAlready = PPIncome.applyStateChapterIncome(chMax.game, 'CA', { prevLevel: 25, nextLevel: 25, maxLevel: 25 });
  assert.strictEqual(chAlready.ppGranted, 0);
  assert.strictEqual(PPIncome.getPoliticalPower(chAlready.game), 31);

  console.log('PASS [Test 3] State chapter +1 PP on open/upgrade and +10 PP on hitting max level verified.');

  // --------------------------------------------------------------------------
  // TEST 4: 9,999 PP Hard Cap, Idempotency & Income Breakdown Formatter
  // --------------------------------------------------------------------------
  const nearCapGame = buildMajorTestGame();
  nearCapGame.politicalPower = 9900;
  const paid1 = PPIncome.applyCyclePoliticalPowerIncome(nearCapGame);
  assert.strictEqual(PPIncome.getPoliticalPower(paid1, 'people'), 9999, 'PP must clamp strictly at 9,999');
  assert.strictEqual(paid1.lastCyclePPReward.clampedAtCap, true);
  assert.strictEqual(paid1.lastCyclePPReward.actualGain, 99);
  assert.strictEqual(paid1.lastCyclePPReward.totalPP, 376);
  assert.strictEqual(PPIncome.getPoliticalPower(paid1, 'heritage'), 367, 'Rival GOP 50 + 317 = 367 PP');

  // Re-invoking for same year must be a no-op (prevents double payout across Off-Cycle -> Next Cycle)
  const paid2 = PPIncome.applyCyclePoliticalPowerIncome(paid1);
  assert.strictEqual(PPIncome.getPoliticalPower(paid2, 'people'), 9999);
  assert.strictEqual(PPIncome.getPoliticalPower(paid2, 'heritage'), 367);

  // Breakdown payload + HTML formatter alongside cash rewards
  const mockCash = { totalM: 270.0, presWon: 1, govWon: 4, senateWon: 2, houseWon: 222, stateHouseWon: 0, stateSenateWon: 0, minorStatewideWon: 0 };
  const summary = PPIncome.formatCycleIncomeSummary(paid1.lastCyclePPReward, mockCash);
  assert(summary.combinedHeadline.includes('+99 PP') && summary.combinedHeadline.includes('+$270.00M'));
  assert(summary.ppLines.some((l) => l.includes('U.S. House Seats: +222 PP')));
  assert(summary.ppLines.some((l) => l.includes('State Trifectas (2 × +5 PP): +10 PP')));
  assert(summary.ppLines.some((l) => l.includes('Presidency Controlled: +25 PP')));
  const html = PPIncome.renderCycleIncomeBreakdownMarkup(paid1.lastCyclePPReward, mockCash);
  assert(html.includes('pp-cycle-income-summary') && html.includes('+$270.00M'));

  // External core adapter hook delegation test
  let externalAddCalled = false;
  const fakeCore = {
    getPoliticalPower: (g) => g.customCorePP || 0,
    addPoliticalPower: (g, amt) => {
      externalAddCalled = true;
      return { ...g, customCorePP: Math.min(9999, (g.customCorePP || 0) + amt) };
    },
  };
  const hookedRes = PPIncome.applyStateChapterIncome({ year: 2028, customCorePP: 10 }, 'PA', {
    prevLevel: 0,
    nextLevel: 1,
    core: fakeCore,
  });
  assert.strictEqual(externalAddCalled, true, 'External core PP adapter hook must be invoked when supplied');
  assert.strictEqual(hookedRes.game.customCorePP, 11);

  console.log('PASS [Test 4] 9,999 cap, idempotency guard, breakdown formatter, and external core hook verified.');
  console.log('ALL POLITICAL POWER INCOME TESTS PASSED!');
}

runAllTests();
