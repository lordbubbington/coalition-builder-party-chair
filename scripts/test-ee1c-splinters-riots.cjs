/**
 * Automated Verification Suite for [EE-1C] 7th Party System Fracture, Shatter & "The Blue Dogs Riot"
 * Target: scripts/test-ee1c-splinters-riots.cjs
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
  'engine.js',
].forEach((rel) => {
  const code = fs.readFileSync(path.resolve(__dirname, '..', rel), 'utf8');
  vm.runInContext(code, ctx, { filename: rel });
});

const Engine = sandbox.window.PartyChairEngine;
const PSE = sandbox.window.PartySystemsEngine;

function sumFactionVoters(game, factionId) {
  return (game.voterModel?.states || []).reduce((s, st) => s + Number(st.factions?.[factionId] || 0), 0);
}

console.log('=== [EE-1C] 7th Party System Splinters & Realignment Tests ===');

// 1. Registry Extensibility & Cross-Party Dependency Checks
{
  const reg = PSE.getSeventhSystemSplinterRegistry();
  const repIds = reg.heritage.map((f) => f.id);
  const demIds = reg.people.map((f) => f.id);
  assert(repIds.includes('gop_fracture') && repIds.includes('gop_shatter'), 'GOP splinter registry includes gop_fracture and gop_shatter');
  assert(demIds.includes('dem_the_democrats_break') && demIds.includes('dem_blue_dogs_riot'), 'Dem splinter registry includes dem_the_democrats_break and dem_blue_dogs_riot');

  const fractureDef = reg.heritage.find((f) => f.id === 'gop_fracture');
  const shatterDef = reg.heritage.find((f) => f.id === 'gop_shatter');
  const demBreakDef = reg.people.find((f) => f.id === 'dem_the_democrats_break');
  const riotDef = reg.people.find((f) => f.id === 'dem_blue_dogs_riot');

  assert(fractureDef.weight === 10 && fractureDef.maxCycles === 10 && fractureDef.cycleProbability === 0.10, 'Republicans Fracture has weight 10 and 10% x 10 cycles config');
  assert(shatterDef.weight === 5 && shatterDef.earliestYear === 2032, 'Republicans Shatter has weight 5 and earliestYear 2032');
  assert(demBreakDef.weight === 10 && demBreakDef.overrideWeightOnGopFracture === 80, 'The Democrats Break has base weight 10 and 80 override on GOP Fracture');
  assert(riotDef.weight === 25 && riotDef.ideologySumThreshold === 6, 'The Blue Dogs Riot has base weight 25 and ideology sum <= 6 threshold');

  const dep = fractureDef.crossPartyEffects.find((e) => e.targetParty === 'people' && e.targetFutureId === 'dem_the_democrats_break');
  assert(Boolean(dep) && dep.weight === 80, 'Republicans Fracture crossPartyEffects boosts Democrats Break to 80%');
}

// 2. Republicans Fracture: 10% across first 10 cycles & 2-wing split
{
  const base = Engine.createGame({ baseTemplateId: 'people' });
  const gopFractureEntry = PSE.SEVENTH_SYSTEM_SPLINTER_FUTURES.heritage.find((f) => f.id === 'gop_fracture');

  // Cycle 1..10 check stops at cycle 11 when not triggered
  let gMiss = JSON.parse(JSON.stringify(base));
  for (let c = 1; c <= 10; c++) {
    gMiss.year = 2028 + (c - 1) * 2;
    gMiss = gopFractureEntry.onCycleStart(gMiss, { year: gMiss.year, rng: () => 0.50 });
  }
  const c11Check = gopFractureEntry.checkTrigger(gMiss, {}, { year: 2048, cycleIndex: 11, rng: () => 0.01 });
  assert(!c11Check.triggered && c11Check.windowExpired, 'Republicans Fracture expires after 10 cycles if unrolled');

  // Trigger at cycle 3 when roll < 0.10
  let gHit = JSON.parse(JSON.stringify(base));
  const popBefore = Number(gHit.voterModel.representedVoters);
  gHit.year = 2032;
  gHit = gopFractureEntry.onCycleStart(gHit, { year: 2032, cycleIndex: 3, rng: () => 0.05 });
  const spl = PSE.ensureSeventhSplinterState(gHit);
  assert(spl.gopFracture.fired && spl.gopFracture.fractureYear === 2032, 'Republicans Fracture fires when roll < 0.10 within first 10 cycles');
  assert(spl.gopFracture.demBreakWeightOverride === 80, 'Republicans Fracture sets 80% Democrats Break override metadata');

  const magWing = gHit.factions.find((f) => f.id === 'gop_maga');
  const modWing = gHit.factions.find((f) => f.id === 'gop_suburban_moderates');
  assert(magWing.partyId === 'heritage' && modWing.partyId === 'gop_moderate_fiscal', 'GOP splits cleanly into Nationalist/MAGA wing (heritage) and Moderate/Fiscal wing (gop_moderate_fiscal)');
  assert(gHit.rivals.some((r) => r.id === 'gop_moderate_fiscal'), 'Moderate GOP wing registered in rivals with ballot access');
  assert(Number(gHit.voterModel.representedVoters) === popBefore, `Electorate conserved exactly across Republicans Fracture (${popBefore})`);
}

// 3. Republicans Shatter: all 3 GOP caucuses break apart as soon as 2032
{
  const gBase = Engine.createGame({ baseTemplateId: 'people' });
  const gopShatterEntry = PSE.SEVENTH_SYSTEM_SPLINTER_FUTURES.heritage.find((f) => f.id === 'gop_shatter');

  const pre2032 = gopShatterEntry.checkTrigger(gBase, {}, { year: 2030 });
  assert(!pre2032.triggered, 'Republicans Shatter stays dormant before 2032');

  const at2032 = gopShatterEntry.checkTrigger(gBase, {}, { year: 2032 });
  assert(at2032.triggered, 'Republicans Shatter triggers as soon as 2032');

  const shattered = gopShatterEntry.onCycleStart(JSON.parse(JSON.stringify(gBase)), { year: 2032 });
  const splS = PSE.ensureSeventhSplinterState(shattered);
  assert(splS.gopShatter.fired && splS.gopShatter.partyIds.length === 3, `All 3 GOP caucuses split into 3 parties (got ${splS.gopShatter.partyIds.length})`);
  const gopCaucusPartyIds = new Set(
    (shattered.caucuses || [])
      .filter((c) => ['caucus_gop_maga', 'caucus_gop_free_market', 'caucus_gop_faith'].includes(c.id))
      .map((c) => c.partyId)
  );
  assert(gopCaucusPartyIds.size === 3, `Each of the 3 GOP caucuses now leads its own distinct party (${[...gopCaucusPartyIds].join(', ')})`);
}

// 4. The Democrats Break: late-era high friction & "The Progressive Party" between 2036 and 2040
{
  const gDem = Engine.createGame({ baseTemplateId: 'heritage' });
  const demBreakEntry = PSE.SEVENTH_SYSTEM_SPLINTER_FUTURES.people.find((f) => f.id === 'dem_the_democrats_break');

  const progBefore = Number(gDem.factionHappiness.dem_capital_l_left ?? 50);
  let gLate = demBreakEntry.onCycleStart(JSON.parse(JSON.stringify(gDem)), { year: 2035 });
  const progAfter = gLate.factions.find((f) => f.id === 'dem_capital_l_left');
  const bdAfter = gLate.factions.find((f) => f.id === 'dem_blue_dog');
  assert(progAfter.happiness < progBefore && bdAfter.frictionIndex >= 65, `High friction maintained between progressive and centrist Democrats in 2035 (progH=${progAfter.happiness}, bdFric=${bdAfter.frictionIndex})`);
  assert(!PSE.ensureSeventhSplinterState(gLate).demBreak.fired, 'Progressive Party has not yet spawned before 2036');

  // Ensure spawn executes strictly within 2036-2040
  let spawnedGame = gLate;
  for (const yr of [2036, 2038, 2040]) {
    spawnedGame.year = yr;
    spawnedGame = demBreakEntry.onCycleStart(spawnedGame, { year: yr });
  }
  const splD = PSE.ensureSeventhSplinterState(spawnedGame);
  assert(splD.demBreak.fired && splD.demBreak.breakYear >= 2036 && splD.demBreak.breakYear <= 2040, `Democrats Break spawned The Progressive Party inside 2036-2040 (year=${splD.demBreak.breakYear})`);
  const progParty = spawnedGame.rivals.find((r) => r.id === 'the_progressive_party' && r.name === 'The Progressive Party');
  assert(Boolean(progParty), 'Spawned rival party is named "The Progressive Party"');
  assert(spawnedGame.factions.find((f) => f.id === 'dem_capital_l_left').partyId === 'the_progressive_party', 'Capital L Left moved into The Progressive Party');
}

// 5. The Blue Dogs Riot: ideology <= 6 boundary + full next-election realignment + Joe Rogan
{
  const riotEntry = PSE.SEVENTH_SYSTEM_SPLINTER_FUTURES.people.find((f) => f.id === 'dem_blue_dogs_riot');
  const gRiot = Engine.createGame({ baseTemplateId: 'people' });
  const startPop = Number(gRiot.voterModel.representedVoters);
  const podBefore = sumFactionVoters(gRiot, 'swg_podcast_bros');

  // Boundary check: 4 econ + 2.5 social = 6.5 does NOT trigger
  const res65 = PSE.computeDemocraticPresidentIdeology(gRiot, {
    presidentialWinner: 'people',
    winnerCandidate: { name: 'Moderate Dem', sliders: { economic: 4, social: 2.5 } },
  });
  assert(res65.ideologySum === 6.5 && !res65.meetsThreshold, '4 econ + 2.5 social (6.5) does NOT trigger The Blue Dogs Riot');

  // Boundary check: 3 econ + 2 social = 5 DOES trigger
  const res50 = PSE.computeDemocraticPresidentIdeology(gRiot, {
    presidentialWinner: 'people',
    winnerCandidate: { name: 'Progressive Dem', sliders: { economic: 3, social: 2 } },
  });
  assert(res50.ideologySum === 5 && res50.meetsThreshold, '3 econ + 2 social (5.0 <= 6) triggers The Blue Dogs Riot');

  // Resolve Election 1 (2028): triggers & queues for next election (stays un-executed on 2028 itself)
  gRiot.year = 2028;
  const after2028 = riotEntry.onElectionResolve(gRiot, {
    year: 2028,
    outcome: {
      presidentialWinner: 'people',
      winnerCandidate: { name: 'Left Champion', factionId: 'dem_capital_l_left', sliders: { economic: 3, social: 2 } },
    },
  });
  const spl2028 = PSE.ensureSeventhSplinterState(after2028);
  assert(spl2028.blueDogsRiot.triggered && spl2028.blueDogsRiot.pendingExecution && !spl2028.blueDogsRiot.executed, 'Election triggering queues Blue Dogs Riot for next election');

  // Resolve Next Election (2030): executes all 4 realignments
  after2028.year = 2030;
  const after2030 = riotEntry.onElectionResolve(after2028, { year: 2030, outcome: { presidentialWinner: 'people' } });
  const spl2030 = PSE.ensureSeventhSplinterState(after2030);
  assert(spl2030.blueDogsRiot.executed && spl2030.blueDogsRiot.executedYear === 2030, 'Blue Dogs Riot executes cleanly on the next election after triggering');

  // 1) All 7 factions form Centrist Party & Mormons changed to 6 and 6
  const centristFids = ['dem_blue_dog', 'swg_hard_hats', 'swg_religious_moderates', 'swg_working_class_latinos', 'swg_true_centrists', 'dem_traditional_latin', 'gop_mormons'];
  assert(centristFids.every((fid) => after2030.factions.find((f) => f.id === fid)?.partyId === 'centrist'), 'All 7 specified factions joined the Centrist Party');
  const mormons = after2030.factions.find((f) => f.id === 'gop_mormons');
  assert(mormons.sliders.economic === 6 && mormons.sliders.social === 6, `Mormons ideologies updated to 6 & 6 (got ${mormons.sliders.economic}, ${mormons.sliders.social})`);
  assert(after2030.rivals.some((r) => r.id === 'centrist' && r.name === 'Centrist'), 'Centrist Party registered in rivals');

  // 2) Girlypops & YIMBYs join Democrats
  assert(after2030.factions.find((f) => f.id === 'swg_girlypops')?.partyId === 'people', 'Girlypops joined Democratic Party');
  assert(after2030.factions.find((f) => f.id === 'grn_yimby')?.partyId === 'people', 'YIMBYs joined Democratic Party');

  // 3) Podcast Bros -> Roganites in GOP + 5,000,000 members
  const roganites = after2030.factions.find((f) => f.id === 'swg_podcast_bros');
  assert(roganites.name === 'Roganites' && roganites.partyId === 'heritage', 'Podcast Bros renamed "Roganites" and joined Republican Party');
  const podAfter = sumFactionVoters(after2030, 'swg_podcast_bros');
  assert(podAfter - podBefore === 5_000_000, `Roganites gained exact 5,000,000 members (${podBefore} -> ${podAfter})`);
  assert(Number(after2030.voterModel.representedVoters) === startPop + 5_000_000, `Total electorate cleanly reflects +5M new Roganites (${startPop} -> ${after2030.voterModel.representedVoters})`);

  // 4) Joe Rogan Republican figure with 90 fame & 30% start in every presidential primary until win or dropout
  const roganPol = (after2030.politicians || []).find((p) => p.id === 'pol_joe_rogan');
  assert(Boolean(roganPol) && roganPol.partyId === 'heritage' && roganPol.fame === 90, 'Joe Rogan added as Republican figure with 90 fame');

  const samplePrim = [
    { id: 'c1', name: 'Contender A', nationalPoll: 50, fame: 70 },
    { id: 'c2', name: 'Contender B', nationalPoll: 50, fame: 65 },
  ];
  const run1 = PSE.applySeventhSystemPrimaryOverrides(after2030, 'heritage', samplePrim);
  const roganCand1 = run1.find((c) => c.id === 'pol_joe_rogan');
  const sumShare1 = run1.reduce((s, c) => s + Number(c.nationalPoll || 0), 0);
  assert(Boolean(roganCand1) && roganCand1.fame === 90 && roganCand1.nationalPoll === 30 && Math.abs(sumShare1 - 100) < 0.05, `Joe Rogan enters 1st GOP primary with 30% share & 90 fame (sum=${sumShare1.toFixed(2)})`);

  // Loses nomination without dropping out -> still enters next primary!
  const afterLoss = PSE.recordSeventhSystemPrimaryOutcome(after2030, 'heritage', { winnerId: 'c1', nomineeName: 'Contender A', candidates: run1 });
  const run2 = PSE.applySeventhSystemPrimaryOverrides(afterLoss, 'heritage', samplePrim);
  assert(run2.some((c) => c.id === 'pol_joe_rogan' && c.nationalPoll === 30), 'Joe Rogan still enters subsequent GOP primary at 30% after losing without dropping out');

  // Wins nomination -> stops forced primary entries
  const afterWin = PSE.recordSeventhSystemPrimaryOutcome(JSON.parse(JSON.stringify(afterLoss)), 'heritage', { winnerId: 'pol_joe_rogan', nomineeName: 'Joe Rogan', candidates: run2 });
  const run3AfterWin = PSE.applySeventhSystemPrimaryOverrides(afterWin, 'heritage', samplePrim);
  assert(!run3AfterWin.some((c) => c.id === 'pol_joe_rogan'), 'Joe Rogan stops mandatory primary entry once he wins nomination');

  // Or drops out -> stops forced primary entries
  const afterDrop = PSE.recordSeventhSystemPrimaryOutcome(JSON.parse(JSON.stringify(afterLoss)), 'heritage', { winnerId: 'c1', nomineeName: 'Contender A', candidates: [{ id: 'pol_joe_rogan', name: 'Joe Rogan', droppedOut: true }] });
  const run3AfterDrop = PSE.applySeventhSystemPrimaryOverrides(afterDrop, 'heritage', samplePrim);
  assert(!run3AfterDrop.some((c) => c.id === 'pol_joe_rogan'), 'Joe Rogan stops mandatory primary entry if he drops out');
}

console.log(`\nALL [EE-1C] SPLINTERS & RIOTS TESTS PASSED: ${passed}/${total} (100%)`);
