'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function createHarness() {
  const lsMap = new Map();
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    Promise,
    Uint8Array,
    TextEncoder,
    TextDecoder,
    Blob: globalThis.Blob,
    CompressionStream: globalThis.CompressionStream,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
    structuredClone: globalThis.structuredClone,
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k),
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.global = sandbox;
  const ctx = vm.createContext(sandbox);

  const loadScript = (rel) => {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  };

  [
    'data.js',
    'factions-0.15.js',
    'scenario-2028.js',
    'issues-0.2.1.js',
    'maps-0.3.js',
    'state-house-data-0.5.js',
    'voter-model-0.5.js',
    'demographic-migration-data.js',
    'demographics-0.9.js',
    'political-trends-system.js',
    'v07-scaffolding.js',
    'party-systems-data.js',
    'party-systems-coalition.js',
    'party-systems-robots.js',
    'party-systems-engine.js',
    'ballot-access.js',
    'election-uncertainty.js',
    'candidate-vetting.js',
    'election-drift.js',
    'election-night-engine.js',
    'media-shocks-system.js',
    'campaign-overhaul.js',
    'redistricting-ballot-system.js',
    'coalition-politics-system.js',
    'faction-era-stability.js',
    'presidential-primaries.js',
    'voting-reforms-core.js',
    'trifecta-reforms-core.js',
    'save-migrations.js',
    'persistence-core.js',
    'custom-party-core.js',
    'faction-core.js',
    'political-power-income.js',
    'off-cycle-interlude.js',
    'engine.js',
  ].forEach(loadScript);

  return {
    sandbox,
    Engine: sandbox.window.PartyChairEngine,
    PPIncome: sandbox.window.PoliticalPowerIncome,
    CO: sandbox.window.CampaignOverhaul,
    OCI: sandbox.window.OffCycleInterludeSystem,
    SaveMig: sandbox.window.SaveMigrations,
    lsMap,
  };
}

console.log('=== RELEASE v1.0.1 POLITICAL POWER OVERHAUL TEST SUITE ===');
const { Engine, PPIncome, CO, OCI, SaveMig } = createHarness();

// 1. Hard Cap 9,999 & v1.0.0 -> v1.0.1 Save Migration
{
  assert.strictEqual(Engine.MAX_POLITICAL_POWER, 9999);
  assert.strictEqual(Engine.PP_MAX, 9999);
  assert.strictEqual(PPIncome.MAX_POLITICAL_POWER, 9999);

  let g = Engine.createGame('people', { seed: 7001 });
  assert.strictEqual(g.version, '1.2.4');
  assert.strictEqual(g.ppPurchasesThisCycle, 0);
  assert.ok(g.cycleOpeningRatings && g.cycleOpeningRatings.year === 2028, 'createGame must snapshot cycleOpeningRatings');
  assert.strictEqual(g.pendingMilestonePopups.length, 0, 'createGame major party must not queue Turn-1 milestone popups');

  g = Engine.setPoliticalPower(g, 5432, 'player');
  assert.strictEqual(Engine.getPoliticalPower(g, 'player'), 5432, 'PP above 999 must not truncate below 9999');

  g = Engine.addPoliticalPower(g, 10000, 'player');
  assert.strictEqual(Engine.getPoliticalPower(g, 'player'), 9999, 'PP must clamp strictly at 9999');

  const v100Save = JSON.parse(JSON.stringify(Engine.setPoliticalPower(g, 2500, 'player')));
  v100Save.version = '1.0.0';
  delete v100Save.ppPurchasesThisCycle;
  delete v100Save.ppMilestonesAchieved;
  delete v100Save.pendingMilestonePopups;
  const migrated = Engine.normalizeGame(v100Save);
  assert.strictEqual(migrated.version, '1.2.4');
  assert.strictEqual(Engine.getPoliticalPower(migrated, 'player'), 2500, 'normalizeGame must preserve 2500 PP up to 9999');
  assert.strictEqual(migrated.ppPurchasesThisCycle, 0);
  assert.strictEqual(migrated.pendingMilestonePopups.length, 0);
  console.log('  PASS [1]: 9,999 cap and v1.0.0 save migration verified.');
}

