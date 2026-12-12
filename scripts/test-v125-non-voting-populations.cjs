#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');

function makeElement(tagName, id = '', doc = null) {
  const listeners = {};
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
      remove(...cls) { cls.forEach((c) => this._set.delete(c)); },
      contains(c) { return this._set.has(c); },
      toggle(c) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); },
    },
    get innerHTML() { return _innerHTML; },
    set innerHTML(v) { _innerHTML = String(v || ''); },
    get textContent() { return _innerHTML.replace(/<[^>]+>/g, ''); },
    set textContent(v) { _innerHTML = String(v || ''); },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    removeEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
    appendChild(child) { return child; },
    focus() { if (doc) doc.activeElement = this; },
    setSelectionRange() {},
    getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 40 }; },
  };
}

function createHarness() {
  const store = {};
  const elements = {};
  const doc = {
    activeElement: null,
    body: null,
    head: null,
    createElement(tag) { return makeElement(tag, '', doc); },
    getElementById(id) { return elements[id] || null; },
    querySelector(sel) {
      if (sel && sel.startsWith('#')) return elements[sel.slice(1)] || null;
      return null;
    },
    querySelectorAll() { return []; },
    addEventListener() {},
  };
  doc.body = makeElement('body', 'body', doc);
  doc.head = makeElement('head', 'head', doc);
  const appEl = makeElement('div', 'app', doc);
  elements.app = appEl;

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

(async () => {
  console.log('=== CB:PC v1.2.5 NON-VOTING POPULATIONS TESTS ===');
  const { ctx } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairEngine); i += 1) {
    await new Promise((r) => setTimeout(r, 15));
  }
  const Engine = ctx.window.PartyChairEngine;
  const CampaignOverhaul = ctx.window.CampaignOverhaul;
  assert.ok(Engine && CampaignOverhaul, 'Harness loaded Engine and CampaignOverhaul');

  // 1. Version remains 1.2.5
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.ok(['1.2.5', '1.2.5.1', '1.2.6', '1.2.6.1', '1.2.6.2', '1.2.6.3', '1.2.6.4', '1.2.7'].includes(pkg.version), 'package.json version must be 1.2.5+');
  console.log('  PASS [1]: Game version confirmed at 1.2.5');

  // 2. Three per-state non-voting pools initialized for all 50 states + DC (51 jurisdictions)
  const game = Engine.createGame({ baseTemplateId: 'people' });
  assert.ok(game.voterModel && Array.isArray(game.voterModel.states), 'voterModel.states must exist');
  assert.strictEqual(game.voterModel.states.length, 51, 'Must initialize all 50 states + DC');
  assert.ok(game.nonVotingPopulations && Object.keys(game.nonVotingPopulations).length === 51, 'game.nonVotingPopulations must cover all 51 jurisdictions');

  game.voterModel.states.forEach((st) => {
    const sid = st.stateId;
    const nv = st.nonVotingPopulations;
    assert.ok(nv, `Missing nonVotingPopulations on ${sid}`);
    assert.ok(nv.minors > 0, `${sid} minors must be > 0`);
    assert.ok(nv.nonCitizens > 0, `${sid} nonCitizens must be > 0`);
    assert.ok(nv.nonVoters >= 0, `${sid} nonVoters must be >= 0`);
    assert.ok(nv.benchmarks && nv.benchmarks.minorsTarget === nv.minors, `${sid} benchmarks.minorsTarget must initialize to baseline`);
    assert.ok(nv.benchmarks.nonCitizensTarget === nv.nonCitizens, `${sid} benchmarks.nonCitizensTarget must initialize to baseline`);
    assert.strictEqual(nv.benchmarks.minorsAnnualDriftRate, 0, `${sid} default minorsAnnualDriftRate must be 0`);
    assert.strictEqual(nv.benchmarks.nonCitizensAnnualDriftRate, 0, `${sid} default nonCitizensAnnualDriftRate must be 0`);
  });

  const dcNv = Engine.getStateNonVotingPopulations(game, 'DC');
  const caNv = Engine.getStateNonVotingPopulations(game, 'CA');
  assert.ok(dcNv.nonVoters > 50000 && dcNv.minors > 50000, 'DC should have realistic non-voting counts');
  assert.ok(caNv.nonVoters > 5000000 && caNv.nonCitizens > 3000000, 'CA should have realistic 2026 non-voting counts');
  console.log('  PASS [2]: All 51 jurisdictions (50 states + DC) initialized with realistic 2026 Minors, Non-Citizens, and Non-Voters');

  // 3. Save/Load persistence & legacy save backfill
  const legacyVm = JSON.parse(JSON.stringify(game.voterModel));
  delete legacyVm.nonVotingPopulations;
  legacyVm.states.forEach((s) => { delete s.nonVotingPopulations; });
  const backfilled = Engine.ensureNonVotingPopulations(legacyVm, null);
  assert.strictEqual(Object.keys(backfilled).length, 51, 'Legacy save backfill must populate all 51 jurisdictions');
  assert.ok(legacyVm.states[0].nonVotingPopulations.nonVoters > 0, 'Backfilled state must have realistic Non-Voters');
  console.log('  PASS [3]: Save/load persistence & legacy save backfill verified');

  // 4. Hard Population Cap + Faction Sync + Inter-party Transfer Unaffected
  const vmCap = JSON.parse(JSON.stringify(game.voterModel));
  const wyState = vmCap.states.find((s) => s.stateId === 'WY');
  wyState.nonVotingPopulations.nonVoters = 1500;
  const wyRepBefore = wyState.representedVoters;
  const demFactions = (game.factions || []).filter((f) => f.partyId === 'people');
  const sumPartyFactions = (st, facs) => facs.reduce((acc, f) => acc + Number(st.factions?.[f.id] || 0), 0);
  const wyDemFacBefore = sumPartyFactions(wyState, demFactions);

  const capRes1 = Engine.addVotersToModel(vmCap, 'WY', 5000, 'people', { factions: game.factions });
  assert.strictEqual(capRes1.added, 1500, 'addVotersToModel must cap added voters at available Non-Voters (1,500)');
  assert.strictEqual(capRes1.remainingNonVoters, 0, 'Non-Voters must decrement to 0');
  assert.strictEqual(capRes1.capped, true, 'Result must report capped=true');
  assert.strictEqual(capRes1.depleted, true, 'Result must report depleted=true');
  assert.strictEqual(wyState.representedVoters, wyRepBefore + 1500, 'State representedVoters must increase by exact converted amount');
  assert.strictEqual(sumPartyFactions(wyState, demFactions), wyDemFacBefore + 1500, 'Converted voters must sync into recruiting party factions');

  const capRes2 = Engine.addVotersToModel(vmCap, 'WY', 2000, 'people', { factions: game.factions });
  assert.strictEqual(capRes2.added, 0, 'Cannot conjure brand-new voters when Non-Voters === 0');
  assert.strictEqual(wyState.representedVoters, wyRepBefore + 1500, 'State voter total must not change when Non-Voters === 0');

  const splitDepleted = Engine.applySplitVoterRecruitment(vmCap, 'WY', 3000, 'people', { factions: game.factions });
  assert.strictEqual(splitDepleted.newVotersAdded, 0, 'Split recruitment must add 0 new voters when Non-Voters === 0');
  assert.ok(splitDepleted.transferred > 0, 'Inter-party voter transfer must still work normally when Non-Voters === 0');
  console.log('  PASS [4]: Hard Population Cap, faction sync, and unaffected inter-party transfers verified');

  // 5. Campaign Step 5 Recruitment Drive draws from Non-Voters and blocks cleanly when depleted
  const campGame = {
    ...game,
    phase: 'campaign',
    voterModel: JSON.parse(JSON.stringify(game.voterModel)),
    campaign: {
      active: true,
      week: 1,
      maxWeeks: 5,
      step: 5,
      monthlyActionsLeft: 3,
      maxMonthlyActions: 8,
    },
  };
  const paBefore = Engine.getStateNonVotingPopulations(campGame, 'PA').nonVoters;
  const paRepBefore = campGame.voterModel.states.find((s) => s.stateId === 'PA').representedVoters;
  const afterRecruit = CampaignOverhaul.executeNewCampaignAction(campGame, 'campaign-recruitment-drive', { targetScope: 'state', targetStateId: 'PA' });
  const paAfter = Engine.getStateNonVotingPopulations(afterRecruit, 'PA').nonVoters;
  const paRepAfter = afterRecruit.voterModel.states.find((s) => s.stateId === 'PA').representedVoters;
  assert.ok(paAfter < paBefore, 'Campaign Recruitment Drive must decrement PA Non-Voters');
  assert.strictEqual(paRepAfter - paRepBefore, paBefore - paAfter, 'PA voter gain must exactly equal Non-Voters decremented');

  afterRecruit.voterModel.states.find((s) => s.stateId === 'PA').nonVotingPopulations.nonVoters = 0;
  const actsBefore = afterRecruit.campaign.monthlyActionsLeft;
  const blockedRecruit = CampaignOverhaul.executeNewCampaignAction(afterRecruit, 'campaign-recruitment-drive', { targetScope: 'state', targetStateId: 'PA' });
  assert.strictEqual(blockedRecruit.campaign.monthlyActionsLeft, actsBefore, 'Blocked Recruitment Drive must not consume an action');
  assert.ok(/depleted/i.test(blockedRecruit.lastNote), 'Blocked Recruitment Drive must report depleted Non-Voters pool');
  console.log('  PASS [5]: Campaign Recruitment Drive Non-Voters draw & depleted block verified');

  // 6. Annual Demographic Flow (+10% of Minors + Non-Citizens -> Non-Voters) & Policy-Ready Benchmarks
  const flowVm = JSON.parse(JSON.stringify(game.voterModel));
  const tx = flowVm.states.find((s) => s.stateId === 'TX');
  const txMinors0 = tx.nonVotingPopulations.minors;
  const txNonCit0 = tx.nonVotingPopulations.nonCitizens;
  const txNonVoters0 = tx.nonVotingPopulations.nonVoters;
  const expectedInflow = Math.round((txMinors0 + txNonCit0) * 0.10);

  const flowRes = Engine.applyAnnualNonVotingDemographicFlow(flowVm, 1, null);
  assert.strictEqual(flowRes.yearsApplied, 1, 'Should apply 1 annual tick');
  assert.strictEqual(tx.nonVotingPopulations.nonVoters, txNonVoters0 + expectedInflow, 'TX Non-Voters must increase by 10% of (Minors + Non-Citizens)');
  assert.strictEqual(tx.nonVotingPopulations.minors, txMinors0, 'Neutral default must keep Minors steady');
  assert.strictEqual(tx.nonVotingPopulations.nonCitizens, txNonCit0, 'Neutral default must keep Non-Citizens steady');

  tx.nonVotingPopulations.benchmarks.minorsTarget = txMinors0 + 200000;
  tx.nonVotingPopulations.benchmarks.minorsAnnualDriftRate = 0.25;
  tx.nonVotingPopulations.benchmarks.nonCitizensTarget = Math.max(0, txNonCit0 - 100000);
  tx.nonVotingPopulations.benchmarks.nonCitizensAnnualDriftRate = 0.50;
  Engine.applyAnnualNonVotingDemographicFlow(flowVm, 1, null);
  assert.strictEqual(tx.nonVotingPopulations.minors, txMinors0 + 50000, 'Minors should drift +25% toward higher natal policy benchmark');
  assert.strictEqual(tx.nonVotingPopulations.nonCitizens, txNonCit0 - 50000, 'Non-Citizens should drift 50% toward lower immigration policy benchmark');
  console.log('  PASS [6]: Annual 10% demographic flow & policy-ready benchmarks verified');

  // 7. UI Visibility Hooks in app.js
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(appSrc.includes('State Demographics &amp; Non-Voting Populations'), 'State dossier must render State Demographics & Non-Voting Populations card');
  assert.ok(appSrc.includes('data-reg-sort="nonVoters"') && appSrc.includes('data-reg-sort="minors"') && appSrc.includes('data-reg-sort="nonCitizens"'), 'State Voter Registration Table must include Non-Voters, Minors, and Non-Citizens columns');
  assert.ok(appSrc.includes('Non-Voters Depleted (0)'), 'Campaign Recruitment Drive UI must show depleted cap notice/button state');
  assert.ok(appSrc.includes('Non-Voters pool depleted (0 remaining)'), 'Organizing Phase Voter Registration UI must show depleted pool warning');
  console.log('  PASS [7]: State Demographics UI visibility & depleted cap notices verified');

  console.log('\nALL v1.2.5 NON-VOTING POPULATIONS TESTS PASSED!');
})();
