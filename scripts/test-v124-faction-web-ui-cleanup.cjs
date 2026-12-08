/**
 * Verification Suite for CB:PC v1.2.4 Branch 1A:
 *   1. Version 1.2.4 bump, CRLF build script parity, & v1.2.3 -> v1.2.4 save migration
 *   2. Section 4: Full-Screen 4D Political Axis Faction Web (Economic, Social, Governance, Importance size, collision-avoidance, party web ties)
 *   3. Section 2: Senate Delegation Map Split-Party Color Blends (Green+Dem Teal, Green+Rep Gray, Green+Lib Yellow-Green, Lib+Dem Dark Green, Rep+Lib Orange, Dem+GOP Purple)
 *   4. Section 7: Complete removal of top "LIVE WIRE" ticker/alert banner without removing Year/Phase/PP from main HUD
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');

function makeElement(tagName, id = '', doc = null) {
  const attrs = {};
  let _innerHTML = '';
  return {
    tagName: String(tagName || 'div').toUpperCase(),
    id,
    value: '',
    selectionStart: 0,
    selectionEnd: 0,
    style: {},
    dataset: {},
    disabled: false,
    focused: false,
    classList: {
      _set: new Set(),
      add(...cls) { cls.forEach((c) => this._set.add(c)); },
      remove(...cls) { this._set.delete(c); },
      contains(c) { return this._set.has(c); },
      toggle(c) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); },
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    addEventListener() {},
    removeEventListener() {},
    focus() { if (doc) doc.activeElement = this; this.focused = true; },
    setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; },
    closest() { return null; },
    appendChild() {},
    removeChild() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    get innerHTML() { return _innerHTML; },
    set innerHTML(val) { _innerHTML = String(val || ''); },
    textContent: '',
  };
}

function createHarness() {
  const store = {};
  const appEl = makeElement('div', 'app');
  const doc = {
    activeElement: null,
    getElementById(id) { return id === 'app' ? appEl : null; },
    querySelector(sel) { return sel === '#app' ? appEl : null; },
    querySelectorAll() { return []; },
    createElement(tag) { return makeElement(tag, '', doc); },
    body: makeElement('body'),
    addEventListener() {},
  };
  const win = {
    location: { search: '' },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    confirm: () => true,
    alert: () => {},
    scrollTo: () => {},
    addEventListener: () => {},
    fetch: () => Promise.reject(new Error('offline test harness')),
  };
  const ctx = {
    window: win,
    global: null,
    globalThis: null,
    document: doc,
    localStorage: win.localStorage,
    console,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    JSON,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    Zlib: zlib,
    Buffer,
    Uint8Array,
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    CompressionStream: globalThis.CompressionStream,
    Response: globalThis.Response,
    TextDecoder,
    TextEncoder,
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    btoa: (bin) => Buffer.from(bin, 'binary').toString('base64'),
    URLSearchParams,
    crypto: globalThis.crypto,
  };
  ctx.global = ctx;
  ctx.globalThis = ctx;
  win.document = doc;
  vm.createContext(ctx);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scriptSrcs = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1].split('?')[0]);
  for (const rel of scriptSrcs) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
    for (const key of Object.keys(win)) {
      if (ctx[key] === undefined) ctx[key] = win[key];
    }
  }
  return { ctx, win, doc, store, appEl };
}

function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

(async () => {
  console.log('=== CB:PC v1.2.4 FACTION WEB, SENATE SPLITS & UI CLEANUP SUITE ===');
  const { win, store, appEl } = createHarness();
  for (let i = 0; i < 60 && (!win.PartyChairApp || !win.PartyChairData?.VERSION_03_MAPS); i += 1) {
    await new Promise((r) => setTimeout(r, 40));
  }

  const Engine = win.PartyChairEngine;
  const PC = win.PersistenceCore;
  const FW = win.FactionWeb4D;
  const App = win.PartyChairApp;
  assert.ok(Engine && PC && FW && App, 'Engine, PersistenceCore, FactionWeb4D, and App initialized');

  // -------------------------------------------------------------------------
  // 1. Version 1.2.4 Metadata, CRLF Parity & v1.2.3 Save Migration
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const batRaw = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');
  const ps1Raw = fs.readFileSync(path.join(ROOT, 'build.ps1'), 'utf8');
  const cssRaw = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

  assert.strictEqual(pkg.version, '1.2.4', 'package.json version must be 1.2.4');
  assert.strictEqual(Engine.SAVE_KEY, 'partyChairGame.save.v1.2.4', 'Engine SAVE_KEY must be v1.2.4');
  assert.strictEqual(PC.SAVE_KEY, 'partyChairGame.save.v1.2.4', 'PersistenceCore SAVE_KEY must be v1.2.4');
  assert.ok(htmlRaw.includes('app.js?v=1.2.4') && htmlRaw.includes('faction-web-4d.js?v=1.2.4'), 'index.html loads faction-web-4d.js & ?v=1.2.4');
  assert.ok(batRaw.includes('(v1.2.4)'), 'BUILD_EXE.bat must reference v1.2.4');
  assert.ok(ps1Raw.includes('faction-web-4d.js'), 'build.ps1 must package faction-web-4d.js');
  assert.strictEqual(batRaw.split('\n').filter((l) => l.length > 0 && !l.endsWith('\r')).length, 0, 'BUILD_EXE.bat must remain CRLF');
  assert.strictEqual(ps1Raw.split('\n').filter((l) => l.length > 0 && !l.endsWith('\r')).length, 0, 'build.ps1 must remain CRLF');

  const g124 = Engine.createGame('people', { seed: 2028 });
  assert.strictEqual(g124.version, '1.2.4');
  const legacy123 = JSON.parse(JSON.stringify(g124));
  legacy123.version = '1.2.3';
  store['partyChairGame.save.v1.2.3'] = JSON.stringify(legacy123);
  const migrated = Engine.loadGame();
  assert.strictEqual(migrated.version, '1.2.4', 'v1.2.3 save migrates cleanly to 1.2.4');
  console.log('  PASS [1]: Version 1.2.4 metadata, CRLF build scripts & v1.2.3 -> v1.2.4 migration verified.');

  // -------------------------------------------------------------------------
  // 2. Section 4: Full-Screen 4D Political Axis Faction Web
  // -------------------------------------------------------------------------
  const testGame = Engine.createGame('people', { seed: 404 });
  const layout3d = FW.computeFactionWebLayout({
    game: testGame,
    factions: testGame.factions,
    voterTotals: testGame.voterModel.factions,
    designations: testGame.factionDesignations,
    happinessMap: testGame.factionHappiness,
    confidenceMap: testGame.factionConfidence,
    viewMode: '3d',
  });
  assert.ok(layout3d.nodes.length >= 35, `Expected full faction catalog in 4D web, got ${layout3d.nodes.length}`);
  assert.strictEqual(layout3d.stats.overlappingPairs, 0, `Collision avoidance must eliminate overlaps in 3D view (got ${layout3d.stats.overlappingPairs})`);

  // Verify 4th dimension importance scaling (largest voter faction has strictly larger radius than smallest)
  const byVoters = [...layout3d.nodes].sort((a, b) => b.voters - a.voters);
  assert.ok(byVoters[0].radius > byVoters[byVoters.length - 1].radius + 10,
    `4th dimension size scales with voter importance (${byVoters[0].name}=${byVoters[0].radius}px vs ${byVoters[byVoters.length - 1].name}=${byVoters[byVoters.length - 1].radius}px)`);

  // Verify party web ties same-party factions cleanly
  assert.ok(layout3d.partyHulls.some((h) => h.partyKey === 'people') && layout3d.partyHulls.some((h) => h.partyKey === 'heritage'),
    'Party coalition hulls link member factions for multi-faction parties');
  assert.ok(layout3d.edges.some((e) => e.partyKey === 'people') && layout3d.edges.some((e) => e.partyKey === 'green'),
    'Party web edges connect same-party factions together');
  assert.ok(!layout3d.edges.some((e) => e.partyKey === 'independent' || e.partyKey === 'unaffiliated'),
    'Independent/unaffiliated nodes remain ungrouped');

  // Verify 2D projections also avoid overlaps and map all 3 policy axes
  for (const mode of ['econ-social', 'econ-gov', 'social-gov']) {
    const lay2d = FW.computeFactionWebLayout({
      game: testGame,
      factions: testGame.factions,
      voterTotals: testGame.voterModel.factions,
      viewMode: mode,
    });
    assert.strictEqual(lay2d.stats.overlappingPairs, 0, `0 node overlaps in ${mode} projection`);
  }

  // Verify UI replacement in Factions tab preserves 51-state inspector + node inspection
  testGame.activeTab = 'factions';
  App.setFactionWebState({ viewMode: '3d', partyFilter: 'all', selectedFactionId: 'dem_liberal_establishment' });
  App.setGame(testGame);
  App.render();
  const facHtml = appEl.innerHTML;
  assert.ok(facHtml.includes('id="faction-web-fullscreen-stage"') && facHtml.includes('id="faction-web-4d-svg"'), 'Full-screen 4D Faction Web replaces top KPI strip');
  assert.ok(!facHtml.includes('National Faction Health &amp; 51-State Allocations'), 'Old top KPI overview strip replaced by full-screen 4D Faction Web');
  assert.ok(facHtml.includes('Economic Policy') && facHtml.includes('Social Policy') && facHtml.includes('Governance'), 'All 3 ideological axes labeled on web');
  assert.ok(facHtml.includes('data-inspected-faction="dem_liberal_establishment"'), 'Inspector drawer renders selected node 4D coordinates');
  assert.ok(facHtml.includes('51-Jurisdiction State Faction Inspector') && facHtml.includes('id="faction-state-select"'), '51-Jurisdiction State Faction Inspector remains accessible');
  console.log('  PASS [2]: Full-screen 4D Faction Web (Econ/Soc/Gov axes, importance size, 0 overlaps, party webs & inspector) verified.');

  // -------------------------------------------------------------------------
  // 3. Section 2: Senate Delegation Map Split-Party Color Blends
  // -------------------------------------------------------------------------
  const expectSplits = [
    ['green', 'people', '#0d9488', 'Teal'],
    ['green', 'heritage', '#7c8594', 'Gray'],
    ['green', 'liberty', '#a3e635', 'Yellowish Green'],
    ['liberty', 'people', '#14532d', 'Dark Green'],
    ['heritage', 'liberty', '#f97316', 'Orange'],
    ['people', 'heritage', '#8654a4', 'Purple'],
  ];
  for (const [pA, pB, hex, label] of expectSplits) {
    const fwd = App.resolveCombinedSenateSplitColor(pA, pB, { party: pA }, { party: pB }, testGame);
    const rev = App.resolveCombinedSenateSplitColor(pB, pA, { party: pB }, { party: pA }, testGame);
    assert.strictEqual(fwd.color, hex, `${pA}+${pB} blend color must be ${label} (${hex}), got ${fwd.color}`);
    assert.strictEqual(rev.color, hex, `${pB}+${pA} order-independent blend must match ${hex}`);
  }
  // Ensure Libertarian+Democrat Dark Green (#14532d) is visually distinct from Green Party (#22c55e)
  const [rD, gD, bD] = hexToRgb('#14532d');
  const [rG, gG, bG] = hexToRgb('#22c55e');
  const colorDist = Math.hypot(rD - rG, gD - gG, bD - bG);
  assert.ok(colorDist > 110, `Lib+Dem Dark Green must differ strongly from Green Party main color (Euclidean RGB dist=${colorDist.toFixed(1)})`);

  // Verify live nationalMapSvg('senate-combined') renders the split colors on states
  const senGame = Engine.createGame('people', { seed: 2028 });
  senGame.sittingMembers = (senGame.sittingMembers || []).map((m) => ({ ...m }));
  const setSenPair = (stId, p1, p2) => {
    const matches = senGame.sittingMembers.filter((m) => m.office === 'senate' && m.stateId === stId);
    if (matches[0]) { matches[0].party = p1; matches[0].partyId = p1; matches[0].caucus = p1; matches[0].isIndependent = false; matches[0].hasSwitchedThisCycle = true; }
    if (matches[1]) { matches[1].party = p2; matches[1].partyId = p2; matches[1].caucus = p2; matches[1].isIndependent = false; matches[1].hasSwitchedThisCycle = true; }
  };
  setSenPair('VT', 'green', 'people');     // Green + Dem -> Teal (#0d9488)
  setSenPair('ME', 'green', 'heritage');   // Green + GOP -> Gray (#7c8594)
  setSenPair('OR', 'green', 'liberty');    // Green + Lib -> Yellowish Green (#a3e635)
  setSenPair('NH', 'liberty', 'people');   // Lib + Dem -> Dark Green (#14532d)
  setSenPair('MT', 'heritage', 'liberty'); // GOP + Lib -> Orange (#f97316)

  App.setGame(senGame);
  const senSvg = App.nationalMapSvg('senate-combined', { forecaster: false });
  assert.ok(senSvg.view.includes('fill:#0d9488') && senSvg.view.includes('VT'), 'Combined Senate map renders Green+Dem Teal on VT');
  assert.ok(senSvg.view.includes('fill:#7c8594') && senSvg.view.includes('ME'), 'Combined Senate map renders Green+Rep Gray on ME');
  assert.ok(senSvg.view.includes('fill:#a3e635') && senSvg.view.includes('OR'), 'Combined Senate map renders Green+Lib Yellowish Green on OR');
  assert.ok(senSvg.view.includes('fill:#14532d') && senSvg.view.includes('NH'), 'Combined Senate map renders Lib+Dem Dark Green on NH');
  assert.ok(senSvg.view.includes('fill:#f97316') && senSvg.view.includes('MT'), 'Combined Senate map renders Rep+Lib Orange on MT');
  assert.ok(senSvg.view.includes('fill:#8654a4'), 'Preserves Dem+Rep Purple split color');
  console.log('  PASS [3]: Senate Delegation split-party blends (Teal, Gray, Yellow-Green, Dark Green, Orange, Purple) verified.');

  // -------------------------------------------------------------------------
  // 4. Section 7: Top "LIVE WIRE" Banner Removal & HUD Integrity
  // -------------------------------------------------------------------------
  assert.ok(!cssRaw.includes('.vibe-morning-wire'), 'styles.css removes .vibe-morning-wire spacing/rules');
  for (const phase of ['organizing', 'general-campaign', 'complete']) {
    const gHud = Engine.createGame('people', { seed: 707 });
    gHud.activeTab = 'actions';
    gHud.phase = phase;
    if (phase === 'general-campaign') gHud.campaign = { ...(gHud.campaign || {}), active: true, week: 2, month: 2, monthlyActionsLeft: 6, maxMonthlyActions: 8 };
    App.setGame(gHud);
    App.render();
    const out = appEl.innerHTML;
    assert.ok(!out.includes('LIVE WIRE') && !out.includes('vibe-morning-wire') && !out.includes('wire-headline'),
      `Top LIVE WIRE ticker/alert banner cleanly removed in phase="${phase}"`);
    assert.ok(out.includes('class="topbar"') && out.includes(String(gHud.year || 2028)) && out.includes('PP'),
      `Year, Phase & PP remain visible in main HUD in phase="${phase}"`);
  }
  console.log('  PASS [4]: Top LIVE WIRE banner cleanly removed while keeping Year/Phase/PP in main HUD.');

  console.log('\nALL v1.2.4 BRANCH 1A VERIFICATION CHECKS PASSED.');
})();