// 2. Cycle Priority Completion PP Rewards
{
  const gPriorities = {
    year: 2028,
    player: { custom: false, baseTemplateId: 'people' },
    lastElection: {
      year: 2028,
      questOutcomes: [
        { questId: 'q1', difficulty: 'Easy', completed: true },
        { questId: 'q2', difficulty: 'Medium', completed: true },
        { questId: 'q3', difficulty: 'Hard', completed: true },
        { questId: 'q4', difficulty: 'Insane', completed: true, bonusPP: 15 },
        { questId: 'q5', difficulty: 'NONE', completed: true },
        { questId: 'q6', difficulty: 'Hard', completed: false },
      ],
    },
  };
  const pRes = PPIncome.computePriorityCompletionPP(gPriorities, 'people');
  assert.strictEqual(pRes.completedCount, 5);
  assert.strictEqual(pRes.totalPP, 5 + 10 + 25 + (50 + 15) + 0);
  assert.strictEqual(pRes.totalPP, 105);
  assert.strictEqual(PPIncome.computePriorityCompletionPP(gPriorities, 'heritage').totalPP, 0, 'Priorities apply to player only');
  console.log('  PASS [2]: Cycle Priority PP rewards (Easy=5, Medium=10, Hard=25, Insane=50, bonusPP) verified.');
}

// 3. Faction Loyalty Dividend
{
  const gFac = {
    year: 2028,
    player: { custom: false, baseTemplateId: 'people' },
    leadingFactionByParty: { people: 'f_lead_by_map' },
    factionHappiness: {
      f_below: 59,
      f_60: 65,
      f_85: 85,
      f_100_std: 100,
      f_lead_status: 74,
      f_lead_by_map: 92,
      f_other_party: 100,
    },
    factions: [
      { id: 'f_below', partyId: 'people', status: 'wing', happiness: 59 },
      { id: 'f_60', partyId: 'people', status: 'wing', happiness: 65 }, // base 1
      { id: 'f_85', partyId: 'people', status: 'coalition', happiness: 85 }, // base 3
      { id: 'f_100_std', partyId: 'people', status: 'wing', happiness: 100 }, // base 5
      { id: 'f_lead_status', partyId: 'people', status: 'leading', happiness: 74 }, // base 2 * 2 = 4
      { id: 'f_lead_by_map', partyId: 'people', status: 'major', happiness: 92 }, // base 4 * 2 = 8
      { id: 'f_other_party', partyId: 'heritage', status: 'leading', happiness: 100 }, // ignored for people
    ],
  };
  const fl = PPIncome.computeFactionLoyaltyDividendPP(gFac, 'people');
  assert.strictEqual(fl.qualifiedCount, 5);
  assert.strictEqual(fl.totalPP, 1 + 3 + 5 + 4 + 8);
  assert.strictEqual(fl.totalPP, 21);
  console.log('  PASS [3]: Faction Loyalty Dividend brackets & 2x Leading multiplier verified.');
}

// 4. State Trifecta Bonus (+5 PP, excludes DC & NE)
{
  const gTrif = {
    year: 2028,
    player: { custom: false, baseTemplateId: 'people' },
    governorships: { CA: 'people', NY: 'people', PA: 'people', NE: 'people', DC: 'people', TX: 'heritage' },
    stateLegislatures: {
      CA: ['people', 'people'], // valid trifecta
      NY: ['people', 'people'], // valid trifecta
      PA: ['people', 'heritage'], // split leg -> no trifecta
      NE: ['people', 'people'], // unicameral excluded
      DC: ['people', 'people'], // DC excluded
      TX: ['heritage', 'heritage'], // GOP trifecta
    },
  };
  const demTri = PPIncome.computeStateTrifectaPP(gTrif, 'people');
  assert.strictEqual(demTri.count, 2);
  assert.strictEqual(demTri.totalPP, 10);
  assert.deepStrictEqual([...demTri.states], ['CA', 'NY']);

  const gopTri = PPIncome.computeStateTrifectaPP(gTrif, 'heritage');
  assert.strictEqual(gopTri.count, 1);
  assert.strictEqual(gopTri.totalPP, 5);
  console.log('  PASS [4]: State Trifecta +5 PP bonus (CA, NY valid; PA/NE/DC excluded) verified.');
}

