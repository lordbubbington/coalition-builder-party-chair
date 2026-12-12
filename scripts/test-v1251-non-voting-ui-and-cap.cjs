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
  return { ctx };
}

(async () => {
  console.log('=== CB:PC v1.2.5.1 STRICT NON-VOTERS CAP & VOTER REGISTRATION UI TESTS ===');
  const { ctx } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairEngine); i += 1) {
    await new Promise((r) => setTimeout(r, 15));
  }
  const Engine = ctx.window.PartyChairEngine;
  const App = ctx.window.PartyChairApp;
  assert.ok(Engine && App, 'Harness loaded Engine and App');

  // 1. Version bump to 1.2.5.1
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(['1.2.5.1', '1.2.6', '1.2.6.1', '1.2.6.2', '1.2.6.3', '1.2.6.4', '1.2.7'].includes(pkg.version), 'package.json version must be 1.2.5.1+');
  assert.ok((htmlRaw.includes('?v=1.2.7') || htmlRaw.includes('?v=1.2.6')) || htmlRaw.includes('?v=1.2.5.1'), 'index.html cache-busters updated to 1.2.5.1+');
  assert.ok(['partyChairGame.save.v1.2.5.1', 'partyChairGame.save.v1.2.6', 'partyChairGame.save.v1.2.6.1', 'partyChairGame.save.v1.2.6.2', 'partyChairGame.save.v1.2.6.3', 'partyChairGame.save.v1.2.7'].includes(Engine.SAVE_KEY), 'SAVE_KEY bumped to v1.2.5.1+');
  const game = Engine.createGame({ baseTemplateId: 'people' });
  assert.ok(['1.2.5.1', '1.2.6', '1.2.6.1', '1.2.6.2', '1.2.6.3', '1.2.6.4', '1.2.7'].includes(game.version), 'createGame().version must be 1.2.5.1+');
  console.log('  PASS [1]: Version 1.2.5.1 verified across package.json, index.html, SAVE_KEY, and createGame()');

  // 2. Organizing Phase voter-registration-drive strictly draws from Non-Voters and blocks at 0
  const orgGame = {
    ...game,
    phase: 'organizing',
    politicalPower: 100,
    voterModel: JSON.parse(JSON.stringify(game.voterModel)),
  };
  const vtState = orgGame.voterModel.states.find((s) => s.stateId === 'VT');
  vtState.nonVotingPopulations.nonVoters = 2500;
  const vtRep0 = vtState.representedVoters;
  const afterOrgReg = Engine.takeAction(orgGame, 'voter-registration-drive', { stateId: 'VT' });
  const vtAfter = afterOrgReg.voterModel.states.find((s) => s.stateId === 'VT');
  assert.strictEqual(vtAfter.nonVotingPopulations.nonVoters, 0, 'voter-registration-drive must decrement Non-Voters to 0');
  assert.strictEqual(vtAfter.representedVoters, vtRep0 + 2500, 'voter-registration-drive must cap registered voter gain at available Non-Voters');
  const ppBeforeBlocked = afterOrgReg.politicalPower;
  const blockedOrgReg = Engine.takeAction(afterOrgReg, 'voter-registration-drive', { stateId: 'VT' });
  assert.strictEqual(blockedOrgReg.politicalPower, ppBeforeBlocked, 'Blocked voter-registration-drive must not spend PP when Non-Voters === 0');
  assert.strictEqual(blockedOrgReg.voterModel.states.find((s) => s.stateId === 'VT').representedVoters, vtRep0 + 2500, 'Blocked voter-registration-drive must add 0 registered voters');
  console.log('  PASS [2]: Organizing Phase voter-registration-drive strictly capped at Non-Voters and blocks at 0');

  // 3. Greyed-out buttons in app.js when Non-Voters === 0
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(appSrc.includes('regDisabled = disabled || !canAffordPp(regPpCost) || regAtStateCap || regNonVotersDepleted'), 'Organizing Phase Register button must be disabled when Non-Voters === 0');
  assert.ok(appSrc.includes('actionsLeft <= 0 || !canAfford || recruitDepleted'), 'Campaign Recruitment Drive button must be disabled when Non-Voters === 0');
  assert.ok(appSrc.includes('Non-Voters Depleted (0)'), 'Depleted buttons must show Non-Voters Depleted (0)');
  console.log('  PASS [3]: Organizing Phase and Campaign Step 5 registration buttons greyed out at 0 Non-Voters');

  // 4. Full National + 51-Jurisdiction State-by-State Population Table in Voter Registration Menu
  assert.strictEqual(typeof App.renderStateVoterRegistrationTable, 'function', 'App.renderStateVoterRegistrationTable must be exported');
  const tableHtml = App.renderStateVoterRegistrationTable(afterOrgReg);
  assert.ok(tableHtml.includes('v1251-national-pop-summary'), 'Voter Registration menu must render National Population Summary strip');
  assert.ok(tableHtml.includes('Total U.S. Population (50 States + DC)'), 'National summary must show Total U.S. Population');
  assert.ok(tableHtml.includes('Non-Voters (Recruitable Pool)'), 'National summary must show Recruitable Non-Voters');
  assert.ok(tableHtml.includes('Minors (&lt; 18)') && tableHtml.includes('Non-Citizens'), 'National summary must show Minors and Non-Citizens');
  assert.ok(tableHtml.includes('data-reg-sort="totalPop"'), 'Table must have sortable Total Pop column');
  assert.ok(tableHtml.includes('data-reg-sort="nonVoters"') && tableHtml.includes('data-reg-sort="minors"') && tableHtml.includes('data-reg-sort="nonCitizens"'), 'Table must have sortable Non-Voters, Minors, and Non-Citizens columns');
  assert.ok(tableHtml.includes('District of Columbia'), 'State-by-state table must include DC alongside all 50 states');
  assert.ok(tableHtml.includes('0 (Depleted)'), 'Depleted state (VT) must show 0 (Depleted) in the table');
  assert.ok(tableHtml.includes('National Total (50 States + DC)'), 'Table must include National Total footer row');
  console.log('  PASS [4]: Voter Registration Menu renders national totals, all 51 jurisdictions, Total Pop, Non-Voters, Minors, Non-Citizens, and depleted status');

  console.log('\nALL v1.2.5.1 TESTS PASSED!');
})();
