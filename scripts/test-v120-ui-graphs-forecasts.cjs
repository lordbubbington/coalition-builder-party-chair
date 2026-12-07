#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function createHarness() {
  const store = {};
  let html = '';
  let activeFocus = null;
  const inputsState = new Map(); // id -> { value, selectionStart, selectionEnd, selectionDirection, listeners }
  const docListeners = [];

  function makeInputMock(id, value, tagName = 'INPUT', type = 'text') {
    const existing = inputsState.get(id) || { selectionStart: String(value || '').length, selectionEnd: String(value || '').length, selectionDirection: 'none' };
    const evs = {};
    const obj = {
      id,
      tagName,
      type,
      value: String(value ?? ''),
      disabled: false,
      dataset: {},
      classList: { remove: () => {}, add: () => {}, toggle: () => {} },
      getAttribute: (k) => (k === 'id' ? id : null),
      get selectionStart() { return existing.selectionStart; },
      set selectionStart(v) { existing.selectionStart = v; },
      get selectionEnd() { return existing.selectionEnd; },
      set selectionEnd(v) { existing.selectionEnd = v; },
      get selectionDirection() { return existing.selectionDirection; },
      set selectionDirection(v) { existing.selectionDirection = v; },
      focus: () => { activeFocus = obj; },
      setSelectionRange: (s, e, d = 'none') => {
        existing.selectionStart = s;
        existing.selectionEnd = e;
        existing.selectionDirection = d;
        inputsState.set(id, existing);
      },
      addEventListener: (t, fn) => {
        evs[t] = evs[t] || [];
        evs[t].push(fn);
      },
      dispatchInput: (nextVal, caretPos) => {
        obj.value = nextVal;
        existing.selectionStart = caretPos;
        existing.selectionEnd = caretPos;
        inputsState.set(id, existing);
        activeFocus = obj;
        (evs.input || []).forEach((fn) => fn({ target: obj }));
      },
    };
    return obj;
  }

  let registry = {};
  const appEl = {
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v || '');
      registry = {};
      if (activeFocus) activeFocus = null; // Real browser clears activeElement when innerHTML replaces it!
    },
    classList: { toggle: () => {}, add: () => {}, remove: () => {}, contains: () => false },
    querySelectorAll: () => [],
    addEventListener: () => {},
  };

  function buildElementForSelector(selector) {
    if (selector === '#app') return appEl;
    if (selector === '#triage-search' || selector === '#state-search' || selector === '#pol-search-input') {
      const id = selector.slice(1);
      const re = new RegExp(`id="${id}"[^>]*value="([^"]*)"`, 'i');
      const reAlt = new RegExp(`value="([^"]*)"[^>]*id="${id}"`, 'i');
      const m = html.match(re) || html.match(reAlt);
      if (html.includes(`id="${id}"`)) {
        return makeInputMock(id, m ? m[1] : '');
      }
      return null;
    }
    if (selector === '#politicians-directory-panel') {
      if (!html.includes('id="politicians-directory-panel"')) return null;
      return {
        id: 'politicians-directory-panel',
        querySelector: (sub) => doc.querySelector(sub),
        querySelectorAll: (sub) => doc.querySelectorAll(sub),
      };
    }
    return null;
  }

  function buildListForSelector(selector) {
    if (selector === '[data-triage-sort]') {
      const m = [...html.matchAll(/data-triage-sort="([^"]+)"/g)];
      return m.map((x) => {
        const evs = {};
        return {
          dataset: { triageSort: x[1] },
          addEventListener: (t, fn) => { evs[t] = evs[t] || []; evs[t].push(fn); },
          click: () => (evs.click || []).forEach((fn) => fn({ preventDefault: () => {}, currentTarget: { dataset: { triageSort: x[1] } } })),
        };
      });
    }
    if (selector === '[data-sot-leg-col]') {
      const m = [...html.matchAll(/data-sot-leg-col="([^"]+)"/g)];
      return m.map((x) => {
        const evs = {};
        return {
          dataset: { sotLegCol: x[1] },
          addEventListener: (t, fn) => { evs[t] = evs[t] || []; evs[t].push(fn); },
          click: () => (evs.click || []).forEach((fn) => fn({ preventDefault: () => {} })),
        };
      });
    }
    return [];
  }

  const doc = {
    get activeElement() { return activeFocus; },
    getElementById: (id) => doc.querySelector(`#${id}`),
    querySelector: (sel) => {
      if (!registry[sel]) registry[sel] = buildElementForSelector(sel);
      return registry[sel];
    },
    querySelectorAll: (sel) => {
      if (!registry[sel]) registry[sel] = buildListForSelector(sel);
      return registry[sel];
    },
    addEventListener: (t, fn) => { docListeners.push({ t, fn }); },
  };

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
    Boolean,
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
    TextEncoder,
    TextDecoder,
    Blob: globalThis.Blob,
    CompressionStream: globalThis.CompressionStream,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response,
    atob: globalThis.atob,
    btoa: globalThis.btoa,
    structuredClone: globalThis.structuredClone,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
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
    'political-texture-system.js',
    'v07-scaffolding.js',
    'party-systems-data.js',
    'party-systems-coalition.js',
    'party-systems-robots.js',
    'party-systems-engine.js',
    'party-systems-ui.js',
    'ballot-access.js',
    'election-uncertainty.js',
    'candidate-vetting.js',
    'election-drift.js',
    'election-night-engine.js',
    'media-shocks-system.js',
    'campaign-overhaul.js',
    'campaign-events-system.js',
    'redistricting-ballot-system.js',
    'coalition-politics-system.js',
    'atlas-multiplayer-system.js',
    'leading-faction-system.js',
    'faction-era-stability.js',
    'v0185-playtest-fixes.js',
    'save-migrations.js',
    'persistence-core.js',
    'custom-party-core.js',
    'faction-core.js',
    'ui-setup-views.js',
    'off-cycle-interlude.js',
    'procedural-faction-naming.js',
    'faction-caucus-system.js',
    'dynamic-faction-lifecycle.js',
    'identity-bloc-system.js',
    'faction-caucus-ui.js',
    'autopsy-catalog-minor-low.js',
    'autopsy-catalog-minor-high.js',
    'autopsy-catalog-major.js',
    'autopsy-system.js',
    'voting-reforms-core.js',
    'trifecta-reforms-core.js',
    'voting-reform-map-adapter.js',
    'voting-reforms-ui.js',
    'political-power-income.js',
    'engine.js',
    'states-officials-tables.js',
    'politicians-directory-ui.js',
    'app.js',
  ].forEach(loadScript);

  return { sandbox, ctx, doc, store, appEl, getRegistry: () => registry };
}

