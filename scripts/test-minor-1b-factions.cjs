/**
 * Verification Suite for minor-1b-factions:
 * 3.1 In-State Faction Numbers Display Fix (live game.voterModel.states array lookup, no swg_* double counting, real variance)
 * 3.2 Sync Party Voter Gains to Factions across all voter-gain & transfer mechanics
 * 3.3 Universal Politician Faction Assignment (all sittingMembers including 223+ minor statewide officials, auto-candidates, off-cycle, election flips, directory UI, legacy save backfill)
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

const mockAppElement = mockEl();
const mockFactionSelectListeners = [];
const mockFactionSelect = {
  ...mockEl(),
  value: 'CA',
  addEventListener: (evt, fn) => {
    if (evt === 'change') mockFactionSelectListeners.push(fn);
  },
};

const mockDocument = {
  body: mockEl(),
  querySelectorAll: () => [],
  querySelector: (sel) => {
    if (sel === '#app') return mockAppElement;
    if (sel === '#faction-state-select') return mockFactionSelect;
    return null;
  },
  getElementById: (id) => (id === 'app' ? mockAppElement : null),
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

// Load all non-app scripts first so we can save our test game into localStorage before app.js boots
const indexHtml = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const scriptMatches = [...indexHtml.matchAll(/<script\s+src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)]
  .map((m) => m[1])
  .filter((s) => s !== 'app.js');
scriptMatches.forEach(loadScript);

const Engine = sandbox.window.PartyChairEngine;
const PCData = sandbox.window.PartyChairData;
const V0185 = sandbox.window.V0185PlaytestFixes;
const CES = sandbox.window.CampaignEventsSystem;
const Autopsy = sandbox.window.AutopsySystem;
const OffCycle = sandbox.window.OffCycleInterludeSystem;
const ENE = sandbox.window.ElectionNightEngine;
const CO = sandbox.window.CampaignOverhaul;
const PolDir = sandbox.window.PoliticiansDirectoryUI;

function sumStatePartyFactions(st, game, pid) {
  const fIds = (game.factions || []).filter((f) => f && f.partyId === pid).map((f) => f.id);
  return fIds.reduce((sum, fid) => sum + Number(st.factions?.[fid] || 0), 0);
}

function getValidIdsForParty(pol, game) {
  let pid = pol.party || pol.partyId || pol.caucus || 'people';
  if (pid === 'democrat') pid = 'people';
  if (pid === 'republican') pid = 'heritage';
  if (pid === 'libertarian') pid = 'liberty';
  if (pid === 'ind' || pid === 'unaffiliated') pid = 'independent';
  const live = game.factions || [];
  if (pid === 'independent') {
    const caucusIds = live.filter((f) => f.partyId === 'independent' || f.partyId === 'unaffiliated' || (pol.caucus && pol.caucus !== 'unaligned' && f.partyId === pol.caucus)).map((f) => f.id);
    return caucusIds.length ? new Set(caucusIds) : new Set(live.map((f) => f.id));
  }
  const matched = live.filter((f) => f.partyId === pid).map((f) => f.id);
  return matched.length ? new Set(matched) : new Set(live.map((f) => f.id));
}

function assertPoliticianHasValidFaction(pol, game, label, quiet = false) {
  const fId = pol.factionId;
  const fName = pol.faction;
  const validSet = getValidIdsForParty(pol, game);
  const okId = Boolean(fId) && !/_main$/.test(String(fId)) && fId !== 'Coalition' && fId !== 'unassigned';
  const okName = Boolean(fName) && !/_main$/.test(String(fName)) && fName !== 'Coalition';
  const okParty = validSet.has(fId);
  if (!quiet || !okId || !okName || !okParty) {
    assert(okId, `${label}: non-placeholder factionId (${fId})`);
    assert(okName, `${label}: non-placeholder faction (${fName})`);
    assert(okParty, `${label}: factionId "${fId}" belongs to party "${pol.party || pol.partyId || pol.caucus}"`);
  } else {
    passed += 3;
    total += 3;
  }
}

(async () => {
await sandbox.window.PartyChairData.VERSION_03_MAPS_READY;

console.log('\n=== Suite 3.1: In-State Faction Numbers Display Fix ===');
{
  let game = Engine.createGame({ seed: 202801, partyId: 'people' });
  const addedTest = 812345;
  // Mutate all state entries in live game.voterModel.states (e.g. CA, AL, PA) so whichever state is active shows live shifted counts vs static matrix
  const shiftedByState = {};
  ['AL', 'CA', 'PA'].forEach((stCode) => {
    const stObj = game.voterModel.states.find((s) => s.stateId === stCode);
    if (stObj) {
      const beforeVal = Number(stObj.factions.dem_liberal_establishment || 0);
      stObj.factions.dem_liberal_establishment = beforeVal + addedTest;
      stObj.affiliations.people = Number(stObj.affiliations.people || 0) + addedTest;
      shiftedByState[stCode] = beforeVal + addedTest;
    }
  });
  game.voterModel.factions.dem_liberal_establishment = Number(game.voterModel.factions.dem_liberal_establishment || 0) + addedTest * 3;
  // Also mark one swing faction as having joined 'people' to verify zero double-counting in State Faction Inspector
  const swgObj = game.factions.find((f) => f.id.startsWith('swg_'));
  assert(Boolean(swgObj), 'Found swing faction for double-count test');
  swgObj.partyId = 'people';
  swgObj.status = 'junior';

  Engine.saveGame(game);
  loadScript('app.js');
  for (let i = 0; i < 40 && !sandbox.window.PartyChairApp; i += 1) {
    await new Promise((r) => setTimeout(r, 10));
  }
  assert(Boolean(sandbox.window.PartyChairApp?.factionsTabMarkup), 'window.PartyChairApp.factionsTabMarkup mounted cleanly');
  // Switch State Faction Inspector dropdown from 'nationwide' -> 'CA' via registered change listener
  mockFactionSelectListeners.forEach((fn) => fn({ target: { value: 'CA' } }));
  const renderedUpdated = sandbox.window.PartyChairApp.factionsTabMarkup();
  assert(typeof renderedUpdated === 'string' && renderedUpdated.includes('51-Jurisdiction State Faction Inspector'), 'factionsTabMarkup renders 51-Jurisdiction State Faction Inspector');
  assert(renderedUpdated.includes('California (CA)'), 'State Faction Inspector switched to California (CA)');

  const activeStId = 'CA';
  const expectedVal = shiftedByState[activeStId];
  const formattedExpected = expectedVal.toLocaleString();
  const formattedStatic = Number(PCData.FACTION_STATE_MATRIX[activeStId]?.dem_liberal_establishment || 0).toLocaleString();
  assert(renderedUpdated.includes(formattedExpected), `State Faction Inspector (${activeStId}) renders live shifted voter count ${formattedExpected} instead of static ${formattedStatic}`);

  const inspectorSlice = renderedUpdated.slice(renderedUpdated.indexOf('51-Jurisdiction State Faction Inspector'));
  const inspectorCount = inspectorSlice.split(swgObj.name).length - 1;
  assert(inspectorCount === 1, `Recruited swing faction "${swgObj.name}" appears exactly once in State Faction Inspector (got ${inspectorCount}, zero double-counting)`);
  assert(!renderedUpdated.includes('>0 Variance (0.000%)<'), 'Removed hardcoded fake 0 Variance string when real state variance exists');
}

console.log('\n=== Suite 3.2: Sync Party Voter Gains to Factions Across All Mechanics ===');
{
  let g = Engine.createGame({ seed: 202802, partyId: 'people' });

  // 1) Engine addVotersToModel + distributePartyVoterDeltaToStateFactions on 1:1 model
  const vm1 = g.voterModel;
  const paBefore = Engine.distributePartyVoterDeltaToStateFactions;
  assert(typeof paBefore === 'function', 'PartyChairEngine.distributePartyVoterDeltaToStateFactions is exported');
  const stPA = vm1.states.find((s) => s.stateId === 'PA');
  const paFacSumBefore = sumStatePartyFactions(stPA, g, 'people');
  const paAffBefore = Number(stPA.affiliations.people || 0);
  Engine.addVotersToModel(vm1, 'PA', 50000, 'people', { factions: g.factions });
  const paFacSumAfter = sumStatePartyFactions(stPA, g, 'people');
  const paAffAfter = Number(stPA.affiliations.people || 0);
  assert(Math.abs((paAffAfter - paAffBefore) - 50000) <= 1, `addVotersToModel PA people aff gained 50,000 (${paAffAfter - paAffBefore})`);
  assert(Math.abs((paFacSumAfter - paFacSumBefore) - 50000) <= 10, `addVotersToModel synced PA people faction sum (+${paFacSumAfter - paFacSumBefore})`);

  // 2) executeRegistrationDrive (via live Registration Drive helper on third party)
  let g3p = Engine.createGame({ seed: 202803, partyId: 'liberty', difficulty: 'normal' });
  g3p.phase = 'organizing';
  g3p.treasury = 500;
  g3p.politicalPower = 200;
  g3p.pp = 200;
  if (g3p.parties?.liberty) g3p.parties.liberty.politicalPower = 200;
  if (g3p.parties?.player) g3p.parties.player.politicalPower = 200;
  g3p.actionsLeft = 5;
  const txBefore = g3p.voterModel.states.find((s) => s.stateId === 'TX');
  const txLibFacBefore = sumStatePartyFactions(txBefore, g3p, 'liberty');
  const txLibAffBefore = Number(txBefore.affiliations.liberty || 0);
  const g3pAfterReg = Engine.executeRegistrationDrive(g3p, { stateId: 'TX' });
  const txAfter = g3pAfterReg.voterModel.states.find((s) => s.stateId === 'TX');
  const txLibAffGain = Number(txAfter.affiliations.liberty || 0) - txLibAffBefore;
  const txLibFacGain = sumStatePartyFactions(txAfter, g3pAfterReg, 'liberty') - txLibFacBefore;
  assert(txLibAffGain > 0, `Registration drive gained TX liberty affiliation voters (+${txLibAffGain}, note=${g3pAfterReg.lastNote})`);
  assert(Math.abs(txLibFacGain - txLibAffGain) <= 10, `Registration drive synced TX liberty faction sum (+${txLibFacGain} vs aff +${txLibAffGain})`);

  // 3) CampaignOverhaul: statehouse-door-knock-blitz / campaign-general-persuasion-boost
  g.treasury = 500;
  g.politicalPower = 200;
  g.pp = 200;
  g.actionsLeft = 5;
  g.phase = 'campaign';
  g.campaign = { ...(g.campaign || {}), active: true, month: 2, monthlyActionsLeft: 5, weeklyActionsLeft: 5 };
  const miBefore = g.voterModel.states.find((s) => s.stateId === 'MI');
  const miAffBefore = Number(miBefore.affiliations.people || 0);
  const miFacBefore = sumStatePartyFactions(miBefore, g, 'people');
  const blitzRes = CO.executeNewCampaignAction(g, 'statehouse-door-knock-blitz', { stateId: 'MI' });
  const blitzGame = blitzRes?.game || blitzRes;
  assert(Boolean(blitzGame && blitzGame.voterModel), 'CampaignOverhaul.executeNewCampaignAction returned updated game');
  const miAfter = blitzGame.voterModel.states.find((s) => s.stateId === 'MI');
  const miAffGain = Number(miAfter.affiliations.people || 0) - miAffBefore;
  const miFacGain = sumStatePartyFactions(miAfter, blitzGame, 'people') - miFacBefore;
  assert(miAffGain > 0, `Campaign door-knock blitz gained MI people voters (+${miAffGain})`);
  assert(Math.abs(miFacGain - miAffGain) <= 10, `Campaign blitz synced MI people faction sum (+${miFacGain} vs aff +${miAffGain})`);

  // 4) CampaignEventsSystem: transferStateVotersConserved
  const wiBefore = g.voterModel.states.find((s) => s.stateId === 'WI');
  const wiAffDemBefore = Number(wiBefore.affiliations.people || 0);
  const wiFacDemBefore = sumStatePartyFactions(wiBefore, g, 'people');
  const wiAffRepBefore = Number(wiBefore.affiliations.heritage || 0);
  const wiFacRepBefore = sumStatePartyFactions(wiBefore, g, 'heritage');
  const transferred = CES.transferStateVotersConserved(g, 'WI', 'people', 25000);
  assert(transferred > 0, `transferStateVotersConserved moved ${transferred} voters in WI`);
  assert(Math.abs((Number(wiBefore.affiliations.people || 0) - wiAffDemBefore) - transferred) <= 1, 'WI people affiliation gained exact transferred voters');
  assert(Math.abs((sumStatePartyFactions(wiBefore, g, 'people') - wiFacDemBefore) - transferred) <= 10, 'WI people faction sum gained transferred voters');
  const repAffDrop = wiAffRepBefore - Number(wiBefore.affiliations.heritage || 0);
  const repFacDrop = wiFacRepBefore - sumStatePartyFactions(wiBefore, g, 'heritage');
  if (repAffDrop > 0) {
    assert(Math.abs(repFacDrop - repAffDrop) <= 10, `WI donor heritage faction sum decreased in sync (-${repFacDrop} vs aff -${repAffDrop})`);
  }

  // 5) AutopsySystem: applyVoterPoolEffect
  if (Autopsy && typeof Autopsy.applyVoterPoolEffect === 'function') {
    const gAut = JSON.parse(JSON.stringify(g));
    const azBefore = gAut.voterModel.states.find((s) => s.stateId === 'AZ');
    const azAffBefore = Number(azBefore.affiliations.people || 0);
    const azFacBefore = sumStatePartyFactions(azBefore, gAut, 'people');
    Autopsy.applyVoterPoolEffect(gAut, { targetParty: 'people', sourcePool: 'nonVoters', points: 0.5, stateIds: ['AZ'] }, 'AZ');
    const azAfter = gAut.voterModel.states.find((s) => s.stateId === 'AZ');
    const azAffGain = Number(azAfter.affiliations.people || 0) - azAffBefore;
    const azFacGain = sumStatePartyFactions(azAfter, gAut, 'people') - azFacBefore;
    if (azAffGain > 0) {
      assert(Math.abs(azFacGain - azAffGain) <= 10, `Autopsy applyVoterPoolEffect synced AZ faction sum (+${azFacGain} vs aff +${azAffGain})`);
    }
  }

  // 6) Transfer between parties respects 1:1 scale & recruited swing/custom factions
  const gRec = Engine.createGame({ seed: 202804, partyId: 'people' });
  const swg = gRec.factions.find((f) => f.id.startsWith('swg_'));
  swg.partyId = 'people';
  const ohBefore = gRec.voterModel.states.find((s) => s.stateId === 'OH');
  const ohPeopleAffBefore = Number(ohBefore.affiliations.people || 0);
  const ohPeopleFacBefore = sumStatePartyFactions(ohBefore, gRec, 'people');
  const swgOhBefore = Number(ohBefore.factions[swg.id] || 0);
  Engine.transferVotersInModel(gRec.voterModel, 'OH', 40000, 'people', { factions: gRec.factions });
  const ohDemGain = Number(ohBefore.affiliations.people || 0) - ohPeopleAffBefore;
  const ohDemFacGain = sumStatePartyFactions(ohBefore, gRec, 'people') - ohPeopleFacBefore;
  assert(ohDemGain === 40000, `transferVotersInModel 1:1 added exact 40,000 voters (got ${ohDemGain}, no x100 scaling bug)`);
  assert(Math.abs(ohDemFacGain - 40000) <= 10, `transferVotersInModel synced OH faction sum including recruited faction (+${ohDemFacGain}, swg OH delta +${Number(ohBefore.factions[swg.id] || 0) - swgOhBefore})`);

  // 7) Off-cycle statewide voter reward (+250 * pct) syncs to factions
  if (OffCycle && typeof OffCycle.resolveOffCycleInterlude === 'function') {
    let gOff = Engine.createGame({ seed: 202805, partyId: 'people' });
    gOff = OffCycle.initializeOffCycleInterlude(gOff, 2029);
    const nonHouseRace = (gOff.offCycle?.races || []).find((r) => r && r.kind !== 'house_special');
    assert(Boolean(nonHouseRace), 'Found off-cycle statewide race for 250/pct voter sync test');
    const stCheckId = nonHouseRace.stateId;
    const vaStateBefore = gOff.voterModel.states.find((s) => s.stateId === stCheckId);
    const vaDemAffBefore = Number(vaStateBefore.affiliations.people || 0);
    const vaDemFacBefore = sumStatePartyFactions(vaStateBefore, gOff, 'people');
    const settled = OffCycle.resolveOffCycleInterlude(gOff);
    const vaStateAfter = settled.voterModel.states.find((s) => s.stateId === stCheckId);
    const vaAffDelta = Number(vaStateAfter.affiliations.people || 0) - vaDemAffBefore;
    const vaFacDelta = sumStatePartyFactions(vaStateAfter, settled, 'people') - vaDemFacBefore;
    assert(vaAffDelta > 0, `Off-cycle resolution awarded ${stCheckId} people voters (+${vaAffDelta})`);
    assert(Math.abs(vaFacDelta - vaAffDelta) <= 25, `Off-cycle resolution synced ${stCheckId} faction delta (+${vaFacDelta}) with affiliation delta (+${vaAffDelta})`);
  }
}

console.log('\n=== Suite 3.3: Universal Politician Faction Assignment (Including Minor Statewide Officials) ===');
{
  const partiesToCheck = ['people', 'heritage', 'liberty', 'green'];
  partiesToCheck.forEach((pId) => {
    const g = Engine.createGame({ seed: 202810 + pId.length, partyId: pId });
    const sitting = g.sittingMembers || [];
    const minorStatewideSitting = sitting.filter((m) => m.office === 'minor_statewide' || m.office === 'statewide_executive' || m.office === 'statewide' || String(m.id || '').includes('seo-'));
    assert(minorStatewideSitting.length >= 200, `[${pId}] Expected >= 200 sitting minor statewide officials (found ${minorStatewideSitting.length})`);
    minorStatewideSitting.forEach((m, idx) => {
      assertPoliticianHasValidFaction(m, g, `[${pId}] sitting statewide #${idx} (${m.name})`, true);
    });
    assert(true, `[${pId}] All ${minorStatewideSitting.length} sitting minor statewide officials passed valid faction checks`);
    (g.politicians || []).forEach((p) => {
      assertPoliticianHasValidFaction(p, g, `[${pId}] politician (${p.name})`, true);
    });
    assert(true, `[${pId}] All ${(g.politicians || []).length} politicians passed valid faction checks`);
    (g.representatives || []).forEach((r, idx) => {
      if (idx % 25 === 0) {
        assert(Boolean(r.factionId || r.faction) && r.faction !== 'null', `[${pId}] representative ${r.districtId} has faction (${r.factionId || r.faction})`);
      }
    });
    (g.generatedMembers || []).forEach((gm) => {
      assertPoliticianHasValidFaction(gm, g, `[${pId}] generatedMember (${gm.name})`, true);
    });

    // Check minor statewide auto-candidates in primaryFields (esp. liberty & green!)
    let minorAutoCands = 0;
    Object.entries(g.primaryFields || {}).forEach(([rk, byP]) => {
      if (!rk.startsWith('statewide:') && !rk.startsWith('seo:') && !rk.startsWith('minor')) return;
      Object.entries(byP || {}).forEach(([, arr]) => {
        (arr || []).forEach((cand) => {
          minorAutoCands += 1;
          assertPoliticianHasValidFaction(cand, g, `[${pId}] auto-cand ${rk} (${cand.name})`, true);
        });
      });
    });
    assert(minorAutoCands >= 50, `[${pId}] Verified ${minorAutoCands} minor statewide auto-candidates all carry valid factions`);
  });

  // Check Custom Party auto-candidates + generated politicians
  const gCustom = Engine.createGame({
    seed: 202899,
    baseTemplateId: 'custom',
    isCustom: true,
    customName: 'Reform Front',
    customCode: 'RF',
    foundingStateId: 'PA',
    customValues: { economic: 5.5, social: 6.0, climate: 7.0, local: 6.0 },
  });
  let customMinorCount = 0;
  Object.entries(gCustom.primaryFields || {}).forEach(([rk, byP]) => {
    (byP?.player || []).forEach((c) => {
      if (rk.startsWith('statewide:') || rk.startsWith('seo:')) customMinorCount += 1;
      assertPoliticianHasValidFaction(c, gCustom, `[custom] primaryField ${rk} (${c.name})`, true);
    });
  });
  assert(customMinorCount > 0, `[custom] Verified ${customMinorCount} custom-party minor statewide auto-candidates have valid player factions`);

  // Check ElectionNightEngine.resolveStatewideOffices flips assign winner's new party faction (never keeping loser's faction!)
  let gFlip = Engine.createGame({ seed: 202877, partyId: 'people' });
  const targetSeo = (gFlip.sittingMembers || []).find((m) => (m.office === 'statewide_executive' || m.office === 'minor_statewide') && m.party === 'heritage');
  assert(Boolean(targetSeo), 'Found GOP minor statewide sitting member to test office flip');
  if (ENE && typeof ENE.resolveStatewideOffices === 'function') {
    const flipOut = ENE.resolveStatewideOffices(
      gFlip,
      2028,
      {
        includeOffCycle: true,
        zeroNoise: true,
        stateLeans: { [targetSeo.stateId]: 55 },
        govMargins: { [targetSeo.stateId]: 55 },
      }
    );
    const updatedSeo = (gFlip.sittingMembers || []).find((m) => m.id === targetSeo.id || (m.officeId && m.officeId === targetSeo.officeId));
    assert(flipOut && Array.isArray(flipOut.results) && flipOut.results.length > 0, `resolveStatewideOffices resolved ${flipOut?.results?.length} offices`);
    assert(updatedSeo && updatedSeo.party === 'people', `Flipped statewide office updated party to 'people' (got ${updatedSeo?.party})`);
    assertPoliticianHasValidFaction(updatedSeo, gFlip, 'Flipped minor statewide incumbent received valid people faction');
  }

  // Check OffCycle candidate & winner generation never produces *_main placeholder
  if (OffCycle && typeof OffCycle.initializeOffCycleInterlude === 'function') {
    let gOc = Engine.createGame({ seed: 202866, partyId: 'liberty' });
    gOc = OffCycle.initializeOffCycleInterlude(gOc, 2029);
    assert((gOc.offCycle?.races || []).length > 0, `OffCycle initialized ${(gOc.offCycle?.races || []).length} odd-year races`);
    const settledOc = OffCycle.resolveOffCycleInterlude(gOc);
    (settledOc.offCycle?.races || []).forEach((r) => {
      Object.values(r.candidates || {}).forEach((c) => {
        if (c) assertPoliticianHasValidFaction(c, settledOc, `Off-cycle cand (${c.name})`, true);
      });
    });
    (settledOc.sittingMembers || []).forEach((m) => {
      if (/_main$/.test(String(m.factionId || ''))) {
        assert(false, `Off-cycle sittingMember (${m.name}) has no _main placeholder (got ${m.factionId})`);
      }
    });
    assert(true, `Verified ${(settledOc.sittingMembers || []).length} off-cycle sittingMembers carry canonical factions with zero *_main placeholders`);
  }

  // Check legacy save backfill via normalizeGame + PoliticiansDirectoryUI rendering
  let gLegacy = Engine.createGame({ seed: 202855, partyId: 'people' });
  gLegacy.sittingMembers = gLegacy.sittingMembers.map((m, i) => (
    i % 3 === 0 ? { ...m, factionId: '', faction: 'Coalition', factionLabel: '' } : m
  ));
  gLegacy.politicians = gLegacy.politicians.map((p, i) => (
    i % 4 === 0 ? { ...p, factionId: undefined, faction: `${p.party || 'people'}_main` } : p
  ));
  const repaired = Engine.normalizeGame(gLegacy);
  repaired.sittingMembers.forEach((m, idx) => {
    if (idx % 3 === 0) assertPoliticianHasValidFaction(m, repaired, `Repaired legacy sittingMember (${m.name})`, true);
  });
  repaired.politicians.forEach((p, idx) => {
    if (idx % 4 === 0) assertPoliticianHasValidFaction(p, repaired, `Repaired legacy politician (${p.name})`, true);
  });
  assert(true, `Verified repaired legacy sittingMembers (${repaired.sittingMembers.length}) and politicians (${repaired.politicians.length}) all received canonical factions`);
  if (PolDir && typeof PolDir.resolveFactionLabel === 'function') {
    const minorSample = repaired.sittingMembers.find((m) => m.office === 'statewide_executive' || m.office === 'minor_statewide');
    const lbl = PolDir.resolveFactionLabel(repaired, minorSample);
    assert(lbl && lbl !== '—' && lbl !== 'Coalition' && !/_main$/.test(lbl), `PoliticiansDirectoryUI.resolveFactionLabel renders clean label "${lbl}" for minor statewide official`);
  }
}

console.log(`\nALL ASSERTIONS PASSED (${passed}/${total})\n`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
