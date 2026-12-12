'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function makeMockElement() {
  return {
    innerHTML: '',
    value: '',
    checked: false,
    disabled: false,
    dataset: {},
    style: {},
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; },
    },
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getAttribute() { return null; },
    setAttribute() {},
    closest() { return null; },
  };
}

const storage = new Map();
const sandbox = {
  console,
  Math,
  Date,
  JSON,
  Array,
  Object,
  Number,
  String,
  Boolean,
  Map,
  Set,
  Promise,
  Error,
  RegExp,
  parseInt,
  parseFloat,
  isNaN,
  isFinite,
  setTimeout,
  clearTimeout,
  atob: (str) => Buffer.from(str, 'base64').toString('binary'),
  btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
  Uint8Array,
  Blob: globalThis.Blob,
  DecompressionStream: globalThis.DecompressionStream,
  Response: globalThis.Response,
  TextDecoder: globalThis.TextDecoder,
  TextEncoder: globalThis.TextEncoder,
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
    clear: () => storage.clear(),
  },
  document: {
    querySelector: () => makeMockElement(),
    querySelectorAll: () => [],
    getElementById: () => makeMockElement(),
    createElement: () => makeMockElement(),
    addEventListener() {},
    body: makeMockElement(),
  },
  navigator: { userAgent: 'node-test' },
  location: { href: 'http://localhost/' },
  addEventListener() {},
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.window.document = sandbox.document;
const ctx = vm.createContext(sandbox);

function loadScript(relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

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
  'party-systems-data.js',
  'party-systems-coalition.js',
  'party-systems-robots.js',
  'party-systems-engine.js',
  'party-systems-ui.js',
  'ballot-access.js',
  'custom-party-core.js',
  'v0185-playtest-fixes.js',
  'save-migrations.js',
  'persistence-core.js',
  'campaign-overhaul.js',
  'campaign-events-system.js',
  'off-cycle-interlude.js',
  'election-night-engine.js',
  'engine.js',
  'app.js',
].forEach(loadScript);