(async () => {
  console.log('=== CB:PC v1.2.0 UI, FORECASTS & HISTORY VERIFICATION SUITE ===');
  const { ctx, doc, store, appEl } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 40));
  }
  const Engine = ctx.window.PartyChairEngine;
  const SOT = ctx.window.StatesOfficialsTables;
  const App = ctx.window.PartyChairApp;
  assert.ok(Engine && App, 'Engine and App initialized');

  // -------------------------------------------------------------------------
  // 1. Version Bump & Save Migration (v1.1.1 -> v1.2.0)
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlFile = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const batFile = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');
  assert.strictEqual(pkg.version, '1.2.0', 'package.json must be 1.2.0');
  assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.2.0', 'Engine SAVE_KEY must be v1.2.0');
  assert.ok(htmlFile.includes('app.js?v=1.2.0'), 'index.html script tags must be v=1.2.0');
  assert.ok(batFile.includes('(v1.2.0)'), 'BUILD_EXE.bat must mention v1.2.0');
  assert.ok(!batFile.includes('\n') || batFile.split('\n').every((line) => line.endsWith('\r') || line === ''), 'BUILD_EXE.bat must remain CRLF');

  const baseGame = Engine.createGame('people', { seed: 2028 });
  assert.strictEqual(baseGame.version, '1.2.0');
  const legacyV111 = JSON.parse(JSON.stringify(baseGame));
  legacyV111.version = '1.1.1';
  delete legacyV111.seatHistorySnapshots;
  delete legacyV111.controlHistory;
  store['partyChairGame.save.v1.1.1'] = JSON.stringify(legacyV111);
  const migrated = Engine.loadGame();
  assert.strictEqual(migrated.version, '1.2.0');
  assert.ok(Array.isArray(migrated.seatHistorySnapshots) && migrated.seatHistorySnapshots.some((s) => s.year === 2026), 'v1.1.1 migration reconstructs 2026 baseline');
  console.log('  PASS [1]: Version 1.2.0 metadata, CRLF script check & v1.1.1 -> v1.2.0 migration verified.');

  // -------------------------------------------------------------------------
  // 2. Typebox Focus & Caret Preservation
  // -------------------------------------------------------------------------
  let campGame = Engine.takeAction(baseGame, 'start-presidential-primary', {});
  campGame = Engine.takeAction(campGame, 'primary-skip-to-end', {});
  campGame = Engine.takeAction(campGame, 'finish-presidential-primary', {});
  campGame.activeTab = 'actions';
  App.setGame(campGame);
  App.render();

  let triageInput = doc.querySelector('#triage-search');
  assert.ok(triageInput, '#triage-search should render in campaign triage');
  triageInput.focus();
  triageInput.dispatchInput('PA-7!', 5);
  assert.ok(doc.activeElement && doc.activeElement.id === 'triage-search', 'Typing letter+symbol preserves #triage-search focus');
  assert.strictEqual(doc.activeElement.selectionStart, 5, 'Caret stays at pos 5 after typing');

  // Simulate mid-string deletion (Backspace at pos 2: "PA-7!" -> "P-7!")
  doc.activeElement.dispatchInput('P-7!', 1);
  assert.ok(doc.activeElement && doc.activeElement.id === 'triage-search', 'Deletion preserves #triage-search focus');
  assert.strictEqual(doc.activeElement.selectionStart, 1, 'Mid-string caret stays at pos 1 after backspace');

  // Check States Directory search (#state-search) mid-string caret
  campGame.activeTab = 'states';
  App.setGame(campGame);
  App.render();
  const stateSearchEl = doc.querySelector('#state-search');
  assert.ok(stateSearchEl, '#state-search should render in States tab');
  stateSearchEl.focus();
  stateSearchEl.dispatchInput('Penn', 2);
  assert.ok(doc.activeElement && doc.activeElement.id === 'state-search', '#state-search preserves focus');
  assert.strictEqual(doc.activeElement.selectionStart, 2, '#state-search preserves mid-string caret position');
  console.log('  PASS [2]: Typebox focus & mid-string caret preservation verified for letters, symbols, and deletions.');

  // -------------------------------------------------------------------------
  // 3. Candidate Budget Triage & State House/Senate Projection Sorting
  // -------------------------------------------------------------------------
  campGame.activeTab = 'actions';
  App.setCampaignTriageSearch('');
  App.setCampaignTriageFilter('all');
  App.setGame(campGame);
  App.render();

  assert.ok(!appEl.innerHTML.includes('<th>Flags</th>'), 'Old Flags header column must be removed from Triage');
  assert.ok(appEl.innerHTML.includes('data-triage-sort="marginDistance">Margin Distance'), 'Margin Distance sortable header must exist');
  assert.ok(appEl.innerHTML.includes('Nominee aligned') || appEl.innerHTML.includes('Unhappy Nominee') || appEl.innerHTML.includes('Funds Pulled'), 'Nominee flag badge rendered next to candidate name');

  const triageHeaders = doc.querySelectorAll('[data-triage-sort]');
  assert.strictEqual(triageHeaders.length, 6, 'All 6 columns on Candidate Budget Triage must be sortable');
  triageHeaders.find((h) => h.dataset.triageSort === 'marginDistance').click();
  assert.ok(appEl.innerHTML.includes('Margin Distance ▼'), 'Clicking Margin Distance toggles descending indicator');
  doc.querySelectorAll('[data-triage-sort]').find((h) => h.dataset.triageSort === 'marginDistance').click();
  assert.ok(appEl.innerHTML.includes('Margin Distance ▲'), 'Second click flips Margin Distance ascending indicator');

  // State House ('lower') & State Senate ('upper') projection screens sorting
  ['lower', 'upper'].forEach((ch) => {
    const htmlCh = SOT.renderStateLegDistrictInspector(campGame, ch, { activeStateId: 'PA' });
    const cols = ['seat', 'winner', 'playerPct', 'leaderPct', 'marginDistance', 'topParties'];
    cols.forEach((col) => {
      assert.ok(htmlCh.includes(`data-sot-leg-col="${ch}:${col}"`), `${ch} projection screen must expose sortable column ${col}`);
    });
  });

  // Render full forecast stateHouse screen and click column sort via SOT.attachListeners
  campGame.activeTab = 'forecast';
  App.setForecastMapChamber('stateHouse');
  App.setGame(campGame);
  App.render();
  const legCols = doc.querySelectorAll('[data-sot-leg-col]');
  assert.strictEqual(legCols.length, 6, 'All 6 columns clickable on State House Projection');
  legCols.find((c) => c.dataset.sotLegCol === 'lower:playerPct').click();
  assert.ok(appEl.innerHTML.includes('% ▼') || appEl.innerHTML.includes('% ▲'), 'Clicking State House projection column displays sort arrow');
  console.log('  PASS [3]: Candidate Triage Margin Distance + inline flag + 6-column sort & State House/Senate 6-column sort verified.');

  // -------------------------------------------------------------------------
  // 4. Campaign Phase State Legislative Slates Reminder Dropdown Interactive Map
  // -------------------------------------------------------------------------
  campGame.activeTab = 'actions';
  App.setGame(campGame);
  App.render();
  assert.ok(appEl.innerHTML.includes('id="campaign-slates-reminder-details"'), 'Campaign slates dropdown must stay a <details> dropdown');
  assert.ok(appEl.innerHTML.includes('v111-slates-map-svg'), 'Campaign slates dropdown must display interactive slates SVG map');
  assert.ok(appEl.innerHTML.includes('slate-grad-0') && appEl.innerHTML.includes('slate-grad-5'), 'All 6 slate gradients must render inside campaign slates dropdown');
  console.log('  PASS [4]: Campaign Phase State Legislative Slates dropdown renders interactive slates map cleanly.');

  // -------------------------------------------------------------------------
  // 5. Forecasts Polish: House Flip Stripes + 3rd Party / Independent Chips
  // -------------------------------------------------------------------------
  campGame.activeTab = 'forecast';
  campGame.forecasters.consensus['house:PA-7'] = 'Lean GOP';
  campGame.forecasters.consensus['house:PA-1'] = 'Solid LIB';
  campGame.forecasters.cooked['presidential:AK'] = 'Lean LIB';
  campGame.forecasters.consensus['presidential:AK'] = 'Lean LIB';
  const onCycleSenState = (campGame.activeSenateRaces?.[0]?.stateId || campGame.activeSenateRaces?.[0]?.state || 'GA');
  campGame.forecasters.sallow[`senate:${onCycleSenState}`] = 'Lean IND';
  campGame.forecasters.consensus[`senate:${onCycleSenState}`] = 'Lean IND';

  // Ensure prior incumbent on PA-7 was Democratic ('people') so Lean GOP triggers House flip stripe
  const pa7Rep = (campGame.representatives || []).find((r) => r.districtId === 'PA-7' || r.districtId === 'PA-07');
  if (pa7Rep) pa7Rep.partyId = 'people';

  App.setForecastMapChamber('house');
  App.setForecasterMapSource('consensus');
  App.setGame(campGame);
  App.render();
  assert.ok(appEl.innerHTML.includes('flip-stripe-') && appEl.innerHTML.includes('Projected Flip'), 'U.S. House forecaster map must shade projected flips with diagonal flip-stripe pattern');
  assert.ok(appEl.innerHTML.includes('Safe LIB:') && appEl.innerHTML.includes('rating-solid-lib'), 'House forecast pills must include 3rd-party LIB rating chip');

  App.setForecasterMapSource('polling');
  App.render();
  assert.ok(appEl.innerHTML.includes('class="map-district"'), 'House polling forecaster map renders districts');

  App.setForecastMapChamber('presidential');
  App.setForecasterMapSource('cooked');
  App.render();
  assert.ok(appEl.innerHTML.includes('Lean LIB:'), 'Cooked card and Presidential scoreboard must show 3rd-party LIB pill');

  App.setForecastMapChamber('senate');
  App.setForecasterMapSource('sallow');
  App.render();
  assert.ok(appEl.innerHTML.includes('Lean IND:'), 'Senate scoreboard must show Independent IND pill');
  console.log('  PASS [5]: House flip stripe shading & 3rd-party/Independent forecast chips verified.');

  // -------------------------------------------------------------------------
  // 6. Party Information Page: 2026+ Seat History Tick Graph & Control Tracker
  // -------------------------------------------------------------------------
  let postElec = Engine.resolveVersion01GeneralElection(campGame);
  postElec = Engine.recordSeatAndControlSnapshot(postElec, { year: 2028 });
  assert.ok(postElec.seatHistorySnapshots.some((s) => s.year === 2026), 'Snapshot timeline starts in 2026');
  assert.ok(postElec.seatHistorySnapshots.some((s) => s.year === 2028), 'Snapshot timeline records 2028 cycle');

  // Force a simulated 2030 minority Senate & House Kingmaker Supply-and-Confidence scenario
  let cycle2030 = JSON.parse(JSON.stringify(postElec));
  cycle2030.year = 2030;
  cycle2030.governorships.PA = 'liberty';
  cycle2030.kingmakerAgreements = [{ year: 2030, chamber: 'house', partner: 'liberty', concession: 'gavels' }];
  // Give Liberty 15 House seats and split Senate so neither party hits 51 solo
  let flippedHouse = 0;
  (cycle2030.sittingMembers || []).forEach((m) => {
    if (m.office === 'house' && flippedHouse < 15) {
      m.party = 'liberty';
      m.partyId = 'liberty';
      flippedHouse += 1;
    }
  });
  let flippedReps = 0;
  (cycle2030.representatives || []).forEach((r) => {
    if (flippedReps < 15) {
      r.partyId = 'liberty';
      r.party = 'liberty';
      flippedReps += 1;
    }
  });
  // Test minority Senate: set 48 people, 47 heritage, 5 liberty (under 51 majority threshold)
  const senMembers = (cycle2030.sittingMembers || []).filter((m) => m.office === 'senate');
  senMembers.forEach((m, idx) => {
    m.party = idx < 48 ? 'people' : idx < 95 ? 'heritage' : 'liberty';
  });
  cycle2030 = Engine.recordSeatAndControlSnapshot(cycle2030, { year: 2030 });
  const snap2030 = cycle2030.seatHistorySnapshots.find((s) => s.year === 2030);
  assert.strictEqual(snap2030.control.senate.status, 'minority', '48 Senate seats without majority must be classified as minority');
  assert.strictEqual(snap2030.control.house.status, 'supply_and_confidence', 'Kingmaker House deal classifies House as supply_and_confidence');

  // Test Coalition Bargain -> House Coalition proportional split while Senate remains Minority
  cycle2030.coalitionBargains = [{ partnerPartyId: 'liberty', signedYear: 2030, partnerHouseSeats: 15, partnerSenateSeats: 0 }];
  cycle2030 = Engine.recordSeatAndControlSnapshot(cycle2030, { year: 2030 });
  const snapCoal = cycle2030.seatHistorySnapshots.find((s) => s.year === 2030);
  assert.strictEqual(snapCoal.control.house.status, 'coalition');
  assert.strictEqual(snapCoal.control.senate.status, 'minority');
  assert.ok(snapCoal.control.house.shares.length >= 2 && snapCoal.control.house.shares[0].sharePct > snapCoal.control.house.shares[1].sharePct, 'Larger coalition partner receives larger bar share');

  // Render Party Information tab across categories & state scope
  cycle2030.electionNight = null;
  cycle2030.phase = 'complete';
  cycle2030.activeTab = 'party-info';
  App.setGame(cycle2030);
  App.render();
  assert.ok(appEl.innerHTML.includes('id="seat-control-history-section"'), 'Party Info page renders Seat History Graph & Control Tracker section');
  assert.ok(appEl.innerHTML.includes('id="control-history-tracker"'), 'Control History Tracker renders directly below graph');
  assert.ok(appEl.innerHTML.includes('2026 ★'), 'Tick graph X-axis begins with 2026 tick');
  assert.ok(appEl.innerHTML.includes('data-ctrl-status="majority"') && appEl.innerHTML.includes('data-ctrl-status="minority"') && appEl.innerHTML.includes('data-ctrl-status="coalition"'), 'Control History Tracker renders majority, minority lighter shade, and coalition proportional bars');

  ['governors', 'senate', 'house', 'stateHouse', 'stateSenate', 'stateLegislatures'].forEach((cat) => {
    App.setSeatHistoryCategory(cat);
    App.setSeatHistoryScope(['house', 'stateHouse', 'stateSenate'].includes(cat) ? 'PA' : 'national');
    App.render();
    assert.ok(appEl.innerHTML.includes(`data-seat-history-cat="${cat}" class="selected"`), `Tick graph switches cleanly to ${cat}`);
  });

  // Persist through save/load
  Engine.saveGame(cycle2030);
  const reloaded2030 = Engine.loadGame();
  assert.strictEqual(reloaded2030.seatHistorySnapshots.length, 3, '2026, 2028, 2030 snapshots persist through save/load');
  console.log('  PASS [6]: 2026+ Seat History Tick Graph & Control History Tracker (majority/minority/coalition/S&C + persistence) verified.');

  console.log('ALL CB:PC v1.2.0 VERIFICATION CHECKS PASSED!');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