// 5. National Mandate Rally (Campaign) & Grassroots Clout Summit (Off-Cycle)
{
  const expectedCampByTier = [5, 5, 10, 25, 50, 100];
  const expectedOcByTier = [5, 5, 10, 15, 20, 25];
  expectedOcByTier.forEach((expectedOcGain, tier) => {
    const expectedCampGain = expectedCampByTier[tier];
    const campGame = Engine.setPoliticalPower({
      year: 2028,
      phase: 'general-campaign',
      treasury: 10,
      player: { custom: true, id: 'player', baseTemplateId: 'green', name: 'Test Movement' },
      partyTiers: { player: tier },
      campaign: { active: true, month: 2, week: 2, monthlyActionsLeft: 3, weeklyActionsLeft: 3 },
      parties: { player: { id: 'player', politicalPower: 10, treasury: 10 } },
    }, 10, 'player');

    const afterCamp = Engine.takeAction(campGame, 'campaign-national-mandate-rally', {});
    assert.strictEqual(afterCamp.treasury, 10, 'National Mandate Rally costs $0M');
    assert.strictEqual(afterCamp.campaign.monthlyActionsLeft, 2, 'National Mandate Rally consumes 1 action');
    assert.strictEqual(Engine.getPoliticalPower(afterCamp, 'player'), 10 + expectedCampGain, `Campaign Tier ${tier} must grant +${expectedCampGain} PP`);

    const ocGame = Engine.setPoliticalPower({
      year: 2028,
      phase: 'off-cycle-interlude',
      treasury: 10,
      player: { custom: true, id: 'player', baseTemplateId: 'green', name: 'Test Movement' },
      partyTiers: { player: tier },
      offCycle: { active: true, oddYear: 2029, fromYear: 2028, nextFederalYear: 2030, posture: 'balanced', actionsRemaining: 4, maxActions: 4, races: [], actionLog: [] },
      parties: { player: { id: 'player', politicalPower: 10, treasury: 10 } },
    }, 10, 'player');

    const afterOc = Engine.takeAction(ocGame, 'oc-power-push', {});
    assert.strictEqual(afterOc.treasury, 10, 'Grassroots Clout Summit costs $0M');
    assert.strictEqual(afterOc.offCycle.actionsRemaining, 3, 'Grassroots Clout Summit consumes 1 off-cycle action');
    assert.strictEqual(Engine.getPoliticalPower(afterOc, 'player'), 10 + expectedOcGain, `Off-Cycle Tier ${tier} must grant +${expectedOcGain} PP`);

    const afterOcAlias = OCI.handleAction(ocGame, 'off-cycle-power-push', {});
    assert.strictEqual(Engine.getPoliticalPower(afterOcAlias, 'player'), 10 + expectedOcGain, 'Alias off-cycle-power-push must work identically');
  });
  const ocHtmlCheck = OCI.renderScreen(Engine.setPoliticalPower({
    year: 2028,
    phase: 'off-cycle-interlude',
    treasury: 10,
    player: { custom: false, baseTemplateId: 'liberty' },
    partyTiers: { liberty: 2 },
    offCycle: { active: true, oddYear: 2029, fromYear: 2028, nextFederalYear: 2030, posture: 'balanced', actionsRemaining: 4, maxActions: 4, races: [], actionLog: [] },
  }, 150, 'player'));
  assert(ocHtmlCheck.includes('oc-power-push') && ocHtmlCheck.includes('Grassroots Clout Summit'), 'Off-cycle UI renders Grassroots Clout Summit action');
  console.log('  PASS [5]: National Mandate Rally & Grassroots Clout Summit verified across Tiers 0-5.');
}

