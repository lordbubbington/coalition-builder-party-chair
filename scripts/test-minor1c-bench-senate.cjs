/**
 * Automated Verification Suite for [MINOR-1C] State-by-State Politician Bench & Senate Nominee Pipeline
 * Target: scripts/test-minor1c-bench-senate.cjs
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

let passed = 0;
let total = 0;

function assert(cond, msg) {
  total += 1;
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    throw new Error(`Assertion failed: ${msg}`);
  }
  passed += 1;
  console.log(`  PASS: ${msg}`);
}

const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
    clear: () => { store = {}; },
  };
})();

const mockAppElement = {
  innerHTML: '',
  classList: { toggle: () => {}, add: () => {}, remove: () => {}, contains: () => false },
  insertAdjacentHTML: () => {},
  addEventListener: () => {},
};

const mockDocument = {
  querySelectorAll: () => [],
  querySelector: (sel) => (sel === '#app' ? mockAppElement : null),
  getElementById: (id) => (id === 'app' ? mockAppElement : null),
  addEventListener: () => {},
};

const sandbox = {
  window: {},
  document: mockDocument,
  localStorage: mockLocalStorage,
  console,
  setTimeout,
  clearTimeout,
  Math,
  JSON,
  Number,
  String,
  Array,
  Object,
  Infinity,
  parseInt,
  parseFloat,
  isNaN,
  isFinite,
  Date,
  Set,
  Map,
  Uint8Array,
  atob: (str) => Buffer.from(str, 'base64').toString('binary'),
  btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
  Blob: globalThis.Blob,
  DecompressionStream: globalThis.DecompressionStream,
  Response: globalThis.Response,
};
sandbox.window = sandbox;
sandbox.window.document = mockDocument;
const ctx = vm.createContext(sandbox);

[
  'data.js',
  'factions-0.15.js',
  'scenario-2028.js',
  'issues-0.2.1.js',
  'maps-0.3.js',
  'state-house-data-0.5.js',
  'voter-model-0.5.js',
  'demographics-0.9.js',
  'political-trends-system.js',
  'v07-scaffolding.js',
  'faction-caucus-system.js',
  'party-systems-data.js',
  'party-systems-coalition.js',
  'party-systems-robots.js',
  'party-systems-engine.js',
  'persistence-core.js',
  'save-migrations.js',
  'v0185-playtest-fixes.js',
  'engine.js',
].forEach((rel) => {
  const code = fs.readFileSync(path.resolve(__dirname, '..', rel), 'utf8');
  vm.runInContext(code, ctx, { filename: rel });
});

const Engine = sandbox.window.PartyChairEngine;
const SaveMigrations = sandbox.window.SaveMigrations;

console.log('=== [MINOR-1C] State-by-State Politician Bench & Senate Pipeline Tests ===');

// 1. State-by-State Bench creation & persistence across save/load + 70+ PP surcharge integration
{
  const g0 = Engine.createGame({ baseTemplateId: 'people' });
  assert(g0.statePartyBench && typeof g0.statePartyBench === 'object', 'createGame initializes statePartyBench object');
  const demBench = Engine.getStatePartyBench(g0, 'people');
  assert(Array.isArray(demBench) && demBench.length > 0, `statePartyBench holds Democratic non-officeholders (${demBench.length})`);

  // Inject a high-fame (78) benched politician in PA and test PP surcharge + save/load round-trip
  g0.politicians.push({
    id: 'bench_test_pa_star',
    name: 'Elena Vance-Bench',
    party: 'people',
    partyId: 'people',
    stateId: 'PA',
    state: 'PA',
    office: null,
    formerOffice: 'senate',
    fame: 78,
    quality: 8,
    factionId: 'dem_liberal_establishment',
    lostReelectionYear: 2026,
    lastPrimaryWinYear: 2026,
    lastElectionWinYear: 2020,
    cyclesSincePrimaryWin: 0,
    cyclesSinceElectionWin: 1,
    defeated: true,
    isBenched: true,
    isBenchedPolitician: true,
    status: 'benched',
  });
  const synced = Engine.syncStatePartyBench(g0, { skipPrune: true });
  const paDemBench = Engine.getStatePartyBench(synced, 'people', 'PA');
  const starInBench = paDemBench.find((p) => p.id === 'bench_test_pa_star');
  assert(Boolean(starInBench) && starInBench.fame === 78 && starInBench.isBenched, 'PA party bench holds high-fame (78) non-officeholding politician');

  const recruitCost = Engine.getCandidateRecruitmentPpCost(synced, 'senate:PA', { candidate: starInBench });
  assert(recruitCost === 10, `Recruiting 70+ fame benched Senate candidate applies 5 + 5 PP surcharge (got ${recruitCost} PP)`);

  // Save/load round-trip including persistence compaction & save migrations
  const serialized = JSON.parse(JSON.stringify(synced));
  const compacted = sandbox.window.PersistenceCore.compactGameForSave(serialized, { emergency: true });
  const migrated = SaveMigrations.validateAndRepairSave(compacted);
  const reloaded = Engine.normalizeGame(migrated);
  const paReloaded = Engine.getStatePartyBench(reloaded, 'people', 'PA').find((p) => p.id === 'bench_test_pa_star');
  assert(Boolean(paReloaded) && paReloaded.cyclesSinceElectionWin === 1 && paReloaded.cyclesSincePrimaryWin === 0, 'Defeated high-fame benched politician & drought counters survive save compaction, migration, and normalizeGame');
}

// 2. Politicians are NOT deleted when losing re-election or leaving office
{
  let gLost = Engine.createGame({ baseTemplateId: 'people' });
  const targetSen = gLost.sittingMembers.find((m) => m.office === 'senate' && (m.party === 'heritage' || m.partyId === 'heritage'));
  assert(Boolean(targetSen), 'Found sitting Republican Senator to simulate defeat/departure');

  const archivedGame = Engine.archiveLeavingPoliticiansToBench(
    {
      ...gLost,
      sittingMembers: gLost.sittingMembers.filter((m) => m.id !== targetSen.id),
    },
    [targetSen],
    [],
    2030,
    { defeated: true }
  );
  const onBench = Engine.getStatePartyBench(archivedGame, targetSen.partyId || targetSen.party, targetSen.stateId).find((p) => p.id === targetSen.id);
  assert(Boolean(onBench) && onBench.formerOffice === 'senate' && onBench.lostReelectionYear === 2030 && onBench.office === null, 'Defeated/leaving Senator is retained cleanly on statePartyBench rather than deleted');

  // Verify aging out of office (age 84+) moves official onto bench instead of erasing them
  let gAge = Engine.createGame({ baseTemplateId: 'people' });
  const oldGov = gAge.sittingMembers.find((m) => m.office === 'governor');
  oldGov.age = 83;
  gAge.year = 2030;
  const afterAge = Engine.ensureAndAdvancePoliticianAges(gAge, 2);
  const stillSit = afterAge.sittingMembers.some((m) => m.id === oldGov.id);
  const onPols = afterAge.politicians.find((p) => p.id === oldGov.id);
  assert(!stillSit && Boolean(onPols) && onPols.formerOffice === 'governor' && onPols.isBenched, 'Official leaving office at retirement age moves to bench instead of being deleted');
}

// 3. Fame-Based Comeback Runs & Bench Pruning (5 primary drought / 10 election drought)
{
  const highTarget = Engine.selectComebackTargetOffice({ id: 'c1', name: 'High Star', fame: 80, formerOffice: 'senate' }, 2028, 2032);
  const lowTarget = Engine.selectComebackTargetOffice({ id: 'c2', name: 'Low Backbench', fame: 12, formerOffice: 'stateLeg' }, 2028, 2032);
  assert(highTarget === 'senate' || highTarget === 'governor', `High-fame (80) comeback politician targets top office (got ${highTarget})`);
  assert(lowTarget === 'statewide' || lowTarget === 'state-leg', `Low-fame (12) comeback politician targets down-ballot office (got ${lowTarget})`);

  // Verify exact pruning thresholds: 5 cycles no primary win OR 10 cycles no election win
  let gPrune = Engine.createGame({ baseTemplateId: 'people' });
  gPrune.year = 2028;
  gPrune.politicians.push(
    {
      id: 'bench_pri_drought',
      name: 'Pri Drought Pol',
      party: 'people',
      partyId: 'people',
      stateId: 'OH',
      office: null,
      fame: 45,
      lastPrimaryWinYear: 2026,
      lastElectionWinYear: 2026,
      cyclesSincePrimaryWin: 0,
      cyclesSinceElectionWin: 0,
      isBenched: true,
      status: 'benched',
    },
    {
      id: 'bench_elec_drought',
      name: 'Perennial Nominee Pol',
      party: 'people',
      partyId: 'people',
      stateId: 'OH',
      office: null,
      fame: 52,
      lastPrimaryWinYear: 2028,
      lastElectionWinYear: 2020,
      cyclesSincePrimaryWin: 0,
      cyclesSinceElectionWin: 8,
      isBenched: true,
      status: 'benched',
    }
  );

  // Advance 4 cycles (still < 5 primary drought; Pri Drought Pol must stay!)
  for (let i = 1; i <= 4; i++) {
    gPrune.year = 2028 + (i - 1) * 2;
    gPrune = Engine.advanceBenchCycleCountersAndPrune(gPrune, gPrune.year + 2, { prevYear: gPrune.year });
    // Perennial Nominee wins primaries each cycle in year -> resets primary drought to 0 while election drought climbs to 9, then 10
    if (i === 1) {
      const pRef = gPrune.politicians.find((p) => p.id === 'bench_elec_drought');
      assert(Boolean(pRef) && pRef.cyclesSinceElectionWin === 9, `Perennial nominee preserved at 9 missed elections (drought=${pRef?.cyclesSinceElectionWin})`);
    }
    gPrune.politicians.forEach((p) => {
      if (p.id === 'bench_elec_drought') {
        p.lastPrimaryWinYear = gPrune.year + 2;
        p.cyclesSincePrimaryWin = 0;
      }
    });
  }
  assert(gPrune.politicians.some((p) => p.id === 'bench_pri_drought'), 'Benched politician NOT deleted at 4 cycles without a primary win');
  assert(!gPrune.politicians.some((p) => p.id === 'bench_elec_drought'), 'Benched politician deleted after 10 cycles without an election win despite primary wins');

  // Advance 5th cycle -> Pri Drought Pol reaches 5 cycles without primary win -> deleted!
  gPrune.year = 2036;
  gPrune = Engine.advanceBenchCycleCountersAndPrune(gPrune, 2038, { prevYear: 2036 });
  assert(!gPrune.politicians.some((p) => p.id === 'bench_pri_drought'), 'Benched politician deleted cleanly upon hitting 5 cycles without a primary win');
}

// 4. Senate Nominee Pipeline Tuning (~70% existing politicians, sitting Governors rare)
{
  let gSen = Engine.createGame({ baseTemplateId: 'people' });
  // Seed statewide/bench depth to ensure realistic multi-cycle bench availability
  gSen = Engine.syncStatePartyBench(gSen, { skipPrune: true });
  // Add a few realistic House reps & benched politicians where states may start thin
  const activeRaces = gSen.activeSenateRaces || [];
  let nonIncRaces = 0;
  let existingNonIncWinners = 0;
  let totalAllSenNominees = 0;
  let existingAllSenWinners = 0;
  let governorNominees = 0;

  for (let cycle = 0; cycle < 3; cycle++) {
    const yr = 2030 + cycle * 2;
    gSen.year = yr;
    const senRaces = Engine.getActiveSenateRaces(gSen, yr);
    const govIds = new Set(gSen.sittingMembers.filter((m) => m.office === 'governor').map((m) => m.id));

    for (const r of senRaces) {
      const st = r.state || r.stateId;
      for (const pid of ['people', 'heritage']) {
        // Ensure at least one eligible party House/bench politician exists so out-party races aren't purely empty
        const hasExistingInState = gSen.sittingMembers.some((m) => (m.party === pid || m.partyId === pid) && m.stateId === st && m.office !== 'senate' && m.office !== 'governor')
          || Engine.getStatePartyBench(gSen, pid, st).length > 0;
        if (!hasExistingInState) {
          gSen.politicians.push({
            id: `bench-seed-${pid}-${st}`,
            name: `Former Rep ${pid.slice(0, 1).toUpperCase()} ${st}`,
            party: pid,
            partyId: pid,
            stateId: st,
            state: st,
            office: null,
            formerOffice: 'house',
            fame: 48,
            quality: 7,
            isBenched: true,
            status: 'benched',
          });
        }
      }
    }
    gSen = Engine.syncStatePartyBench(gSen, { skipPrune: true });

    for (const r of senRaces) {
      const st = r.state || r.stateId;
      for (const pid of ['people', 'heritage']) {
        const field = Engine.version01CandidateField(gSen, `senate:${st}`, pid);
        const top = [...field].sort((a, b) => Number(b.poll || 0) - Number(a.poll || 0))[0];
        if (!top) continue;
        totalAllSenNominees += 1;
        const isExisting = Boolean(top.isIncumbent || top.incumbent || top.isExistingPolitician || top.isBenched || top.isBenchedPolitician || top.isComebackCandidate || top.isAscendedFromHouse || top.isPartyProtege);
        if (isExisting) existingAllSenWinners += 1;
        if (!top.isIncumbent && !top.incumbent) {
          nonIncRaces += 1;
          if (isExisting) existingNonIncWinners += 1;
        }
        if (govIds.has(top.sittingMemberId) || govIds.has(top.id) || String(top.formerOffice || '').toLowerCase() === 'governor' && govIds.has(top.id)) {
          governorNominees += 1;
        }
      }
    }
  }

  const nonIncExistingPct = nonIncRaces > 0 ? (existingNonIncWinners / nonIncRaces) * 100 : 0;
  const allExistingPct = totalAllSenNominees > 0 ? (existingAllSenWinners / totalAllSenNominees) * 100 : 0;
  const govPct = totalAllSenNominees > 0 ? (governorNominees / totalAllSenNominees) * 100 : 0;
  assert(nonIncExistingPct >= 55 && nonIncExistingPct <= 85, `Open/challenger Senate primaries elevate ~70% existing politicians (got ${nonIncExistingPct.toFixed(1)}%, n=${nonIncRaces})`);
  assert(allExistingPct >= 62 && allExistingPct <= 92, `Overall Senate nominee pipeline weighted toward existing politicians (got ${allExistingPct.toFixed(1)}%, n=${totalAllSenNominees})`);
  assert(govPct <= 8, `Sitting Governors running for Senate remain rare (got ${govPct.toFixed(1)}%, ${governorNominees}/${totalAllSenNominees})`);
}

console.log(`\nALL [MINOR-1C] BENCH & SENATE PIPELINE TESTS PASSED: ${passed}/${total} (100%)`);