(async function run() {
  let waitTries = 0;
  while (!sandbox.window.PartyChairApp && waitTries < 40) {
    await new Promise((r) => setTimeout(r, 50));
    waitTries += 1;
  }

  const Engine = sandbox.window.PartyChairEngine;
  const App = sandbox.window.PartyChairApp;
  const Data = sandbox.window.PartyChairData;
  const V07 = sandbox.window.PartyChairV07;
  assert.ok(Engine && App && Data && V07, 'Harness loaded Engine, App, Data, and V07');

  console.log('=== CB:PC v1.2.6.3 VERIFICATION SUITE ===');

  // 1. Version metadata & CRLF check (Fourth-Digit Rule preserved)
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const batRaw = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(['1.2.6.3', '1.2.6.4', '1.2.7'].includes(pkg.version));
  assert.ok(['partyChairGame.save.v1.2.6.3', 'partyChairGame.save.v1.2.7', 'partyChairGame.save.v1.2.7'].includes(Engine.SAVE_KEY));
  assert.ok(batRaw.includes('(v1.2.6.3)') || batRaw.includes('(v1.2.7)'));
  assert.ok(batRaw.includes('\r\n') && !/(?<!\r)\n/.test(batRaw), 'BUILD_EXE.bat must preserve strict CRLF');
  assert.ok(htmlRaw.includes('?v=1.2.6.3') || htmlRaw.includes('?v=1.2.7'));
  assert.ok(!appSrc.includes('1.2.6.3') && !appSrc.includes('1.2.6.4'), 'Player-facing app.js UI continues displaying 1.2.6 only');
  console.log('  PASS [1]: Version 1.2.6.3 internal metadata, CRLF BUILD_EXE.bat, and player-facing 1.2.6 UI verified');

  // 2. State Legislature Map Alignment (65% local supportByState + 35% national approval)
  const gLeg = Engine.createGame('people', { seed: 202810 });
  gLeg.partyApprovals = {
    ...gLeg.partyApprovals,
    people: { approval: 75, leaderPopularity: 75 },
    heritage: { approval: 25, leaderPopularity: 25 },
  };
  let demWins = 0;
  let repWins = 0;
  Data.STATES.filter((s) => s.id !== 'DC' && s.id !== 'NE').forEach((s) => {
    const sh = Engine.computeStateLegislatureVoteShares(gLeg, s.id, { chamber: 'lower' });
    if ((sh.people || 0) >= (sh.heritage || 0)) demWins += 1;
    else repWins += 1;
  });
  assert.ok(demWins >= 22 && demWins <= 32 && repWins >= 17, `Expected ~28 Dem / ~21 Rep chambers (got ${demWins}/${repWins})`);
  ['FL', 'AL', 'TN', 'OK', 'WY'].forEach((sid) => {
    const sh = Engine.computeStateLegislatureVoteShares(gLeg, sid, { chamber: 'lower' });
    assert.ok((sh.heritage || 0) > (sh.people || 0), `${sid} stays Republican-led under 75/25 Dem national approval`);
  });
  console.log(`  PASS [2]: State Leg 65/35 blend keeps FL/AL/TN/OK/WY red (${demWins} Dem / ${repWins} Rep)`);

  // 3. Reapportioned FL-30 spread & Live House Polling individual incumbent lift (XX-01 vs XX-1)
  const fl30Map = Engine.assembleNationalHouseMap({ FL: 30 }, 2032, { FL: 24000000 }, gLeg);
  const flLeans = fl30Map.modelDistricts.filter((d) => d.stateId === 'FL').map((d) => d.lean);
  assert.strictEqual(flLeans.length, 30);
  assert.strictEqual(Math.min(...flLeans), -36);
  assert.strictEqual(Math.max(...flLeans), 44);

  const gPoll = Engine.createGame('people', { seed: 202811 });
  const flState = Data.STATES.find((s) => s.id === 'FL');
  gPoll.representatives = [
    { id: 'house:FL-1', districtId: 'FL-1', stateId: 'FL', party: 'heritage', partyId: 'heritage', quality: 9, name: 'Test FL-1 Rep' },
  ];
  App.setGame(gPoll);
  const pollZeroPad = App.getStatePollingBreakdown(flState, { id: 'FL-01', leanPercent: -10 }, 'house:FL-01');
  const repPadShare = pollZeroPad.rows.find((r) => r.canonicalId === 'heritage').share;

  gPoll.representatives = [];
  App.setGame(gPoll);
  const pollOpen = App.getStatePollingBreakdown(flState, { id: 'FL-01', leanPercent: -10 }, 'house:FL-01');
  const repOpenShare = pollOpen.rows.find((r) => r.canonicalId === 'heritage').share;
  assert.ok(repPadShare > repOpenShare + 2.0, `FL-01 should match FL-1 Q9 Rep incumbent lift (${repPadShare.toFixed(2)} > ${repOpenShare.toFixed(2)})`);

  // Decimal lean [-1, 1] conversion check
  const pollDec = App.getStatePollingBreakdown(flState, { id: 'FL-01', lean: 0.25 }, 'house:FL-01');
  const pollPct = App.getStatePollingBreakdown(flState, { id: 'FL-01', leanPercent: -25 }, 'house:FL-01');
  assert.strictEqual(
    Math.round(pollDec.rows.find((r) => r.canonicalId === 'heritage').share * 100),
    Math.round(pollPct.rows.find((r) => r.canonicalId === 'heritage').share * 100),
    'Decimal lean 0.25 converts identically to leanPercent -25'
  );
  console.log('  PASS [3]: Reapportioned FL-30 retains [-36, +44] spread & live House polling applies individual XX-01/XX-1 incumbent lift + decimal lean');

  // 4. Senate individual incumbent happiness (no playerSign bleed onto opposing-party seat)
  const gSen = Engine.createGame('people', { seed: 202812 });
  gSen.sittingMemberHappiness = 15;
  const activeCls = Number(gSen.activeSenateClass || 3);
  const gopSen = gSen.sittingMembers.find((m) => m && m.office === 'senate' && Number(m.senateClass || m.class) === activeCls && (m.party === 'heritage' || m.partyId === 'heritage'));
  const demSen = gSen.sittingMembers.find((m) => m && m.office === 'senate' && Number(m.senateClass || m.class) === activeCls && (m.party === 'people' || m.partyId === 'people'));
  assert.ok(gopSen && demSen, 'Both party Class ' + activeCls + ' Senators exist');
  gSen.activeSenateRaces = [
    { state: gopSen.stateId || gopSen.state, party: 'heritage', class: activeCls },
    { state: demSen.stateId || demSen.state, party: 'people', class: activeCls },
  ];
  gopSen.happiness = 95;
  demSen.happiness = 95;
  const resHi = Engine.resolveVersion01GeneralElection(JSON.parse(JSON.stringify(gSen)));
  gopSen.happiness = 25;
  demSen.happiness = 25;
  const resLo = Engine.resolveVersion01GeneralElection(JSON.parse(JSON.stringify(gSen)));
  const gopMHi = resHi.senateResults.find((r) => r.stateId === (gopSen.stateId || gopSen.state)).margin;
  const gopMLo = resLo.senateResults.find((r) => r.stateId === (gopSen.stateId || gopSen.state)).margin;
  const demMHi = resHi.senateResults.find((r) => r.stateId === (demSen.stateId || demSen.state)).margin;
  const demMLo = resLo.senateResults.find((r) => r.stateId === (demSen.stateId || demSen.state)).margin;
  assert.ok(gopMHi < gopMLo, `Higher GOP senator happiness lowers Dem margin (${gopMHi} < ${gopMLo})`);
  assert.ok(demMHi > demMLo, `Higher Dem senator happiness raises Dem margin (${demMHi} > ${demMLo})`);
  console.log(`  PASS [4]: Senate individual happiness isolated to incumbent party (GOP hap 95->25: ${gopMHi}->${gopMLo}; Dem: ${demMHi}->${demMLo})`);

  // 5. Custom Party Tier-Synced Starting PP (Tier 4 -> 350 PP)
  const gCustom = Engine.createGame({
    baseTemplateId: 'custom',
    customName: 'Left Split Test',
    customOrigin: 'left_split',
    schismParentPartyId: 'people',
    selectedFactionIds: ['dem_capital_l_left'],
  });
  const custTier = Engine.getPartyInstitutionalTier(gCustom, 'player');
  assert.strictEqual(custTier, 4, 'Left Split with dem_capital_l_left resolves to Tier 4');
  assert.strictEqual(gCustom.politicalPower, 350, 'Tier 4 Custom Left Split starts with 350 PP');
  console.log(`  PASS [5]: Custom Left Split starts at Tier ${custTier} with ${gCustom.politicalPower} PP`);

  // 6. AFK Tier 0 auto-ascension prevention under 1.8x passive population growth
  const gCon = Engine.createGame('constitution', { seed: 202813 });
  gCon.voterModel.states.forEach((st) => {
    if (!st.affiliations) return;
    Object.keys(st.affiliations).forEach((k) => {
      if (typeof st.affiliations[k] === 'number') st.affiliations[k] = Math.round(st.affiliations[k] * 1.8);
    });
    st.representedVoters = Math.round((st.representedVoters || 0) * 1.8);
  });
  if (gCon.voterModel.affiliations?.constitution) {
    gCon.voterModel.affiliations.constitution.representedVoters = Math.round(gCon.voterModel.affiliations.constitution.representedVoters * 1.8);
  }
  if (gCon.voterModel.affiliations?.thirdParty?.byParty?.constitution) {
    gCon.voterModel.affiliations.thirdParty.byParty.constitution = Math.round(gCon.voterModel.affiliations.thirdParty.byParty.constitution * 1.8);
  }
  const gaunt = V07.evaluateAscensionGauntlet(gCon, 'player');
  assert.strictEqual(gaunt.completed, false, 'Tier 0 Constitution remains incomplete under 1.8x passive electorate scaling');
  console.log(`  PASS [6]: Tier 0 Constitution stays completed=false under 1.8x scaling (voters=${gaunt.voters})`);

  // 7. Prune historical election blobs & clear stale primary caches in startNextCycle
  const gPr = Engine.createGame('people', { seed: 202814 });
  gPr.phase = 'complete';
  gPr.elections = [
    {
      year: 2028,
      houseResults: [{ id: 'AL-1', districtId: 'AL-1', stateId: 'AL', party: 'heritage', winner: 'X', margin: -20, bloat: 'drop' }],
      statewideResults: [{ officeId: 'gov', stateId: 'NC', winner: 'Y', party: 'people', margin: 5, bloat: 'drop' }],
      districtPolls: { bloat: true },
      detailedByState: { bloat: true },
    },
    { year: 2030, houseResults: [{ id: 'AL-1', districtId: 'AL-1', stateId: 'AL', party: 'heritage', winner: 'X', margin: -20, keep: 1 }], statewideResults: [], districtPolls: { keep: 1 }, detailedByState: { keep: 1 } },
    { year: 2032, houseResults: [], statewideResults: [], districtPolls: { keep: 2 }, detailedByState: { keep: 2 } },
  ];
  gPr.primaryFields = { 'senate:STALE_2028': { people: [{ id: 'stale-cand', name: 'Stale' }] } };
  gPr.simulatedPrimaries = { 2028: { people: { nomineeId: 'stale' } } };
  const nextC = Engine.startNextCycle(gPr);
  assert.strictEqual(nextC.elections[0].districtPolls, undefined);
  assert.strictEqual(nextC.elections[0].detailedByState, undefined);
  assert.strictEqual(nextC.elections[0].houseResults[0].bloat, undefined);
  assert.strictEqual(nextC.elections[0].statewideResults[0].bloat, undefined);
  assert.ok(nextC.elections[1].districtPolls && nextC.elections[2].districtPolls, 'Last 2 elections kept intact');
  assert.strictEqual(nextC.primaryFields['senate:STALE_2028'], undefined, 'Stale primaryFields purged');
  assert.strictEqual(Object.keys(nextC.simulatedPrimaries || {}).length, 0, 'simulatedPrimaries reset to {}');
  console.log('  PASS [7]: startNextCycle pruned old elections[0] while preserving last 2 and resetting stale primary caches');

  console.log('\nALL v1.2.6.3 TESTS PASSED!');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