// 6. Escalating Cash-to-PP Conversion & Cycle Reset
{
  let gConv = Engine.createGame('green', { seed: 7002 });
  gConv = Engine.setPoliticalPower(gConv, 10, 'player');
  gConv.treasury = 7.0;
  gConv.actionsLeft = 0;

  // Buy #1 -> costs $1M -> treasury $6M, PP 11
  gConv = Engine.takeAction(gConv, 'buy-political-power', {});
  assert.strictEqual(gConv.treasury, 6);
  assert.strictEqual(Engine.getPoliticalPower(gConv, 'player'), 11);
  assert.strictEqual(gConv.ppPurchasesThisCycle, 1);

  // Buy #2 -> costs $2M -> treasury $4M, PP 12
  gConv = Engine.takeAction(gConv, 'buy-political-power', {});
  assert.strictEqual(gConv.treasury, 4);
  assert.strictEqual(Engine.getPoliticalPower(gConv, 'player'), 12);
  assert.strictEqual(gConv.ppPurchasesThisCycle, 2);

  // Buy #3 -> costs $3M -> treasury $1M, PP 13
  gConv = Engine.takeAction(gConv, 'buy-political-power', {});
  assert.strictEqual(gConv.treasury, 1);
  assert.strictEqual(Engine.getPoliticalPower(gConv, 'player'), 13);
  assert.strictEqual(gConv.ppPurchasesThisCycle, 3);

  // Buy #4 -> needs $4M -> blocked at $1M
  const blocked = Engine.takeAction(gConv, 'buy-political-power', {});
  assert.strictEqual(blocked.treasury, 1);
  assert.strictEqual(Engine.getPoliticalPower(blocked, 'player'), 13);
  assert.strictEqual(blocked.ppPurchasesThisCycle, 3);

  // Blocked when at 9,999 cap
  const cappedTry = Engine.takeAction(Engine.setPoliticalPower({ ...gConv, treasury: 50 }, 9999, 'player'), 'buy-political-power', {});
  assert.strictEqual(cappedTry.treasury, 50, 'Cannot spend treasury when already at 9,999 PP');

  // Cycle rollover resets ppPurchasesThisCycle to 0
  let rollover = { ...gConv, phase: 'complete', lastElection: { year: 2028, type: 'presidential', nationalVote: { people: 49, heritage: 49, green: 2 } } };
  rollover = Engine.startNextCycle(rollover);
  assert.strictEqual(rollover.ppPurchasesThisCycle, 0, 'startNextCycle must reset ppPurchasesThisCycle to 0');
  console.log('  PASS [6]: Cash-to-PP escalating cost ($1M->$2M->$3M), guards, and cycle reset verified.');
}

// 7. Minor Party Milestones (+100 Tier Ascension non-repeatable, +50 7 First-Ever Offices, Dismiss Modal, No Turn-1 False-Fire)
{
  let gMaj = Engine.createGame('people', { seed: 7003 });
  const majChecked = Engine.evaluateAndAwardPpMilestones(gMaj);
  assert.strictEqual(Engine.getPoliticalPower(majChecked, 'player'), 500, 'Major party must not false-fire milestones');
  assert.strictEqual(majChecked.pendingMilestonePopups.length, 0);

  // Start Socialist party (Tier 0, 0 offices)
  let gMin = Engine.createGame('socialist', { seed: 7004 });
  assert.strictEqual(Engine.getPoliticalPower(gMin, 'player'), 5);
  assert.strictEqual(gMin.pendingMilestonePopups.length, 0, 'Turn 1 minor party must not queue milestone popups');

  // Ascend 0 -> 1 -> 2 (+200 PP), win first State Leg seat & first State House chamber (+100 PP)
  gMin.partyTiers = { ...(gMin.partyTiers || {}), socialist: 2 };
  gMin.stateHouseSeatCounts = { ...(gMin.stateHouseSeatCounts || {}), VT: { socialist: 3, people: 80, heritage: 67, total: 150 } };
  gMin.stateLegislatures = { ...(gMin.stateLegislatures || {}), VT: ['socialist', 'people'] };
  gMin = Engine.evaluateAndAwardPpMilestones(gMin);
  // 5 start + 200 (T1 + T2) + 50 (firstStateLegSeat) + 50 (firstStateHouseChamber) = 305
  assert.strictEqual(Engine.getPoliticalPower(gMin, 'player'), 305);
  assert.strictEqual(gMin.ppMilestonesAchieved.socialist.highestTier, 2);

  // Drop back to Tier 1 then re-ascend to Tier 2: must NOT re-award Tier 2 +100 PP!
  gMin.partyTiers.socialist = 1;
  gMin = Engine.evaluateAndAwardPpMilestones(gMin);
  gMin.partyTiers.socialist = 2;
  gMin = Engine.evaluateAndAwardPpMilestones(gMin);
  assert.strictEqual(Engine.getPoliticalPower(gMin, 'player'), 305, 'Dropping and re-ascending must never re-award Tier milestone');

  // Award remaining 5 offices (+250 PP) -> 555 PP total
  gMin.stateLegislatures = { ...gMin.stateLegislatures, VT: ['socialist', 'socialist'] };
  gMin.governorships = { ...(gMin.governorships || {}), VT: 'socialist' };
  gMin.statewideOffices = { ...(gMin.statewideOffices || {}), 'VT-sos': 'socialist' };
  gMin.sittingMembers = [
    ...(gMin.sittingMembers || []),
    { id: 'ms-h1', office: 'house', stateId: 'VT', districtId: 'VT-01', party: 'socialist', partyId: 'socialist', caucus: 'socialist' },
    { id: 'ms-s1', office: 'senate', stateId: 'VT', senateClass: 1, party: 'socialist', partyId: 'socialist', caucus: 'socialist' },
  ];
  gMin = Engine.evaluateAndAwardPpMilestones(gMin);
  assert.strictEqual(Engine.getPoliticalPower(gMin, 'player'), 555, 'All 7 first-ever office milestones must award +50 PP each');
  assert.ok(gMin.pendingMilestonePopups.length >= 7, 'Milestone popups should be queued for celebratory UI');

  // Dismiss modal action clears queue cleanly
  const dismissed = Engine.takeAction(gMin, 'dismiss-pp-milestones', {});
  assert.strictEqual(dismissed.pendingMilestonePopups.length, 0);
  console.log('  PASS [7]: Tier ascension (+100, non-repeatable) & 7 first-ever office (+50) milestones verified.');
}

