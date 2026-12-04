'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

function loadBrowserEnv() {
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Map,
    Set,
    RegExp,
    Error,
  };
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  sandbox.self = sandbox;

  const files = [
    'data.js',
    'factions-0.15.js',
    'issues-0.2.1.js',
    'voter-model-0.5.js',
    'party-systems-data.js',
    'party-systems-engine.js',
  ];

  for (const f of files) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
    vm.runInNewContext(code, sandbox, { filename: f });
  }
  return sandbox;
}

function buildMockGame(env, overrides = {}) {
  const pse = env.window.PartySystemsEngine;
  const rawFactions = env.window.PartyChairData?.FACTIONS_CATALOG || env.window.PartyChairData?.ALL_PARTY_FACTIONS || env.window.PartyChairData?.FACTIONS || [];
  const stateMatrix = env.window.PartyChairData?.FACTION_STATE_MATRIX || {};
  const rawVm = JSON.parse(JSON.stringify(env.window.PartyChairData.VERSION_05_VOTER_MODEL));
  const natF = {};
  (rawVm.states || []).forEach((st) => {
    const sid = st.stateId || st.id;
    const mat = stateMatrix[sid] || {};
    st.factions = { ...mat };
    Object.entries(st.factions).forEach(([fid, v]) => {
      natF[fid] = (natF[fid] || 0) + (Number(v) || 0);
    });
  });
  rawVm.factions = natF;
  const baseGame = {
    seed: 202801,
    year: 2028,
    turn: 1,
    phase: 'organizing',
    governingParty: 'heritage',
    trust: 50,
    presidentialApproval: 52,
    rivalTrust: { people: 50, heritage: 50 },
    partyApprovals: {
      people: { approval: 50, leaderPopularity: 50 },
      heritage: { approval: 50, leaderPopularity: 50 },
    },
    player: { id: 'player', custom: false, baseTemplateId: 'people', name: 'Democratic Party' },
    factions: rawFactions.map((f) => ({ ...f })),
    factionHappiness: Object.fromEntries(rawFactions.map((f) => [f.id, Number(f.startingHappiness ?? 60)])),
    factionStandings: Object.fromEntries(rawFactions.map((f) => [f.id, Number(f.startingHappiness ?? 60)])),
    voterModel: rawVm,
    politicians: [],
    rivals: [
      { id: 'people', baseTemplateId: 'people', name: 'Democratic Party', economic: -0.3, social: -0.3, climate: 0.4, local: -0.1 },
      { id: 'heritage', baseTemplateId: 'heritage', name: 'Republican Party', economic: 0.4, social: 0.5, climate: -0.5, local: 0.4 },
    ],
    yearLog: [],
    ...overrides,
  };
  baseGame.partySystems = pse.createInitialPartySystemsState(baseGame);
  return baseGame;
}

function makeForcedTrajectoryGame(env, gopFutureId, demFutureId, overrides = {}) {
  const pse = env.window.PartySystemsEngine;
  const g = buildMockGame(env, overrides);
  const sys7 = pse.getPartySystemEngine(7);
  const rolled = sys7.rollFutures(g, {
    seed: g.seed,
    forceGopFuture: gopFutureId,
    forceDemFuture: demFutureId,
  });
  g.partySystems.evolutionEngine.systems[7] = rolled;
  const gopEntry = sys7.getFutureEntry('heritage', rolled.gopFutureId);
  const demEntry = sys7.getFutureEntry('people', rolled.demFutureId);
  if (gopEntry && typeof gopEntry.onRoll === 'function') gopEntry.onRoll(g, rolled);
  if (demEntry && typeof demEntry.onRoll === 'function') demEntry.onRoll(g, rolled);
  return g;
}

