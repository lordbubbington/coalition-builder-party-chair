#!/usr/bin/env node
'use strict';

/**
 * Comprehensive Verification Suite for CB:PC v1.2.6:
 *  1. Version bump to 1.2.6 across package.json, build.js, index.html, ui-setup-views.js, persistence-core.js, engine.js, app.js
 *  2. Wyoming starting non-voting percentage lowered to 24.7%
 *  3. Ideological Lean on Non-Voter Recruitment (Close/Moderate/Hostile, 3-state & closest-party guarantees, Major-Party fit buffs for minor parties, UI visibility)
 *  4. Faction Size Hard Cap (20M voters) & Tighter Multi-Way Splits (+ merger cap guard, zero infinite loops)
 *  5. Tier 3 Milestone Realignment Event (4 player-perspective variants) & Tier 4/5 Per-Cycle Realignment (Economic + Social ONLY, incl. major-to-major)
 *  6. Organic Non-Extremist Faction Ideological Drift (0.1-0.5 weighted, 3 axes, clamped, extremists untouched)
 *  7. Static Party Metric — "Legitimacy" (1.00 per 100k represented, min 0.01 for any office, 2 decimals, save/load persistence, UI visibility)
 */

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
  elements.app = makeElement('div', 'app', doc);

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
    Math, Date, Set, Map, Array, Object, Number, String, Boolean, JSON, Promise,
    parseInt, parseFloat, isNaN, isFinite, setTimeout, clearTimeout,
    setInterval: () => 1, clearInterval: () => {},
    Zlib: zlib, Buffer, Uint8Array,
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    CompressionStream: globalThis.CompressionStream,
    Response: globalThis.Response,
    TextDecoder, TextEncoder,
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
  console.log('=== CB:PC v1.2.6 FULL FEATURE & QA VERIFICATION SUITE ===');
  const { ctx } = createHarness();
  for (let i = 0; i < 60 && (!ctx.window.PartyChairApp || !ctx.window.PartyChairEngine); i += 1) {
    await new Promise((r) => setTimeout(r, 15));
  }
  const Engine = ctx.window.PartyChairEngine;
  const DFL = ctx.window.DynamicFactionLifecycle;
  const CampaignOverhaul = ctx.window.CampaignOverhaul;
  assert.ok(Engine && DFL && CampaignOverhaul, 'Harness loaded Engine, DynamicFactionLifecycle, and CampaignOverhaul');

  // -------------------------------------------------------------------------
  // 1. Version Bump to 1.2.6
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const buildRaw = fs.readFileSync(path.join(ROOT, 'build.js'), 'utf8');
  const setupRaw = fs.readFileSync(path.join(ROOT, 'ui-setup-views.js'), 'utf8');
  const appRaw = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(/^1\.2\.(6|7)(\.\d+)?$/.test(pkg.version), 'package.json version must be 1.2.6+');
  assert.ok((htmlRaw.includes('?v=1.2.7') || htmlRaw.includes('?v=1.2.6')) && !htmlRaw.includes('?v=1.2.5.1'), 'index.html cache-busters updated to 1.2.6');
  assert.ok((buildRaw.includes('v1.2.7') || buildRaw.includes('v1.2.6')), 'build.js version updated to v1.2.6');
  assert.ok((setupRaw.includes('VERSION 1.2.7') || setupRaw.includes('VERSION 1.2.6')), 'ui-setup-views.js updated to 1.2.6');
  assert.ok((appRaw.includes('V1.2.7') || appRaw.includes('V1.2.6')), 'app.js footer updated to V1.2.6');
  assert.ok(/^partyChairGame\.save\.v1\.2\.(6|7)(\.\d+)?$/.test(Engine.SAVE_KEY), 'Engine.SAVE_KEY must be v1.2.6+');
  const game = Engine.createGame({ baseTemplateId: 'people', seed: 126001 });
  assert.ok(/^1\.2\.(6|7)(\.\d+)?$/.test(game.version), 'createGame().version must be 1.2.6+');
  console.log('  PASS [1]: Version 1.2.6 verified across all metadata, cache-busters, UI, and game state');

  // -------------------------------------------------------------------------
  // 2. Wyoming Non-Voting Percentage Fix (24.7%)
  // -------------------------------------------------------------------------
  const wy = game.voterModel.states.find((s) => s.stateId === 'WY');
  const wyNv = wy.nonVotingPopulations;
  const wyTotalPop = wy.representedVoters + wyNv.nonVoters + wyNv.minors + wyNv.nonCitizens;
  const wyPct = Number(((wyNv.nonVoters / wyTotalPop) * 100).toFixed(1));
  assert.strictEqual(wyPct, 24.7, `Wyoming starting non-voting percentage must be 24.7% (got ${wyPct}%)`);
  console.log(`  PASS [2]: Wyoming starting non-voting percentage fixed to ${wyPct}% (${wyNv.nonVoters.toLocaleString()} / ${wyTotalPop.toLocaleString()})`);

  // -------------------------------------------------------------------------
  // 3. Ideological Lean on Non-Voter Recruitment (Guarantees, Buffs & UI)
  // -------------------------------------------------------------------------
  const centerMap = Engine.buildStateIdeologicalCenterMap(game);
  const allSids = Object.keys(centerMap);

  // 3a. Guarantee 1: Every party has AT LEAST 3 penalty-free states (v1.2.7: extremist hardcoded parties start with 2 Close Fit states)
  for (const pid of ['people', 'heritage', 'liberty', 'green', 'constitution', 'socialist']) {
    const freeCount = allSids.filter((sid) => Engine.getStateNonVoterRecruitmentModifier(game, pid, sid, centerMap).baseFitMult === 1.0).length;
    const minFree = (pid === 'constitution' || pid === 'socialist') ? 2 : 3;
    assert.ok(freeCount >= minFree, `Party ${pid} must have at least ${minFree} penalty-free states (got ${freeCount})`);
  }

  // 3b. Guarantee 2: The ideologically closest party to each state is always Close Fit (baseFitMult === 1.0)
  for (const sid of ['VT', 'WY', 'PA', 'CA', 'TX', 'NH']) {
    const mods = ['people', 'heritage', 'liberty', 'green', 'constitution', 'socialist'].map((pid) =>
      Engine.getStateNonVoterRecruitmentModifier(game, pid, sid, centerMap)
    );
    const closest = [...mods].sort((a, b) => a.distance - b.distance)[0];
    assert.strictEqual(closest.effectiveFitTier, 'close', `Closest party (${closest.partyId}) to ${sid} must be Close Fit`);
    assert.strictEqual(closest.baseFitMult, 1.0, `Closest party (${closest.partyId}) to ${sid} must have 100% base yield`);
  }

  // 3c. Major-Party Fit Buffs for Minor Parties (+10% Moderate, +25% Hostile)
  const greenGame = Engine.createGame({ baseTemplateId: 'green', seed: 126002 });
  const gCenterMap = Engine.buildStateIdeologicalCenterMap(greenGame);
  const vtGreenMod = Engine.getStateNonVoterRecruitmentModifier(greenGame, 'green', 'VT', gCenterMap);
  const nhGreenMod = Engine.getStateNonVoterRecruitmentModifier(greenGame, 'green', 'NH', gCenterMap);
  const vtGopMod = Engine.getStateNonVoterRecruitmentModifier(greenGame, 'heritage', 'VT', gCenterMap);
  assert.ok(vtGreenMod.minorBuffBonus > 0, `Green Party in VT should receive a minor-party multi-party buff (GOP fit=${vtGopMod.effectiveFitTier}, buff=${vtGreenMod.minorBuffBonus})`);
  assert.ok(vtGreenMod.finalMultiplier >= nhGreenMod.finalMultiplier, `Green recruitment multiplier in VT (${vtGreenMod.finalMultiplier}) should be >= NH (${nhGreenMod.finalMultiplier})`);

  // Verify exact yield scaling in Organizing voter-registration-drive
  const orgTestGame = JSON.parse(JSON.stringify(greenGame));
  orgTestGame.phase = 'organizing';
  orgTestGame.politicalPower = 100;
  const vtBeforeRep = orgTestGame.voterModel.states.find((s) => s.stateId === 'VT').representedVoters;
  const afterVtReg = Engine.takeAction(orgTestGame, 'voter-registration-drive', { stateId: 'VT' });
  const vtAfterRep = afterVtReg.voterModel.states.find((s) => s.stateId === 'VT').representedVoters;
  const expectedVtGain = Math.max(1, Math.round(Engine.getRegistrationTierSpec(1).yield * vtGreenMod.finalMultiplier));
  assert.strictEqual(vtAfterRep - vtBeforeRep, expectedVtGain, `VT Organizing registration gain must match ideological modifier (${vtAfterRep - vtBeforeRep} vs ${expectedVtGain})`);

  // Verify UI visibility markers in app.js
  assert.ok(appRaw.includes('v126-recruit-fit-box'), 'Recruitment UI must display ideological fit box');
  assert.ok(appRaw.includes('Projected Recruitment:'), 'Recruitment UI must display projected total voters');
  console.log(`  PASS [3]: Ideological non-voter recruitment lean, 3-state & closest-party guarantees, minor-party buffs (VT Green=${vtGreenMod.finalPct}% vs NH=${nhGreenMod.finalPct}%), and UI visibility verified`);

  // -------------------------------------------------------------------------
  // 4. Faction Size Hard Cap (20M) & Tighter Splits
  // -------------------------------------------------------------------------
  const capGame = Engine.createGame({ baseTemplateId: 'people', seed: 126003 });
  const targetFac = capGame.factions.find((f) => f.id === 'dem_liberal_establishment');
  const origSliders = { ...targetFac.sliders };
  // Inflate to 34M voters across voterModel to force 3+ child split
  const inflateVoters = 34_000_000;
  targetFac.voters = inflateVoters;
  targetFac.targetVoters = inflateVoters;
  if (capGame.voterModel.factions) capGame.voterModel.factions[targetFac.id] = inflateVoters;
  const st0 = capGame.voterModel.states[0];
  capGame.voterModel.states.forEach((st, idx) => {
    if (!st.factions) st.factions = {};
    st.factions[targetFac.id] = idx === 0 ? inflateVoters : 0;
  });

  const capSplits = DFL.enforceFactionSizeHardCap(capGame, () => 0.5);
  assert.strictEqual(capSplits.length, 1, '34M faction must trigger hard-cap split');
  const splitEvt = capSplits[0];
  assert.ok(splitEvt.children.length >= 3, `34M faction must split into 3+ children (got ${splitEvt.children.length})`);
  const childSum = splitEvt.children.reduce((s, c) => s + DFL.getFactionVoters(capGame, c), 0);
  assert.strictEqual(childSum, inflateVoters, 'Hard-cap split must conserve 100% of voters');
  splitEvt.children.forEach((c) => {
    const cv = DFL.getFactionVoters(capGame, c);
    assert.ok(cv <= 20_000_000, `Every split child must be <= 20M voters (got ${cv})`);
    const distFromParent = Math.hypot(c.sliders.social - origSliders.social, c.sliders.economic - origSliders.economic);
    assert.ok(distFromParent <= 0.85, `Hard-cap split children must have tighter ideological spread than standard splits (got dist=${distFromParent.toFixed(2)})`);
  });
  // Verify state-level voter conservation & no infinite split loop on second pass
  const st0ChildSum = splitEvt.children.reduce((s, c) => s + Number(st0.factions[c.id] || 0), 0);
  assert.strictEqual(st0ChildSum, inflateVoters, 'State-level voters must be 100% conserved across split children');
  assert.strictEqual(DFL.enforceFactionSizeHardCap(capGame, () => 0.5).length, 0, 'Second pass must not trigger infinite split loop');
  console.log(`  PASS [4]: 20M faction hard cap forced ${splitEvt.children.length}-way tighter split with 100% voter conservation & zero loop`);

  // -------------------------------------------------------------------------
  // 5. Tier 3 / 4 / 5 Ideological Faction Realignment (Economic + Social ONLY)
  // -------------------------------------------------------------------------
  // 5a. Governance axis is completely ignored
  const esDist = Engine.computeEconomicSocialDistance(
    { economic: 3.0, social: 2.5, governance: 1.0 },
    { economic: 3.0, social: 2.5, governance: 10.0 }
  );
  assert.strictEqual(esDist, 0, 'computeEconomicSocialDistance must ignore Governance axis completely');

  // 5b. Tier 3 Milestone Event + all 4 distinct event text variants
  const t3Game = Engine.createGame({ baseTemplateId: 'green', seed: 126004 });
  const greenLead = Engine.getPartyLeadingFactionObj(t3Game, 'green');
  assert.ok(greenLead, 'Green Party has a leading faction');
  greenLead.sliders = { economic: 2.0, social: 2.0, governance: 9.5 }; // Extreme Governance diff to prove it is ignored!
  const demLeft = t3Game.factions.find((f) => f.id === 'dem_capital_l_left');
  demLeft.sliders = { economic: 2.1, social: 2.1, governance: 1.5 }; // Very close to Green on Econ+Social, far on Governance
  // Ensure demLeft >= 2M voters
  if (t3Game.voterModel.factions) t3Game.voterModel.factions[demLeft.id] = 5_000_000;
  const prevTiers = { ...t3Game.partyTiers, green: 2 };
  const nextTiers = { ...t3Game.partyTiers, green: 3 };
  t3Game.partyTiers = nextTiers;

  const t3Events = Engine.evaluateTier3RealignmentMilestone(t3Game, prevTiers, nextTiers, 2032);
  assert.strictEqual(t3Events.length, 1, 'Crossing to Tier 3 must fire Tier 3 realignment event');
  assert.strictEqual(demLeft.partyId, 'green', 'Qualifying >=2M major faction closer on Econ+Social must move to Green Party');
  assert.strictEqual(t3Events[0].variant, 'player_gaining_third_party', 'Variant 1: player is gaining 3rd party');

  // Verify all 4 distinct player-perspective variants
  const v1 = Engine.buildTier3RealignmentEventPayload({ ...t3Game, player: { ...t3Game.player, baseTemplateId: 'green', custom: false } }, { thirdPartyId: 'green', fromMajorPartyId: 'people', faction: demLeft, votersMoved: 5_000_000, year: 2032 });
  const v2 = Engine.buildTier3RealignmentEventPayload({ ...t3Game, player: { ...t3Game.player, baseTemplateId: 'people', custom: false } }, { thirdPartyId: 'green', fromMajorPartyId: 'people', faction: demLeft, votersMoved: 5_000_000, year: 2032 });
  const v3 = Engine.buildTier3RealignmentEventPayload({ ...t3Game, player: { ...t3Game.player, baseTemplateId: 'heritage', custom: false } }, { thirdPartyId: 'green', fromMajorPartyId: 'people', faction: demLeft, votersMoved: 5_000_000, year: 2032 });
  const v4 = Engine.buildTier3RealignmentEventPayload({ ...t3Game, player: { ...t3Game.player, baseTemplateId: 'liberty', custom: false } }, { thirdPartyId: 'green', fromMajorPartyId: 'people', faction: demLeft, votersMoved: 5_000_000, year: 2032 });
  assert.deepStrictEqual([v1.variant, v2.variant, v3.variant, v4.variant], [
    'player_gaining_third_party',
    'player_losing_major_party',
    'player_other_major_party',
    'player_other_minor_party',
  ], 'All 4 Tier 3 event variants must resolve accurately');
  assert.strictEqual(new Set([v1.headline, v2.headline, v3.headline, v4.headline]).size, 4, 'All 4 Tier 3 event headlines must be distinct');
  assert.strictEqual(new Set([v1.body, v2.body, v3.body, v4.body]).size, 4, 'All 4 Tier 3 event bodies must be distinct');

  // 5c. Tier 4 & 5 Per-Cycle Realignment (including major-to-major: GOP faction closer to Dem leading faction switches to Dem)
  const t45Game = Engine.createGame({ baseTemplateId: 'people', seed: 126005 });
  const demLead = Engine.getPartyLeadingFactionObj(t45Game, 'people');
  const gopLead = Engine.getPartyLeadingFactionObj(t45Game, 'heritage');
  const gopMod = t45Game.factions.find((f) => f.partyId === 'heritage' && f.id !== gopLead.id && Engine.computeEconomicSocialDistance(f.sliders, gopLead.sliders) >= 0);
  gopMod.sliders = { economic: demLead.sliders.economic, social: demLead.sliders.social, governance: 9.5 };
  if (t45Game.voterModel.factions) t45Game.voterModel.factions[gopMod.id] = 4_000_000;
  const t45Transfers = Engine.evaluateTier45PerCycleRealignment(t45Game, 2032);
  assert.ok(t45Transfers.some((tr) => tr.factionId === gopMod.id && tr.fromPartyId === 'heritage' && tr.toPartyId === 'people'), 'Tier 4/5 per-cycle realignment must move GOP faction closer to Dem leading faction to Democrats');
  console.log('  PASS [5]: Tier 3 milestone (all 4 distinct text variants) & Tier 4/5 per-cycle Economic+Social-only realignment verified');

  // -------------------------------------------------------------------------
  // 6. Organic Non-Extremist Faction Ideological Drift
  // -------------------------------------------------------------------------
  const driftGame = Engine.createGame({ baseTemplateId: 'people', seed: 126006 });
  const extFac = driftGame.factions.find((f) => f.isExtremist || f.extremist);
  assert.ok(extFac, 'Game has at least one extremist faction');
  const extBefore = { ...extFac.sliders };
  const drifts = Engine.applyOrganicFactionIdeologicalDrift(driftGame);
  assert.ok(drifts.length > 0, 'Non-extremist factions must drift each cycle');
  assert.deepStrictEqual({ ...extFac.sliders }, extBefore, 'Extremist factions must NOT drift');
  drifts.forEach((d) => {
    assert.ok(['governance', 'economic', 'social'].includes(d.axis), 'Drift axis must be one of governance/economic/social');
    assert.ok(Math.abs(d.rawDelta) >= 0.099 && Math.abs(d.rawDelta) <= 0.501, `Drift magnitude must be 0.1..0.5 (got ${d.rawDelta})`);
    assert.ok(d.after >= 1 && d.after <= 10, `Drifted slider must remain within [1, 10] (got ${d.after})`);
  });

  // Weighting verification: 0.1 most common, 0.5 least common
  const counts = { '0.1': 0, '0.2': 0, '0.3': 0, '0.4': 0, '0.5': 0 };
  let lcg = 1234567;
  const nextR = () => { lcg = (lcg * 1664525 + 1013904223) >>> 0; return lcg / 4294967296; };
  const sampleGame = { year: 2030, seed: 99, factions: [{ id: 'test_mod', name: 'Test Mod', isExtremist: false, sliders: { economic: 5.5, social: 5.5, governance: 5.5 } }] };
  for (let i = 0; i < 1000; i++) {
    sampleGame.factions[0].sliders = { economic: 5.5, social: 5.5, governance: 5.5 };
    const r = Engine.applyOrganicFactionIdeologicalDrift(sampleGame, nextR)[0];
    counts[Math.abs(r.rawDelta).toFixed(1)] += 1;
  }
  assert.ok(counts['0.1'] > counts['0.2'] && counts['0.2'] > counts['0.3'] && counts['0.3'] > counts['0.4'] && counts['0.4'] > counts['0.5'], `Drift weights must be strictly descending 0.1 > 0.2 > 0.3 > 0.4 > 0.5 (got ${JSON.stringify(counts)})`);
  console.log(`  PASS [6]: Organic non-extremist ideological drift verified (weights: ${JSON.stringify(counts)}, extremists untouched)`);

  // -------------------------------------------------------------------------
  // 7. New Static Party Metric — "Legitimacy"
  // -------------------------------------------------------------------------
  // 7a. Major party starts with high positive Legitimacy persisted on game
  assert.ok(game.legitimacy > 100, `Major party must have substantial starting Legitimacy (got ${game.legitimacy})`);
  assert.strictEqual(game.partyLegitimacy.people, game.legitimacy, 'game.partyLegitimacy must match player Legitimacy');

  // 7b. Minor party with 0 offices has 0 Legitimacy; holding 1 tiny office representing 500 people gives exact minimum 0.01
  const zeroOfficeGame = Engine.createGame({ baseTemplateId: 'green', seed: 126007 });
  zeroOfficeGame.governingParty = 'people';
  zeroOfficeGame.sittingMembers = [];
  zeroOfficeGame.governorships = {};
  zeroOfficeGame.stateHouseSeatCounts = {};
  zeroOfficeGame.stateSenateSeatCounts = {};
  assert.strictEqual(Engine.computePartyLegitimacy(zeroOfficeGame, 'green').legitimacy, 0, '0 offices held must yield 0 Legitimacy');

  // Add 1 state house seat in a tiny 500-person district (500 / 100,000 = 0.005 -> clamped to min 0.01)
  zeroOfficeGame.stateHouseSeatCounts = { WY: { green: 1, total: 1000 } }; // ~483 people represented
  const tinyLeg = Engine.computePartyLegitimacy(zeroOfficeGame, 'green');
  assert.strictEqual(tinyLeg.legitimacy, 0.01, `Holding any office must yield minimum 0.01 Legitimacy (got ${tinyLeg.legitimacy})`);

  // Add 1 WY Governor (~483,433 people -> ~4.83 Legitimacy)
  zeroOfficeGame.stateHouseSeatCounts = {};
  zeroOfficeGame.governorships = { WY: 'green' };
  const wyGovLeg = Engine.computePartyLegitimacy(zeroOfficeGame, 'green');
  const expectedWyGovLeg = Number((wyTotalPop / 100_000).toFixed(2));
  assert.strictEqual(wyGovLeg.legitimacy, expectedWyGovLeg, `WY Governor Legitimacy must equal totalPop/100k (${wyGovLeg.legitimacy} vs ${expectedWyGovLeg})`);

  // UI visibility check
  assert.ok(appRaw.includes('v126-legitimacy-panel') && appRaw.includes('data-hud-pill="legitimacy"'), 'Legitimacy must be rendered in Party Information tab and HUD');
  console.log(`  PASS [7]: Static Legitimacy metric verified (Dem=${game.legitimacy.toFixed(2)}, 0 offices=0, tiny seat=0.01, WY Gov=${wyGovLeg.legitimacy.toFixed(2)})`);

  console.log('\nALL v1.2.6 TESTS PASSED!');
})();