// 8. Underdog Upset Bonus (Opponent Safe/Solid ONLY)
{
  const gUpset = {
    year: 2028,
    player: { custom: false, baseTemplateId: 'people' },
    cycleOpeningRatings: {
      year: 2028,
      governor: { TX: 'Safe GOP', FL: 'Likely GOP', CA: 'Safe Dem' },
      senate: { WY: 'Solid GOP', PA: 'Toss-Up' },
      house: { 'AL-01': 'Safe GOP', 'PA-07': 'Lean GOP' },
      stateLeg: { ID: 'Safe GOP', AZ: 'Lean GOP' },
      holders: {
        stateLegislatures: { ID: ['heritage', 'heritage'], AZ: ['heritage', 'heritage'] },
      },
    },
    stateLegislatures: {
      ID: ['people', 'people'], // 2 Safe opponent chambers flipped -> +10 PP
      AZ: ['people', 'people'], // Lean GOP -> 0 PP
    },
    lastElection: {
      year: 2028,
      governors: [
        { stateId: 'TX', winner: 'people' }, // +10 PP (Safe GOP)
        { stateId: 'FL', winner: 'people' }, // 0 PP (Likely GOP)
        { stateId: 'CA', winner: 'people' }, // 0 PP (own Safe Dem)
      ],
      senate: [
        { stateId: 'WY', winner: 'people' }, // +8 PP (Solid GOP)
        { stateId: 'PA', winner: 'people' }, // 0 PP (Toss-Up)
      ],
      legislature: {
        districts: [
          { districtId: 'AL-01', winner: 'people' }, // +6 PP (Safe GOP)
          { districtId: 'PA-07', winner: 'people' }, // 0 PP (Lean GOP)
        ],
      },
    },
  };
  const upRes = PPIncome.computeUnderdogUpsetPP(gUpset, 'people');
  assert.strictEqual(upRes.counts.stateLeg, 2);
  assert.strictEqual(upRes.counts.house, 1);
  assert.strictEqual(upRes.counts.senate, 1);
  assert.strictEqual(upRes.counts.governor, 1);
  assert.strictEqual(upRes.totalPP, 2 * 10 + 12 + 16 + 20);
  assert.strictEqual(upRes.totalPP, 68);
  console.log('  PASS [8]: Underdog Upset bonus (doubled Safe/Solid opponent: +10/+12/+16/+20) verified.');
}

