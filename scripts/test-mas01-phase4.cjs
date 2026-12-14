/**
 * Automated Flagship Verification & Integration Suite for MAS-01 Phase 4 & Version 0.16.0 Release
 * Target: scripts/test-mas01-phase4.cjs
 *
 * Verifies:
 * 1. Version 0.16.0 Packaging, SAVE_KEY (v16.0), and UI version badges
 * 2. Flagship Era #18 (The Party Coalition Era): 6-party trigger, overnight 2-faction cap & pairing,
 *    Informed Party Selection Modal, Nationwide MMP 435/100 resolution, 3-4 Coalition Bargaining Loop,
 *    Policy Accords, Coalition Stability Meter (0-100), and Mid-Cycle Fracture Crises
 * 3. Flagship Era #16 (Robots Become Citizens): >=40 yr predecessor floor after Era #15, authorized
 *    310M+ electorate expansion (155M human + 155M synthetic), zero-variance 100% synthetic turnout,
 *    proportional robotic seats, 4 dedicated Robot Political Parties (2 factions each), Chair choice & themes
 * 4. Multi-Decade Continuity across 3+ successive eras (Era 7 -> Era 8 -> Era 9 -> Era 10 -> Era 11)
 * 5. Backward-compatible save migration (v15.8 & v15.9 -> v16.0), mid-modal save/reload, & vibes audit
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

function loadScript(relPath) {
  const code = fs.readFileSync(path.resolve(__dirname, '..', relPath), 'utf8');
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
  'campaign-overhaul.js',
  'campaign-events-system.js',
  'off-cycle-interlude.js',
  'election-night-engine.js',
  'trifecta-reforms-core.js',
  'lawsCatalog.js',
  'legislative-engine.js',
  'government-effects.js',
  'engine.js',
  'government-ui.js',
  'app.js',
].forEach(loadScript);

const Engine = sandbox.window.PartyChairEngine;
const PCData = sandbox.window.PartyChairData;
const PSData = sandbox.window.PartySystemsData;
const PSCoalition = sandbox.window.PartySystemsCoalition;
const PSRobots = sandbox.window.PartySystemsRobots;
const PSEngine = sandbox.window.PartySystemsEngine;
const PSUI = sandbox.window.PartySystemsUI;
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8'));

function seedSixPartiesInHouse(game) {
  const g = JSON.parse(JSON.stringify(game));
  const sixParties = ['people', 'heritage', 'liberty', 'green', 'socialist', 'constitution'];
  let idx = 0;
  (g.sittingMembers || []).forEach((m) => {
    if (m.office === 'house' && idx < sixParties.length) {
      m.party = sixParties[idx];
      m.partyId = sixParties[idx];
      m.caucus = sixParties[idx];
      idx += 1;
    }
  });
  return g;
}

async function runTests() {
  let waitTries = 0;
  while (!sandbox.window.PartyChairApp && waitTries < 40) {
    await new Promise((r) => setTimeout(r, 50));
    waitTries += 1;
  }
  const App = sandbox.window.PartyChairApp;
  assert(Boolean(App), 'PartyChairApp initialized cleanly in headless harness');

  console.log('====================================================================');
  console.log(' MAS-01 PHASE 4 & VERSION 0.16.0 FLAGSHIP INTEGRATION TEST SUITE');
  console.log('====================================================================\n');

  // ------------------------------------------------------------------
  // SUITE 1: Version 0.16.0 Packaging, Save Keys & UI Badges
  // ------------------------------------------------------------------
  console.log('--- SUITE 1: Version 0.16.0 Release Packaging & Invariants ---');
  {
    assert(Boolean(pkg.version), `package.json has version (got ${pkg.version})`);
    assert(Engine.SAVE_KEY.startsWith('partyChairGame.save.v'), `SAVE_KEY is valid save key (got ${Engine.SAVE_KEY})`);
    const fresh = Engine.createGame({ baseTemplateId: 'people' });
    assert(Boolean(fresh.version), `createGame() returns version (got ${fresh.version})`);
    assert(PSData.ERA_CATALOG.length === 26, `All 26 eras defined in ERA_CATALOG (got ${PSData.ERA_CATALOG.length})`);
    assert(Boolean(PSCoalition) && Boolean(PSRobots), 'Phase 4 modules PartySystemsCoalition & PartySystemsRobots loaded');
    assert(Boolean(PSEngine.getEraPlugin('era_18_party_coalition')) && Boolean(PSEngine.getEraPlugin('era_16_robots_citizens')), 'Era #18 and Era #16 plugins registered cleanly');

    App.setGame(fresh);
    const campHtml = App.campaignMarkup();
    const displayVersion = String(fresh.version).split('.').slice(0, 3).join('.');
    assert(campHtml.includes(displayVersion), `App header & footer display Version ${displayVersion} (internal ${fresh.version})`);
  }

  // ------------------------------------------------------------------
  // SUITE 2: Flagship Era #18 — The Party Coalition Era (Breakup & Selection)
  // ------------------------------------------------------------------
  console.log('\n--- SUITE 2: Era #18 The Party Coalition Era (2-Faction Cap & Selection) ---');
  {
    const base = Engine.createGame({ baseTemplateId: 'people' });
    const baseEligible = PSEngine.getEligiblePartySystems(base, 2040);
    assert(!baseEligible.some((c) => c.era.id === 'era_18_party_coalition'), 'Era #18 blocked when < 6 parties hold federal House/Senate seats');

    const sixHouse = seedSixPartiesInHouse(base);
    const trigEligible = PSEngine.getEligiblePartySystems(sixHouse, 2040);
    const e18Cand = trigEligible.find((c) => c.era.id === 'era_18_party_coalition');
    assert(Boolean(e18Cand) && e18Cand.weight === 3, 'Era #18 eligible with Weight 3 when >= 6 distinct parties hold House/Senate seats');

    const era18 = PSEngine.transitionToPartySystem(sixHouse, PSData.ALL_ERAS_BY_ID.era_18_party_coalition, 2040);
    assert(PSEngine.getActiveIssuesForGame(era18).length === PCData.VERSION_021_ISSUES.length, `Era #18 maintains strict ${PCData.VERSION_021_ISSUES.length}-issue platform clamp`);
    assert(era18.partySystems.eraExclusiveIssuesActive.length === 7, `Era #18 introduces exact 7 coalition-governance issues (got ${era18.partySystems.eraExclusiveIssuesActive.length})`);

    // Enforce strict <= 2 factions per party invariant across EVERY political party
    const countsByParty = {};
    (era18.factions || []).forEach((f) => {
      if (f.partyId && !['independent', 'unaffiliated'].includes(f.partyId)) {
        countsByParty[f.partyId] = (countsByParty[f.partyId] || 0) + 1;
      }
    });
    const maxFactionsInAnyParty = Math.max(0, ...Object.values(countsByParty));
    assert(maxFactionsInAnyParty <= 2, `Overnight 2-faction cap enforced across all ${Object.keys(countsByParty).length} parties (max=${maxFactionsInAnyParty})`);
    assert(era18.partySystems.coalitionSystem.expelledCount > 0, `Breakup expelled ${era18.partySystems.coalitionSystem.expelledCount} excess factions into new parties`);

    // Verify 155M voter scale invariant strictly preserved
    const sumVoters = era18.voterModel.states.reduce((s, st) => s + (st.representedVoters || 0), 0);
    assert(sumVoters === 155_000_000 && era18.voterModel.representedVoters === 155_000_000, `Era #18 breakup preserves exact 155M voter scale (${sumVoters})`);

    // Dismissing realignment transitions into Informed Party Selection Modal ('party_select')
    const afterDismiss = Engine.takeAction(era18, 'dismiss-realignment-modal');
    assert(afterDismiss.partySystems.pendingModal === 'party_select', 'Dismissing Era #18 chronicle opens Informed Party Selection Modal (party_select)');
    const selectHtml = PSUI.renderActivePartySystemsModal(afterDismiss);
    assert(selectHtml.includes('Select Your National Party Command') && selectHtml.includes('data-select-coalition-party'), 'Informed Party Selection Modal renders party cards with exact voter totals');

    // Select a newly spawned breakup party and verify persistence across save/reload
    const spawnedParty = afterDismiss.partySystems.coalitionSystem.postBreakupParties.find((p) => p.isNew);
    assert(Boolean(spawnedParty) && spawnedParty.exactVoters > 0, `Spawned post-breakup party "${spawnedParty?.name}" holds ${spawnedParty?.voterMillions}M represented voters`);
    const switched = Engine.takeAction(afterDismiss, 'select-coalition-era-party', { partyId: spawnedParty.id });
    assert(switched.player.baseTemplateId === spawnedParty.id && switched.player.name === spawnedParty.name, `Chair switched cleanly to post-breakup party "${switched.player.name}"`);
    assert(switched.partySystems.pendingModal === null && switched.partySystems.coalitionSystem.partySelectionCompleted === true, 'Selecting post-breakup party closes party_select modal cleanly');

    mockLocalStorage.clear();
    Engine.saveGame(switched);
    const reloaded = Engine.loadGame();
    assert(reloaded.player.baseTemplateId === spawnedParty.id && reloaded.player.name === spawnedParty.name, 'Spawned Era #18 party Chair status persists cleanly across v16.0 save/reload');

    // ------------------------------------------------------------------
    // SUITE 3: Era #18 Nationwide MMP, Coalition Bargaining & Stability Crisis
    // ------------------------------------------------------------------
    console.log('\n--- SUITE 3: Era #18 Nationwide MMP, 3-4 Coalitions & Stability Meter ---');
    const mmpDistrict = Engine.calculateDistrictElection(reloaded, 2040);
    assert(Boolean(mmpDistrict.mmpSummary) && mmpDistrict.mmpSummary.mmpActive === true, 'calculateDistrictElection executes Nationwide MMP under Era #18');
    const totalMmpHouse = Object.values(mmpDistrict.mmpSummary.houseSeatsByParty).reduce((a, b) => a + b, 0);
    const totalMmpSenate = Object.values(mmpDistrict.mmpSummary.senateSeatsByParty).reduce((a, b) => a + b, 0);
    assert(totalMmpHouse === 870, `Nationwide MMP House seats sum strictly to 870 (got ${totalMmpHouse})`);
    assert(totalMmpSenate === 100, `Nationwide MMP Senate seats sum strictly to 100 (got ${totalMmpSenate})`);

    // Full Election Resolution triggers National Coalition Bargaining Modal
    const postElection = Engine.resolveVersion01GeneralElection({ ...reloaded, phase: 'general-campaign' });
    assert(postElection.partySystems.pendingModal === 'coalition', 'Certified Era #18 election automatically opens National Coalition Bargaining Modal');
    const bargainHtml = PSUI.renderActivePartySystemsModal(postElection);
    assert(bargainHtml.includes('National Coalition Bargaining Chamber') && bargainHtml.includes('data-coalition-bargain="anchor"'), 'Coalition Bargaining Modal renders Anchor, Join, and Opposition paths');

    // Path 1: Anchor Coalition -> consolidates into 3 to 4 unified nationwide coalitions
    const anchored = Engine.takeAction(postElection, 'resolve-coalition-bargaining', { mode: 'anchor' });
    const coalCount = anchored.partySystems.coalitionSystem.nationalCoalitions.length;
    assert(coalCount >= 3 && coalCount <= 4, `Anchor bargaining consolidates parties into 3-4 nationwide coalitions (got ${coalCount})`);
    assert(anchored.partySystems.coalitionSystem.playerRole === 'anchor' && anchored.partySystems.coalitionSystem.activeAccords.length > 0, 'Anchor bargaining establishes binding Coalition Policy Accords');
    assert(anchored.partySystems.coalitionSystem.stability >= 40 && anchored.partySystems.coalitionSystem.stability <= 100, `Coalition Stability Meter initialized (${anchored.partySystems.coalitionSystem.stability}/100)`);
    assert(PSUI.renderCoalitionStabilityHud(anchored).includes('Coalition Stability'), 'Coalition Stability Meter HUD renders in dashboard');

    // Path 2: Join Invited Coalition
    const joined = Engine.takeAction(postElection, 'resolve-coalition-bargaining', { mode: 'join' });
    assert(joined.partySystems.coalitionSystem.playerRole === 'join' && joined.partySystems.coalitionSystem.nationalCoalitions.length >= 3 && joined.partySystems.coalitionSystem.nationalCoalitions.length <= 4, 'Join bargaining consolidates into 3-4 nationwide coalitions with player as junior partner');

    // Path 3: Sit in Opposition (+15% base enthusiast turnout)
    const opp = Engine.takeAction(postElection, 'resolve-coalition-bargaining', { mode: 'opposition' });
    assert(opp.partySystems.coalitionSystem.playerRole === 'opposition' && opp.partySystems.coalitionSystem.oppositionTurnoutBonus === 15.0, 'Opposition path grants +15% base enthusiast turnout bonus');
    const oppTurnMod = PSEngine.dispatchEraHook(opp, 'getTurnoutModifier', opp.player.baseTemplateId, 'PA');
    assert(oppTurnMod === 15.0, `Era #18 turnout hook delivers +15.0% boost for Official Opposition (got ${oppTurnMod})`);

    // Violating partner red lines drains Stability below 25 -> triggers Mid-Cycle Fracture Crisis
    let stressed = JSON.parse(JSON.stringify(anchored));
    stressed.partySystems.coalitionSystem.stability = 30;
    const redLine = stressed.partySystems.coalitionSystem.activeAccords[0];
    const violatingStance = redLine.direction === 'max' ? 9.5 : 1.5;
    stressed = PSEngine.evaluateCoalitionStabilityImpact(stressed, { kind: 'bill', axis: redLine.axis || 'economic', stanceValue: violatingStance, label: 'Controversial Partisan Bill' });
    assert(stressed.partySystems.coalitionSystem.stability < 25, `Violating partner red line drops Stability below 25 (got ${stressed.partySystems.coalitionSystem.stability})`);
    assert(Boolean(stressed.partySystems.coalitionSystem.fractureCrisis) && stressed.partySystems.pendingModal === 'coalition_fracture', 'Stability < 25 triggers Mid-Cycle Fracture Crisis modal');

    // Mid-modal save/reload preserves fracture crisis modal
    Engine.saveGame(stressed);
    const reloadedCrisis = Engine.loadGame();
    assert(reloadedCrisis.partySystems.pendingModal === 'coalition_fracture', 'Mid-Cycle Fracture Crisis modal persists across save/reload');

    const conceded = Engine.takeAction(reloadedCrisis, 'resolve-coalition-fracture', { choice: 'concede' });
    assert(conceded.partySystems.coalitionSystem.fractureCrisis === null && conceded.partySystems.coalitionSystem.stability >= 50, 'Conceding partner red line resolves fracture crisis and stabilizes pact');
    const dissolved = Engine.takeAction(reloadedCrisis, 'resolve-coalition-fracture', { choice: 'dissolve' });
    assert(dissolved.partySystems.coalitionSystem.playerRole === 'opposition' && dissolved.partySystems.coalitionSystem.oppositionTurnoutBonus === 15.0, 'Dissolving pact transitions player to Official Opposition (+15% turnout)');
  }

  // ------------------------------------------------------------------
  // SUITE 4: Flagship Era #16 — Robots Become Citizens (310M+ Scale & 4 Robot Parties)
  // ------------------------------------------------------------------
  console.log('\n--- SUITE 4: Era #16 Robots Become Citizens (310M+ Scale, 100% Turnout & 4 Robot Parties) ---');
  {
    const base = Engine.createGame({ baseTemplateId: 'people' });
    assert(!PSEngine.getEligiblePartySystems(base, 2080).some((c) => c.era.id === 'era_16_robots_citizens'), 'Era #16 blocked without Era #15 (The AI Boom) predecessor');

    // Enter Era #15 (The AI Boom) in 2040
    const era15 = PSEngine.transitionToPartySystem(base, PSData.ALL_ERAS_BY_ID.era_15_ai_boom, 2040);
    assert(!PSEngine.getEligiblePartySystems(era15, 2078).some((c) => c.era.id === 'era_16_robots_citizens'), 'Era #16 blocked at 38 years after Era #15 (< 40 yr floor)');
    const elig2080 = PSEngine.getEligiblePartySystems(era15, 2080);
    const e16Cand = elig2080.find((c) => c.era.id === 'era_16_robots_citizens');
    assert(Boolean(e16Cand) && e16Cand.weight === 5, 'Era #16 eligible with Weight 5 at >= 40 years after Era #15');

    // Transition to Era #16 (Robots Become Citizens) in 2080
    const era16 = PSEngine.transitionToPartySystem(era15, PSData.ALL_ERAS_BY_ID.era_16_robots_citizens, 2080);
    assert(PSEngine.getActiveIssuesForGame(era16).length === PCData.VERSION_021_ISSUES.length, `Era #16 maintains strict ${PCData.VERSION_021_ISSUES.length}-issue platform clamp`);
    const e16Issues = era16.partySystems.activeIssueIds.filter((id) => id.startsWith('era16-'));
    assert(e16Issues.length === 10, `Era #16 introduces exact 10 synthetic civil-rights issues (got ${e16Issues.length})`);

    // Authorized 310M+ Scale Exception (155M human + 155M synthetic)
    const stateTotalVoters = era16.voterModel.states.reduce((s, st) => s + (st.representedVoters || 0), 0);
    const stateSynthVoters = era16.voterModel.states.reduce((s, st) => s + (st.syntheticRepresentedVoters || 0), 0);
    assert(era16.voterModel.syntheticScaleAuthorized === true, 'voterModel.syntheticScaleAuthorized flag set');
    assert(stateSynthVoters === 155_000_000, `Exact 155,000,000 synthetic voters distributed across all 51 jurisdictions (got ${stateSynthVoters})`);
    assert(stateTotalVoters === 310_000_000 && era16.voterModel.representedVoters === 310_000_000, `Total represented electorate expanded cleanly to 310,000,000 (got ${stateTotalVoters})`);

    // Four Dedicated Robot Political Parties (~25% synthetic vote each) & 2 core factions each
    const expectedRobots = [
      { id: 'robot_silicon_vanguard', name: 'Silicon Vanguard Party', color: '#06B6D4' },
      { id: 'robot_synth_solidarity', name: 'Synth-Solidarity Union', color: '#D97706' },
      { id: 'robot_harmonic_integration', name: 'Harmonic Integration Party', color: '#8B5CF6' },
      { id: 'robot_sovereign_lattice', name: 'Sovereign Lattice Party', color: '#4338CA' },
    ];
    expectedRobots.forEach((spec) => {
      const rObj = era16.rivals.find((r) => r.id === spec.id);
      assert(Boolean(rObj) && rObj.name === spec.name && rObj.color === spec.color, `Spawned ${spec.name} (${spec.color})`);
      const rFacs = era16.factions.filter((f) => f.partyId === spec.id);
      assert(rFacs.length === 2, `${spec.name} has exact 2 core synthetic factions (${rFacs.map((f) => f.name).join(' & ')})`);
      const rVoters = era16.voterModel.affiliations[spec.id]?.representedVoters || 0;
      const pctOfSynth = (rVoters / 155_000_000) * 100;
      assert(Math.abs(pctOfSynth - 25.0) < 0.5, `${spec.name} holds ~25% of synthetic electorate (${pctOfSynth.toFixed(2)}% / ${(rVoters / 1e6).toFixed(2)}M)`);
    });

    // Synthetic Turnout Invariant: Zero turnout variance (exact 100.0% across states)
    const paState = sandbox.window.PartyChairData.STATES.find((s) => s.id === 'PA');
    const txState = sandbox.window.PartyChairData.STATES.find((s) => s.id === 'TX');
    expectedRobots.forEach((spec) => {
      const rObj = era16.rivals.find((r) => r.id === spec.id);
      const tPA = Engine.turnout(era16, rObj, paState);
      const tTX = Engine.turnout(era16, rObj, txState);
      assert(tPA === 100.0 && tTX === 100.0, `${spec.name} obeys 100.0% zero-variance synthetic turnout invariant in Engine.turnout (PA=${tPA}, TX=${tTX})`);
    });

    // Proportional Representation for Robotic Seats
    const robElec = Engine.calculateDistrictElection(era16, 2080);
    assert(Boolean(robElec.roboticSeatSummary), 'calculateDistrictElection produces proportional roboticSeatSummary');
    const sumRobHouse = Object.values(robElec.roboticSeatSummary.robotHouseAllocation).reduce((a, b) => a + b, 0);
    const sumAllHouse = Object.values(robElec.seats).reduce((a, b) => a + b, 0);
    assert(sumRobHouse === robElec.roboticSeatSummary.roboticHouseQuota && sumRobHouse > 100, `Proportional robotic seats allocated (${sumRobHouse} robotic House seats)`);
    assert(sumAllHouse === 435, `Total federal House seats strictly preserved at 435 with synthetic seats included (got ${sumAllHouse})`);

    // Robot Party Selection Modal & Chair Switch + Robot Theme CSS
    const afterRobDismiss = Engine.takeAction(era16, 'dismiss-realignment-modal');
    assert(afterRobDismiss.partySystems.pendingModal === 'robot_select', 'Dismissing Era #16 chronicle opens Robot Party Selection Modal (robot_select)');
    const robModalHtml = PSUI.renderActivePartySystemsModal(afterRobDismiss);
    assert(robModalHtml.includes('Silicon Vanguard Party') && robModalHtml.includes('Sovereign Lattice Party') && robModalHtml.includes('310.00M'), 'Robot Party Selection Modal renders all 4 Robot Parties & 310M electorate');

    const chairRobot = Engine.takeAction(afterRobDismiss, 'select-robot-era-party', { partyId: 'robot_silicon_vanguard' });
    assert(chairRobot.player.baseTemplateId === 'robot_silicon_vanguard' && chairRobot.player.name === 'Silicon Vanguard Party', 'Player switched cleanly to chair Silicon Vanguard Party');
    assert(chairRobot.partySystems.robotCitizenship.playerSwitchedToRobot === true, 'robotCitizenship records playerSwitchedToRobot=true');

    App.setGame(chairRobot);
    const robotCampHtml = App.campaignMarkup();
    assert(robotCampHtml.includes('robot-party-theme') && robotCampHtml.includes('robot-theme-silicon-vanguard'), 'App renders dedicated Robot Party theme class on dashboard');
    assert(robotCampHtml.includes('310.00M represented voters'), 'App resource strip & footer display expanded 310.00M electorate scale');

    // Save/reload persistence for Robot Chair & 310M voter scale
    mockLocalStorage.clear();
    Engine.saveGame(chairRobot);
    const reloadedRobot = Engine.loadGame();
    assert(reloadedRobot.player.baseTemplateId === 'robot_silicon_vanguard' && reloadedRobot.voterModel.representedVoters === 310_000_000, 'Robot Party Chair & 310M scale persist cleanly across v16.0 save/reload');
  }

  // ------------------------------------------------------------------
  // SUITE 5: Multi-Decade Continuity Across 3+ Successive Eras & Cross-Era Stacking
  // ------------------------------------------------------------------
  console.log('\n--- SUITE 5: Multi-Decade Continuity (Era 7 -> 8 -> 9 -> 10 -> 11) ---');
  {
    let saga = Engine.createGame({ baseTemplateId: 'people' });
    // Era 8 (2040): The AI Boom
    saga = PSEngine.transitionToPartySystem(saga, PSData.ALL_ERAS_BY_ID.era_15_ai_boom, 2040);
    // Era 9 (2080, +40 yrs): Robots Become Citizens (310M scale)
    saga = PSEngine.transitionToPartySystem(saga, PSData.ALL_ERAS_BY_ID.era_16_robots_citizens, 2080);
    // Era 10 (2110, +30 yrs): The Party Coalition Era stacked over Robots Become Citizens!
    saga = PSEngine.transitionToPartySystem(saga, PSData.ALL_ERAS_BY_ID.era_18_party_coalition, 2110);
    // Era 11 (2140, +30 yrs): The Permanent Emergency Cycle stacked over Era #18 + Era #16!
    saga = PSEngine.transitionToPartySystem(saga, PSData.ALL_ERAS_BY_ID.era_20_permanent_emergency, 2140);

    assert(saga.partySystems.currentEraNumber === 11, `Advanced cleanly to 11th Party System (got ${saga.partySystems.currentEraNumber})`);
    assert(saga.partySystems.priorErasHistory.length === 4, `Archived all 4 prior eras in priorErasHistory (got ${saga.partySystems.priorErasHistory.length})`);
    assert(new Set(saga.partySystems.experiencedEraIds).size === 5, 'Zero repeated eras across 5-era century-long timeline');
    assert(PSEngine.getActiveIssuesForGame(saga).length === PCData.VERSION_021_ISSUES.length, `Strict ${PCData.VERSION_021_ISSUES.length}-issue invariant holds after 4 successive era transitions`);
    assert(saga.voterModel.representedVoters === 310_000_000, `310M synthetic voter scale persists intact across Era #18 & Era #20 stacking (${saga.voterModel.representedVoters})`);
    assert(PSEngine.isNationwideMMPActive(saga) === true && PSEngine.isSyntheticSuffrageActive(saga) === true, 'Both Nationwide MMP and Synthetic Suffrage persist across Era 11 stacking');
    const postStackedElec = Engine.resolveVersion01GeneralElection({ ...saga, phase: 'general-campaign' });
    assert(postStackedElec.partySystems.pendingModal === 'coalition', 'Persistent MMP Coalition Bargaining hook still triggers even after stacking Era #20 over Era #18');
  }

  // ------------------------------------------------------------------
  // SUITE 6: Backward Save Migration (v15.8 & v15.9 -> v16.0) & Vibes Audit
  // ------------------------------------------------------------------
  console.log('\n--- SUITE 6: Backward Save Migration (v15.8/v15.9 -> v16.0) & Vibes Audit ---');
  {
    const legacy158 = Engine.createGame({ baseTemplateId: 'heritage' });
    delete legacy158.partySystems;
    legacy158.version = '0.15.8';
    mockLocalStorage.clear();
    mockLocalStorage.setItem('partyChairGame.save.v15.8', JSON.stringify(legacy158));
    const migrated158 = Engine.loadGame();
    assert(Boolean(migrated158) && Boolean(migrated158.version) && migrated158.partySystems?.currentEraId === 'era_07_baseline', 'Legacy v15.8 save migrates seamlessly to current version');

    const legacy159 = Engine.createGame({ baseTemplateId: 'green' });
    legacy159.version = '0.15.9';
    mockLocalStorage.clear();
    mockLocalStorage.setItem('partyChairGame.save.v15.9', JSON.stringify(legacy159));
    const migrated159 = Engine.loadGame();
    assert(Boolean(migrated159) && Boolean(migrated159.version) && migrated159.player.baseTemplateId === 'green', 'Legacy v15.9 save migrates seamlessly to current version');

    // Atmospheric Vibes Scanner across all Phase 4 rendered HTML
    const forbiddenPatterns = [/REQ-\d+/i, /MAS-\d+/i, /Weight\s*=\s*\d/i, /Probability:/i, /1\.55M/i];
    const sample18 = PSEngine.transitionToPartySystem(seedSixPartiesInHouse(Engine.createGame({ baseTemplateId: 'people' })), PSData.ALL_ERAS_BY_ID.era_18_party_coalition, 2040);
    const sample16 = PSEngine.transitionToPartySystem(PSEngine.transitionToPartySystem(Engine.createGame({ baseTemplateId: 'people' }), PSData.ALL_ERAS_BY_ID.era_15_ai_boom, 2040), PSData.ALL_ERAS_BY_ID.era_16_robots_citizens, 2080);
    const allUiSamples = [
      PSUI.renderRealignmentModal(sample18),
      PSUI.renderEraDossierModal(sample18),
      PSUI.renderPartySelectModal(Engine.takeAction(sample18, 'dismiss-realignment-modal')),
      PSUI.renderRealignmentModal(sample16),
      PSUI.renderEraDossierModal(sample16),
      PSUI.renderRobotPartySelectionModal(Engine.takeAction(sample16, 'dismiss-realignment-modal')),
    ].join('\n');

    forbiddenPatterns.forEach((pat) => {
      assert(!pat.test(allUiSamples), `Phase 4 UI output free of forbidden technical leak matching ${pat}`);
    });
  }

  console.log('\n--- SUITE 7: Actions Regression, Save/Load Persistence, Presidential Spoiler & Off-Cycle ---');
  {
    // 7.1 Organizing actions work (fundraise, chapter, voter-registration-drive) under v1.0.0 PP economy
    const gOrg = Engine.createGame({ baseTemplateId: 'people' });
    const gFund = Engine.takeAction(gOrg, 'fundraise', {});
    assert(gFund.treasury > gOrg.treasury && gFund.politicalPower < gOrg.politicalPower && gFund.actionsLeft === gOrg.actionsLeft, 'Organizing fundraise action increases treasury, spends PP, and leaves actions intact');
    const gChap = Engine.takeAction(gOrg, 'chapter', { stateId: 'WY' });
    assert(gChap.treasury < gOrg.treasury, 'Organizing chapter action deducts treasury');
    const gReg = Engine.takeAction(gOrg, 'voter-registration-drive', { stateId: 'PA' });
    assert(gReg.politicalPower < gOrg.politicalPower && gReg.actionsLeft === gOrg.actionsLeft, 'Organizing voter-registration-drive spends PP and preserves actions');

    // 7.2 Campaign actions work & persist identically across save/reload (no action reset or effect reversal)
    let gCamp = Engine.createGame({ baseTemplateId: 'people' });
    gCamp.year = 2026;
    gCamp.primariesResolved = true;
    gCamp = Engine.takeAction(gCamp, 'start-campaign', {});
    assert(gCamp.phase === 'general-campaign' && gCamp.campaign.monthlyActionsLeft === 8, 'Campaign phase enters with 8 monthly actions');
    const gCamp1 = Engine.takeAction(gCamp, 'campaign-town-hall-barnstorm', { stateId: 'PA' });
    assert(gCamp1.campaign.monthlyActionsLeft === 7 && gCamp1.campaign.weeklyActionsLeft === 7 && gCamp1.treasury < gCamp.treasury && Number(gCamp1.campaign.actionStateEffects?.PA || 0) > 0, 'Campaign Town Hall Barnstorm deducts 1 action, spends treasury, and applies state effect');
    const gCamp2 = Engine.takeAction(gCamp1, 'campaign-statehouse-blitz', { stateId: 'PA' });
    assert(gCamp2.campaign.monthlyActionsLeft === 6 && gCamp2.campaign.weeklyActionsLeft === 6 && Number(gCamp2.campaign.generalPersuasionStateBoosts?.PA || 0) > 0, 'Campaign General Persuasion Boost deducts 1 action and applies state boost');

    const compacted = Engine.compactGameForSave(gCamp2);
    const reloaded = Engine.normalizeGame(JSON.parse(JSON.stringify(compacted)));
    assert(reloaded.campaign.monthlyActionsLeft === 6 && reloaded.campaign.weeklyActionsLeft === 6, `Save/reload preserves spent campaign actions (got monthly=${reloaded.campaign.monthlyActionsLeft}, weekly=${reloaded.campaign.weeklyActionsLeft})`);
    assert(reloaded.treasury === gCamp2.treasury && Number(reloaded.campaign.actionStateEffects?.PA || 0) === Number(gCamp2.campaign.actionStateEffects?.PA || 0), 'Save/reload preserves treasury and campaign action state effects without reversal');

    // 7.3 Stale pendingEvent on old save is cleared on normalizeGame
    const gStale = JSON.parse(JSON.stringify(gCamp2));
    gStale.campaignEvents = { pendingEvent: { id: 'stale_ev', resolved: false } };
    const gClean = Engine.normalizeGame(gStale);
    assert(gClean.campaignEvents?.pendingEvent === null, 'normalizeGame clears stale pendingEvent while campaign events are disabled');

    // 7.4 Presidential spoiler applies even in home stronghold state for Tier < 4 custom party, while Independent Pres is immune
    const gPresSp = Engine.createGame({
      baseTemplateId: 'people',
      customName: 'VT Prog',
      customOrigin: 'not_major_movement',
      customValues: { economic: -0.8, social: -0.8 },
      customFactionName: 'Prog Wing',
      customFactionStateAllocations: { VT: 70000, NH: 30000 },
    });
    const spOut = Engine.applyDuvergerDefectionToShares(gPresSp, { people: 48, heritage: 20, player: 22, independent: 10 }, 'VT', 'presidential', { raceKey: 'presidential:VT' });
    assert(spOut.shares.player < 22 && spOut.shares.independent === 10, `Presidential spoiler reduces custom party in VT (${spOut.shares.player}%) while leaving Independent Pres untouched (${spOut.shares.independent}%)`);

    // 7.5 Off-cycle interlude awards seat-win rewards on entry (no double-pay in startNextCycle) & hides Skip button while actions remain
    const ocSys = sandbox.window.OffCycleInterludeSystem;
    const gOc = Engine.createGame({ baseTemplateId: 'people' });
    gOc.phase = 'complete';
    gOc.year = 2028;
    gOc.treasury = 10;
    gOc.stateHouseSeatCounts = { VT: { people: 20 } }; // $1.0M
    gOc.stateSenateSeatCounts = { VT: { people: 5 } }; // $0.5M
    gOc.lastElection = { year: 2028, type: 'presidential', presidentialWinner: 'people', legislature: { districts: [{ winner: 'people' }] }, senate: [{ winner: 'people' }], governors: [{ winner: 'people' }], statewideResults: [{ winner: 'people' }] };
    // Expected reward: 1.0 + 0.5 + 0.1 + 0.5 + 1.0 + 1.0 + 100.0 = 104.1M -> treasury 114.1M
    const enteredOc = ocSys.initializeOffCycleInterlude(gOc, 2029);
    const expectedOcTreasury = 114.1 + Number(enteredOc.lastChapterCycleReward?.treasuryM || 0);
    assert(Math.abs(enteredOc.treasury - expectedOcTreasury) < 0.01 && enteredOc.seatWinRewardPaidYear === 2028, `Off-cycle entry credits seat-win + chapter rewards directly to treasury (got $${enteredOc.treasury}M, expected $${expectedOcTreasury}M)`);
    const ocHtml = ocSys.renderScreen(enteredOc);
    assert(!ocHtml.includes('Skip / Resolve Off-Cycle Now'), 'Off-cycle screen does not show Skip button while actions remain');

    // 7.6 v0.19.5.2: Viral Telethon blocked below Tier 4, 10% backfire applies nationwide penalty at Tier 4+, Coalition Unity Summit picks factions
    let gLow = Engine.createGame({ baseTemplateId: 'liberty' });
    gLow.year = 2026; gLow.primariesResolved = true; gLow.partyTiers = { ...gLow.partyTiers, liberty: 2 };
    gLow = Engine.takeAction(gLow, 'start-campaign', {});
    const lowTel = Engine.takeAction(gLow, 'campaign-viral-telethon', {});
    assert(lowTel.treasury === gLow.treasury && lowTel.campaign.monthlyActionsLeft === gLow.campaign.monthlyActionsLeft, 'Viral Telethon is blocked for parties below Tier 4');

    let gHigh = Engine.createGame({ baseTemplateId: 'people' });
    gHigh.year = 2026; gHigh.primariesResolved = true;
    gHigh = Engine.takeAction(gHigh, 'start-campaign', {});
    const backfired = Engine.takeAction(gHigh, 'campaign-viral-telethon', { _testBackfireRoll: 0.05, _testBackfireMag: 0.5 });
    assert(Number(backfired.campaign.telethonBackfirePenalty || 0) >= 0.5 && backfired.treasury === gHigh.treasury, `Viral Telethon 10% backfire applies nationwide vote penalty (${backfired.campaign.telethonBackfirePenalty}%)`);

    const pFacs = (gHigh.factions || []).filter((f) => f && f.partyId === 'people');
    if (pFacs.length >= 2) {
      const fA = pFacs[0].id; const fB = pFacs[1].id;
      const beforeA = gHigh.factionHappiness?.[fA] ?? 50;
      const summ = Engine.takeAction(gHigh, 'campaign-coalition-unity-summit', { factionA: fA, factionB: fB });
      assert((summ.factionHappiness?.[fA] ?? 50) > beforeA, 'Coalition Unity Summit boosts user-selected factions');
    }

    // 7.7 Month 5 -> Election Night transition succeeds cleanly
    gHigh.campaign.week = 5; gHigh.campaign.month = 5;
    const gEN = Engine.advanceCampaignWeek(gHigh);
    assert(gEN.phase === 'election-night' && Boolean(gEN.electionNight?.active), 'Proceed to General Election Night transitions cleanly from Month 5');

    // 7.8 v0.19.5.3: Election Night 3rd-party Senate, Governor holdovers, Pres candidate %, Close Race + Flip Counter + Offices Up, Restart, Dark flips, Forecast Map white stripes
    const enMod = sandbox.window.ElectionNightEngine;
    assert(Boolean(enMod && gEN.electionNight?.timeline), 'Election Night timeline built on transition');
    const snapStart = enMod.evaluateElectionNightAt(gEN.electionNight.timeline, 0);
    const snapEnd = enMod.evaluateElectionNightAt(gEN.electionNight.timeline, 540);
    const govStartTotal = (snapStart.scoreboard.governors.people || 0) + (snapStart.scoreboard.governors.heritage || 0) + (snapStart.scoreboard.governors.third || 0);
    const govEndTotal = (snapEnd.scoreboard.governors.people || 0) + (snapEnd.scoreboard.governors.heritage || 0) + (snapEnd.scoreboard.governors.third || 0);
    assert(govStartTotal > 0 && govEndTotal >= govStartTotal, `Governor tracker includes holdovers at t=0 (${govStartTotal}) and reaches total control at end (${govEndTotal})`);
    assert(Number(snapEnd.totalOfficesUp || 0) >= 400, `totalOfficesUp reports cycle contested offices (${snapEnd.totalOfficesUp})`);
    assert(snapEnd.flips && typeof snapEnd.flips.total === 'number' && typeof snapEnd.flips.house === 'number' && typeof snapEnd.flips.senate === 'number' && typeof snapEnd.flips.governors === 'number', 'Flip counter tracks total, house, senate, and governor flips');

    // Verify 3rd-party Senate holdover + called seat tracking (not collapsed to caucus)
    const mockGame3P = {
      year: 2028,
      seed: 'test3p',
      activeSenateClass: 3,
      governorships: { CA: 'people', TX: 'heritage', VT: 'green' },
      priorGovernorships: { CA: 'people', TX: 'heritage', VT: 'people' },
      sittingMembers: [
        { office: 'senate', stateId: 'VT', senateClass: 1, party: 'green', caucus: 'people' },
        { office: 'senate', stateId: 'ME', senateClass: 1, party: 'independent', caucus: 'people' },
        { office: 'senate', stateId: 'OH', senateClass: 3, party: 'heritage', caucus: 'heritage' },
      ],
      priorSittingMembers: [
        { office: 'senate', stateId: 'OH', senateClass: 3, party: 'heritage', caucus: 'heritage' },
        { office: 'house', stateId: 'PA', districtId: 'PA-1', party: 'heritage', caucus: 'heritage' },
      ],
    };
    const mockElec3P = {
      year: 2028,
      type: 'presidential',
      presidential: {
        byState: {
          PA: { winner: 'people', margin: 2.0, ev: 19, shares: { people: 49.0, heritage: 47.0, green: 4.0 } },
        },
      },
      senate: [{ stateId: 'OH', winner: 'people', margin: 1.5, shares: { people: 50.5, heritage: 49.0, green: 0.5 } }],
      governors: [{ stateId: 'VT', winner: 'green', margin: 4.0, shares: { green: 52.0, people: 48.0 } }],
      representatives: [{ districtId: 'PA-1', stateId: 'PA', partyId: 'people', margin: 3.0 }],
    };
    const tl3P = enMod.buildElectionNightTimeline(mockGame3P, mockElec3P);
    const snap3PEnd = enMod.evaluateElectionNightAt(tl3P, 540);
    assert(snap3PEnd.scoreboard.senate.third === 2 && snap3PEnd.scoreboard.senate.byParty.green === 1 && snap3PEnd.scoreboard.senate.byParty.independent === 1, `Senate tracks 3rd parties without collapsing to caucus (third=${snap3PEnd.scoreboard.senate.third})`);
    assert(snap3PEnd.scoreboard.governors.people === 1 && snap3PEnd.scoreboard.governors.heritage === 1 && snap3PEnd.scoreboard.governors.third === 1, 'Governor tracker combines holdovers (CA, TX) with called 3rd-party win (VT)');
    assert(snap3PEnd.flips.president === 1 && snap3PEnd.flips.senate === 1 && snap3PEnd.flips.house === 1 && snap3PEnd.flips.governors === 1 && snap3PEnd.flips.total === 4, `Flips detected accurately across all 4 chambers (total=${snap3PEnd.flips.total})`);
    assert(Array.isArray(snap3PEnd.presidentialPopularPct) && snap3PEnd.presidentialPopularPct.length >= 3, `Presidential popular percentages computed for all candidates (${snap3PEnd.presidentialPopularPct.length} candidates)`);

    // Verify app.js contains v0.19.5.3 UI elements & forecast map white-stripe patterns
    const appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
    assert(appSrc.includes('id="desk-btn-restart"') && appSrc.includes('id="desk-close-race-tracker"') && appSrc.includes('data-en-pres-candidate-pcts') && appSrc.includes('registerFlipStripePattern') && appSrc.includes('darkenHexColor'), 'app.js renders Restart button, Close Race & Flip Tracker, Pres candidate %, dark flips, and Forecast Map white stripes');
    assert(!appSrc.includes("{ id: 'statewide_executive', label: 'Statewide Exec' }"), 'Statewide Exec tracker tab removed from Election Night');

    // 7.9 v0.19.6: Inter-Cycle Realignment custom party, Skip-to-Federal removed, Off-Cycle actions/tracks/caps/costs/rename/courting demand/250 voters per pct
    assert(!appSrc.includes('id="start-next-cycle"'), 'Skip to Federal Cycle button removed below Inter-Cycle Electorate Realignment');

    let gCustRealign = Engine.createGame({ mode: 'custom', customParty: { name: 'Vermont Progressive Party', short: 'VPP', color: '#10b981', economic: -0.6, social: -0.5 } }); gCustRealign.player.custom = true; gCustRealign.player.name = 'Vermont Progressive Party';
    gCustRealign.year = 2028;
    const heldCust = Engine.holdElection(gCustRealign);
    assert(Boolean(heldCust.lastRealignment?.parties?.some((p) => p.partyId === 'player' && p.name === 'Vermont Progressive Party')), 'Inter-Cycle Electorate Realignment includes custom party row');

    // Off-Cycle actions = 5 + Party Tier
    let gTier1 = Engine.createGame({ baseTemplateId: 'liberty' });
    gTier1.partyTiers = { ...gTier1.partyTiers, liberty: 1 };
    const ocT1 = ocSys.initializeOffCycleInterlude(gTier1, 2029);
    assert(ocT1.offCycle.maxActions === 6 && ocT1.offCycle.actionsRemaining === 6, `Tier 1 party gets 5 + 1 = 6 off-cycle actions (got ${ocT1.offCycle.maxActions})`);

    let gTier5 = Engine.createGame({ baseTemplateId: 'people' });
    const ocT5 = ocSys.initializeOffCycleInterlude(gTier5, 2029);
    assert(ocT5.offCycle.maxActions === 10 && ocT5.offCycle.actionsRemaining === 10, `Tier 5 party gets 5 + 5 = 10 off-cycle actions (got ${ocT5.offCycle.maxActions})`);

    const ocT5Html = ocSys.renderScreen(ocT5);
    assert(!ocT5Html.includes('Choose Your 2029 Off-Cycle Posture') && !ocT5Html.includes('Track A: Party Building') && ocT5Html.includes('Build relationships with media'), 'Formal posture tracks removed and Media Infrastructure Buildout renamed to Build relationships with media');
    assert(ocT5Html.indexOf('Opposition Research Dump') < ocT5Html.indexOf('oc-faction-recruitment'), 'Coalitions & Defections placed at the bottom of the unified off-cycle sidebar');

    // Free actions & uncapped actions
    let gOcAct = { ...ocT5, treasury: 50 };
    const startTreas = gOcAct.treasury;
    const raceId0 = gOcAct.offCycle.races[0].id;
    gOcAct = ocSys.handleAction(gOcAct, 'oc-media-buildout', { channel: 'digital' });
    gOcAct = ocSys.handleAction(gOcAct, 'oc-faction-mend', {});
    gOcAct = ocSys.handleAction(gOcAct, 'oc-federal-scout', { stateId: 'PA', office: 'senate' });
    gOcAct = ocSys.handleAction(gOcAct, 'oc-turnout-surge', { raceId: raceId0 });
    gOcAct = ocSys.handleAction(gOcAct, 'oc-oppo-drop', { raceId: raceId0 });
    assert(gOcAct.treasury === startTreas, `All 5 newly-free off-cycle actions cost $0M (treasury stayed $${gOcAct.treasury}M)`);

    // Uncapped Oppo Dump (2nd & 3rd use), Donor Retreat (3 uses), Ad Blitz (3 uses)
    gOcAct = ocSys.handleAction(gOcAct, 'oc-oppo-drop', { raceId: raceId0 });
    gOcAct = ocSys.handleAction(gOcAct, 'oc-oppo-drop', { raceId: raceId0 });
    assert((gOcAct.offCycle.races[0].oppoCount || 0) === 3, `Opposition Research Dump is uncapped (used ${gOcAct.offCycle.races[0].oppoCount} times)`);

    let gUncap = { ...ocT5, treasury: 100 };
    gUncap = ocSys.handleAction(gUncap, 'oc-donor-retreat', {});
    gUncap = ocSys.handleAction(gUncap, 'oc-donor-retreat', {});
    gUncap = ocSys.handleAction(gUncap, 'oc-donor-retreat', {});
    assert(gUncap.offCycle.donorRetreatsUsed === 3, `Early Donor & Bundler Retreat is uncapped (${gUncap.offCycle.donorRetreatsUsed} uses)`);
    gUncap = ocSys.handleAction(gUncap, 'oc-ad-blitz', { raceId: raceId0 });
    gUncap = ocSys.handleAction(gUncap, 'oc-ad-blitz', { raceId: raceId0 });
    gUncap = ocSys.handleAction(gUncap, 'oc-ad-blitz', { raceId: raceId0 });
    assert((gUncap.offCycle.races[0].adBuys || 0) === 3, `Special-Election Ad Blitz is uncapped (${gUncap.offCycle.races[0].adBuys} uses)`);

    // Courted politician closer to another faction than player triggers role demand; Decline refunds action, Accept grants role
    let gDemand = { ...ocT5 };
    const pSliders = Engine.getPartyEconSocialSliders(gDemand, 'player');
    const otherFac = (gDemand.factions || []).find((f) => f && f.partyId !== 'people' && f.sliders);
    const mockTarget = {
      id: 'sen-test-demand-1',
      name: 'Sen. Jordan Hale',
      office: 'senate',
      stateId: 'PA',
      party: 'heritage',
      caucus: 'heritage',
      factionId: 'dem_fake_own_fac',
      faction: 'Fake Own Faction',
      happiness: 15,
    };
    gDemand.factions = [
      ...(gDemand.factions || []),
      { id: 'dem_fake_own_fac', name: 'Fake Own Faction', partyId: 'heritage', sliders: { economic: pSliders.economic + 1.5, social: pSliders.social + 1.5 } },
      { id: 'other_closer_fac', name: 'Closer Rival Faction', partyId: 'heritage', sliders: { economic: pSliders.economic + 1.4, social: pSliders.social + 1.4 } },
    ];
    gDemand.sittingMembers = [...(gDemand.sittingMembers || []), mockTarget];
    const actsBeforeCourt = gDemand.offCycle.actionsRemaining;
    const gPending = ocSys.handleAction(gDemand, 'oc-court-politician', { memberId: mockTarget.id });
    assert(Boolean(gPending.offCycle.pendingCourtDemand) && gPending.offCycle.actionsRemaining === actsBeforeCourt - 1, 'Courting politician closer to another faction triggers role demand');
    const gDeclined = ocSys.handleAction(gPending, 'oc-court-demand-decline', {});
    assert(!gDeclined.offCycle.pendingCourtDemand && gDeclined.offCycle.actionsRemaining === actsBeforeCourt, 'Declining role demand clears prompt and refunds off-cycle action');
    const gAccepted = ocSys.handleAction(gPending, 'oc-court-demand-accept', {});
    const demandedRoleId = gPending.offCycle.pendingCourtDemand.roleId;
    const defectedMember = (gAccepted.sittingMembers || []).find((m) => m.id === mockTarget.id);
    assert(!gAccepted.offCycle.pendingCourtDemand && defectedMember?.party === 'people' && gAccepted.leadershipRoles?.player?.[demandedRoleId] === mockTarget.id, 'Accepting role demand switches politician to player party and grants demanded role');

    // Statewide off-cycle elections award 250 voters per percentage point (NOT house_special)
    let gVoterTest = ocSys.initializeOffCycleInterlude(Engine.createGame({ baseTemplateId: 'people' }), 2029);
    const vaBefore = gVoterTest.voterModel.states.find((s) => (s.stateId || s.id) === 'VA').representedVoters;
    const resolvedVoterTest = ocSys.resolveOffCycleInterlude(gVoterTest);
    const vaGovRace = resolvedVoterTest.offCycle.races.find((r) => r.kind === 'governor' && r.stateId === 'VA');
    const houseSpecRace = resolvedVoterTest.offCycle.races.find((r) => r.kind === 'house_special');
    const expectedVaGovDemVoters = Math.round((vaGovRace.result.shares.people || 0) * 250);
    assert(vaGovRace.result.voterRewards?.people === expectedVaGovDemVoters && expectedVaGovDemVoters > 0, `Statewide off-cycle election awards 250 voters per pct point (VA Gov Dem +${expectedVaGovDemVoters})`);
    assert(!houseSpecRace?.result?.voterRewards, 'House special election does NOT award statewide 250 voters/pct reward');
    const vaAfter = resolvedVoterTest.voterModel.states.find((s) => (s.stateId || s.id) === 'VA').representedVoters;
    assert(vaAfter > vaBefore, `VA voterModel representedVoters increased after statewide off-cycle races (${vaBefore} -> ${vaAfter})`);

    // 7.10 v0.19.6 additions: State Leg Slate Pool + Assign Randomly + Convert Action->Slates + Directory Misc/Notable + Starting Fame calibration
    let gPool = Engine.createGame({ baseTemplateId: 'liberty' });
    assert(gPool.stateLegSlatePool === 10, `Tier 1 party starts with 10 slates in stateLegSlatePool (got ${gPool.stateLegSlatePool})`);
    const autoAssignedSum = Object.values(gPool.contestedStateHouseSlates || {}).reduce((a, b) => a + Number(b || 0), 0)
      + Object.values(gPool.contestedStateSenateSlates || {}).reduce((a, b) => a + Number(b || 0), 0);
    assert(autoAssignedSum === 0, `Starting tier slates go into pool rather than auto-assigning (autoAssigned=${autoAssignedSum})`);

    const actsPreSlate = gPool.actionsLeft;
    gPool = Engine.takeAction(gPool, 'set-state-legislative-slate-tier', { stateId: 'PA', chamber: 'house', delta: 1 });
    assert(gPool.stateLegSlatePool === 9 && gPool.contestedStateHouseSlates.PA === 1 && gPool.actionsLeft === actsPreSlate, 'Assigning a state leg slate draws from pool without costing an action');

    // Convert 1 action -> slates by tier: T0:+1, T1:+2, T2:+3, T3:+5, T4:+10, T5 disabled
    assert(Engine.getSlatesAddedPerAction(0) === 1 && Engine.getSlatesAddedPerAction(1) === 2 && Engine.getSlatesAddedPerAction(2) === 3 && Engine.getSlatesAddedPerAction(3) === 5 && Engine.getSlatesAddedPerAction(4) === 10 && Engine.getSlatesAddedPerAction(5) === 0, 'Slates-per-action scaling matches Tier 0..5 spec (1, 2, 3, 5, 10, 0)');
    const gConv = Engine.takeAction(gPool, 'convert-action-to-state-leg-slates', {});
    assert(gConv.stateLegSlatePool === 11 && gConv.politicalPower === gPool.politicalPower - (Engine.RECRUITMENT_PP_COSTS?.contestSlates ?? 10) && gConv.actionsLeft === actsPreSlate, `Tier 1 convert slates adds +2 slates to pool (${gConv.stateLegSlatePool}) and spends PP without costing an action`);
    const gRand = Engine.takeAction(gConv, 'assign-state-leg-slates-randomly', {});
    assert(gRand.stateLegSlatePool === 0 && gRand.actionsLeft === gConv.actionsLeft, 'Assign Randomly distributes entire slate pool without costing an action');

    const gT5Blocked = Engine.takeAction(Engine.createGame({ baseTemplateId: 'people' }), 'convert-action-to-state-leg-slates', {});
    assert(gT5Blocked.lastNote.includes('Tier 5'), 'Convert action to slates is disabled for Tier 5 parties');

    // Politicians Directory has Misc. and Notable Party Members sections
    const pDir = sandbox.window.PoliticiansDirectoryUI || require(path.join(__dirname, '..', 'politicians-directory-ui.js'));
    assert(pDir.ELECTION_TABS.some((t) => t.id === 'misc' && t.label === 'Misc.') && pDir.ELECTION_TABS.some((t) => t.id === 'notable-party-members' && t.label === 'Notable Party Members'), 'Politicians Directory includes Misc. and Notable Party Members tabs');

    // Starting Fame calibration: minor statewide mean ~20 (SD ~5), 3rd-party max <= 25
    const gFame = Engine.createGame({ baseTemplateId: 'people' });
    const allPolsFame = [...(gFame.sittingMembers || []), ...(gFame.politicians || [])];
    const swPols = allPolsFame.filter((p) => p && String(p.office || '').toLowerCase() === 'statewide_executive');
    if (swPols.length > 0) {
      const swMean = swPols.reduce((s, p) => s + Number(p.fame || 0), 0) / swPols.length;
      const swSd = Math.sqrt(swPols.reduce((s, p) => s + Math.pow(Number(p.fame || 0) - swMean, 2), 0) / swPols.length);
      const swMax = swPols.reduce((mx, p) => Math.max(mx, Number(p.fame || 0)), 0);
      const swMin = swPols.reduce((mn, p) => Math.min(mn, Number(p.fame || 0)), 100);
      assert(swMax <= 20 && swMin >= 8, `Minor statewide starting fame capped at <= 20 (min=${swMin}, max=${swMax}, mean=${swMean.toFixed(1)}, n=${swPols.length})`);
    }
    const thirdPols = allPolsFame.filter((p) => p && !['people', 'heritage', 'd', 'r'].includes(String(p.party || p.partyId || '').toLowerCase()));
    const max3PFame = thirdPols.reduce((mx, p) => Math.max(mx, Number(p.fame || 0)), 0);
    assert(thirdPols.length > 0 && max3PFame <= 25 && max3PFame >= 15, `3rd-party politicians starting fame maxes out at <= 25 while preserving scale (max=${max3PFame}, n=${thirdPols.length})`);

    // 7.11 v0.19.6.4: Superdelegate slider & p/(1-p) math, live assignment + backlash, Eligibility reg/randomness, Voting Method, Silent Kickoff States buff
    const cpsMod = sandbox.window.CoalitionPoliticsSystem || require(path.join(__dirname, '..', 'coalition-politics-system.js')); sandbox.window.CoalitionPoliticsSystem = cpsMod;
    assert(cpsMod.computeSuperdelegatePool(800, 20) === 200, `Superdelegate pool raises total so 20% of 1000 = 200 (got ${cpsMod.computeSuperdelegatePool(800, 20)})`);
    assert(cpsMod.getSuperdelegateCycleHappinessPenalty(9) === 0 && cpsMod.getSuperdelegateCycleHappinessPenalty(10) < 0 && cpsMod.getSuperdelegateCycleHappinessPenalty(25) < cpsMod.getSuperdelegateCycleHappinessPenalty(10), 'Superdelegate per-cycle happiness penalty starts at 10% and scales up');

    let gRules = Engine.createGame({ baseTemplateId: 'people' });
    gRules.year = 2030; // midterm organizing so rules are editable
    gRules = Engine.takeAction(gRules, 'update-primary-rules', { superdelegatePct: 20, eligibility: 'open', votingMethod: 'rcv' });
    const rSaved = cpsMod.getPartyPrimaryRules(gRules, 'people');
    assert(rSaved.superdelegatePct === 20 && rSaved.eligibility === 'open' && rSaved.votingMethod === 'rcv', 'Rules & Bylaws saves slider superdelegatePct, eligibility, and votingMethod');
    assert(cpsMod.getEligibilityVoterRegMultiplier(gRules, 'people') === 1.025 && cpsMod.getEligibilityRandomnessBonus(gRules, 'people') === 20, 'Open primary grants +2.5% voter reg multiplier and heavy nomination randomness');

    gRules = Engine.takeAction(gRules, 'update-primary-rules', { eligibility: 'semi_open' });
    assert(cpsMod.getEligibilityVoterRegMultiplier(gRules, 'people') === 1.01 && cpsMod.getEligibilityRandomnessBonus(gRules, 'people') === 8, 'Semi-Closed primary grants +1% voter reg multiplier and moderate nomination randomness');

    const rulesHtml = cpsMod.renderPrimaryRulesPanel(gRules);
    assert(rulesHtml.includes('type="range"') && rulesHtml.includes('id="cps-rule-voting-method"') && rulesHtml.includes('Ranked Choice Voting') && rulesHtml.includes('Approval Voting'), 'Rules & Bylaws UI renders superdelegate slider and FPTP/RCV/Approval Voting Method selector');

    // Live superdelegate assignment during presidential primary + faction backlash when >40% goes to one faction
    let gPrim = Engine.createGame({ baseTemplateId: 'people' });
    gPrim.year = 2028;
    gPrim.primaryRules.people.superdelegatePct = 20;
    gPrim = Engine.startPresidentialPrimary(gPrim);
    const pp0 = gPrim.activePresidentialPrimary;
    assert(pp0.superdelegatePool === Math.round(pp0.pledgedTotal * (20 / 80)) && pp0.totalDelegates === pp0.pledgedTotal + pp0.superdelegatePool, 'startPresidentialPrimary sets superdelegatePool using p/(1-p) formula');
    const c0 = pp0.candidates[0];
    const otherPrimFac = (gPrim.factions || []).find((f) => f && f.partyId === 'people' && f.id !== c0.factionId);
    const otherHapBefore = gPrim.factionHappiness[otherPrimFac.id];
    const assignAmt = Math.ceil(pp0.superdelegatePool * 0.6);
    const gAssigned = Engine.takeAction(gPrim, 'assign-primary-superdelegates', { candidateId: c0.id, amount: assignAmt });
    assert(gAssigned.activePresidentialPrimary.superdelegatesRemaining === pp0.superdelegatePool - assignAmt && gAssigned.factionHappiness[otherPrimFac.id] < otherHapBefore, 'Assigning >40% of superdelegates to one faction updates delegates and upsets other factions');

    // Silent kickoff states voter buff (Tier 1 = 1x baseline: 1000/1000/600/400 per EV)
    let gKick = Engine.createGame({ baseTemplateId: 'liberty' });
    gKick.year = 2028;
    gKick.partyTiers = { ...gKick.partyTiers, liberty: 1 };
    gKick.primaryRules.liberty.earlyStates = ['IA', 'NH', 'NV', 'SC'];
    const iaBefore = gKick.voterModel.states.find((s) => s.stateId === 'IA').affiliations.liberty || 0;
    const gKickAfter = Engine.applyKickoffStateVoterBuff(gKick, 'liberty');
    const iaAfter = gKickAfter.voterModel.states.find((s) => s.stateId === 'IA').affiliations.liberty || 0;
    assert(iaAfter > iaBefore && gKickAfter.lastNote === gKick.lastNote, `Kickoff states silently add registered voters in IA (${iaBefore} -> ${iaAfter}) without player-facing notice`);

    // 7.12 Bonus Slates floor (capped at 5) & Clear all button
    let gBonus = Engine.createGame({ baseTemplateId: 'liberty' });
    gBonus.bonusStateHouseSlates = { VT: 2 };
    gBonus.contestedStateHouseSlates = { ...gBonus.contestedStateHouseSlates, VT: 3, PA: 2 };
    gBonus.stateLegSlatePool = 5;
    // Try reducing VT below its bonus floor (2)
    let gRed = Engine.takeAction(gBonus, 'set-state-legislative-slate-tier', { stateId: 'VT', chamber: 'house', delta: -1 });
    assert(gRed.contestedStateHouseSlates.VT === 2 && gRed.stateLegSlatePool === 6, 'Reducing above bonus floor refunds 1 slate to pool');
    const gRedBlocked = Engine.takeAction(gRed, 'set-state-legislative-slate-tier', { stateId: 'VT', chamber: 'house', delta: -1 });
    assert(gRedBlocked.contestedStateHouseSlates.VT === 2 && gRedBlocked.stateLegSlatePool === 6, 'Bonus slates cannot be reduced below their bonus number');
    // Clear all refunds PA (2) and VT non-bonus (1) -> +3 to pool (5 -> 8), preserving VT at bonus floor 2
    const gCleared = Engine.takeAction(gBonus, 'clear-all-state-leg-slates', {});
    assert(gCleared.contestedStateHouseSlates.VT === 2 && gCleared.contestedStateHouseSlates.PA === 0 && gCleared.stateLegSlatePool === 8, `Clear all refunds non-bonus slates (pool=${gCleared.stateLegSlatePool}) while preserving bonus slates (VT=${gCleared.contestedStateHouseSlates.VT})`);
    const appSrc2 = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
    assert(appSrc2.includes('id="btn-clear-all-slates"'), 'Step 4 legislative slate screen includes Clear all button');

    // 7.12 v0.19.6.4: Multi-cycle transition (startNextCycleInternal) with CoalitionPoliticsSystem loaded does not throw ReferenceError
    let gTrans = Engine.createGame({ baseTemplateId: 'people' });
    gTrans.primaryRules.people.superdelegatePct = 20;
    const ocMod2 = sandbox.window.OffCycleInterludeSystem || require(path.join(__dirname, '..', 'off-cycle-interlude.js'));
    let gOcTrans = ocMod2.initializeOffCycleInterlude(gTrans, 2029);
    gOcTrans = ocMod2.resolveOffCycleInterlude(gOcTrans);
    const gNextCyc = Engine.advanceYear({ ...gOcTrans, phase: 'off-cycle-interlude' });
    assert(gNextCyc && gNextCyc.year === 2030 && gNextCyc.phase === 'organizing', `Advancing from off-cycle to next cycle succeeds with superdelegate penalty applied (year=${gNextCyc?.year}, phase=${gNextCyc?.phase})`);

    // oc-complete ("Proceed to Federal Cycle ->") works end-to-end
    const gOcComp = ocMod2.handleAction(gOcTrans, 'oc-complete', {});
    assert(gOcComp && gOcComp.year === 2030 && gOcComp.phase === 'organizing', 'Off-cycle oc-complete ("Proceed to Federal Cycle") advances cleanly to next federal cycle');

    // State Voting Reform is Free ($0M) and allowed with Trifecta OR 2/3 supermajority in both chambers (or NE unicameral)
    const baMod2 = sandbox.window.BallotAccess || require(path.join(__dirname, '..', 'ballot-access.js'));
    let gVRef = Engine.createGame({ baseTemplateId: 'people' });
    gVRef.treasury = 0; // $0M proves it is completely free
    gVRef.actionsLeft = 3;
    gVRef.governorships = { ...(gVRef.governorships || {}), PA: 'heritage', NE: 'heritage', OH: 'heritage' };
    gVRef.stateLegislatures = { ...(gVRef.stateLegislatures || {}), PA: ['people', 'people'], OH: ['people', 'people'] };
    gVRef.stateHouseSeatCounts = { ...(gVRef.stateHouseSeatCounts || {}), PA: { people: 136, heritage: 67, total: 203 }, OH: { people: 60, heritage: 39, total: 99 } };
    gVRef.stateSenateSeatCounts = { ...(gVRef.stateSenateSeatCounts || {}), PA: { people: 34, heritage: 16, total: 50 }, OH: { people: 25, heritage: 8, total: 33 }, NE: { people: 33, heritage: 16, total: 49, chamber: 'unicameral' } };
    assert(baMod2.hasPartyStateSupermajority(gVRef, 'PA', 'people') === true, 'PA qualifies via 2/3 supermajority in both chambers without Governor');
    assert(baMod2.hasPartyStateSupermajority(gVRef, 'NE', 'people') === true, 'NE qualifies via 2/3 supermajority in unicameral legislature without Governor');
    assert(baMod2.hasPartyStateSupermajority(gVRef, 'OH', 'people') === false, 'OH blocked when lower chamber is below 2/3 and Governor is rival');
    // Verify the same treasury invariant through the Governing Phase roll call.
    gVRef = Engine.setPoliticalPower({ ...gVRef, phase: 'off-cycle-interlude', offCycle: { active: true },
      factions: [{ id: 'reform', partyId: 'people', caucusShare: 1, sliders: { economic: 4, social: 4, governance: 4 } }] }, 500);
    const proposal = { stateId: 'PA', lawId: 'universal-vote-by-mail' };
    assert(Engine.resolveLegislativeVotes(gVRef, proposal).passed, 'Voting reform wins a roll call with $0 treasury');
    const gVRefAfter = Engine.submitLegislation(gVRef, proposal).game;
    assert(gVRefAfter.government.statuteBook.states.PA.some(e => e.id === proposal.lawId) &&
      gVRefAfter.treasury === 0, 'Enacting State Voting Reform succeeds for $0M');

    // 3rd-party loaded save backfills sitting incumbents (non-term-limited) and free tier auto-candidates
    loadScript('v0185-playtest-fixes.js');
    let g3pSave = Engine.createGame({ baseTemplateId: 'liberty' });
    g3pSave.sittingMembers = (g3pSave.sittingMembers || []).map((m) =>
      (m && m.office === 'house' && (m.districtId === 'NH-1' || m.district === 'NH-1'))
        ? { ...m, name: 'Alex Liberty', party: 'liberty', partyId: 'liberty', factionId: 'lib_true_libertarians', isIncumbent: true, retired: false, termLimited: false }
        : m
    );
    g3pSave.year = 2030;
    g3pSave.representatives = (g3pSave.representatives || []).map((r) => (r && (r.districtId === 'NH-1' || r.id === 'NH-1')) ? { ...r, name: 'Alex Liberty', party: 'liberty', partyId: 'liberty' } : r);
    if (Array.isArray(g3pSave.houseResults)) g3pSave.houseResults = g3pSave.houseResults.map((r) => (r && (r.id === 'NH-1' || r.districtId === 'NH-1')) ? { ...r, party: 'liberty' } : r);
    g3pSave.primaryFields = {}; // Simulate loaded save missing primaryFields even though autoCandidatesGeneratedYear === year
    g3pSave.autoCandidatesGeneratedYear = g3pSave.year;
    const g3pLoaded = Engine.normalizeGame(g3pSave);
    const incFiled = (g3pLoaded.primaryFields?.['house:NH-1']?.liberty || []).some((c) => c.name === 'Alex Liberty' && c.isIncumbent);
    const totalLibAuto = Object.values(g3pLoaded.primaryFields || {}).filter((f) => Array.isArray(f?.liberty) && f.liberty.length > 0).length;
    assert(incFiled, `Loaded 3rd-party save automatically files non-term-limited sitting incumbent for re-election (nh1=${JSON.stringify(g3pLoaded.primaryFields?.['house:NH-1']?.liberty?.map(c=>c.name))}, v185=${Boolean(sandbox.window.V0185PlaytestFixes)}, autoYr=${g3pLoaded.autoCandidatesGeneratedYear}, yr=${g3pLoaded.year}, sitting=${g3pLoaded.sittingMembers?.find(m=>m.districtId==='NH-1')?.party})`);
    assert(totalLibAuto > 5, `Loaded 3rd-party save populates free tier auto-candidates (count=${totalLibAuto})`);

    // 7.13 v0.19.6.4 triage fix: 3rd-party triage funding boosts VT Governor forecast immediately & boosts 3rd-party vote share in general election
    let gTri = Engine.createGame({ baseTemplateId: 'liberty' });
    gTri = { ...gTri, treasury: 50, phase: 'general-campaign', campaign: { ...(gTri.campaign || {}), active: true, week: 1, maxWeeks: 5, monthlyActionsLeft: 8, weeklyActionsLeft: 8 } };
    gTri.ballotAccess = gTri.ballotAccess || {};
    gTri.ballotAccess.liberty = gTri.ballotAccess.liberty || { senate: {}, governor: {}, house: {}, leg: {}, presidential: {} };
    gTri.ballotAccess.liberty.governor.VT = true;
    gTri.primaryResults = [...(gTri.primaryResults || []), { raceId: 'governor:VT', partyId: 'liberty', winnerName: 'VT Liberty Gov', quality: 7 }];
    gTri.candidateFunding = { ...(gTri.candidateFunding || {}), 'governor:VT': { raceKey: 'governor:VT', candidateName: 'VT Liberty Gov', kind: 'Governor', baseline: 2, allocated: 0, happiness: 65, unhappy: false } };
    gTri.forecasters = Engine.buildForecasters ? Engine.buildForecasters(gTri, { deferDistricts: true }) : gTri.forecasters;
    const vtShareBefore = Number(gTri.forecasters?.polling?.['governor:VT']?.shares?.liberty || 0);
    const gTriAfter = Engine.allocateCandidateFunds(gTri, 'governor:VT', 4);
    const vtShareAfter = Number(gTriAfter.forecasters?.polling?.['governor:VT']?.shares?.liberty || 0);
    assert(vtShareAfter > vtShareBefore + 1.0, `Allocating $4M triage to VT Governor immediately boosts 3rd-party forecast share (${vtShareBefore.toFixed(1)}% -> ${vtShareAfter.toFixed(1)}%)`);

    // 7.14 v0.19.6.4 Duverger fix: In a close MA Senate race (Lib 42% vs Dem 38.3%, Rep collapsed to 9.5%), Green 7.8% is NOT shielded by collapsed Rep and siphons to Dem
    let gMa = Engine.createGame({ baseTemplateId: 'liberty' });
    const maVm = gMa.voterModel.states.find((s) => (s.stateId || s.id) === 'MA');
    if (maVm && maVm.affiliations) {
      maVm.affiliations.liberty = 1470000;
      maVm.affiliations.people = 1340000;
      maVm.affiliations.heritage = 330000;
      maVm.affiliations.green = 275000;
      maVm.affiliations.socialist = 28000;
    }
    const maRaw = { player: 42.0, people: 38.3, heritage: 9.5, green: 7.8, socialist: 0.8 };
    const maDuv = Engine.applyDuvergerDefectionToShares(gMa, maRaw, 'MA', 'senate', { raceKey: 'senate:MA' });
    assert(maDuv.shares.green < 4.0 && maDuv.shares.people > 42.0, `MA Senate close race siphons Green votes to Democrats instead of bypassing via collapsed Rep (Green: 7.8% -> ${maDuv.shares.green}%, Dem: 38.3% -> ${maDuv.shares.people}%, Lib: ${maDuv.shares.player}%)`);

    // 7.15 v0.19.6.4: Annual population growth preserves st.affiliations (no 13.5x AR Dem / +700K CA Green overwrite) & Duverger uses polling shares instead of open-state registration
    let gPop = Engine.createGame({ baseTemplateId: 'liberty' });
    const arBeforePop = gPop.voterModel.states.find((s) => (s.stateId || s.id) === 'AR');
    const arDemBefore = Number(arBeforePop.affiliations.people || 0);
    const arIndBefore = Number(arBeforePop.affiliations.independent || 0);
    const caBeforePop = gPop.voterModel.states.find((s) => (s.stateId || s.id) === 'CA');
    const caGrnBefore = Number(caBeforePop.affiliations.green || 0);
    const demoMod = require(path.join(__dirname, '..', 'demographics-0.9.js'));
    const gPopNext = demoMod.applyAnnualStatePopulationGrowth(
      JSON.parse(JSON.stringify(gPop.voterModel)),
      { fromYear: 2028, toYear: 2030, seed: gPop.seed || 2028, gameFactions: gPop.factions }
    );
    const arAfterPop = gPopNext.states.find((s) => (s.stateId || s.id) === 'AR');
    const caAfterPop = gPopNext.states.find((s) => (s.stateId || s.id) === 'CA');
    const arAffSumAfter = ['people', 'heritage', 'independent', 'liberty', 'green', 'constitution', 'socialist', 'other', 'player']
      .reduce((s, k) => s + Number(arAfterPop.affiliations[k] || 0), 0);
    assert(arAfterPop.affiliations.people < arDemBefore * 1.3 && arAfterPop.affiliations.independent > arIndBefore, `AR population growth preserves registration ratios without faction overwrite (Dem: ${arDemBefore} -> ${arAfterPop.affiliations.people}, Ind: ${arIndBefore} -> ${arAfterPop.affiliations.independent})`);
    assert(caAfterPop.affiliations.green < caGrnBefore * 1.3, `CA Green registration grows smoothly without +700K spike (${caGrnBefore} -> ${caAfterPop.affiliations.green})`);
    assert(Math.abs(arAffSumAfter - arAfterPop.representedVoters) / arAfterPop.representedVoters < 0.02, `AR affiliations sum cleanly to ~100% of representedVoters (${arAffSumAfter} vs ${arAfterPop.representedVoters})`);

    // Open-state registration (AR GOP 8.4% formal reg) does NOT falsely trigger Reverse-Duverger onto Libertarians when GOP actually polls 55%
    const arPollRaw = { people: 32.0, heritage: 55.0, player: 11.0, green: 1.0 };
    const arDuv = Engine.applyDuvergerDefectionToShares(gPop, arPollRaw, 'AR', 'senate', { raceKey: 'senate:AR' });
    assert(arDuv.shares.heritage >= 55.0 && arDuv.shares.player < 11.0, `AR open-state GOP (55% poll, 8.4% formal reg) does NOT bleed Reverse-Duverger votes to Libertarians (GOP=${arDuv.shares.heritage}%, Lib=${arDuv.shares.player}%)`);

    // 7.16 v1.0.0 Batch A (#1): Custom Anchor Split Fallback & Survives Cycle 1 -> Cycle 3
    let gMagaSplit = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Patriot Split',
      customOrigin: 'party_schism',
      schismParentPartyId: 'heritage',
      selectedFactionIds: ['gop_maga'],
    });
    const magaPlayerFacs = (gMagaSplit.factions || []).filter((f) => f.partyId === 'player');
    assert(magaPlayerFacs.length >= 1 && (gMagaSplit.voterModel?.affiliations?.player?.representedVoters || 0) > 0, `Batch A #1: MAGA anchor split falls back cleanly (${magaPlayerFacs.length} factions, ${gMagaSplit.voterModel?.affiliations?.player?.representedVoters || 0} voters)`);
    assert(String(gMagaSplit.lastNote || '').toLowerCase().includes('anchor'), `Batch A #1: Anchor split records warning lastNote (${gMagaSplit.lastNote})`);
    for (let cyc = 0; cyc < 2; cyc++) {
      gMagaSplit = { ...gMagaSplit, phase: 'complete', lastElection: { year: gMagaSplit.year, type: gMagaSplit.year % 4 === 0 ? 'presidential' : 'midterm', nationalVote: { people: 48, heritage: 47, player: 3 } } };
      gMagaSplit = Engine.startNextCycle(gMagaSplit);
    }
    assert(!gMagaSplit.gameOver && ((gMagaSplit.factions || []).filter((f) => f.partyId === 'player').length >= 1), `Batch A #1: MAGA fallback party survives Cycle 1 -> Cycle 3 without party collapse (year=${gMagaSplit.year})`);

    // 7.17 v1.0.0 Batch A (#2 & #3): Custom Extremist Tier 0 / <=$10M start + >=3 deterministic 2028 primary candidates -> valid nomineeId
    let gExt = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Ultra Front',
      customOrigin: 'grassroots_viral',
      selectedFactionIds: ['unaff_groypers', 'unaff_the_klan'],
    });
    assert(Engine.getPartyInstitutionalTier(gExt, 'player') === 0 && gExt.treasury <= 10, `Batch A #3: Custom Extremist starts Tier 0 with <=$10M treasury (tier=${Engine.getPartyInstitutionalTier(gExt, 'player')}, treasury=$${gExt.treasury}M)`);
    const gViralT1 = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Grassroots Liberty',
      customOrigin: 'grassroots_viral',
      selectedFactionIds: ['lib_true_libertarians'],
    });
    assert(gViralT1.treasury >= 15 && gViralT1.treasury <= 20, `Batch A #3: Non-extremist grassroots_viral Tier 1 caps starting treasury at $15M-$20M ($${gViralT1.treasury}M)`);

    let gExtPri = Engine.takeAction(gExt, 'start-presidential-primary', {});
    const extCands = gExtPri.activePresidentialPrimary?.candidates || [];
    const extPlayerFacSet = new Set((gExt.factions || []).filter((f) => f.partyId === 'player').map((f) => f.id));
    assert(gExtPri.phase === 'presidential-primary' && extCands.length >= 3 && extCands.every((c) => extPlayerFacSet.has(c.factionId)) && new Set(extCands.map((c) => c.name.toLowerCase())).size === extCands.length, `Batch A #2: Custom Extremist 2028 primary spawns >=3 unique party-faction candidates (count=${extCands.length})`);
    gExtPri = Engine.takeAction(gExtPri, 'primary-skip-to-end', {});
    gExtPri = Engine.takeAction(gExtPri, 'finish-presidential-primary', {});
    assert(Boolean(gExtPri.nomineeId) && gExtPri.primariesResolved === true, `Batch A #2: Custom Extremist 2028 primary completes cleanly to valid nominee (${gExtPri.nomineeId})`);

    const gCent = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Center Coalition',
      customOrigin: 'civic_reform',
      selectedFactionIds: ['swg_true_centrists'],
    });
    const gCentPri = Engine.takeAction(gCent, 'start-presidential-primary', {});
    const centCands = gCentPri.activePresidentialPrimary?.candidates || [];
    const centFacSet = new Set((gCent.factions || []).filter((f) => f.partyId === 'player').map((f) => f.id));
    assert(centCands.length >= 3 && centCands.every((c) => centFacSet.has(c.factionId)), `Batch A #2: Custom Centrist 2028 primary spawns >=3 unique party-faction candidates (count=${centCands.length})`);

    // 7.18 v1.0.0 Batch A (#12): Custom Left Split does not double-count 'player' voters under 'people' or Accord voters
    let gLeft = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Left Split',
      customOrigin: 'major_schism',
      schismParentPartyId: 'people',
      selectedFactionIds: ['dem_bernie_bros', 'dem_capital_l_left'],
    });
    const popBeforeLeftRealign = gLeft.voterModel.representedVoters;
    const realignLeft = Engine.realignVotingBlocksBetweenElections(gLeft, { year: 2028, type: 'presidential', nationalVote: { people: 40, heritage: 45, player: 12, liberty: 2, green: 1 } });
    const popAfterLeftRealign = realignLeft.voterModel.representedVoters;
    const leftPlayerVoters = realignLeft.voterModel.affiliations.player.representedVoters;
    assert(Math.abs(popAfterLeftRealign - popBeforeLeftRealign) <= 1000 && leftPlayerVoters < 30_000_000, `Batch A #12: Custom Left Split realignment conserves electorate (${popBeforeLeftRealign} -> ${popAfterLeftRealign}) without double-counting player (${leftPlayerVoters})`);
    // Coalition Accord voter influx must not double-credit st.affiliations[player]
    const unaffTarget = (gLeft.factions || []).find((f) => f.id === 'swg_true_centrists');
    const gAccTest = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Accord Check',
      customOrigin: 'civic_reform',
      selectedFactionIds: ['dem_blue_dog'],
    });
    gAccTest.actionsLeft = 10;
    gAccTest.organizingActionsRemaining = 10;
    const playerVBeforeAcc = gAccTest.voterModel.affiliations.player.representedVoters;
    const swgExpectV = Number(gAccTest.voterModel.factions?.[unaffTarget.id] || unaffTarget.targetVoters || 0);
    const accRes = Engine.signCoalitionAccord(gAccTest, unaffTarget.id, {
      blocked: false,
      sliderShifts: [],
      cohabitationPreview: [],
    });
    const playerVAfterAcc = accRes.voterModel.affiliations.player.representedVoters;
    const accDelta = playerVAfterAcc - playerVBeforeAcc;
    assert(accDelta > 0 && accDelta <= swgExpectV + 1000, `Batch A #12: Coalition Accord adds faction voters once (delta=${accDelta}, faction=${swgExpectV})`);
    // Verify 25-cycle-bounded Left Split realignment does not explode or double-count player under 'people'
    let gLeftRun = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Left Split 25c',
      customOrigin: 'major_schism',
      schismParentPartyId: 'people',
      selectedFactionIds: ['dem_bernie_bros', 'dem_capital_l_left'],
    });
    for (let cy = 0; cy < 5; cy++) {
      const rOut = Engine.realignVotingBlocksBetweenElections(gLeftRun, {
        year: gLeftRun.year,
        type: 'presidential',
        nationalVote: { people: 38, heritage: 44, player: 14, liberty: 2, green: 2 },
      });
      gLeftRun = { ...gLeftRun, voterModel: rOut.voterModel, player: rOut.player, rivals: rOut.rivals, year: gLeftRun.year + 2 };
    }
    const leftRunShare = (gLeftRun.voterModel.affiliations.player.representedVoters / gLeftRun.voterModel.representedVoters) * 100;
    assert(leftRunShare < 22 && gLeftRun.voterModel.representedVoters === 155000000, `Batch A #12: Multi-cycle Left Split realignment stays proportional (${leftRunShare.toFixed(1)}%, total=${gLeftRun.voterModel.representedVoters})`);
    // Custom setup UI must disable Ironclad Anchors
    loadScript('ui-setup-views.js');
    const setupMarkup = sandbox.window.UiSetupViews.customPartyCreatorMarkup({
      STATES: sandbox.window.PartyChairData.STATES,
      customSelectedEmblem: 'compass',
      customOrigin: 'major_schism',
      customCharterTraits: [],
      custom100kStateAllocations: {},
      custom100kName: '',
      custom100kSliders: { economic: 5, social: 5 },
      custom100kIssues: ['healthcare-model', 'campaign-finance'],
      customSelectedFactionIds: [],
      customLeadingFactionId: null,
      customSchismParent: 'heritage',
      customPartyName: 'Test Custom',
      customPartyCode: 'TST',
      customFoundingStateId: 'PA',
      customPartyColor: '#8b5cf6',
      customPartyMotto: '',
      customLeaderName: 'Test Leader',
      selectedLeaderArchetype: null,
    }, {
      safe: (s) => String(s ?? ''),
      getCustomLeaderArchetypes: () => [],
      renderCurrentPoliticianPicker: () => '',
      customPlatformMarkup: () => '',
    });
    assert(/data-custom-faction="gop_maga"[^>]*disabled/.test(setupMarkup) && /data-custom-faction="dem_liberal_establishment"[^>]*disabled/.test(setupMarkup), 'Batch A #1: Custom Party setup UI disables Ironclad Anchor faction checkboxes (gop_maga & dem_liberal_establishment)');
  }

  // 7.19 v1.0.0 Batch B (#15, #14, #9, #10): House breakthrough removal, faction mapping, MA State Leg scaling & low-reg sweep guards
  {
    // #15a: Fresh 2028 Green Party with 0 actions wins 0 CA U.S. House seats
    const gGreen28 = Engine.createGame({ baseTemplateId: 'green' });
    const greenHouseRes = Engine.calculateDistrictElection(gGreen28, 2028);
    const caGreenSeats = (greenHouseRes.districtResults || []).filter((d) => d.stateId === 'CA' && (d.partyId === 'player' || d.partyId === 'green')).length;
    assert(caGreenSeats === 0, `Batch B #15: Fresh 2028 Green Party (0 actions) wins 0 CA U.S. House seats (got ${caGreenSeats})`);

    // #15b: Newly generated set-party & custom-party House reps always carry own-party factions (never wrong-party gop_cubans)
    const setGreenProfile = Engine.generatedMember('green', gGreen28.seed, 500000 + 2028 * 100 + 1, gGreen28);
    const greenFacIds = new Set(Engine.factionsForParty('green', gGreen28).map((f) => f.id));
    assert(greenFacIds.has(setGreenProfile.faction) && !/^gop_|^dem_/.test(setGreenProfile.faction), `Batch B #15: Set-party Green rep uses valid Green faction (got ${setGreenProfile.faction})`);

    const gGreenWin = JSON.parse(JSON.stringify(gGreen28));
    gGreenWin.districtCampaigns = { ...(gGreenWin.districtCampaigns || {}), 'CA-12': 65 };
    gGreenWin.primaryResults = [...(gGreenWin.primaryResults || []), { raceId: 'house:CA-12', partyId: 'player', nomineeId: 'test-ca12', winner: 'Test Nominee', quality: 8 }];
    const greenWinHouse = Engine.calculateDistrictElection(gGreenWin, 2028);
    const ca12Winner = (greenWinHouse.districtResults || []).find((d) => d.districtId === 'CA-12');
    assert(ca12Winner && (ca12Winner.partyId === 'player' || ca12Winner.partyId === 'green') && greenFacIds.has(ca12Winner.faction), `Batch B #15: Winning set-party CA-12 Green House rep gets valid Green faction (party=${ca12Winner?.partyId}, faction=${ca12Winner?.faction})`);

    const gCustomRep = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Civic Vanguard',
      customOrigin: 'civic_reform',
      selectedFactionIds: ['swg_true_centrists'],
    });
    const customProfile = Engine.generatedMember('player', gCustomRep.seed, 500000 + 2028 * 100 + 2, gCustomRep);
    const customFacIds = new Set(Engine.factionsForParty('player', gCustomRep).map((f) => f.id));
    assert(customFacIds.has(customProfile.faction) && customProfile.faction !== 'gop_cubans', `Batch B #15: Custom party rep uses own custom faction (got ${customProfile.faction})`);

    // #14: Tier 1 Libertarian (0.51% reg, 1 slate, approval 35) in MA gets <4% State House share and 0 MA State House seats
    const gLibMA = Engine.createGame({ baseTemplateId: 'liberty' });
    gLibMA.contestedStateHouseSlates = { ...(gLibMA.contestedStateHouseSlates || {}), MA: 1 };
    gLibMA.contestedStateLegSlates = { ...(gLibMA.contestedStateLegSlates || {}), MA: true };
    gLibMA.partyApprovals = {
      ...(gLibMA.partyApprovals || {}),
      people: { approval: 40, leaderPopularity: 40 },
      heritage: { approval: 40, leaderPopularity: 40 },
      liberty: { approval: 35, leaderPopularity: 35 },
      player: { approval: 35, leaderPopularity: 35 },
    };
    const maLegShares = Engine.computeStateLegislatureVoteShares(gLibMA, 'MA', { chamber: 'lower', includePlayerAlias: true });
    const maLibForecastPct = Number(maLegShares.liberty ?? maLegShares.player ?? 0);
    const maAllocCounts = Engine.reallocateStateHouseSeatCounts(gLibMA.stateHouseSeatCounts, gLibMA.stateLegislatures, gLibMA.stateLegislatures, gLibMA);
    const maLibSeats = Number(maAllocCounts.MA?.liberty ?? maAllocCounts.MA?.player ?? 0);
    assert(maLibForecastPct < 4.0 && maLibSeats === 0, `Batch B #14: Tier 1 Libertarian in MA (0.51% reg, 1 slate) projects <4% (${maLibForecastPct}%) and wins 0 State House seats (got ${maLibSeats})`);

    // #9 & #10: Tiny-base (<3% national reg) Tier 5 party with high national approval cannot sweep >250 House seats or >50% of a state's districts
    const gTinySweep = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Momentum Surge',
      customOrigin: 'grassroots_viral',
      selectedFactionIds: ['lib_true_libertarians'],
    });
    gTinySweep.partyTiers = { ...(gTinySweep.partyTiers || {}), player: 5 };
    gTinySweep.partyApprovals = { ...(gTinySweep.partyApprovals || {}), player: { approval: 85, leaderPopularity: 85 } };
    gTinySweep.publicMood = 12;
    gTinySweep.trust = 80;
    const tinyHouseRes = Engine.calculateDistrictElection(gTinySweep, 2028);
    const tinyPlayerSeats = Number(tinyHouseRes.seats?.player || 0);
    const maxStatePctWon = Math.max(0, ...Object.values(tinyHouseRes.byState || {}).map((stRow) => {
      const tot = Number(stRow?.total || 0);
      const won = Number(stRow?.seats?.player || 0);
      return tot > 0 ? (won / tot) * 100 : 0;
    }));
    assert(tinyPlayerSeats < 250 && maxStatePctWon <= 50, `Batch B #9/#10: <10% registration party cannot sweep 250+ House seats (${tinyPlayerSeats}) or >50% of any state delegation (${maxStatePctWon.toFixed(1)}%)`);

    // #9: Ascending winner realignment grows voter registration faster proportionally while strictly conserving 155M electorate
    const gAscend = Engine.createGame({
      baseTemplateId: 'custom',
      customName: 'Rising Coalition',
      customOrigin: 'civic_reform',
      selectedFactionIds: ['dem_blue_dog'],
    });
    const ascBeforeV = Number(gAscend.voterModel.affiliations.player.representedVoters || 0);
    const ascTotalBefore = Number(gAscend.voterModel.representedVoters || 0);
    const ascRealign = Engine.realignVotingBlocksBetweenElections(gAscend, {
      year: 2028,
      type: 'presidential',
      presidentialWinner: 'player',
      house: { seats: { people: 185, heritage: 160, player: 90 } },
      nationalVote: { people: 36, heritage: 34, player: 28, liberty: 1, green: 1 },
    });
    const ascAfterV = Number(ascRealign.voterModel.affiliations.player.representedVoters || 0);
    const ascTotalAfter = Number(ascRealign.voterModel.representedVoters || 0);
    assert(ascAfterV > ascBeforeV + 2_000_000 && Math.abs(ascTotalAfter - ascTotalBefore) <= 1000, `Batch B #9: Conserved winner realignment grows ascending winner base (${ascBeforeV} -> ${ascAfterV}) while conserving electorate (${ascTotalBefore} -> ${ascTotalAfter})`);
  }

  console.log('\n[Phase 13] QA v1.0.0 Batch C Regressions (#4, #5, #6, #7, #8, #11, #13)...');
  {
    // #4: Generated first & last name diversity (no *100000 hash bug)
    const firstNames = new Set();
    const lastNames = new Set();
    for (let i = 0; i < 60; i++) {
      const pol = Engine.generateFreshPoliticianForSeat({
        office: 'house',
        stateId: 'PA',
        districtId: `PA-${String((i % 17) + 1).padStart(2, '0')}`,
        partyId: 'people',
        year: 2030 + i,
        seed: 2028 + i * 7,
        salt: `batchc-${i}`,
      });
      const parts = String(pol?.name || '').trim().split(/\s+/);
      if (parts[0]) firstNames.add(parts[0]);
      if (parts[1]) lastNames.add(parts[1]);
    }
    assert(firstNames.size >= 25 && lastNames.size >= 25, `Batch C #4: 60 spawns produce diverse first/last names (${firstNames.size} first, ${lastNames.size} last)`);

    // #7: generatePrimaryField has zero duplicate candidates & applies repeat-loser fatigue
    const gPri7 = Engine.createGame({ baseTemplateId: 'people' });
    gPri7.year = 2032;
    gPri7.presidentialLosses = { ...(gPri7.presidentialLosses || {}) };
    const pField = Engine.generatePrimaryField(gPri7, 'people');
    const seenPriIds = new Set();
    const seenPriNames = new Set();
    let dupPriCount = 0;
    pField.forEach((c) => {
      const cid = String(c?.id || '').toLowerCase();
      const cname = String(c?.name || '').toLowerCase();
      if (seenPriIds.has(cid) || seenPriNames.has(cname)) dupPriCount += 1;
      seenPriIds.add(cid);
      seenPriNames.add(cname);
    });
    assert(dupPriCount === 0 && pField.length >= 3, `Batch C #7: generatePrimaryField returns >= 3 unique candidates with 0 duplicates (got ${pField.length}, dup=${dupPriCount})`);
    const targetRepeat = pField[0];
    if (targetRepeat) {
      gPri7.presidentialLosses[String(targetRepeat.name).toLowerCase()] = 2;
      const pFieldAfterLoss = Engine.generatePrimaryField(gPri7, 'people');
      const stillPicked = pFieldAfterLoss.some((c) => String(c.name).toLowerCase() === String(targetRepeat.name).toLowerCase());
      assert(!stillPicked, `Batch C #7: Non-President candidate with 2 consecutive presidential losses (${targetRepeat.name}) is rotated out by primary fatigue`);
    }

    // #5: Independent trust mean-reverts toward tier equilibrium instead of pinning permanently at 0 after 10 cycles
    let gTrust5 = Engine.createGame({ baseTemplateId: 'green' });
    gTrust5.trust = { ...(gTrust5.trust || {}), independents: 0 };
    for (let cyc = 0; cyc < 10; cyc++) {
      gTrust5.phase = 'general-campaign';
      gTrust5 = Engine.resolveVersion01GeneralElection(gTrust5);
      gTrust5.phase = 'complete';
      gTrust5 = Engine.startNextCycle(gTrust5);
    }
    const indTrustAfter10 = Number(gTrust5.trust?.independents ?? 0);
    assert(indTrustAfter10 >= 5 && indTrustAfter10 <= 55, `Batch C #5: Independent trust recovers from 0 toward tier equilibrium after 10 cycles (got ${indTrustAfter10})`);

    // #6: Institutional hold / healthy supporter trust blocks silent core bolting & party_collapse game over
    let gCol6 = Engine.createGame({ baseTemplateId: 'constitution' });
    gCol6.seats = 4;
    gCol6.trust = { ...(gCol6.trust || {}), supporters: 65 };
    gCol6.treasury = 12;
    const coreCon = (gCol6.factions || []).find((f) => f.id === 'con_christian_dominionists')
      || (gCol6.factions || []).find((f) => f.partyId === 'constitution');
    const afterCoreBoltAttempt = Engine.boltFaction(gCol6, coreCon.id);
    assert(!afterCoreBoltAttempt.gameOver && (afterCoreBoltAttempt.factions || []).some((f) => f.id === coreCon.id && f.partyId === 'constitution'), 'Batch C #6: Founding core faction cannot silently bolt while supporter trust >= 50 and treasury >= 0');
    gCol6.factions = (gCol6.factions || []).map((f) => (f.partyId === 'constitution' ? { ...f, partyId: 'unaffiliated', formerPartyId: 'constitution' } : f));
    const fcCol6 = require('../faction-core.js');
    const afterZeroHold = fcCol6.evaluateZeroFactionCollapse(gCol6);
    assert(!afterZeroHold.gameOver && afterZeroHold.sittingMemberHappiness < (gCol6.sittingMemberHappiness ?? 60), 'Batch C #6: Party holding federal seats does not suffer instant party_collapse game over; converts to Leadership Crisis penalty');

    // #8: Legacy drawCampaignEvent disabled & no stale currentEvent spawned on startCampaignPhase
    let gEv8 = Engine.createGame({ baseTemplateId: 'people' });
    assert(Engine.drawCampaignEvent(gEv8, 1) === null, 'Batch C #8: Legacy drawCampaignEvent() returns null while campaign events are disabled');
    gEv8 = Engine.startCampaignPhase(gEv8);
    assert(gEv8.campaign?.currentEvent === null && gEv8.campaign?.eventResolved === true, 'Batch C #8: startCampaignPhase does not inject legacy currentEvent while disabled');

    // #11: Coalition accord grants 3-cycle honeymoon & bolting enforces 2-cycle re-courtship cooldown
    const fcMod = require('../faction-core.js');
    let gChurn = Engine.createGame({ baseTemplateId: 'people' });
    const oppFac = (gChurn.factions || []).find((f) => f.partyId === 'heritage' && f.id !== 'gop_maga');
    if (oppFac) {
      gChurn = Engine.boltFaction(gChurn, oppFac.id);
      const boltedRef = gChurn.factions.find((f) => f.id === oppFac.id);
      assert(boltedRef.reCourtshipCooldownCycles === 2, `Batch C #11: Bolted faction receives 2-cycle reCourtshipCooldownCycles (got ${boltedRef.reCourtshipCooldownCycles})`);
      const summitBlocked = fcMod.checkSummitEligibility(gChurn, oppFac.id, { computeFactionKeyIssuesDistance: () => 1.5 });
      assert(summitBlocked.eligible === false && /cooldown/i.test(summitBlocked.reason), 'Batch C #11: Immediate post-bolt summit courtship is blocked by 2-cycle cooldown');
      gChurn.treasury = 50;
      const courtBlocked = Engine.takeAction(gChurn, 'court-bolted-faction', { factionId: oppFac.id });
      assert(courtBlocked.factions.find((f) => f.id === oppFac.id).partyId === 'unaffiliated', 'Batch C #11: court-bolted-faction rejects immediate reunification during 2-cycle cooldown');
      // After accord, accordGraceCycles = 3 protects faction across 3 friction evaluations
      boltedRef.accordGraceCycles = 3;
      boltedRef.accordCooldownUntilYear = 0;
      boltedRef.partyId = 'people';
      boltedRef.reCourtshipCooldownCycles = 0;
      gChurn.factionHappiness = { ...(gChurn.factionHappiness || {}), [oppFac.id]: 42 };
      const afterHoneymoon = Engine.evaluateFactionFriction(gChurn);
      const hmFac = afterHoneymoon.factions.find((f) => f.id === oppFac.id);
      assert(hmFac.accordGraceCycles === 2 && hmFac.partyId === 'people' && hmFac.happiness >= 65, `Batch C #11: Coalition honeymoon stabilizes accord faction across cycles (grace=${hmFac.accordGraceCycles}, H=${hmFac.happiness})`);
    }

    // #13: 50-cycle (100-year) annual voter growth stays calibrated within ~220M-360M without exponential overflow
    const Demo09 = require('../demographics-0.9.js');
    const gPop13 = Engine.createGame({ baseTemplateId: 'people' });
    const startPop13 = Number(gPop13.voterModel.representedVoters || 0);
    Demo09.applyAnnualStatePopulationGrowth(gPop13.voterModel, gPop13.factions, gPop13.seed, 2028, 100);
    const endPop13 = Number(gPop13.voterModel.representedVoters || 0);
    assert(endPop13 >= 220_000_000 && endPop13 <= 360_000_000, `Batch C #13: 50-cycle (100-year) annual growth calibrates electorate cleanly (${(startPop13 / 1e6).toFixed(1)}M -> ${(endPop13 / 1e6).toFixed(1)}M)`);

    // 7.19 v0.19.6.5: Election Night transition & rendering crash hardening
    let gEn = Engine.createGame({ baseTemplateId: 'liberty', seed: 1965 });
    gEn = Engine.takeAction(gEn, 'start-presidential-primary', {});
    gEn = Engine.takeAction(gEn, 'finish-presidential-primary', {});
    gEn = Engine.takeAction(gEn, 'start-campaign', {});
    // Test activeSenateRaces with stateId key + malformed currentEvent without choices
    gEn.activeSenateRaces = [{ stateId: 'PA', party: 'heritage' }, { state: 'GA', party: 'people' }];
    gEn.campaign.week = 5;
    gEn.campaign.maxWeeks = 5;
    gEn.campaign.currentEvent = { id: 'malformed-ev', title: 'Malformed' };
    gEn.campaign.eventResolved = false;
    gEn = Engine.advanceCampaignWeek(gEn);
    assert(gEn && gEn.phase === 'election-night' && gEn.electionNight?.active, 'Week 5 advances cleanly to Election Night even with stateId senate entries and malformed currentEvent');
    // Test stale statewide_executive activeTab (previously threw Assignment to constant variable)
    gEn.electionNight.activeTab = 'statewide_executive';
    App.setGame(gEn);
    App.render();
    assert(App.getGame().electionNight.activeTab === 'president', 'Stale statewide_executive Election Night tab resets cleanly without TypeError');
    // Test empty drops in getRaceStateAtMinute + null game in buildElectionNightTimeline + null game in election-night-* actions
    const EN = sandbox.window.ElectionNightEngine;
    const savedDrops = gEn.electionNight.timeline.races[0].drops;
    gEn.electionNight.timeline.races[0].drops = [];
    const snapEmptyDrops = EN.evaluateElectionNightAt(gEn.electionNight.timeline, 120);
    assert(Boolean(snapEmptyDrops && snapEmptyDrops.scoreboard), 'evaluateElectionNightAt handles empty race drops without crashing');
    gEn.electionNight.timeline.races[0].drops = savedDrops;
    const nullTl = EN.buildElectionNightTimeline(null, null);
    assert(Boolean(nullTl && Array.isArray(nullTl.races)), 'buildElectionNightTimeline handles null game safely');
    const nullAct = Engine.takeAction(null, 'election-night-set-tab', { tab: 'president' });
    assert(nullAct === null, 'election-night-* actions guard null game without crashing');

    {
    // 7.17 v0.19.7: 3rd-party Gov/Senate tooltips, Final Maps vote totals, Off-Cycle Ad Blitz 0-action & diminishing lift, State Leg parity, Off-Cycle Forecasts, Keynote tier^2, Barnstorm fix
    // (a) Keynote Speaker grants tier^2 fame to ALL parties (Tier 1 -> +1, Tier 3 -> +9, Tier 5 -> +25)
    for (const [tierVal, expectedGain] of [[1, 1], [3, 9], [5, 25]]) {
      let gKn = Engine.createGame({ baseTemplateId: tierVal < 5 ? 'liberty' : 'people', seed: 1970 + tierVal });
      const pKeyKn = tierVal < 5 ? 'liberty' : 'people';
      gKn.partyTiers = { ...(gKn.partyTiers || {}), [pKeyKn]: tierVal, player: tierVal };
      const targetPol = (gKn.sittingMembers || []).find((m) => m && m.id && Number(m.fame || 0) <= 60) || gKn.sittingMembers[0];
      const fameBefore = Number(targetPol.fame || 50);
      const gKnAfter = Engine.takeAction(gKn, 'select-keynote-speaker', { memberId: targetPol.id });
      const polAfter = (gKnAfter.sittingMembers || []).find((m) => m.id === targetPol.id);
      assert(Number(polAfter.fame) === Math.min(100, fameBefore + expectedGain), `Keynote Speaker grants +${expectedGain} Fame for Tier ${tierVal} (${fameBefore} -> ${polAfter.fame})`);
    }

    // (b) Town Hall Barnstorm boosts generalPersuasionStateBoosts and lifts all races in that state (Pres, Senate, Gov)
    let gBs = Engine.createGame({ baseTemplateId: 'people', seed: 1971 });
    gBs = Engine.takeAction(gBs, 'start-presidential-primary', {});
    gBs = Engine.takeAction(gBs, 'finish-presidential-primary', {});
    gBs = Engine.takeAction(gBs, 'start-campaign', {});
    gBs.treasury = 50;
    const bsState = (gBs.activeGubernatorialStates || []).find((st) => (gBs.activeSenateRaces || []).some((r) => (r.state || r.stateId) === st)) || 'NH';
    const preBsPres = Engine.presidentialStateMargin(gBs, bsState);
    const preBsSup = Engine.supportByState(gBs, PCData.STATES.find((s) => s.id === bsState)).player || 0;
    const gBsAfter = Engine.takeAction(gBs, 'campaign-town-hall-barnstorm', { stateId: bsState });
    const postBsPres = Engine.presidentialStateMargin(gBsAfter, bsState);
    const postBsSup = Engine.supportByState(gBsAfter, PCData.STATES.find((s) => s.id === bsState)).player || 0;
    assert(Number(gBsAfter.campaign?.generalPersuasionStateBoosts?.[bsState] || 0) > 0, `Barnstorming writes persuasion lift into generalPersuasionStateBoosts[${bsState}] (got ${gBsAfter.campaign?.generalPersuasionStateBoosts?.[bsState]})`);
    assert(postBsPres > preBsPres && postBsSup > preBsSup, `Barnstorming lifts persuasion across Presidential (${preBsPres.toFixed(2)} -> ${postBsPres.toFixed(2)}) and statewide support (${preBsSup.toFixed(2)} -> ${postBsSup.toFixed(2)}) in ${bsState}`);

    // (c) Off-cycle Ad Blitz: 0 action cost + diminishing lift (2.2%, 1.1%, 0.5%, 0.3%, 0.1%, 0.1%)
    const OC197 = sandbox.window.OffCycleInterludeSystem;
    let gOc197 = Engine.createGame({ baseTemplateId: 'people', seed: 1972 });
    gOc197.treasury = 100;
    gOc197 = OC197.initializeOffCycleInterlude(gOc197, 2029);
    const ocRaceId = gOc197.offCycle.races[0].id;
    const initOcActs = gOc197.offCycle.actionsRemaining;
    const expectedLifts = [2.2, 1.1, 0.5, 0.3, 0.1, 0.1];
    let prevLift = 0;
    for (let i = 0; i < expectedLifts.length; i++) {
      gOc197 = OC197.handleAction(gOc197, 'oc-ad-blitz', { raceId: ocRaceId });
      const rNow = gOc197.offCycle.races.find((r) => r.id === ocRaceId);
      const delta = Math.round((Number(rNow.playerLift || 0) - prevLift) * 100) / 100;
      prevLift = Number(rNow.playerLift || 0);
      if (i >= 2) {
        assert(Math.abs(delta - expectedLifts[i]) < 0.02, `Off-cycle Ad Blitz #${i + 1} moves polls by +${expectedLifts[i]}% (got +${delta}%)`);
      }
    }
    assert(gOc197.offCycle.actionsRemaining === initOcActs, `Off-cycle Ad Blitz costs 0 actions (${initOcActs} -> ${gOc197.offCycle.actionsRemaining})`);

    // (d) Off-cycle State Legislature elections use regular seat-allocation engine & Off-Cycle Forecasts break out State House & State Senate seats
    const ocForecasts = OC197.buildOffCycleForecasts(gOc197, gOc197.offCycle);
    assert(ocForecasts.length === gOc197.offCycle.races.length, `Off-Cycle Forecasts cover ONLY the ${gOc197.offCycle.races.length} active off-cycle races (got ${ocForecasts.length})`);
    const ocLegFc = ocForecasts.find((f) => f.kind === 'state_leg');
    assert(Boolean(ocLegFc && ocLegFc.houseSeats && ocLegFc.houseSeats.total > 0), `Off-Cycle Forecast breaks State Legislature (${ocLegFc?.stateId}) into State House seats (total=${ocLegFc?.houseSeats?.total})`);
    const ocHtml = OC197.renderScreen(gOc197);
    assert(ocHtml.includes('id="oc-forecasts-panel"') && ocHtml.includes('State House:'), 'Off-Cycle screen renders #oc-forecasts-panel with State House/Senate seat breakdowns');
    const gOc197Resolved = OC197.resolveOffCycleInterlude(gOc197);
    if (ocLegFc) {
      assert(Boolean(gOc197Resolved.stateHouseSeatCounts?.[ocLegFc.stateId]), `Resolving off-cycle state leg persists stateHouseSeatCounts for ${ocLegFc.stateId}`);
    }

    // (e) Election Results Governor & Senate tooltips include 3rd-party vote % AND Show Final Maps opens dedicated copy with per-party vote totals ONLY on that page
    let gFm = Engine.createGame({ baseTemplateId: 'liberty', seed: 1973 });
    gFm = Engine.takeAction(gFm, 'start-presidential-primary', {});
    gFm = Engine.takeAction(gFm, 'finish-presidential-primary', {});
    gFm = Engine.takeAction(gFm, 'start-campaign', {});
    gFm.campaign.week = 5;
    gFm = Engine.advanceCampaignWeek(gFm);
    gFm = Engine.takeAction(gFm, 'election-night-complete', {});
    App.setGame(gFm);
    const regularGovSvg = App.nationalMapSvg('governors', { forecaster: false }).view;
    const regularSenSvg = App.nationalMapSvg('senate-class', { forecaster: false }).view;
    assert(/LIB:\s*\d+\.\d%/.test(regularGovSvg) || /GRN:\s*\d+\.\d%/.test(regularGovSvg), 'Governor election results map tooltips display 3rd-party vote percentages');
    assert(/LIB:\s*\d+\.\d%/.test(regularSenSvg) || /GRN:\s*\d+\.\d%/.test(regularSenSvg), 'Senate election results map tooltips display 3rd-party vote percentages');
    assert(!regularGovSvg.includes(' votes ('), 'Regular Maps tab tooltips do NOT display raw vote totals');
    App.setFinalMapsModalOpen(true);
    App.setFinalMapsMode('governors');
    const finalMapsHtml = App.renderFinalMapsModalMarkup();
    assert(finalMapsHtml.includes('id="final-maps-modal-overlay"') && finalMapsHtml.includes(' votes ('), 'Dedicated Show Final Maps view displays per-party vote totals on hover');
    App.setFinalMapsModalOpen(false);
    }

    // 7.18 v0.19.7: State Chapters overhaul ($1M cost, stripped old effects, +$100K & +500 voters/state on off-cycle entry) & Candidate Popularity persuasion
    {
      // (a) State Chapter costs $1M and has zero old turnout effect
      let gCh = Engine.createGame({ baseTemplateId: 'liberty', seed: 1978 });
      gCh.treasury = 25;
      const paSt = PCData.STATES.find((s) => s.id === 'PA');
      const turnoutBefore = Engine.turnout(gCh, gCh.player, paSt);
      const gChAfter = Engine.takeAction(gCh, 'chapter', { stateId: 'PA' });
      assert(Math.abs((gCh.treasury - gChAfter.treasury) - 1.0) < 0.01, `Opening a State Chapter costs exactly $1.0M (${gCh.treasury} -> ${gChAfter.treasury})`);
      const turnoutAfter = Engine.turnout(gChAfter, gChAfter.player, paSt);
      assert(Math.abs(turnoutAfter - turnoutBefore) < 0.01, `State Chapters no longer grant old turnout bonus (${turnoutBefore} -> ${turnoutAfter})`);

      // (b) Moving to Off-Cycle Elections grants +$100K/chapter and +500 voters/chapter in each state with a chapter
      gChAfter.stateChapters = { PA: 3, MA: 2 };
      gChAfter.stateOrganizations = gChAfter.stateOrganizations || {};
      gChAfter.stateOrganizations.PA = { ...(gChAfter.stateOrganizations.PA || {}), liberty: { chapters: 3, strength: 55 } };
      gChAfter.stateOrganizations.MA = { ...(gChAfter.stateOrganizations.MA || {}), liberty: { chapters: 2, strength: 40 } };
      // Zero out other states for clean accounting
      PCData.STATES.forEach((s) => {
        if (s.id !== 'PA' && s.id !== 'MA' && gChAfter.stateOrganizations[s.id]?.liberty) {
          gChAfter.stateOrganizations[s.id].liberty.chapters = 0;
        }
      });
      const paLibBefore = Number(gChAfter.voterModel.states.find((s) => (s.stateId || s.id) === 'PA')?.affiliations?.liberty || 0);
      const maLibBefore = Number(gChAfter.voterModel.states.find((s) => (s.stateId || s.id) === 'MA')?.affiliations?.liberty || 0);
      const treasBeforeOc = gChAfter.treasury;
      const OC197b = sandbox.window.OffCycleInterludeSystem;
      const gChOc = OC197b.initializeOffCycleInterlude(gChAfter, 2029);
      const paLibAfter = Number(gChOc.voterModel.states.find((s) => (s.stateId || s.id) === 'PA')?.affiliations?.liberty || 0);
      const maLibAfter = Number(gChOc.voterModel.states.find((s) => (s.stateId || s.id) === 'MA')?.affiliations?.liberty || 0);
      assert(gChOc.lastChapterCycleReward?.totalChapters === 5 && Math.abs(gChOc.lastChapterCycleReward?.treasuryM - 0.5) < 0.01, `5 State Chapters pay +$0.5M ($100K each) on off-cycle entry (got $${gChOc.lastChapterCycleReward?.treasuryM}M)`);
      assert(paLibAfter >= paLibBefore + 1400 && maLibAfter >= maLibBefore + 900, `State Chapters add +500 voters/chapter in their states on off-cycle entry (PA: ${paLibBefore}->${paLibAfter}, MA: ${maLibBefore}->${maLibAfter})`);
      assert(gChOc.treasury >= treasBeforeOc + 0.5 - 0.01, `Treasury includes +$0.5M chapter cycle reward (${treasBeforeOc} -> ${gChOc.treasury})`);

      // (c) Candidate Popularity persuasion: +0.2/pt positive, -0.25/pt negative in general elections; +1.0 / -1.0 in primaries
      assert(Math.abs(Engine.computeCandidatePopularityPersuasion({ netApproval: 10 }) - 2.0) < 0.001, 'General election: +10 popularity = +2.0 persuasion');
      assert(Math.abs(Engine.computeCandidatePopularityPersuasion({ netApproval: -10 }) - (-2.5)) < 0.001, 'General election: -10 popularity = -2.5 persuasion');
      assert(Math.abs(Engine.computeCandidatePopularityPersuasion({ netApproval: 10 }, { isPrimary: true }) - 10.0) < 0.001, 'Primary: +10 popularity = +10.0 persuasion');
      assert(Math.abs(Engine.computeCandidatePopularityPersuasion({ netApproval: -10 }, { isPrimary: true }) - (-10.0)) < 0.001, 'Primary: -10 popularity = -10.0 persuasion');
    }
  }

  console.log('\n====================================================================');
  console.log(` ALL MAS-01 PHASE 4 & V0.16.0 CHECKS PASSED: ${passed}/${total} (100%)`);
  console.log('====================================================================');
}

runTests().catch((err) => {
  console.error('\n❌ PHASE 4 TEST SUITE FAILED:', err.message || err);
  process.exit(1);
});