function run() {
  const env = loadBrowserEnv();
  const pse = env.window.PartySystemsEngine;
  let passed = 0;
  const check = (cond, label) => {
    assert(cond, label);
    passed += 1;
    console.log(`  PASS: ${label}`);
  };

  console.log('=== Evolution Engine [EE-1B-TRAJECTORIES] Verification Suite ===');

  // 1. Registry completeness & modularity checks
  const reg = pse.get7thSystemFutureRegistry();
  const expectedGop = ['gop_refuse_to_change', 'gop_rehabilitate_image', 'gop_rebound', 'gop_fracture', 'gop_incumbency_hurts', 'gop_no_control', 'gop_shatter'];
  const expectedDem = ['dem_blue_dogs_riot', 'dem_mess_it_up', 'dem_new_majority', 'dem_falter_2030s', 'dem_the_democrats_break', 'dem_dominate', 'dem_incumbency_hurts'];
  check(expectedGop.every((id) => reg.heritage.some((f) => f.id === id)), 'All 7 GOP 7th-System futures registered');
  check(expectedDem.every((id) => reg.people.some((f) => f.id === id)), 'All 7 Dem 7th-System futures registered');
  check(reg.heritage.reduce((s, f) => s + Number(f.weight || 0), 0) === 100, 'GOP futures total exactly 100 weight');
  check(reg.people.reduce((s, f) => s + Number(f.weight || 0), 0) === 100, 'Dem base futures total exactly 100 weight (with dem_incumbency_hurts at 0 standalone)');

  // Verify extensibility: registering a custom future entry works cleanly without touching core plumbing
  const addedCustom = pse.register7thSystemFuture('people', {
    id: 'dem_test_extensible',
    name: 'Test Extensible Future',
    weight: 0,
    category: 'trajectory',
    onCycleStart: (g) => g,
  });
  check(addedCustom && pse.getPartySystemEngine(7).getFutureEntry('people', 'dem_test_extensible')?.name === 'Test Extensible Future', 'Registry supports adding new futures dynamically');

  // 2. Joint Future: Incumbency Hurts (GOP 10% -> forces Dem 100%, never Dem standalone)
  const gDummy = buildMockGame(env);
  const sys7 = pse.getPartySystemEngine(7);
  let demStandaloneIncHits = 0;
  let gopIncHits = 0;
  for (let i = 0; i < 400; i += 1) {
    const rollRes = sys7.rollFutures(gDummy, { gopRollOverride: (i % 100) / 100, demRollOverride: ((i * 7) % 100) / 100 });
    if (rollRes.gopFutureId === 'gop_incumbency_hurts') {
      gopIncHits += 1;
      assert(rollRes.demFutureId === 'dem_incumbency_hurts', 'GOP Incumbency Hurts must force Dem Incumbency Hurts 100%');
    } else if (rollRes.demFutureId === 'dem_incumbency_hurts') {
      demStandaloneIncHits += 1;
    }
  }
  check(gopIncHits > 0 && demStandaloneIncHits === 0, `Incumbency Hurts triggers only via joint GOP roll (gop=${gopIncHits}, standaloneDem=${demStandaloneIncHits})`);

  const gIncHurts = makeForcedTrajectoryGame(env, 'gop_incumbency_hurts', 'dem_incumbency_hurts', { year: 2032, phase: 'general-campaign', governingParty: 'heritage' });
  const advInc = pse.advanceEvolutionEngine(gIncHurts, { year: 2032, phase: 'general-campaign', week: 2, isStart: true });
  const evalPresInc = pse.evaluateSeventhSystemTrajectories(advInc, {
    year: 2032,
    phase: 'general-campaign',
    week: 2,
    partyId: 'heritage',
    raceKind: 'presidential',
    candidate: { id: 'pres_inc', name: 'Sitting President', party: 'heritage', office: 'president', isIncumbent: true },
  });
  const evalHouseInc = pse.evaluateSeventhSystemTrajectories(advInc, {
    year: 2032,
    phase: 'general-campaign',
    week: 2,
    partyId: 'people',
    raceKind: 'house',
    candidate: { id: 'house_inc', name: 'Sitting Rep', party: 'people', office: 'house', isIncumbent: true },
  });
  const evalPopChallenger = pse.evaluateSeventhSystemTrajectories(advInc, {
    year: 2032,
    phase: 'general-campaign',
    week: 2,
    partyId: 'people',
    raceKind: 'presidential',
    challenger: true,
    candidate: { id: 'pop_chal', name: 'Populist Challenger', party: 'people', office: 'senate', traits: ['Populist', 'Outsider'], governance: 8.5 },
  });
  check(evalPresInc.candidateMarginDelta < evalHouseInc.candidateMarginDelta && evalHouseInc.candidateMarginDelta <= -4.0 && evalPresInc.candidateMarginDelta <= -8.0, `Incumbency Hurts hits incumbents heavily, especially Presidency (pres=${evalPresInc.candidateMarginDelta}, house=${evalHouseInc.candidateMarginDelta})`);
  check(evalPopChallenger.candidateMarginDelta > 2.0 && advInc.partySystems.eraState?.seventhSystemTrajectory?.populistBonus > 0, `Incumbency Hurts makes populism a positive driving factor (challengerDelta=+${evalPopChallenger.candidateMarginDelta})`);

  // 3. Republicans Refuse to Change (25%): low 40s / high 30s band in 2028 and 2nd half (2032+)
  let gRefuse = makeForcedTrajectoryGame(env, 'gop_refuse_to_change', 'dem_mess_it_up', { year: 2028, phase: 'general-campaign' });
  gRefuse = pse.advanceEvolutionEngine(gRefuse, { year: 2028, phase: 'general-campaign', week: 3 });
  const refuse28Eval = pse.evaluateSeventhSystemTrajectories(gRefuse, { year: 2028, phase: 'general-campaign', week: 3, partyId: 'heritage', currentProjectedShare: 48 });
  const refuse36Game = pse.advanceEvolutionEngine({ ...gRefuse, year: 2036 }, { year: 2036, phase: 'general-campaign', week: 3 });
  const refuse36Eval = pse.evaluateSeventhSystemTrajectories(refuse36Game, { year: 2036, phase: 'general-campaign', week: 3, partyId: 'heritage', currentProjectedShare: 48 });
  check(refuse28Eval.supportDelta <= -5.0 && refuse36Eval.supportDelta <= -7.0 && refuse36Game.partySystems.eraState.seventhSystemTrajectory.gopTargetVoteCeiling <= 42.0, `Republicans Refuse to Change pulls GOP share into high 30s/low 40s (2028 delta=${refuse28Eval.supportDelta}, 2036 delta=${refuse36Eval.supportDelta}, ceil=${refuse36Game.partySystems.eraState.seventhSystemTrajectory.gopTargetVoteCeiling}%)`);

  // 4. Republicans Rehabilitate Image (20%): 2032 rising star + Podcast Bros switch permanently to heritage
  let gRehab = makeForcedTrajectoryGame(env, 'gop_rehabilitate_image', 'dem_falter_2030s', { year: 2028, phase: 'organizing' });
  const popBeforeRehab = gRehab.voterModel.representedVoters;
  gRehab = pse.advanceEvolutionEngine(gRehab, { year: 2028, phase: 'general-campaign', week: 2 });
  check(!gRehab.partySystems.evolutionEngine.systems[7].flags.gopRisingStarSpawned && gRehab.factions.find((f) => f.id === 'swg_podcast_bros')?.partyId === 'independent', 'Republicans Rehabilitate waits until 2032 for rising star & Podcast Bros shift');
  gRehab = pse.advanceEvolutionEngine({ ...gRehab, year: 2032, phase: 'organizing' }, { year: 2032, phase: 'organizing' });
  const rehabFlags = gRehab.partySystems.evolutionEngine.systems[7].flags;
  const podcastBloc = gRehab.factions.find((f) => f.id === 'swg_podcast_bros');
  check(rehabFlags.gopRisingStarSpawned && Boolean(rehabFlags.gopRisingStar?.name) && podcastBloc?.partyId === 'heritage', `Republicans Rehabilitate spawns 2032 rising star (${rehabFlags.gopRisingStar?.name}) & permanently moves Podcast Bros to GOP`);
  check(Math.abs(gRehab.voterModel.representedVoters - popBeforeRehab) <= 1000, `Republicans Rehabilitate conserves 155M electorate (${popBeforeRehab} -> ${gRehab.voterModel.representedVoters})`);

  // 5. Republicans Rebound (20%): 30% chance 2032 vs 70% chance 2036, Latino + centrist shift
  let reb2032 = 0;
  let reb2036 = 0;
  for (let s = 1; s <= 500; s += 1) {
    const gTest = makeForcedTrajectoryGame(env, 'gop_rebound', 'dem_new_majority', { seed: 7000 + s });
    const ry = gTest.partySystems.evolutionEngine.systems[7].flags.reboundYear;
    if (ry === 2032) reb2032 += 1;
    else if (ry === 2036) reb2036 += 1;
  }
  const reb2032Pct = (reb2032 / 500) * 100;
  check(reb2032 + reb2036 === 500 && reb2032Pct >= 23 && reb2032Pct <= 37, `Republicans Rebound roll matches ~30% 2032 / 70% 2036 split (2032=${reb2032Pct.toFixed(1)}%)`);
  let gRebound = makeForcedTrajectoryGame(env, 'gop_rebound', 'dem_new_majority', { year: 2028 });
  const reboundTargetYr = gRebound.partySystems.evolutionEngine.systems[7].flags.reboundYear;
  const gopBeforeReb = gRebound.voterModel.affiliations.heritage.representedVoters;
  gRebound = pse.advanceEvolutionEngine({ ...gRebound, year: reboundTargetYr, phase: 'organizing' }, { year: reboundTargetYr, phase: 'organizing' });
  const gopAfterReb = gRebound.voterModel.affiliations.heritage.representedVoters;
  const rebSupportTX = pse.evaluateSeventhSystemTrajectories(gRebound, { year: reboundTargetYr, phase: 'general-campaign', week: 2, partyId: 'heritage', stateId: 'TX' });
  const rebSupportOH = pse.evaluateSeventhSystemTrajectories(gRebound, { year: reboundTargetYr, phase: 'general-campaign', week: 2, partyId: 'heritage', stateId: 'OH' });
  check(gopAfterReb > gopBeforeReb && rebSupportTX.supportDelta > rebSupportOH.supportDelta, `Republicans Rebound gains Latino/centrist voters (${gopBeforeReb} -> ${gopAfterReb}) with extra Latino-state boost (TX=${rebSupportTX.supportDelta} vs OH=${rebSupportOH.supportDelta})`);

  // 6. Democrats Mess It Up (20%): 2030 independent trust drop + extra Dem WH midterm backlash
  let gMess = makeForcedTrajectoryGame(env, 'gop_no_control', 'dem_mess_it_up', { year: 2030, phase: 'organizing', governingParty: 'people' });
  const trustBeforeMess = gMess.trust;
  gMess = pse.advanceEvolutionEngine(gMess, { year: 2030, phase: 'organizing' });
  const messMidtermEval = pse.evaluateSeventhSystemTrajectories(gMess, { year: 2030, phase: 'general-campaign', week: 3, partyId: 'people' });
  const messPresEval = pse.evaluateSeventhSystemTrajectories({ ...gMess, year: 2032 }, { year: 2032, phase: 'general-campaign', week: 3, partyId: 'people' });
  check(gMess.trust <= trustBeforeMess - 20 && messMidtermEval.independentFavorabilityDelta <= -20, `Democrats Mess It Up crashes independent favorability in 2030 (trust ${trustBeforeMess} -> ${gMess.trust})`);
  check(messMidtermEval.midtermPenaltyDelta <= -8.0 && messMidtermEval.supportDelta < messPresEval.supportDelta - 5.0, `Democrats Mess It Up hammers Dem WH midterms (midtermPenalty=${messMidtermEval.midtermPenaltyDelta}, support=${messMidtermEval.supportDelta} vs presYear=${messPresEval.supportDelta})`);

  // 7. New Democratic Majority (20%): Ossoff/Talarico 2028 @ 35% share + GOP moderate breakthrough after 12-16+ yrs Dem rule
  const seen2028Cands = new Set();
  for (let s = 1; s <= 40; s += 1) {
    const gNM = makeForcedTrajectoryGame(env, 'gop_no_control', 'dem_new_majority', {
      seed: 900 + s,
      year: 2028,
      phase: 'primary',
      activePresidentialPrimary: { year: 2028, partyId: 'people', candidates: [{ id: 'cand_other', name: 'Other Contender', party: 'people', startingVoteShare: 18 }] },
    });
    const patched = pse.applyNewDemMajorityPrimaryHook(gNM);
    const inj = patched.activePresidentialPrimary.candidates.find((c) => c.name === 'Jon Ossoff' || c.name === 'James Talarico');
    assert(inj && inj.startingVoteShare === 35, `Expected Ossoff/Talarico @ 35% share for seed ${s}`);
    seen2028Cands.add(inj.name);
  }
  check(seen2028Cands.has('Jon Ossoff') && seen2028Cands.has('James Talarico'), 'New Democratic Majority spawns Jon Ossoff or James Talarico into 2028 primary at 35% starting vote share');

  const gNewMajEarly = makeForcedTrajectoryGame(env, 'gop_no_control', 'dem_new_majority', { year: 2032, phase: 'general-campaign', governingParty: 'people' });
  gNewMajEarly.partySystems.evolutionEngine.systems[7].flags.consecutiveDemWhiteHouseYears = 4;
  const gopModEarly = pse.evaluateSeventhSystemTrajectories(gNewMajEarly, { year: 2032, phase: 'general-campaign', week: 3, partyId: 'heritage', candidate: { id: 'mod_gop', factionId: 'gop_suburban_moderates', party: 'heritage' } });
  const gNewMajLate = JSON.parse(JSON.stringify(gNewMajEarly));
  gNewMajLate.year = 2040;
  gNewMajLate.partySystems.evolutionEngine.systems[7].flags.consecutiveDemWhiteHouseYears = 14;
  const gopModLate = pse.evaluateSeventhSystemTrajectories(gNewMajLate, { year: 2040, phase: 'general-campaign', week: 3, partyId: 'heritage', candidate: { id: 'mod_gop', factionId: 'gop_suburban_moderates', party: 'heritage' } });
  const gopHardLate = pse.evaluateSeventhSystemTrajectories(gNewMajLate, { year: 2040, phase: 'general-campaign', week: 3, partyId: 'heritage', candidate: { id: 'hard_gop', factionId: 'gop_maga', party: 'heritage', stances: { governance: 9.0, social: 9.0 } } });
  check(gopModEarly.supportDelta < 0 && gopModLate.candidateMarginDelta > 5.0 && gopHardLate.candidateMarginDelta < 0, `New Democratic Majority blocks GOP early (${gopModEarly.supportDelta}) and enables GOP moderates after 12-16+ yrs (mod=${gopModLate.candidateMarginDelta}, hardline=${gopHardLate.candidateMarginDelta})`);

  // 8. Democrats Falter in the 2030s (20%): terrible in 2034 & 2036, struggle until 2040s
  let gFalter = makeForcedTrajectoryGame(env, 'gop_no_control', 'dem_falter_2030s', { year: 2034, phase: 'general-campaign' });
  gFalter = pse.advanceEvolutionEngine(gFalter, { year: 2034, phase: 'general-campaign', week: 3 });
  const falter34 = pse.evaluateSeventhSystemTrajectories(gFalter, { year: 2034, phase: 'general-campaign', week: 3, partyId: 'people' });
  const falter36 = pse.evaluateSeventhSystemTrajectories({ ...gFalter, year: 2036 }, { year: 2036, phase: 'general-campaign', week: 3, partyId: 'people' });
  const falter38 = pse.evaluateSeventhSystemTrajectories({ ...gFalter, year: 2038 }, { year: 2038, phase: 'general-campaign', week: 3, partyId: 'people' });
  const falter40 = pse.evaluateSeventhSystemTrajectories({ ...gFalter, year: 2040 }, { year: 2040, phase: 'general-campaign', week: 3, partyId: 'people' });
  check(falter34.supportDelta <= -7.5 && falter36.supportDelta <= -7.5 && falter38.supportDelta < 0 && falter40.supportDelta === 0, `Democrats Falter hits hard in 2034 (${falter34.supportDelta}) & 2036 (${falter36.supportDelta}), struggles in 2038 (${falter38.supportDelta}), clears in 2040 (${falter40.supportDelta})`);

  // 9. Democrats Dominate (5%): 2028 adds Hard Hats, Grillers, Working Class Latinos, Girlypops; holds through 2036; leaves post-2036
  let gDom = makeForcedTrajectoryGame(env, 'gop_no_control', 'dem_dominate', { year: 2028, phase: 'organizing' });
  const domTotalBefore = gDom.voterModel.representedVoters;
  const demBeforeDom = gDom.voterModel.affiliations.people.representedVoters;
  gDom = pse.advanceEvolutionEngine(gDom, { year: 2028, phase: 'general-campaign', week: 2, isStart: true });
  const domGroupsAfter28 = pse.DOMINATE_COALITION_FACTION_IDS.every((fid) => gDom.factions.find((f) => f.id === fid)?.partyId === 'people');
  const demAfterDom28 = gDom.voterModel.affiliations.people.representedVoters;
  check(domGroupsAfter28 && demAfterDom28 > demBeforeDom + 5_000_000 && Math.abs(gDom.voterModel.representedVoters - domTotalBefore) <= 1000, `Democrats Dominate adds all 4 swing blocs in 2028 (${demBeforeDom} -> ${demAfterDom28}) conserving 155M voters`);

  gDom = pse.advanceEvolutionEngine({ ...gDom, year: 2036, phase: 'general-campaign', week: 2 }, { year: 2036, phase: 'general-campaign', week: 2 });
  const domGroupsHold36 = pse.DOMINATE_COALITION_FACTION_IDS.every((fid) => gDom.factions.find((f) => f.id === fid)?.partyId === 'people');
  check(domGroupsHold36 && !gDom.partySystems.evolutionEngine.systems[7].flags.demDominateErosionStarted, 'Democrats Dominate holds coalition completely through 2036');

  gDom = pse.advanceEvolutionEngine({ ...gDom, year: 2038, phase: 'organizing' }, { year: 2038, phase: 'organizing' });
  const demAfterErode38 = gDom.voterModel.affiliations.people.representedVoters;
  gDom = pse.advanceEvolutionEngine({ ...gDom, year: 2040, phase: 'organizing' }, { year: 2040, phase: 'organizing' });
  const domGroupsLeft40 = pse.DOMINATE_COALITION_FACTION_IDS.every((fid) => gDom.factions.find((f) => f.id === fid)?.partyId === 'independent');
  check(gDom.partySystems.evolutionEngine.systems[7].flags.demDominateErosionStarted && demAfterErode38 < demAfterDom28 && domGroupsLeft40 && Math.abs(gDom.voterModel.representedVoters - domTotalBefore) <= 1000, `Democrats Dominate begins eroding after 2036 (${demAfterDom28} -> ${demAfterErode38}) and exits cleanly by 2040 conserving 155M electorate`);

  console.log(`\nALL ${passed} [EE-1B-TRAJECTORIES] CHECKS PASSED (100%)`);
}

run();