// 9. Tier-Specific & Out-of-Power Midterm Flip Bonuses
{
  // Tier 0: +1 PP / race fielded
  const t0 = PPIncome.computeTierSpecificElectionPP({
    year: 2028,
    player: { custom: true, id: 'player' },
    enteringPartyTiers: { player: 0 },
    partyTiers: { player: 0 },
    primaryResults: [
      { partyId: 'player', raceId: 'house:PA-07' },
      { partyId: 'player', raceId: 'senate:PA' },
    ],
    contestedStateHouseSlates: { PA: 5 },
    presidentialTicket: { player: 'Custom Nominee' },
  }, 'player');
  assert.strictEqual(t0.counts.fieldedRaces, 4);
  assert.strictEqual(t0.totalPP, 4);

  // Tier 2: doubled +30 PP / State Leg chamber won
  const t2 = PPIncome.computeTierSpecificElectionPP({
    year: 2030,
    player: { custom: false, baseTemplateId: 'liberty' },
    enteringPartyTiers: { liberty: 2 },
    partyTiers: { liberty: 2 },
    stateLegislatures: { NH: ['liberty', 'liberty'], ME: ['liberty', 'people'], NE: ['liberty', 'liberty'] },
  }, 'liberty');
  assert.strictEqual(t2.counts.stateLegChambers, 4); // NH(2) + ME(1) + NE unicameral(1)
  assert.strictEqual(t2.totalPP, 120);

  // Tier 3-4: doubled +40 House, +100 Senate, +100 Gov
  const t3 = PPIncome.computeTierSpecificElectionPP({
    year: 2030,
    player: { custom: false, baseTemplateId: 'green' },
    enteringPartyTiers: { green: 3 },
    partyTiers: { green: 3 },
    representatives: [
      { id: 'd1', partyId: 'green' },
      { id: 'd2', partyId: 'green' },
    ],
    lastElection: {
      year: 2030,
      senate: [{ stateId: 'VT', winner: 'green' }],
      governors: [{ stateId: 'ME', winner: 'green' }],
    },
  }, 'green');
  assert.strictEqual(t3.totalPP, 2 * 40 + 100 + 100);
  assert.strictEqual(t3.totalPP, 280);

  // Tier 5 Out-of-Power Midterm (2030, governingParty='heritage', pid='people') — doubled flip bonuses
  const t5OutMid = PPIncome.computeTierSpecificElectionPP({
    year: 2030,
    governingParty: 'heritage',
    player: { custom: false, baseTemplateId: 'people' },
    partyTiers: { people: 5 },
    priorStateLegislatures: { PA: ['heritage', 'heritage'], WI: ['heritage', 'people'] },
    stateLegislatures: { PA: ['people', 'people'], WI: ['people', 'people'] }, // 3 chambers flipped
    priorGovernorships: { PA: 'heritage', WI: 'people' },
    lastElection: {
      year: 2030,
      governors: [{ stateId: 'PA', winner: 'people' }, { stateId: 'WI', winner: 'people' }], // 1 gov flip
      senate: [
        { stateId: 'PA', winner: 'people', priorParty: 'heritage' },
        { stateId: 'OH', winner: 'people', priorParty: 'heritage' },
        { stateId: 'CA', winner: 'people', priorParty: 'people' },
      ], // 2 senate flips
      legislature: {
        districts: [
          { districtId: 'PA-07', winner: 'people', priorParty: 'heritage' },
          { districtId: 'PA-08', winner: 'people', priorParty: 'heritage' },
          { districtId: 'PA-01', winner: 'people', priorParty: 'people' },
        ], // 2 house flips
      },
    },
  }, 'people');
  assert.strictEqual(t5OutMid.tier5MidtermActive, true);
  assert.strictEqual(t5OutMid.counts.midtermStateLegFlips, 3);
  assert.strictEqual(t5OutMid.counts.midtermHouseFlips, 2);
  assert.strictEqual(t5OutMid.counts.midtermSenateFlips, 2);
  assert.strictEqual(t5OutMid.counts.midtermGovFlips, 1);
  assert.strictEqual(t5OutMid.totalPP, 3 * 2 + 2 * 4 + 2 * 6 + 1 * 10);
  assert.strictEqual(t5OutMid.totalPP, 36);

  // Tier 5 IN-power during Midterm -> 0 bonus; Presidential year -> 0 bonus
  const t5InPower = PPIncome.computeTierSpecificElectionPP({
    year: 2030,
    governingParty: 'people',
    player: { custom: false, baseTemplateId: 'people' },
    partyTiers: { people: 5 },
    lastElection: { year: 2030, governors: [{ stateId: 'PA', winner: 'people', priorParty: 'heritage' }] },
  }, 'people');
  assert.strictEqual(t5InPower.tier5MidtermActive, false);
  assert.strictEqual(t5InPower.totalPP, 0);

  const t5PresYear = PPIncome.computeTierSpecificElectionPP({
    year: 2032,
    governingParty: 'heritage',
    player: { custom: false, baseTemplateId: 'people' },
    partyTiers: { people: 5 },
    lastElection: { year: 2032, governors: [{ stateId: 'PA', winner: 'people', priorParty: 'heritage' }] },
  }, 'people');
  assert.strictEqual(t5PresYear.tier5MidtermActive, false);
  assert.strictEqual(t5PresYear.totalPP, 0);
  console.log('  PASS [9]: Tier 0-5 election bonuses & Out-of-Power Midterm flips verified.');
}

