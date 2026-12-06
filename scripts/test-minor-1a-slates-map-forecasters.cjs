/**
 * Verification Suite for minor-1a-slates-map-forecasters:
 * 1. State Legislature Slates Interactive US Map UI (6 gradients, left-click add, right-click remove w/ contextmenu prevented)
 * 2. 3rd-Party Forecaster Calibration (Tier 3/4 parity & 3rd-party incumbent seats across Senate/Gov/House/StateLeg)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function createMockDom() {
  const listeners = new Map(); // selectorOrKey -> [{ el, events }]
  let html = '';
  const appEl = {
    get innerHTML() { return html; },
    set innerHTML(v) { html = String(v || ''); },
    classList: { toggle: () => {}, add: () => {}, remove: () => {}, contains: () => false },
    addEventListener: () => {},
  };

  function makeInteractiveEl(dataset, id = null) {
    const evs = {};
    return {
      id,
      tagName: 'PATH',
      dataset,
      value: '',
      addEventListener: (type, fn) => {
        evs[type] = evs[type] || [];
        evs[type].push(fn);
      },
      trigger: (type, extra = {}) => {
        let prevented = false;
        let stopped = false;
        const evt = {
          type,
          button: type === 'contextmenu' ? 2 : 0,
          target: null,
          preventDefault: () => { prevented = true; },
          stopPropagation: () => { stopped = true; },
          ...extra,
        };
        (evs[type] || []).forEach((fn) => fn(evt));
        return { prevented, stopped };
      },
    };
  }

  function buildElsForSelector(selector) {
    if (selector === '[data-slate-map-state]') {
      const matches = [...html.matchAll(/<path[^>]*data-slate-map-state="([A-Z]{2})"[^>]*data-slate-level="(\d+)"[^>]*data-slate-total="(\d+)"[^>]*>/g)];
      return matches.map((m) => makeInteractiveEl({
        slateMapState: m[1],
        slateLevel: m[2],
        slateTotal: m[3],
      }));
    }
    if (selector === '[data-slate-filter]') {
      const matches = [...html.matchAll(/data-slate-filter="([^"]+)"/g)];
      return matches.map((m) => makeInteractiveEl({ slateFilter: m[1] }));
    }
    if (selector === '#state-leg-slates-map-wrap') {
      if (!html.includes('id="state-leg-slates-map-wrap"')) return null;
      return makeInteractiveEl({}, 'state-leg-slates-map-wrap');
    }
    return selector.startsWith('#') ? null : [];
  }

  let registry = {};
  const doc = {
    querySelector: (sel) => {
      if (sel === '#app') return appEl;
      if (sel === '#state-leg-slates-map-wrap') {
        if (!registry[sel]) registry[sel] = buildElsForSelector(sel);
        return registry[sel];
      }
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === '[data-slate-map-state]' || sel === '[data-slate-filter]') {
        registry[sel] = buildElsForSelector(sel);
        return registry[sel];
      }
      return [];
    },
    getElementById: (id) => (id === 'app' ? appEl : null),
    addEventListener: () => {},
    _resetRegistry: () => { registry = {}; },
    _getRegistry: () => registry,
  };
  return { appEl, doc };
}

function loadHarness() {
  const { appEl, doc } = createMockDom();
  const store = {};
  const sandbox = {
    window: {},
    document: doc,
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
      clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
    },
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
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
  };
  sandbox.window = sandbox;
  sandbox.window.document = doc;
  const ctx = vm.createContext(sandbox);
  const load = (rel) => {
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
    'redistricting-ballot-system.js',
    'voting-reforms-core.js',
    'trifecta-reforms-core.js',
    'voting-reform-map-adapter.js',
    'off-cycle-interlude.js',
    'election-night-engine.js',
    'political-power-income.js',
    'engine.js',
    'app.js',
  ].forEach(load);

  return { sandbox, appEl, doc };
}

(async () => {
  console.log('=== MINOR-1A: SLATES MAP UI & 3RD-PARTY FORECASTER CALIBRATION TESTS ===');
  const { sandbox, appEl, doc } = loadHarness();
  for (let i = 0; i < 60 && (!sandbox.window.PartyChairApp || !sandbox.window.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 40));
  }
  const E = sandbox.window.PartyChairEngine;
  const App = sandbox.window.PartyChairApp;
  assert(Boolean(E && App), 'Engine & App initialized');

  // --------------------------------------------------------------------------
  // 1. State Legislature Slates Interactive US Map UI
  // --------------------------------------------------------------------------
  {
    assert.strictEqual(App.STATE_SLATE_GRADIENTS.length, 6, 'Exactly 6 distinct slate gradient levels defined (0..5)');
    const fills = new Set(App.STATE_SLATE_GRADIENTS.map((g) => g.swatch));
    assert.strictEqual(fills.size, 6, 'All 6 gradient colors are distinct');

    let g = E.createGame({ baseTemplateId: 'green', seed: 2028 });
    g.phase = 'organizing';
    g.stateLegSlatePool = 10;
    g.contestedStateHouseSlates = { PA: 0, OH: 2, MI: 4, WI: 5 };
    g.contestedStateSenateSlates = { PA: 0, OH: 1, MI: 4, WI: 5 };
    g.bonusStateHouseSlates = { VT: 1 };
    g.contestedStateHouseSlates.VT = 1;
    g.screen = 'play';
    g.activeTab = 'actions';
    g.turnStep = 4;

    App.setGame(g);
    const markup = App.step4StateLegMarkup();
    assert(markup.includes('id="state-leg-slates-map-wrap"'), 'Slates page renders interactive map wrapper');
    assert(markup.includes('v111-slates-map-svg'), 'Slates page renders SVG US map');
    assert(!markup.includes('v165-chamber-grid'), 'Old card grid replaced with interactive US map');
    for (let lv = 0; lv <= 5; lv += 1) {
      assert(markup.includes(`id="slate-grad-${lv}"`), `SVG defines linearGradient slate-grad-${lv}`);
    }
    assert(markup.includes('data-slate-map-state="PA"') && markup.includes('data-slate-map-state="WI"'), 'US state paths rendered with slate map attributes');
    assert(markup.includes('data-slate-step="1"') && markup.includes('data-slate-step="-1"'), 'Inspector keeps quick +/- stepper buttons');

    // Verify full gradient mapping across all 6 levels in combined All mode
    const paInfo = App.computeSlateMapStateInfo(g, 'PA', 'all', null, false, 2028);
    const vtInfo = App.computeSlateMapStateInfo(g, 'VT', 'all', null, false, 2028);
    const ohInfo = App.computeSlateMapStateInfo(g, 'OH', 'all', null, false, 2028);
    const flTest = App.computeSlateMapStateInfo({ contestedStateHouseSlates: { FL: 3 }, contestedStateSenateSlates: { FL: 3 } }, 'FL', 'all', null, false, 2028);
    const miInfo = App.computeSlateMapStateInfo(g, 'MI', 'all', null, false, 2028);
    const wiInfo = App.computeSlateMapStateInfo(g, 'WI', 'all', null, false, 2028);
    assert.strictEqual(paInfo.level, 0, '0 slates -> Level 0 gradient');
    assert.strictEqual(vtInfo.level, 1, '1 slate -> Level 1 gradient');
    assert.strictEqual(ohInfo.level, 2, '3 slates -> Level 2 gradient');
    assert.strictEqual(flTest.level, 3, '6 slates -> Level 3 gradient');
    assert.strictEqual(miInfo.level, 4, '8 slates -> Level 4 gradient');
    assert.strictEqual(wiInfo.level, 5, '10 slates -> Level 5 gradient');

    // Drive full DOM render + left-click add & right-click remove + contextmenu prevention
    doc._resetRegistry();
    App.render();
    const wrapEl = doc._getRegistry()['#state-leg-slates-map-wrap'];
    assert(wrapEl, 'Map wrapper registered contextmenu guard');
    const wrapCtx = wrapEl.trigger('contextmenu');
    assert.strictEqual(wrapCtx.prevented, true, 'Map wrapper suppresses default right-click context menu');

    const mapEls = doc._getRegistry()['[data-slate-map-state]'];
    assert.strictEqual(mapEls.length, 50, 'Interactive slates map renders 50 state targets');
    const paEl = mapEls.find((e) => e.dataset.slateMapState === 'PA');
    assert(paEl, 'Found PA SVG path element');

    // Left-click PA (+1 House slate, Pool 10 -> 9)
    paEl.trigger('click');
    let afterLeft = App.getGame();
    assert.strictEqual(afterLeft.contestedStateHouseSlates.PA, 1, 'Left-click PA adds +1 House slate');
    assert.strictEqual(afterLeft.stateLegSlatePool, 9, 'Left-click PA deducts 1 slate from pool');

    // Second left-click on PA in All mode balances to Senate (+1 Senate slate, Pool 9 -> 8)
    const paEl2 = doc._getRegistry()['[data-slate-map-state]'].find((e) => e.dataset.slateMapState === 'PA');
    paEl2.trigger('click');
    afterLeft = App.getGame();
    assert.strictEqual(afterLeft.contestedStateSenateSlates.PA, 1, 'Second left-click PA in All mode balances +1 Senate slate');
    assert.strictEqual(afterLeft.stateLegSlatePool, 8, 'Pool decremented to 8');

    // Right-click PA suppresses contextmenu and removes Senate slate cleanly (Pool 8 -> 9)
    const paEl3 = doc._getRegistry()['[data-slate-map-state]'].find((e) => e.dataset.slateMapState === 'PA');
    const rcRes = paEl3.trigger('contextmenu');
    assert(rcRes.prevented && rcRes.stopped, 'Right-click on state prevents default context menu cleanly');
    const afterRight = App.getGame();
    assert.strictEqual(afterRight.contestedStateSenateSlates.PA, 0, 'Right-click PA removes 1 Senate slate');
    assert.strictEqual(afterRight.stateLegSlatePool, 9, 'Right-click refunds 1 slate back to pool');

    // Right-click VT must NOT drop below bonusStateHouseSlates.VT (1)
    const vtEl = doc._getRegistry()['[data-slate-map-state]'].find((e) => e.dataset.slateMapState === 'VT');
    vtEl.trigger('contextmenu');
    const afterBonusCheck = App.getGame();
    assert.strictEqual(afterBonusCheck.contestedStateHouseSlates.VT, 1, 'Right-click respects bonus slate minimum floor');
    assert.strictEqual(afterBonusCheck.stateLegSlatePool, 9, 'Blocked right-click does not inflate pool');

    // Empty pool check: left-click when pool === 0 cannot exceed pool
    const emptyPoolGame = { ...afterBonusCheck, stateLegSlatePool: 0 };
    App.setGame(emptyPoolGame);
    doc._resetRegistry();
    App.render();
    const ohElEmpty = doc._getRegistry()['[data-slate-map-state]'].find((e) => e.dataset.slateMapState === 'OH');
    ohElEmpty.trigger('click');
    assert.strictEqual(App.getGame().contestedStateHouseSlates.OH, 2, 'Left-click respects 0 pool limit');
    assert.strictEqual(App.getGame().stateLegSlatePool, 0, 'Pool stays non-negative');

    // Tier 5 major party right-click guard: must not add surge
    const majGame = E.createGame({ baseTemplateId: 'people', seed: 2028 });
    majGame.phase = 'organizing';
    const majRight = E.takeAction(majGame, 'set-state-legislative-slate-tier', { stateId: 'PA', chamber: 'house', delta: -1 });
    assert(!majRight.majorSlateSurges?.['PA:house'], 'Major party right-click (-1) does not erroneously trigger surge');

    console.log('  PASS [1]: Interactive State Legislature Slates US Map (6 gradients, left/right click, limits & contextmenu guard) verified.');
  }

  // --------------------------------------------------------------------------
  // 2. 3rd-Party Forecaster Calibration (Tier 3/4 + Incumbent Seats)
  // --------------------------------------------------------------------------
  {
    // 2A: Tier 3 & Tier 4 competitiveness vs pessimistic stale registration / cross-axis natLean
    const gT4 = E.createGame({ templateId: 'green', seed: 2028 });
    gT4.partyTiers = { ...(gT4.partyTiers || {}), green: 4 };
    gT4.nationalEnvironment = -14; // Hostile GOP wave in 2-party env
    const orSt = gT4.voterModel.states.find((s) => (s.stateId || s.id) === 'OR');
    const orTot = Object.entries(orSt.affiliations).filter(([k]) => k !== 'thirdParty').reduce((s, [, v]) => s + Number(v || 0), 0);
    // Green has 30% party reg + large 22% independent pool in OR, majors at 24% / 22%
    orSt.affiliations.green = Math.round(orTot * 0.30);
    orSt.affiliations.independent = Math.round(orTot * 0.22);
    orSt.affiliations.people = Math.round(orTot * 0.24);
    orSt.affiliations.heritage = Math.round(orTot * 0.22);
    gT4.ballotAccess.green.presidential.OR = true;
    gT4.ballotAccess.green.senate.OR = true;

    const evalT4 = E.evaluateRaceRatings(gT4, 'senate:OR', 1.0, -14);
    assert(
      evalT4.leader.party === 'green' && evalT4.consensus.includes('GRN'),
      `Tier 4 competitive Green projected leading with GRN rating despite -14 2-party natLean (leader=${evalT4.leader.party} ${evalT4.leader.share}%, rating=${evalT4.consensus})`
    );
    assert(
      evalT4.consensus.includes('Lean GRN') || evalT4.consensus.includes('Likely GRN') || evalT4.consensus.includes('Solid GRN'),
      `Tier 4 Green receives strong competitive rating "${evalT4.consensus}"`
    );

    // Tier 4 challenger check (22% reg, 28% Dem, 26% Rep -> stays >= 24% & flags isMultiPartyRace)
    orSt.affiliations.green = Math.round(orTot * 0.22);
    orSt.affiliations.people = Math.round(orTot * 0.28);
    orSt.affiliations.heritage = Math.round(orTot * 0.26);
    const evalT4Challenger = E.evaluateRaceRatings(gT4, 'senate:OR', 1.0, -14);
    assert(
      evalT4Challenger.shares.green >= 24 && evalT4Challenger.isMultiPartyRace === true,
      `Tier 4 Green challenger preserves real competitive share >= 24% (got ${evalT4Challenger.shares.green}%, rating=${evalT4Challenger.consensus})`
    );

    // Tier 3 strong state (24% reg, 37% Dem / 35% Rep -> genuine 3-way competitive / leading)
    const gT3 = E.createGame({ templateId: 'liberty', seed: 2028 });
    gT3.partyTiers = { ...(gT3.partyTiers || {}), liberty: 3 };
    const nhSt = gT3.voterModel.states.find((s) => (s.stateId || s.id) === 'NH');
    const nhTot = Object.entries(nhSt.affiliations).filter(([k]) => k !== 'thirdParty').reduce((s, [, v]) => s + Number(v || 0), 0);
    nhSt.affiliations.liberty = Math.round(nhTot * 0.26);
    nhSt.affiliations.independent = Math.round(nhTot * 0.22);
    nhSt.affiliations.people = Math.round(nhTot * 0.26);
    nhSt.affiliations.heritage = Math.round(nhTot * 0.24);
    gT3.ballotAccess.liberty.senate.NH = true;
    const evalT3 = E.evaluateRaceRatings(gT3, 'senate:NH', 0.0, 0);
    assert(
      evalT3.leader.party === 'liberty' && (evalT3.consensus.includes('Likely LIB') || evalT3.consensus.includes('Solid LIB') || evalT3.consensus.includes('Lean LIB')),
      `Tier 3 strong Libertarian earns un-capped competitive rating "${evalT3.consensus}" (share=${evalT3.shares.liberty}%)`
    );

    // 2B: 3rd-party incumbent seats (Senate, Governor, House, StateLeg)
    // Case i: Incumbent 3rd-party Senator (Libertarian holding NH Senate) vs non-incumbent baseline
    const gSenNoInc = E.createGame({ templateId: 'liberty', seed: 2028 });
    gSenNoInc.partyTiers = { ...(gSenNoInc.partyTiers || {}), liberty: 2 };
    const nhSenNoIncSt = gSenNoInc.voterModel.states.find((s) => (s.stateId || s.id) === 'NH');
    const nhSenTot = Object.entries(nhSenNoIncSt.affiliations).filter(([k]) => k !== 'thirdParty').reduce((s, [, v]) => s + Number(v || 0), 0);
    nhSenNoIncSt.affiliations.liberty = Math.round(nhSenTot * 0.21);
    nhSenNoIncSt.affiliations.people = Math.round(nhSenTot * 0.36);
    nhSenNoIncSt.affiliations.heritage = Math.round(nhSenTot * 0.35);
    gSenNoInc.ballotAccess.liberty.senate.NH = true;
    const senNoIncEval = E.evaluateRaceRatings(gSenNoInc, 'senate:NH', 1.0, 0);

    const gSenInc = E.createGame({ templateId: 'liberty', seed: 2028 });
    gSenInc.partyTiers = { ...(gSenInc.partyTiers || {}), liberty: 2 };
    gSenInc.activeSenateRaces = (gSenInc.activeSenateRaces || []).map((r) => (r.state === 'NH' ? { ...r, party: 'liberty', incumbentParty: 'liberty', incumbent: 'Rand Test' } : r));
    const nhSenSt = gSenInc.voterModel.states.find((s) => (s.stateId || s.id) === 'NH');
    nhSenSt.affiliations.liberty = Math.round(nhSenTot * 0.21);
    nhSenSt.affiliations.people = Math.round(nhSenTot * 0.36);
    nhSenSt.affiliations.heritage = Math.round(nhSenTot * 0.35);
    gSenInc.ballotAccess.liberty.senate.NH = true;
    const senIncEval = E.evaluateRaceRatings(gSenInc, 'senate:NH', 1.0, 0);
    assert(
      senIncEval.shares.liberty >= 30 && senIncEval.shares.liberty >= senNoIncEval.shares.liberty + 10 && /^(Toss-Up|Tilt |.*LIB)/.test(senIncEval.consensus),
      `Incumbent Libertarian Senator gets realistic boost over non-incumbent (inc=${senIncEval.shares.liberty}% "${senIncEval.consensus}" vs nonInc=${senNoIncEval.shares.liberty}% "${senNoIncEval.consensus}")`
    );

    // Case ii: Incumbent 3rd-party Governor (Green holding VT Governor at 20% base reg)
    const gGovInc = E.createGame({ templateId: 'green', seed: 2028 });
    gGovInc.partyTiers = { ...(gGovInc.partyTiers || {}), green: 3 };
    gGovInc.governorships = { ...(gGovInc.governorships || {}), VT: 'green' };
    const vtGovSt = gGovInc.voterModel.states.find((s) => (s.stateId || s.id) === 'VT');
    const vtGovTot = Object.entries(vtGovSt.affiliations).filter(([k]) => k !== 'thirdParty').reduce((s, [, v]) => s + Number(v || 0), 0);
    vtGovSt.affiliations.green = Math.round(vtGovTot * 0.21);
    vtGovSt.affiliations.people = Math.round(vtGovTot * 0.38);
    vtGovSt.affiliations.heritage = Math.round(vtGovTot * 0.33);
    gGovInc.ballotAccess.green.governor.VT = true;
    const govIncEval = E.evaluateRaceRatings(gGovInc, 'governor:VT', 2.0, 0);
    assert(
      govIncEval.shares.green >= 32 && govIncEval.consensus.includes('GRN'),
      `Incumbent Green Governor projected competitive/leading in VT (share=${govIncEval.shares.green}%, rating=${govIncEval.consensus})`
    );

    // Case iii: Incumbent 3rd-party U.S. House Representative (Green holding PA-7, where statewide reg is 19% GRN / 39% DEM / 34% REP)
    const gHouseInc = E.createGame({ templateId: 'green', seed: 2028 });
    gHouseInc.partyTiers = { ...(gHouseInc.partyTiers || {}), green: 3 };
    gHouseInc.representatives = (gHouseInc.representatives || []).map((r) => (r.districtId === 'PA-7' ? { ...r, partyId: 'green', party: 'green' } : r));
    const paHSt = gHouseInc.voterModel.states.find((s) => (s.stateId || s.id) === 'PA');
    const paHTot = Object.entries(paHSt.affiliations).filter(([k]) => k !== 'thirdParty').reduce((s, [, v]) => s + Number(v || 0), 0);
    paHSt.affiliations.green = Math.round(paHTot * 0.19);
    paHSt.affiliations.people = Math.round(paHTot * 0.39);
    paHSt.affiliations.heritage = Math.round(paHTot * 0.34);
    gHouseInc.ballotAccess.green.house['PA-7'] = true;
    const houseIncEval = E.evaluateRaceRatings(gHouseInc, 'house:PA-7', 1.0, 0);
    assert(
      houseIncEval.shares.green >= 32 && /^(Toss-Up|Tilt |.*GRN)/.test(houseIncEval.consensus),
      `Incumbent Green House Rep in PA-7 retains competitive forecast even from -20 reg gap (share=${houseIncEval.shares.green}%, rating=${houseIncEval.consensus})`
    );

    // Case iv: BuildForecasters updates reactively on Tier/Incumbent without stale cache
    paHSt.affiliations.green = Math.round(paHTot * 0.23);
    paHSt.affiliations.people = Math.round(paHTot * 0.35);
    paHSt.affiliations.heritage = Math.round(paHTot * 0.34);
    const fcBase = E.buildForecasters(gHouseInc);
    assert(fcBase.consensus['house:PA-7'].includes('GRN'), `buildForecasters projects GRN for incumbent PA-7 ("${fcBase.consensus['house:PA-7']}")`);

    // Case v: forecastersMarkup correctly tallies 3rd-party EVs (including IND & custom codes) into 3rd Party column, not Dem
    const gEvCheck = E.createGame({ baseTemplateId: 'people', seed: 2028 });
    gEvCheck.forecasters = E.buildForecasters(gEvCheck);
    gEvCheck.forecasters.sallow['presidential:VT'] = 'Solid IND';
    gEvCheck.forecasters.cooked['presidential:VT'] = 'Solid IND';
    gEvCheck.forecasters.inside['presidential:VT'] = 'Solid IND';
    gEvCheck.forecasters.consensus['presidential:VT'] = 'Solid IND';
    App.setGame(gEvCheck);
    const fcHtml = App.forecastersMarkup();
    assert(fcHtml.includes('3rd Party 3'), 'forecastersMarkup tallies Solid IND VT EVs into 3rd Party rather than Dem');

    console.log('  PASS [2]: 3rd-Party Forecaster calibration (Tier 3/4 + incumbent Senate/Gov/House/EV tally) verified.');
  }

  console.log('ALL MINOR-1A CHECKS PASSED!');
})();
