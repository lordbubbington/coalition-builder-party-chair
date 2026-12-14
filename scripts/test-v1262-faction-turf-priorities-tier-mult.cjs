'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// Minimal browser-like global shim
global.window = global;
global.localStorage = {
  _d: {},
  getItem(k) { return this._d[k] ?? null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; },
};

require(path.join(ROOT, 'data.js'));
require(path.join(ROOT, 'factions-0.15.js'));
require(path.join(ROOT, 'scenario-2028.js'));
require(path.join(ROOT, 'issues-0.2.1.js'));
require(path.join(ROOT, 'maps-0.3.js'));
require(path.join(ROOT, 'state-house-data-0.5.js'));
require(path.join(ROOT, 'voter-model-0.5.js'));
require(path.join(ROOT, 'v07-scaffolding.js'));
require(path.join(ROOT, 'ballot-access.js'));
require(path.join(ROOT, 'custom-party-core.js'));
require(path.join(ROOT, 'v0185-playtest-fixes.js'));
require(path.join(ROOT, 'campaign-overhaul.js'));
require(path.join(ROOT, 'lawsCatalog.js'));
require(path.join(ROOT, 'government-effects.js'));
require(path.join(ROOT, 'legislative-engine.js'));
require(path.join(ROOT, 'engine.js'));

const Engine = global.PartyChairEngine;
const Data = global.PartyChairData;
const Camp = global.CampaignOverhaul;

console.log('=== CB:PC v1.2.6.1 / v1.2.6.2 VERIFICATION SUITE ===');