// 10. v1.0.2 Statewide Voter Registration & Outreach (Free $0M, 2 PP/tier, 250/1K/2.5K/5K/7.5K/10K yields, 100k state/cycle cap)
{
  const expected = [
    { tier: 0, pp: 0, yield: 250 },
    { tier: 1, pp: 2, yield: 1000 },
    { tier: 2, pp: 4, yield: 2500 },
    { tier: 3, pp: 6, yield: 5000 },
    { tier: 4, pp: 8, yield: 7500 },
    { tier: 5, pp: 10, yield: 10000 },
  ];
  expected.forEach(({ tier, pp, yield: yld }) => {
    const spec = Engine.getRegistrationTierSpec(tier);
    assert.strictEqual(spec.cost, 0, `Tier ${tier} outreach money cost must be $0M`);
    assert.strictEqual(spec.ppCost, pp, `Tier ${tier} outreach PP cost must be ${pp}`);
    assert.strictEqual(spec.yield, yld, `Tier ${tier} outreach voter yield must be ${yld}`);
  });

  // Verify live action works at $0 treasury, spends 2*tier PP, and respects EV-scaled 10,000 * EV (PA = 190,000) state/cycle limit
  let gReg = Engine.createGame('people', { seed: 7009 });
  gReg = Engine.setPoliticalPower({ ...gReg, treasury: 0 }, 300, 'player');
  const paBefore = gReg.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people;
  gReg = Engine.takeAction(gReg, 'voter-registration-drive', { stateId: 'PA' });
  const paAfter1 = gReg.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people;
  assert.strictEqual(gReg.treasury, 0, 'Outreach drive succeeds with $0 treasury and keeps treasury at $0');
  assert.strictEqual(Engine.getPoliticalPower(gReg, 'player'), 290, 'Tier 5 outreach deducts 10 PP');
  assert.strictEqual(paAfter1 - paBefore, 10000, 'Tier 5 outreach adds 10,000 voters in PA');
  assert.strictEqual(gReg.stateOutreachVotersThisCycle.PA, 10000);

  // Reach 190,000 limit in PA (EV=19 * 10,000; 18 more runs = +180,000 -> 190,000; 20th run blocked without charging PP)
  for (let i = 0; i < 18; i++) {
    gReg = Engine.takeAction(gReg, 'voter-registration-drive', { stateId: 'PA' });
  }
  assert.strictEqual(gReg.stateOutreachVotersThisCycle.PA, 190000);
  const ppAtCap = Engine.getPoliticalPower(gReg, 'player');
  assert.strictEqual(ppAtCap, 110);
  const paAtCap = gReg.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people;

  const blocked = Engine.takeAction(gReg, 'voter-registration-drive', { stateId: 'PA' });
  assert.strictEqual(Engine.getPoliticalPower(blocked, 'player'), 110, 'Blocked at 190k EV-scaled limit must not deduct PP');
  assert.strictEqual(blocked.voterModel.states.find((s) => (s.stateId || s.id) === 'PA').affiliations.people, paAtCap, 'Blocked drive must add 0 voters');
  assert.ok(/190,000/.test(blocked.lastNote), 'Blocked drive explains 190,000 EV-scaled state cycle cap');

  // Another state (OH) still works independently in the same cycle
  const gOh = Engine.takeAction(blocked, 'voter-registration-drive', { stateId: 'OH' });
  assert.strictEqual(gOh.stateOutreachVotersThisCycle.OH, 10000);
  assert.strictEqual(Engine.getPoliticalPower(gOh, 'player'), 100);

  // Next cycle resets stateOutreachVotersThisCycle
  const nextCyc = Engine.startNextCycle({
    ...gOh,
    phase: 'complete',
    lastElection: { year: 2028, type: 'presidential', nationalVote: { people: 50, heritage: 49, liberty: 1 } },
  });
  assert.strictEqual(Object.keys(nextCyc.stateOutreachVotersThisCycle || {}).length, 0, 'startNextCycle resets per-state outreach limits');
  console.log('  PASS [10]: Statewide Voter Outreach ($0M, 2*tier PP, 250-10K yields, 10k*EV state/cycle cap) verified.');
}

console.log('ALL v1.0.2 POLITICAL POWER & OUTREACH TESTS PASSED!');
