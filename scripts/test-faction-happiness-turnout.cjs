#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO_DIR = path.resolve(__dirname, '..');

function parseIndexScripts(indexPath) {
  const html = fs.readFileSync(indexPath, 'utf8');
  const scripts = [];
  const re = /<script\s+[^>]*src=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const clean = m[1].split('?')[0].split('#')[0];
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) scripts.push(clean);
  }
  return scripts;
}

function loadEngine() {
  const store = {};
  const noop = () => {};
  const mockEl = {
    innerHTML: '', textContent: '', value: '',
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop, getAttribute: () => null, addEventListener: noop,
    querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML: noop,
    scrollIntoView: noop, closest: () => null,
  };
  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, Promise,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop, requestAnimationFrame: noop,
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
      clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    },
    document: {
      querySelector: () => mockEl, querySelectorAll: () => [], getElementById: () => mockEl,
      createElement: () => ({ ...mockEl }), head: { appendChild: noop }, body: { ...mockEl, appendChild: noop },
      addEventListener: noop,
    },
    navigator: {}, location: { href: 'http://localhost/', search: '', hash: '' },
    fetch: () => Promise.resolve({ ok: false, json: () => Promise.resolve({}), text: () => Promise.resolve('') }),
    structuredClone: typeof structuredClone === 'function' ? structuredClone : (v) => JSON.parse(JSON.stringify(v)),
    URL,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    Uint8Array, Int32Array, Float64Array, TextDecoder, TextEncoder, Buffer,
    Blob: globalThis.Blob, Response: globalThis.Response,
    DecompressionStream: globalThis.DecompressionStream, ReadableStream: globalThis.ReadableStream,
  };
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const rel of parseIndexScripts(path.join(REPO_DIR, 'index.html'))) {
    if (rel === 'app.js') break;
    vm.runInContext(fs.readFileSync(path.join(REPO_DIR, rel), 'utf8'), ctx, { filename: rel });
  }
  return { engine: ctx.window.PartyChairEngine, data: ctx.window.PartyChairData };
}

function assert(cond, msg) {
  if (!cond) {
    console.error(`❌ FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✅ PASS: ${msg}`);
}

const { engine, data } = loadEngine();
assert(typeof engine.computeFactionHappinessTurnoutFactor === 'function', 'computeFactionHappinessTurnoutFactor exported on PartyChairEngine');

const baseGame = engine.createGame({ templateId: 'people', seed: 202801 });
const pa = data.STATES.find((s) => s.id === 'PA');

// 1. Above threshold (avgH = 65)
const gHigh = JSON.parse(JSON.stringify(baseGame));
gHigh.factionHappiness = {};
gHigh.factionStandings = {};
(gHigh.factions || data.FACTIONS_CATALOG || []).filter((f) => f.partyId === 'people').forEach((f) => {
  gHigh.factionHappiness[f.id] = 65;
  gHigh.factionStandings[f.id] = 65;
});
gHigh.cohabitationTurnoutDrag = 0;

const fxHigh = engine.computeFactionHappinessTurnoutFactor(gHigh, 'player');
assert(fxHigh.factor === 1.0 && !fxHigh.belowThreshold && fxHigh.dragPct === 0, `Above threshold (avgH=65): factor=${fxHigh.factor}, dragPct=${fxHigh.dragPct}`);
const marginHigh = engine.presidentialStateMargin(gHigh, 'PA');
const supportHigh = engine.supportByState(gHigh, pa);
const fcHigh = engine.presidentialForecast(gHigh);

// 2. Below threshold (avgH = 38)
const gLow = JSON.parse(JSON.stringify(gHigh));
Object.keys(gLow.factionHappiness).forEach((k) => { gLow.factionHappiness[k] = 38; });
const fxLow = engine.computeFactionHappinessTurnoutFactor(gLow, 'player');
assert(fxLow.factor === 0.91 && fxLow.belowThreshold && fxLow.dragPct === 9, `Below threshold (avgH=38): factor=${fxLow.factor}, dragPct=${fxLow.dragPct}`);

const marginLow = engine.presidentialStateMargin(gLow, 'PA');
const supportLow = engine.supportByState(gLow, pa);
const fcLow = engine.presidentialForecast(gLow);

const marginDelta = Number((marginLow - marginHigh).toFixed(2));
const shareDelta = Number((supportLow.player - supportHigh.player).toFixed(2));
assert(Math.abs(marginDelta - (-4.5)) < 0.05, `Presidential PA margin shifted by ${marginDelta} pts (expected -4.5)`);
assert(shareDelta < -1.5 && shareDelta > -4.0, `supportByState(PA) player share shifted by ${shareDelta} pts (from ${supportHigh.player.toFixed(2)}% to ${supportLow.player.toFixed(2)}%)`);
assert(!Number.isNaN(marginLow) && !Number.isNaN(supportLow.player), 'Zero NaNs in margin and support');
assert((fcLow.electoralVotes?.player ?? 0) <= (fcHigh.electoralVotes?.player ?? 0), `Forecast player EVs reflected drag (${fcHigh.electoralVotes?.player} -> ${fcLow.electoralVotes?.player})`);

// 3. Cohabitation stacking (avgH = 38 + cohabitationTurnoutDrag = 3 -> 12% drag -> factor 0.88 -> -6.0 pts)
const gCohab = JSON.parse(JSON.stringify(gLow));
gCohab.cohabitationTurnoutDrag = 3;
const fxCohab = engine.computeFactionHappinessTurnoutFactor(gCohab, 'player');
assert(fxCohab.factor === 0.88 && fxCohab.dragPct === 12, `Cohabitation stacking: factor=${fxCohab.factor}, dragPct=${fxCohab.dragPct}`);
const marginCohab = engine.presidentialStateMargin(gCohab, 'PA');
const cohabDelta = Number((marginCohab - marginHigh).toFixed(2));
assert(Math.abs(cohabDelta - (-6.0)) < 0.05, `Presidential PA margin with cohabitation shifted by ${cohabDelta} pts (expected -6.0)`);

// 4. General Election resolution smoke with low happiness (0 NaNs)
const genLow = engine.resolveVersion01GeneralElection(gLow);
assert(Number.isFinite(genLow.seats) && !Number.isNaN(genLow.seats), `General election resolved cleanly under turnout drag (seats=${genLow.seats})`);

console.log('\n✅ ALL FACTION HAPPINESS TURNOUT WIRING CHECKS PASSED!');