// -------------------------------------------------------------------------
// 1. Style Guide & Fourth-Digit Versioning Rule
// -------------------------------------------------------------------------
const styleGuide = fs.readFileSync(path.join(ROOT, 'GAME_STYLE_GUIDE.md'), 'utf8');
const geminiRules = fs.readFileSync(path.join(ROOT, 'GEMINI.md'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const setupSrc = fs.readFileSync(path.join(ROOT, 'ui-setup-views.js'), 'utf8');
const indexSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const batSrc = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');

assert.ok(styleGuide.includes('Fourth-Digit Patch / Hotfix Versions'), 'GAME_STYLE_GUIDE.md must document fourth-digit version rule');
assert.ok(geminiRules.includes('Fourth-Digit Patch Rule'), 'GEMINI.md must document fourth-digit version rule');
assert.strictEqual(pkg.version, '1.2.7', 'package.json internal version must be 1.2.6.3');
assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.2.7', 'Engine.SAVE_KEY must be v1.2.6.3');
assert.ok(batSrc.includes('v1.2.7'), 'BUILD_EXE.bat must print v1.2.6.3');
assert.ok(indexSrc.includes('?v=1.2.7'), 'index.html cache-busters must use 1.2.6.3');
// Player-facing UI must NEVER show 4th digit!
assert.ok(!appSrc.includes('1.2.6.1') && !appSrc.includes('1.2.6.2') && !appSrc.includes('1.2.6.3') && !appSrc.includes('1.2.6.4'), 'app.js player-facing UI must NOT display 4th version digit');
assert.ok(!setupSrc.includes('1.2.6.1') && !setupSrc.includes('1.2.6.2') && !setupSrc.includes('1.2.6.3') && !setupSrc.includes('1.2.6.4'), 'ui-setup-views.js player-facing UI must NOT display 4th version digit');
console.log('  PASS [1]: Style guide fourth-digit rule + internal 1.2.6.2 / player-facing 1.2.6 split verified');

// -------------------------------------------------------------------------
// 2. Recruitment UI Hides Efficiency %, Shows Only Total Voters
// -------------------------------------------------------------------------
assert.ok(appSrc.includes('Projected Recruitment:'), 'app.js must show Projected Recruitment voter total');
assert.ok(!appSrc.includes('Effective Modifier:'), 'app.js must not show Effective Modifier %');
assert.ok(!appSrc.includes('Region Avg Recruitment Yield:'), 'app.js must not show Region Avg Recruitment Yield %');
assert.ok(!appSrc.includes('Multi-Party Buff:'), 'app.js must not show Multi-Party Buff %');
assert.ok(!appSrc.includes('Effective Yield:'), 'app.js must not show Effective Yield % breakdown');
console.log('  PASS [2]: Recruitment UI hides efficiency % and shows projected total voters only');

// -------------------------------------------------------------------------
// 3. Faction-Based Hostile Turf / Moderate Fit / Close Fit + Custom Party Fix
// -------------------------------------------------------------------------
const customGame = Engine.createGame('custom', 2028, {
  customParty: {
    name: 'Center Reform Party',
    customOrigin: 'grassroots',
    foundingStateId: 'OH',
    economic: 5,
    social: 5,
    governance: 5,
  },
});
const customAxes = Engine.getPartyIdeology3Axis(customGame, 'player');
assert.strictEqual(customAxes.economic, 5, 'Custom party economic axis must stay 5 (not clamped to 10)');
assert.strictEqual(customAxes.social, 5, 'Custom party social axis must stay 5 (not clamped to 10)');
assert.strictEqual(customAxes.governance, 5, 'Custom party governance axis must stay 5');
const customCenterMap = Engine.buildStateIdeologicalCenterMap(customGame);
let customCloseCount = 0;
Object.keys(customCenterMap).forEach((st) => {
  const m = Engine.getStateNonVoterRecruitmentModifier(customGame, 'player', st, customCenterMap);
  if (m.effectiveFitTier === 'close') customCloseCount++;
});
assert.ok(customCloseCount >= 25, `Centrist custom party must have many Close Fit states (got ${customCloseCount})`);

// Synthetic 3-faction test: 1 Close, 1 Moderate, 1 Hostile -> party MUST get Close Fit (1.0)
const turfGame = Engine.createGame('green', 2028);
const ohCenter = Engine.getStateIdeologicalCenter(turfGame, 'OH');
turfGame.factions = [
  ...turfGame.factions.filter((f) => f.partyId !== 'green'),
  { id: 'test_grn_close', name: 'Close Wing', partyId: 'green', status: 'minor', sliders: { economic: ohCenter.economic, social: ohCenter.social, governance: ohCenter.governance } },
  { id: 'test_grn_mod', name: 'Mod Wing', partyId: 'green', status: 'minor', sliders: { economic: Math.min(10, ohCenter.economic + 3.0), social: ohCenter.social, governance: ohCenter.governance } },
  { id: 'test_grn_hostile', name: 'Hostile Wing', partyId: 'green', status: 'major', sliders: { economic: 1.0, social: 1.0, governance: 10.0 } },
];
const ohMod = Engine.getStateNonVoterRecruitmentModifier(turfGame, 'green', 'OH');
assert.strictEqual(ohMod.rawFitTier, 'close', 'Any 1 Close Fit faction must give Close Fit');
assert.strictEqual(ohMod.baseFitMult, 1.0, 'Close Fit faction must yield 1.0 base multiplier');
assert.strictEqual(ohMod.factionFitWeights.test_grn_close, 50, 'Close Fit faction weight must be 50');
assert.strictEqual(ohMod.factionFitWeights.test_grn_mod, 10, 'Moderate Fit faction weight must be 10');
assert.strictEqual(ohMod.factionFitWeights.test_grn_hostile, 1, 'Hostile Turf faction weight must be 1');

// If ONLY hostile factions exist in a non-top3 state, party gets Hostile Turf
const allHostileGame = Engine.createGame('green', 2028);
allHostileGame.factions = [
  ...allHostileGame.factions.filter((f) => f.partyId !== 'green'),
  { id: 'test_h1', name: 'Hostile A', partyId: 'green', status: 'major', sliders: { economic: 1.0, social: 1.0, governance: 10.0 } },
  { id: 'test_h2', name: 'Hostile B', partyId: 'green', status: 'major', sliders: { economic: 1.0, social: 1.2, governance: 9.8 } },
];
const wyHostileMod = Engine.getStateNonVoterRecruitmentModifier(allHostileGame, 'green', 'WY');
assert.strictEqual(wyHostileMod.rawFitTier, 'hostile', 'All-hostile factions must yield raw Hostile Turf');
assert.strictEqual(wyHostileMod.effectiveFitTier, 'hostile', 'Non-top3 all-hostile state must yield effective Hostile Turf');
console.log('  PASS [3]: Faction-based turf fit & custom party 1..10 scale fix verified');

// -------------------------------------------------------------------------
// 4. Weighted Faction Voter Distribution (50 / 10 / 1)
// -------------------------------------------------------------------------
const ohVmState = turfGame.voterModel.states.find((s) => s.stateId === 'OH');
ohVmState.factions.test_grn_close = 0;
ohVmState.factions.test_grn_mod = 0;
ohVmState.factions.test_grn_hostile = 0;
const addRes = Engine.addVotersToModel(turfGame.voterModel, 'OH', 6100, 'green', {
  factions: turfGame.factions,
  factionFitWeights: ohMod.factionFitWeights,
});
assert.strictEqual(addRes.added, 6100, 'All 6,100 voters must be added');
assert.strictEqual(ohVmState.factions.test_grn_close, 5000, 'Close Fit faction must receive 50/61 (5,000 voters)');
assert.strictEqual(ohVmState.factions.test_grn_mod, 1000, 'Moderate Fit faction must receive 10/61 (1,000 voters)');
assert.strictEqual(ohVmState.factions.test_grn_hostile, 100, 'Hostile Turf faction must receive 1/61 (100 voters)');
console.log('  PASS [4]: Recruited voters weighted 50:10:1 across Close/Moderate/Hostile factions (5000/1000/100)');

// -------------------------------------------------------------------------
// 5. Remove 3x State Multiplier for Tier 0, 1, and 2 Parties
// -------------------------------------------------------------------------
function runGotvForTier(tierNum) {
  const g = Engine.createGame('green', 2028);
  g.phase = 'campaign';
  g.treasury = 50;
  g.partyTiers = { ...(g.partyTiers || {}), green: tierNum, player: tierNum };
  g.campaign = { ...(g.campaign || {}), active: true, monthlyActionsLeft: 8, weeklyActionsLeft: 8, week: 1 };
  const after = Camp.executeNewCampaignAction(g, 'campaign-get-out-the-vote', { targetScope: 'state', stateId: 'OH' });
  return after.lastNote;
}
const noteT0 = runGotvForTier(0);
const noteT1 = runGotvForTier(1);
const noteT2 = runGotvForTier(2);
const noteT3 = runGotvForTier(3);
assert.ok(!noteT0.includes('3x State Focus'), `Tier 0 must NOT get 3x State Focus: ${noteT0}`);
assert.ok(!noteT1.includes('3x State Focus'), `Tier 1 must NOT get 3x State Focus: ${noteT1}`);
assert.ok(!noteT2.includes('3x State Focus'), `Tier 2 must NOT get 3x State Focus: ${noteT2}`);
assert.ok(noteT3.includes('3x State Focus'), `Tier 3 MUST still get 3x State Focus: ${noteT3}`);

// Verify numeric turnout boost scales 1x for Tier 2 vs 3x for Tier 3
const extractPct = (s) => Number((s.match(/\+([0-9.]+)%/) || [])[1] || 0);
const t2Boost = extractPct(noteT2);
const t3Boost = extractPct(noteT3);
assert.ok(t3Boost > t2Boost * 2.5, `Tier 3 (3x) boost (${t3Boost}%) must be >2.5x Tier 2 (1x) boost (${t2Boost}%)`);
console.log(`  PASS [5]: Tier 0/1/2 3x state multiplier removed (Tier 2 GOTV=+${t2Boost}% vs Tier 3=+${t3Boost}%)`);

// -------------------------------------------------------------------------
// 6. Priority Quest Fixes (win-first-seat + Audited Priorities)
// -------------------------------------------------------------------------
const quests = Data.OVERALL_PRIORITY_QUESTS;
const byId = (id) => quests.find((q) => q.id === id);

// 6a. win-first-seat eligibility & completion (both state house and state senate!) + reward goes to winning state
const wfs = byId('win-first-seat');
const gMinor = Engine.createGame('green', 2028);
gMinor.seats = 0;
gMinor.stateHouseSeatCounts = { VT: { green: 0 }, PA: { green: 0 } };
gMinor.stateSenateSeatCounts = { VT: { green: 0 }, PA: { green: 0 } };
assert.strictEqual(wfs.checkEligibility(gMinor), true, 'win-first-seat must be eligible with 0 seats');

const gAlreadyHasSeat = { ...gMinor, stateSenateSeatCounts: { VT: { green: 1 } } };
assert.strictEqual(wfs.checkEligibility(gAlreadyHasSeat), false, 'win-first-seat must be ineligible once holding a state senate seat');

// Completion when winning 1 state senate seat in VT
gMinor.priorities = { main: ['win-first-seat'], additional: [] };
const outcomeWonVt = {
  stateHouseSeatCounts: { VT: { green: 0 }, PA: { green: 0 } },
  stateSenateSeatCounts: { VT: { green: 1 }, PA: { green: 0 } },
  stateLegislatures: gMinor.stateLegislatures,
  seats: { green: 0 },
};
const evalWfs = Engine.evaluateQuestCompletionAtElection(gMinor, outcomeWonVt);
assert.strictEqual(evalWfs.completed, true, 'win-first-seat MUST trigger when winning a state senate seat');
assert.ok(evalWfs.completedQuests.includes('win-first-seat'), 'completedQuests must include win-first-seat');

// Reward voters must go to VT (where the seat was won), NOT default PA!
const vtBefore = gMinor.voterModel.states.find((s) => s.stateId === 'VT').representedVoters;
const paBefore = gMinor.voterModel.states.find((s) => s.stateId === 'PA').representedVoters;
const rewardedWfs = Engine.applyQuestCompletionRewards(gMinor, ['win-first-seat'], outcomeWonVt);
const vtAfter = rewardedWfs.voterModel.states.find((s) => s.stateId === 'VT').representedVoters;
const paAfter = rewardedWfs.voterModel.states.find((s) => s.stateId === 'PA').representedVoters;
assert.strictEqual(vtAfter - vtBefore, 10000, 'win-first-seat reward must add +10,000 voters in winning state VT');
assert.strictEqual(paAfter - paBefore, 0, 'win-first-seat reward must NOT dump voters into default PA');

// 6b. growing-in-state-OH must NOT auto-complete on a losing margin with no growth
const growOh = byId('growing-in-state-OH');
const gGrow = Engine.createGame('green', 2028);
gGrow.stateOrganizations = { OH: { green: { chapters: 1 } } };
gGrow.stateRegistrationBoosts = {};
gGrow.stateVoterDeltas = {};
assert.strictEqual(
  growOh.checkCompletion(gGrow, { presidentialResults: { OH: { margin: -40 } } }),
  false,
  'growing-in-state must NOT auto-complete just because margin != 0'
);
gGrow.stateRegistrationBoosts.OH = 0.5;
assert.strictEqual(growOh.checkCompletion(gGrow, {}), false, 'A registration boost alone cannot certify growth');
const ohReturns = { stateVoteShares: { OH: { green: 3 } } };
gGrow.priorityStateBaseline.OH.share = 2;
assert.strictEqual(growOh.checkCompletion(gGrow, ohReturns), false);
gGrow.voterModel.states.find(s => s.stateId === 'OH').affiliations.green++;
assert.strictEqual(growOh.checkCompletion(gGrow, ohReturns), true);
assert.strictEqual(growOh.checkCompletion(gGrow, { stateVoteShares: { OH: { green: 2 } } }), false);

// 6c. improving-brand handles numeric & object partyApprovals
const impBrand = byId('improving-brand');
assert.strictEqual(impBrand.checkCompletion({ player: { baseTemplateId: 'green' }, startingPartyApproval: 40, partyApprovals: { green: 47 } }), true, 'improving-brand must work with numeric partyApprovals');
assert.strictEqual(impBrand.checkCompletion({ player: { baseTemplateId: 'green' }, startingPartyApproval: 40, partyApprovals: { green: { approval: 47 } } }), true, 'improving-brand must work with object partyApprovals');
assert.strictEqual(impBrand.checkCompletion({ player: { baseTemplateId: 'green' }, startingPartyApproval: 40, partyApprovals: { green: 43 } }), false, 'improving-brand must stay false when gain < 6');

// 6d. A hung chamber only qualifies if the player's votes are pivotal.
const kingmaker = byId('become-the-kingmaker');
assert.strictEqual(kingmaker.checkCompletion(gMinor, { isHungHouse: true, hungStateChambersCount: 2 }), false);
assert.strictEqual(kingmaker.checkCompletion(gMinor, { playerKingmakerHouse: true }), true);
assert.strictEqual(kingmaker.checkCompletion(gMinor, { playerKingmakerSenate: true }), true);
assert.strictEqual(kingmaker.checkCompletion(gMinor, { pivotalStateChambers: ['PA-house', 'PA-senate'] }), true);

// 6e. build-up-the-bench enriches electedCandidates with traits/fame via normalizeOutcomeForQuests
const benchQ = byId('build-up-the-bench');
const gBench = Engine.createGame('people', 2028);
gBench.sittingMembers = [
  { id: 'p1', name: 'Star One', office: 'senate', stateId: 'OH', party: 'people', traits: ['Rising Star'], fame: 60 },
  { id: 'p2', name: 'Star Two', office: 'governor', stateId: 'PA', party: 'people', traits: [], fame: 78 },
  { id: 'p3', name: 'Star Three', office: 'house', stateId: 'MI', districtId: 'MI-07', party: 'people', traits: ['Rising Star'], fame: 72 },
];
const normBenchOutcome = global.V0185PlaytestFixes.normalizeOutcomeForQuests(gBench, {
  senate: [{ stateId: 'OH', winner: 'people', winnerName: 'Star One' }],
  governors: [{ stateId: 'PA', winner: 'people', winnerName: 'Star Two' }],
  districts: [{ stateId: 'MI', districtId: 'MI-07', winner: 'people', winnerName: 'Star Three' }],
});
assert.strictEqual(benchQ.checkCompletion(gBench, normBenchOutcome), true, 'build-up-the-bench must trigger when 3 Rising Star / Fame>=70 candidates win');

// 6f. overtake-major-party does not falsely trigger on 0 votes
const overtakeQ = byId('overtake-major-party');
assert.strictEqual(overtakeQ.checkCompletion(gMinor, { presidentialPopularVoteShare: { green: 0, people: 0, heritage: 0 } }), false, 'overtake-major-party must not trigger at 0%');
assert.strictEqual(overtakeQ.checkCompletion(gMinor, { presidentialPopularVoteShare: { green: 32, people: 30, heritage: 35 } }), true, 'overtake-major-party triggers when beating a major party');

console.log('  PASS [6]: win-first-seat & all audited priority quests verified');

// ---------------------------------------------------------------------------
// 7. Barnstorming tier effectiveness (75/60/40/20%) & turf fit (+25/-25/-50%)
// ---------------------------------------------------------------------------
{
  const gBase = Engine.createGame('liberty', 2028);
  // Find one close, one moderate, and one hostile state for Green party
  const allSids = global.PartyChairData.STATES.filter((s) => s.id !== 'DC').map((s) => s.id);
  const byTier = { close: null, moderate: null, hostile: null };
  for (const sid of allSids) {
    const mod = Engine.getStateNonVoterRecruitmentModifier(gBase, 'liberty', sid);
    if (!byTier[mod.effectiveFitTier]) byTier[mod.effectiveFitTier] = sid;
  }
  assert.ok(byTier.close && byTier.moderate && byTier.hostile, `Need close/moderate/hostile states for Green, got ${JSON.stringify(byTier)}`);

  const runBarnstorm = (tier, stateId) => {
    const g = Engine.createGame('liberty', 2028);
    g.phase = 'campaign';
    g.treasury = 50;
    g.partyTiers = { ...(g.partyTiers || {}), liberty: tier, player: tier };
    g.partyInstitutionalTiers = { ...(g.partyInstitutionalTiers || {}), liberty: tier, player: tier };
    g.presidentialTicket = {}; // isolate from nominee traits
    g.campaign = {
      ...(g.campaign || {}),
      active: true,
      month: 1,
      monthlyActionsLeft: 5,
      weeklyActionsLeft: 5,
      generalPersuasionStateBoosts: {},
      barnstormingUndecidedBoosts: {},
      playerStateSpendLastMonth: {},
    };
    const origGetTier = Engine.getPartyInstitutionalTier;
    Engine.getPartyInstitutionalTier = () => tier;
    try {
      const res = Camp.executeNewCampaignAction(g, 'campaign-barnstorming', { targetScope: 'state', stateId });
      return Number(res.campaign.barnstormingUndecidedBoosts[stateId] || 0);
    } finally {
      Engine.getPartyInstitutionalTier = origGetTier;
    }
  };

  // Verify tier scaling on the same Close Fit state:
  // Note: Tier 3/4/5 have 3x State Focus, Tier 1/2 have 1x State Focus.
  // Within Tier 3/4/5 (all 3x scope), ratios must be 1.00 : 0.75 : 0.60
  const sT5Close = runBarnstorm(5, byTier.close);
  const sT4Close = runBarnstorm(4, byTier.close);
  const sT3Close = runBarnstorm(3, byTier.close);
  // Within Tier 2/1 (both 1x scope), ratio must be 0.40 : 0.20 = 2.0
  const sT2Close = runBarnstorm(2, byTier.close);
  const sT1Close = runBarnstorm(1, byTier.close);
  assert.ok(sT5Close > sT4Close && sT4Close > sT3Close && sT3Close > sT2Close && sT2Close > sT1Close && sT1Close > 0,
    `Expected strictly decreasing Barnstorming sway by tier: T5=${sT5Close}, T4=${sT4Close}, T3=${sT3Close}, T2=${sT2Close}, T1=${sT1Close}`);
  assert.ok(Math.abs((sT4Close / sT5Close) - 0.75) < 0.03, `Tier 4 should be ~75% of Tier 5, got ${(sT4Close / sT5Close).toFixed(3)}`);
  assert.ok(Math.abs((sT3Close / sT5Close) - 0.60) < 0.03, `Tier 3 should be ~60% of Tier 5, got ${(sT3Close / sT5Close).toFixed(3)}`);
  assert.ok(Math.abs((sT1Close / sT2Close) - 0.50) < 0.05, `Tier 1 (20%) should be ~50% of Tier 2 (40%), got ${(sT1Close / sT2Close).toFixed(3)}`);

  // Verify turf modifiers on Tier 5: Close (+25% = 1.25), Moderate (-25% = 0.75), Hostile (-50% = 0.50)
  const sT5Mod = runBarnstorm(5, byTier.moderate);
  const sT5Hos = runBarnstorm(5, byTier.hostile);
  assert.ok(Math.abs((sT5Mod / sT5Close) - (0.75 / 1.25)) < 0.03, `Moderate/Close ratio should be 0.60, got ${(sT5Mod / sT5Close).toFixed(3)}`);
  assert.ok(Math.abs((sT5Hos / sT5Close) - (0.50 / 1.25)) < 0.03, `Hostile/Close ratio should be 0.40, got ${(sT5Hos / sT5Close).toFixed(3)}`);
  console.log('  PASS [7]: Barnstorming tier nerf (75/60/40/20%) & turf fit (+25/-25/-50%) verified');
}

// ---------------------------------------------------------------------------
// 8. YIMBYs renamed to Hippies with governance=10, social=1.7, economic=2.1
// ---------------------------------------------------------------------------
{
  const gHip = Engine.createGame('green', 2028);
  const fList = gHip.factions || [];
  const hippies = fList.find((f) => f.id === 'grn_yimby');
  assert.ok(hippies, 'grn_yimby faction must still exist by ID for save compatibility');
  assert.strictEqual(hippies.name, 'Hippies', 'grn_yimby must be renamed to Hippies');
  assert.strictEqual(hippies.sliders.governance, 10, 'Hippies governance must be 10');
  assert.strictEqual(hippies.sliders.social, 1.7, 'Hippies social must be 1.7');
  assert.strictEqual(hippies.sliders.economic, 2.1, 'Hippies economic must be 2.1');
  const facGlobal = global.PartyChairFactionsData || global.FactionsV015 || {};
  if (facGlobal.FACTION_NAME_TO_ID) assert.strictEqual(facGlobal.FACTION_NAME_TO_ID['Hippies'], 'grn_yimby', 'FACTION_NAME_TO_ID must map Hippies -> grn_yimby');
  console.log('  PASS [8]: YIMBYs renamed to Hippies (gov=10, soc=1.7, econ=2.1) verified');
}


// ---------------------------------------------------------------------------
// 9. [v1.2.7] Dominance Power-Weighting (v^2) for 3D State Centers
// ---------------------------------------------------------------------------
{
  const gDom = Engine.createGame('people', 2028);
  const wy = Engine.getStateNonVoterRecruitmentModifier(gDom, 'people', 'WY').stateCenter;
  const wv = Engine.getStateNonVoterRecruitmentModifier(gDom, 'people', 'WV').stateCenter;
  const id = Engine.getStateNonVoterRecruitmentModifier(gDom, 'people', 'ID').stateCenter;
  const dc = Engine.getStateNonVoterRecruitmentModifier(gDom, 'people', 'DC').stateCenter;
  assert.ok(wy.economic >= 7.0, `WY economic with v^2 should be >= 7.0, got ${wy.economic}`);
  assert.ok(wv.social >= 7.5, `WV social with v^2 should be >= 7.5, got ${wv.social}`);
  assert.ok(id.governance <= 2.5 && wy.governance <= 2.5, `ID/WY governance with v^2 should be <= 2.5, got ID=${id.governance}, WY=${wy.governance}`);
  assert.ok(dc.economic <= 3.5, `DC economic with v^2 should be <= 3.5, got ${dc.economic}`);
  console.log(`  PASS [9]: v^2 dominance state centers verified (WY E=${wy.economic}/G=${wy.governance}, WV S=${wv.social}, DC E=${dc.economic})`);
}

console.log('\nALL v1.2.6.1 / v1.2.6.2 TESTS PASSED!');
