/**
 * Verification Suite for v124-1b-margin-forecast-bargaining:
 * 1. Margin Distance Exact Fixes (Triage polling lookup, custom House map + State Leg slates, no duplicate slate boost, chamber split, Forecast polling race IDs, Within X% filters + focus preservation)
 * 2. Nick Bronze Forecast & ~40% Polling Weight
 * 3. Complete Bargaining Voting System Options (including FPTP & Local District-Based Districting)
 * 4. Extremist Party Registration Cost Fix (1 PP floor, header & button label, affordability check & deduction)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

let passed = 0;
let total = 0;

function assert(cond, msg) {
  total += 1;
  if (!cond) {
    console.error(`❌ FAIL: ${msg}`);
    throw new Error(`Assertion failed: ${msg}`);
  }
  passed += 1;
  console.log(`  ✅ PASS: ${msg}`);
}

const mockLocalStorage = (() => {
  const store = {};
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
    clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
  };
})();

const mockEl = () => ({
  innerHTML: '',
  value: '',
  textContent: '',
  style: {},
  dataset: {},
  classList: { toggle: () => {}, add: () => {}, remove: () => {}, contains: () => false },
  insertAdjacentHTML: () => {},
  addEventListener: () => {},
  querySelectorAll: () => [],
  querySelector: () => null,
});

let _mockAppHtml = '';
const mockAppElement = {
  ...mockEl(),
  get innerHTML() { return _mockAppHtml; },
  set innerHTML(v) {
    _mockAppHtml = String(v || '');
    mockDocument.activeElement = mockDocument.body;
  },
};
const mockWithinInput = { ...mockEl(), id: 'triage-within-pct', tagName: 'INPUT', type: 'text', value: '5', focusCalls: 0, focus() { this.focusCalls += 1; mockDocument.activeElement = this; }, setSelectionRange() {} };

const mockDocument = {
  body: mockEl(),
  activeElement: null,
  querySelectorAll: () => [],
  querySelector: (sel) => {
    if (sel === '#app') return mockAppElement;
    if (sel === '#triage-within-pct') return mockWithinInput;
    return null;
  },
  getElementById: (id) => {
    if (id === 'app') return mockAppElement;
    if (id === 'triage-within-pct') return mockWithinInput;
    return null;
  },
  createElement: () => mockEl(),
  addEventListener: () => {},
};

const sandbox = {
  window: {},
  document: mockDocument,
  localStorage: mockLocalStorage,
  console,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  requestAnimationFrame: (fn) => setTimeout(fn, 0),
  cancelAnimationFrame: (id) => clearTimeout(id),
  Math,
  JSON,
  Number,
  String,
  Boolean,
  RegExp,
  Error,
  Array,
  Object,
  Infinity,
  NaN,
  undefined,
  parseInt,
  parseFloat,
  isNaN,
  isFinite,
  Date,
  Set,
  Map,
  Uint8Array,
  Intl,
  atob: (str) => Buffer.from(str, 'base64').toString('binary'),
  btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
  Blob: globalThis.Blob,
  DecompressionStream: globalThis.DecompressionStream,
  Response: globalThis.Response,
};
sandbox.window = sandbox;
sandbox.window.document = mockDocument;
sandbox.global = sandbox;
const ctx = vm.createContext(sandbox);

function loadScript(relPath) {
  const code = fs.readFileSync(path.resolve(__dirname, '..', relPath), 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

const indexHtml = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const scriptMatches = [...indexHtml.matchAll(/<script\s+src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)]
  .map((m) => m[1])
  .filter((s) => s !== 'app.js');
scriptMatches.forEach(loadScript);

const Engine = sandbox.window.PartyChairEngine;
const PCData = sandbox.window.PartyChairData;
const SOT = sandbox.window.StatesOfficialsTables;

(async () => {
await PCData.VERSION_03_MAPS_READY;

// Boot app cleanly
const initGame = Engine.createGame({ seed: 202801, partyId: 'people' });
Engine.saveGame(initGame);
loadScript('app.js');
for (let i = 0; i < 40 && !sandbox.window.PartyChairApp; i += 1) {
  await new Promise((r) => setTimeout(r, 10));
}
const App = sandbox.window.PartyChairApp;
assert(Boolean(App && App.campaignDashboardMarkup), 'PartyChairApp mounted cleanly');

console.log('\n=== Suite 1: Margin Distance Exact Fixes & Within X% Filter ===');
{
  // 1A: Candidate Budget Triage for 3rd party ('green') uses live polling (not 2-party Dem formula) + custom redistricted House map + State Leg slates
  let g3 = Engine.createGame({ seed: 202820, partyId: 'green' });
  g3.phase = 'campaign';
  g3.campaign = { ...(g3.campaign || {}), active: true, week: 1, maxWeeks: 5, step: 3, monthlyActionsLeft: 5, weeklyActionsLeft: 5 };
  // Give Green a redistricted custom House map district & senate/gov/state-leg funding entries
  g3.currentHouseMap = {
    districts: [
      { id: 'CA-12', stateId: 'CA', leanPercent: 45, lean: -0.45, incumbentParty: 'green' },
    ],
  };
  g3.candidateFunding = {
    'senate:CA': { raceKey: 'senate:CA', kind: 'Senate', candidateName: 'Green CA Senate', baseline: 2, allocated: 2 },
    'house:CA-12': { raceKey: 'house:CA-12', kind: 'House', candidateName: 'Green CA-12', baseline: 1, allocated: 1 },
    'state-leg:CA:lower': { raceKey: 'state-leg:CA:lower', kind: 'State House Slate', stateId: 'CA', chamber: 'lower', candidateName: 'California State House Slate', baseline: 0, allocated: 2 },
    'state-leg:CA:upper': { raceKey: 'state-leg:CA:upper', kind: 'State Senate Slate', stateId: 'CA', chamber: 'upper', candidateName: 'California State Senate Slate', baseline: 0, allocated: 0 },
  };
  App.setGame(g3);
  App.setCampaignTriageFilter('all');
  App.setCampaignTriageSearch('');
  App.setCampaignTriageWithinPct('');

  const triageHtml = App.campaignDashboardMarkup();
  // Compare rendered triage margin for senate:CA with live polling margin for green in CA (NOT Democratic margin!)
  const senBd = Engine.supportByState(g3, PCData.STATES.find((s) => s.id === 'CA'), { raceId: 'senate:CA' });
  const triageEstTwoParty = Number(Engine.estimateRaceMarginInternal(g3, 'senate:CA'));
  assert(triageEstTwoParty > 10, `2-party fallback margin in CA is D+${triageEstTwoParty.toFixed(1)}`);
  assert(!triageHtml.includes(`Leading +${triageEstTwoParty.toFixed(1)}%`), `3rd-party Triage does NOT display Democratic 2-party margin (+${triageEstTwoParty.toFixed(1)}%) for Green nominee`);
  assert(triageHtml.includes('Green CA-12') && triageHtml.includes('California State House Slate'), 'Triage includes custom House map districts & State Leg slates');

  // Within X% filter on Triage
  App.setCampaignTriageWithinPct('5');
  const triageFilteredZero = App.campaignDashboardMarkup();
  assert(!triageFilteredZero.includes('Green CA Senate'), 'Within 5% Margin filter excludes deep-trailing CA Senate Green nominee (>5% behind)');
  App.setCampaignTriageWithinPct('100');
  const triageFilteredAll = App.campaignDashboardMarkup();
  assert(triageFilteredAll.includes('Green CA Senate') && triageFilteredAll.includes('id="triage-within-pct"'), 'Within 100% Margin includes Green CA Senate and renders #triage-within-pct input');
  App.setCampaignTriageWithinPct('');

  // Focus preservation check on #triage-within-pct across re-render
  mockWithinInput.focus();
  App.render();
  assert(mockDocument.activeElement === mockWithinInput && mockWithinInput.focusCalls >= 2, 'Re-rendering preserves input focus on #triage-within-pct while typing');

  // 1B: Remove duplicate slate funding boost & split State Leg polling properly by chamber (lower vs upper)
  let gLeg = Engine.createGame({ seed: 202821, partyId: 'people' });
  gLeg.stateLegislatures = { ...(gLeg.stateLegislatures || {}), PA: ['people', 'heritage'] };
  gLeg.candidateFunding = {
    ...(gLeg.candidateFunding || {}),
    'state-leg:PA:lower': { raceKey: 'state-leg:PA:lower', kind: 'State House Slate', stateId: 'PA', chamber: 'lower', allocated: 15 },
    'state-leg:PA:upper': { raceKey: 'state-leg:PA:upper', kind: 'State Senate Slate', stateId: 'PA', chamber: 'upper', allocated: 0 },
  };
  const pollLower = Engine.supportByState(gLeg, PCData.STATES.find((s) => s.id === 'PA'), { raceId: 'state-leg:PA:lower' });
  const pollUpper = Engine.supportByState(gLeg, PCData.STATES.find((s) => s.id === 'PA'), { raceId: 'state-leg:PA:upper' });
  assert(pollLower.people > pollUpper.people + 1.0, `State Leg polling splits cleanly by chamber (PA lower=${pollLower.people}% funded vs upper=${pollUpper.people}% unfunded)`);

  // Verify resolveStateLegislatureDistricts matches computeStateLegislatureVoteShares 1-for-1 without double-adding slate funding lift
  const directLower = Engine.computeStateLegislatureVoteShares(gLeg, 'PA', { chamber: 'lower' });
  const distLower = Engine.resolveStateLegislatureDistricts(gLeg, 'PA', 'lower');
  const avgDistPlayerPct = distLower.seats.reduce((s, x) => s + Number(x.playerPct || 0), 0) / distLower.seats.length;
  // Mean district share should closely track computeStateLegislatureVoteShares.people (NOT +3-4% higher from double slate funding)
  assert(Math.abs(avgDistPlayerPct - directLower.people) < 1.5, `State House district projection mean (${avgDistPlayerPct.toFixed(2)}%) matches single-counted chamber share (${directLower.people}%), zero duplicate slate boost`);

  // 1C: State House & State Senate Projection Screens Within X% filter
  SOT.setLegWithinPctFilter('lower', '5');
  const inspFiltered = SOT.renderStateLegDistrictInspector(gLeg, 'lower', { activeStateId: 'PA' });
  assert(inspFiltered.includes('id="sot-leg-within-lower"') && inspFiltered.includes('within ≤5%'), 'State House projection inspector renders Within X% input and filters seats ≤5%');
  const distMatches = [...inspFiltered.matchAll(/-(?:\d+\.\d)% to win|Leading \+(\d+\.\d)%/g)];
  const anyOver5 = inspFiltered.match(/(?:Leading \+|-)(\d+\.\d+)%/g)?.filter((tok) => {
    const n = parseFloat(tok.replace(/[^\d.]/g, ''));
    return tok.includes('to win') && n > 5.01;
  }) || [];
  // Filter rows inside <tbody> only
  const tbodySlice = inspFiltered.slice(inspFiltered.indexOf('<tbody>'), inspFiltered.indexOf('</tbody>'));
  const tbodyOver5 = [...tbodySlice.matchAll(/(?:Leading \+|-)(\d+\.\d+)%(?:<\/span>| to win)/g)].filter((m) => parseFloat(m[1]) > 5.05);
  assert(tbodyOver5.length === 0, `All State House inspector table rows under Within 5% filter have |margin| <= 5% (found ${tbodyOver5.length} >5%)`);
  SOT.setLegWithinPctFilter('lower', '');

  // 1D: Forecast Tab Polling Average Scoreboard passes specific race IDs (senate / house / state-leg) + custom map districts
  const gF = Engine.createGame({ seed: 202822, partyId: 'people' });
  gF.candidateFunding = {
    'senate:PA': { raceKey: 'senate:PA', kind: 'Senate', allocated: 0 },
  };
  App.setGame(gF);
  App.setForecasterMapSource('polling');
  App.setForecastMapChamber('senate');
  const fcSenHtml = App.forecastersMarkup();
  assert(fcSenHtml.includes('U.S. Senate Polling Average'), 'Forecast tab renders Senate Polling Average scoreboard');
  App.setForecastMapChamber('house');
  const fcHouseHtml = App.forecastersMarkup();
  assert(fcHouseHtml.includes('U.S. House District Polling Average'), 'Forecast tab renders House Polling Average scoreboard');
  App.setForecasterMapSource('consensus');
  App.setForecastMapChamber('presidential');
}

console.log('\n=== Suite 2: Nick Bronze Forecast & ~40% Polling Weight ===');
{
  const gNb = Engine.createGame({ seed: 202830, partyId: 'people' });
  assert(gNb.forecasters?.outlets?.consensus === 'Nick Bronze Forecast', 'engine outlets.consensus === "Nick Bronze Forecast"');
  App.setGame(gNb);
  const fcHtml = App.forecastersMarkup();
  assert(fcHtml.includes('Nick Bronze Forecast'), 'Forecast tab renders "Nick Bronze Forecast"');
  assert(!fcHtml.includes('Consensus Forecast'), 'Forecast tab contains zero occurrences of "Consensus Forecast"');

  // Verify ~40% polling weight mathematically shifts Nick Bronze rating when live state polling swings strongly
  const basePaRating = gNb.forecasters.consensus['senate:PA'];
  const paSt = gNb.voterModel.states.find((s) => s.stateId === 'PA');
  // Swing live PA polling sharply Republican (+22% GOP via voter affiliations) while leaving gNb.nationalEnvironment/fundamentals static
  const gPolSwing = JSON.parse(JSON.stringify(gNb));
  const paSwSt = gPolSwing.voterModel.states.find((s) => s.stateId === 'PA');
  paSwSt.affiliations.heritage += 4_000_000;
  paSwSt.affiliations.people = Math.max(100_000, paSwSt.affiliations.people - 4_000_000);
  const swungForecast = Engine.buildForecasters(gPolSwing, { forceAll: true });
  const swungPaVal = Engine.TIER_13_VALUES[swungForecast.consensus['senate:PA']] ?? 0;
  const basePaVal = Engine.TIER_13_VALUES[basePaRating] ?? 0;
  assert(swungPaVal < basePaVal, `40% polling average weight shifts Nick Bronze Forecast when live polling shifts (PA Senate score ${basePaVal} -> ${swungPaVal})`);
}

console.log('\n=== Suite 3: Complete Bargaining Voting System Options ===');
{
  const opts = Engine.BARGAINING_VOTING_SYSTEM_OPTIONS || [];
  const optIds = new Set(opts.map((o) => o.id));
  ['plurality', 'district_split', 'rcv', 'approval', 'mmp', 'stv', 'open_list_proportional', 'proportional'].forEach((id) => {
    assert(optIds.has(id), `BARGAINING_VOTING_SYSTEM_OPTIONS includes "${id}"`);
  });

  // Render Kingmaker modal & verify FPTP and Local District-Based options appear cleanly
  const gKm = Engine.createGame({ seed: 202840, partyId: 'liberty' });
  gKm.pendingKingmakerNegotiations = [{
    id: 'km-house-2028',
    chamber: 'house',
    chamberLabel: 'U.S. House',
    majorityNeeded: 218,
    seats: { people: 205, heritage: 205, liberty: 25 },
    playerSeats: 25,
    canKingmakeDem: true,
    canKingmakeRep: true,
  }];
  App.setGame(gKm);
  App.setKingmakerSelectedConcession('electoral_reform');
  const kmHtml = App.kingmakerModalMarkup();
  assert(kmHtml.includes('value="plurality"') && kmHtml.includes('FPTP'), 'Kingmaker Bargaining UI offers First-Past-the-Post (FPTP)');
  assert(kmHtml.includes('value="district_split"') && kmHtml.includes('Local District-Based'), 'Kingmaker Bargaining UI offers Local District-Based Districting');
  assert(kmHtml.includes('value="mmp"') && kmHtml.includes('value="stv"'), 'Kingmaker Bargaining UI includes MMP & STV options');

  // Execute bargaining resolution with FPTP (plurality) and District Split (local district-based)
  const resFptp = Engine.resolveKingmakerNegotiation(gKm, {
    chamber: 'house',
    partner: 'heritage',
    concession: 'electoral_reform',
    reformType: 'fptp',
    targetStates: ['AK', 'ME'],
  });
  assert(resFptp.stateElectoralSystems.AK.allRaces === 'plurality' && resFptp.stateElectoralSystems.AK.legislative === 'plurality', 'Bargaining with FPTP sets AK allRaces & legislative to plurality');

  const resLocalDist = Engine.resolveKingmakerNegotiation(gKm, {
    chamber: 'house',
    partner: 'people',
    concession: 'electoral_reform',
    reformType: 'district_split',
    targetStates: ['PA', 'OH'],
  });
  assert(resLocalDist.stateElectoralSystems.PA.presidentialEvRule === 'district_split' && resLocalDist.stateElectoralSystems.PA.legislative === 'plurality', 'Bargaining with Local District-Based sets PA presidentialEvRule=district_split & legislative=plurality');

  // Contingent Election UI + engine
  const gCont = Engine.createGame({ seed: 202841, partyId: 'liberty' });
  gCont.pendingContingentElection = {
    year: 2028,
    evByParty: { people: 260, heritage: 260, liberty: 18 },
    houseDelegationTally: { totals: { people: 24, heritage: 24, liberty: 2, tied: 0 } },
    topThreeParties: [{ partyId: 'people', ev: 260 }, { partyId: 'heritage', ev: 260 }, { partyId: 'liberty', ev: 18 }],
  };
  App.setGame(gCont);
  App.setContingentConcession('electoral_reform');
  const contHtml = App.contingentElectionModalMarkup();
  assert(contHtml.includes('value="plurality"') && contHtml.includes('value="district_split"'), 'Contingent Election Bargaining UI offers FPTP & Local District-Based Districting');
}

console.log('\n=== Suite 4: Extremist Party Registration Cost Fix (1 PP) ===');
{
  assert(Engine.getRegistrationTierSpec(0).ppCost === 1, 'REGISTRATION_TIER_MATRIX Tier 0 ppCost === 1');
  let gExt = Engine.createGame({
    seed: 202850,
    baseTemplateId: 'custom',
    isCustom: true,
    customName: 'Vanguard Extremists',
    customCode: 'VEX',
    foundingStateId: 'PA',
    selectedFactionIds: ['gop_blood_and_soil'],
    customFactionIds: ['gop_blood_and_soil'],
  });
  gExt.phase = 'organizing';
  gExt.turnStep = 5;
  gExt.partyTiers = { ...(gExt.partyTiers || {}), player: 0 };
  gExt.politicalPower = 0;
  gExt.parties.player = { ...(gExt.parties.player || {}), politicalPower: 0, tier: 0 };
  assert(Engine.getVoterRegistrationPpCost(gExt) === 1, 'getVoterRegistrationPpCost returns 1 PP for extremist Tier 0 party');

  App.setGame(gExt);
  const actHtmlEmpty = App.actionsTabMarkup();
  assert(actHtmlEmpty.includes('1 PP · Free ($0M)'), 'Extremist party Registration header shows "1 PP · Free ($0M)"');
  assert(actHtmlEmpty.includes('>Register (1 PP)</button>'), 'Extremist party Registration button displays "Register (1 PP)"');
  assert(/data-action="voter-registration-drive"\s+disabled>Register \(1 PP\)/.test(actHtmlEmpty), 'Register (1 PP) button is disabled when extremist party has 0 PP');

  // Attempting execution with 0 PP must fail / spend 0 voters
  const paBeforeFail = Number(gExt.voterModel.states.find((s) => s.stateId === 'PA').affiliations.player || 0);
  const failOut = Engine.executeRegistrationDrive(gExt, { stateId: 'PA' });
  const paAfterFail = Number(failOut.voterModel.states.find((s) => s.stateId === 'PA').affiliations.player || 0);
  assert(paAfterFail === paBeforeFail && /1 PP|Insufficient/i.test(failOut.lastNote || ''), 'Extremist Registration drive with 0 PP blocks registration and requires 1 PP');

  // With 1 PP, succeeds and deducts exact 1 PP
  gExt.politicalPower = 1;
  gExt.parties.player.politicalPower = 1;
  const okOut = Engine.executeRegistrationDrive(gExt, { stateId: 'PA' });
  const paAfterOk = Number(okOut.voterModel.states.find((s) => s.stateId === 'PA').affiliations.player || 0);
  const ppLeft = okOut.parties?.player?.politicalPower ?? okOut.politicalPower;
  assert(paAfterOk > paBeforeFail && ppLeft === 0, `Extremist Registration drive with 1 PP registers voters (${paBeforeFail} -> ${paAfterOk}) and deducts 1 PP (left=${ppLeft})`);
}

console.log(`\nALL ASSERTIONS PASSED (${passed}/${total})\n`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
