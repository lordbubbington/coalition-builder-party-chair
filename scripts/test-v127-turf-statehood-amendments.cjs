'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');

function loadBrowserEnv() {
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    Map,
    Set,
    Error,
    TypeError,
    RangeError,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout,
    clearTimeout,
    Buffer,
    Uint8Array,
    TextDecoder,
    TextEncoder,
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    btoa: (bin) => Buffer.from(bin, 'binary').toString('base64'),
    URLSearchParams,
    Promise,
    Blob: globalThis.Blob,
    DecompressionStream: globalThis.DecompressionStream,
    CompressionStream: globalThis.CompressionStream,
    Response: globalThis.Response,
    crypto: globalThis.crypto,
    window: {},
    addEventListener: () => {},
    document: {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      createElement: () => ({ style: {}, setAttribute: () => {}, appendChild: () => {}, addEventListener: () => {} }),
      head: { appendChild: () => {} },
      body: { appendChild: () => {} },
    },
    localStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    },
  };
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((m) => m[1].split('?')[0])
    .filter((f) => f !== 'app.js');

  const ctx = vm.createContext(sandbox);
  for (const file of scripts) {
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
    vm.runInContext(code, ctx, { filename: file });
  }
  return ctx;
}

function runTests() {
  console.log('=== CB:PC v1.2.7 FULL FEATURE & QA VERIFICATION SUITE ===');
  const ctx = loadBrowserEnv();
  const Engine = ctx.PartyChairEngine;
  const Data = ctx.PartyChairData;
  const FactionsData = ctx.PartyChairData;
  const Trifecta = ctx.TrifectaReformsCore;
  const DistrictLoader = ctx.DistrictMapLibrary;

  assert.ok(Engine, 'PartyChairEngine must load');
  assert.ok(Data, 'PartyChairData must load');
  assert.ok(FactionsData, 'PartyChairFactions015 must load');
  assert.ok(Trifecta, 'PartyChairTrifectaReformsCore must load');
  assert.ok(DistrictLoader, 'PartyChairDistrictLibraryLoader must load');

  // -------------------------------------------------------------------------
  // 1. Version 1.2.7 (3-digit player-visible version) & BUILD_EXE.bat CRLF
  // -------------------------------------------------------------------------
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.strictEqual(pkg.version, '1.2.7', `package.json version must be 1.2.7 (got ${pkg.version})`);

  const batRaw = fs.readFileSync(path.join(ROOT, 'BUILD_EXE.bat'), 'utf8');
  assert.ok(batRaw.includes('1.2.7'), 'BUILD_EXE.bat must reference 1.2.7');
  assert.ok(batRaw.includes('\r\n'), 'BUILD_EXE.bat must preserve CRLF line endings');

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('1.2.7'), 'index.html must reference 1.2.7');

  const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(appJs.includes('1.2.7'), 'app.js must display 1.2.7');
  assert.ok(appJs.includes('Constitutional Amendments'), 'app.js must include Constitutional Amendments tracker');

  const uiSetupJs = fs.readFileSync(path.join(ROOT, 'ui-setup-views.js'), 'utf8');
  assert.ok(uiSetupJs.includes('1.2.7'), 'ui-setup-views.js must display 1.2.7');

  const game = Engine.createGame({ baseTemplateId: 'people', seed: 127001 });
  assert.strictEqual(game.version, '1.2.7', `New game version must be 1.2.7 (got ${game.version})`);
  console.log('  PASS [1]: Version 1.2.7 verified across metadata, UI, game state, and BUILD_EXE.bat CRLF');

  // -------------------------------------------------------------------------
  // 2. Communist Faction Removal & Merger into Socialists
  // -------------------------------------------------------------------------
  const allCatalogIds = (FactionsData.FACTION_CATALOG || []).map((f) => f.id);
  assert.ok(!allCatalogIds.includes('soc_communists'), 'soc_communists must be removed from FACTION_CATALOG');
  assert.strictEqual(FactionsData.FACTION_NATIONAL_TOTALS.soc_communists, undefined, 'soc_communists must not exist in FACTION_NATIONAL_TOTALS');
  assert.strictEqual(FactionsData.FACTION_NATIONAL_TOTALS.soc_socialists, 241200, `soc_socialists total must be 241200 (got ${FactionsData.FACTION_NATIONAL_TOTALS.soc_socialists})`);

  const matrixSocSum = Object.values(FactionsData.FACTION_STATE_MATRIX || {}).reduce((acc, row) => {
    assert.strictEqual(row.soc_communists, undefined, 'soc_communists must not exist in any FACTION_STATE_MATRIX state row');
    return acc + (Number(row.soc_socialists) || 0);
  }, 0);
  assert.strictEqual(matrixSocSum, 241200, `Sum of soc_socialists across states must be 241200 (got ${matrixSocSum})`);

  const socActiveFactions = game.factions.filter((f) => f.partyId === 'socialist' && f.active !== false && !f.lockedUntilPrStatehood);
  assert.strictEqual(socActiveFactions.length, 1, `Socialist party must start with 1 faction (got ${socActiveFactions.length})`);
  assert.strictEqual(socActiveFactions[0].id, 'soc_socialists', 'Sole Socialist faction must be soc_socialists');

  const conActiveFactions = game.factions.filter((f) => f.partyId === 'constitution' && f.active !== false && !f.lockedUntilPrStatehood);
  assert.strictEqual(conActiveFactions.length, 1, `Constitution party must start with 1 faction (got ${conActiveFactions.length})`);
  assert.strictEqual(conActiveFactions[0].id, 'con_christian_dominionists', 'Sole Constitution faction must be con_christian_dominionists');

  // Verify legacy save migration folds soc_communists into soc_socialists
  const legacySave = JSON.parse(JSON.stringify(game));
  legacySave.version = '1.2.6.4';
  legacySave.factions.push({
    id: 'soc_communists',
    name: 'Communists',
    partyId: 'socialist',
    active: true,
    targetVoters: 96400, representedVoters: 96400,
    ideology: { social: 1.0, economic: 1.0, governance: 9.0 },
  });
  const socBeforeMig = legacySave.factions.find((f) => f.id === 'soc_socialists').targetVoters || 0;
  const caBeforeMig = legacySave.voterModel.states.find((s) => s.stateId === 'CA');
  caBeforeMig.factions.soc_communists = 12300;
  const caSocBefore = caBeforeMig.factions.soc_socialists || 0;
  Engine.migrateV127Save(legacySave);
  assert.ok(!legacySave.factions.some((f) => f.id === 'soc_communists'), 'Migration must remove soc_communists faction');
  const socAfterMig = legacySave.factions.find((f) => f.id === 'soc_socialists').targetVoters || 0;
  assert.strictEqual(socAfterMig, socBeforeMig + 96400, 'Migration must merge soc_communists national voters into soc_socialists');
  assert.strictEqual(caBeforeMig.factions.soc_communists, undefined, 'Migration must remove state soc_communists key');
  assert.strictEqual(caBeforeMig.factions.soc_socialists, caSocBefore + 12300, 'Migration must merge state soc_communists voters into soc_socialists');
  console.log('  PASS [2]: soc_communists removed, 96,400 voters merged into soc_socialists (241,200), legacy save migration verified');

  // -------------------------------------------------------------------------
  // 3. Hardcoded Faction Turf Ratings & Tier Progression
  // -------------------------------------------------------------------------
  const profiles = Engine.FACTION_HARDCODED_TURF_PROFILES;
  assert.ok(profiles && Object.keys(profiles).length === 7, 'Must have exactly 7 hardcoded faction turf profiles');

  const centerMap = Engine.buildStateIdeologicalCenterMap(game);

  // Verify starting Close Fit, Moderate Turf, and Hostile Turf for all 7 factions
  const expectedStart = {
    con_christian_dominionists: {
      close: ['UT', 'NV'],
      moderate: ['ID', 'OR', 'WY', 'MI', 'CO', 'SC'],
      hostileSample: 'MA',
    },
    soc_socialists: {
      close: ['VT', 'CA'],
      moderate: ['IA', 'NJ', 'UT', 'NY', 'OR', 'RI'],
      hostileSample: 'WY',
    },
    lib_true_libertarians: {
      close: ['AK', 'KS'],
      moderate: ['MT', 'WY', 'CO', 'TX', 'ME'],
      hostileSample: 'ID', // in futureTurf, so hostile at Tier 0
    },
    lib_ancaps: {
      close: ['KS'],
      moderate: ['TX', 'NH', 'WY'],
      hostileSample: 'SD',
    },
    lib_classical_liberals: {
      close: ['IN', 'KY'],
      moderate: ['MO', 'MT', 'KS', 'CO', 'AZ', 'TX'],
      hostileSample: 'WV',
    },
    grn_eco_socialist_vanguard: {
      close: ['CA', 'AK', 'IL'],
      moderate: ['MI', 'HI', 'CO', 'AZ'],
      hostileSample: 'WI',
    },
    grn_yimby: {
      close: ['AK', 'OR', 'CA'],
      moderate: ['MD', 'CO', 'CT', 'HI', 'VT'],
      hostileSample: 'NH',
    },
  };

  for (const [fid, exp] of Object.entries(expectedStart)) {
    const fac = game.factions.find((f) => f.id === fid);
    assert.ok(fac, `Faction ${fid} must exist`);
    for (const st of exp.close) {
      const fit = Engine.computeFactionStateFit(fac, centerMap[st], game, st);
      assert.strictEqual(fit.tier, 'close', `${fid} in ${st} must start as Close Fit (got ${fit.tier})`);
      assert.strictEqual(fit.mult, 1.0, `${fid} in ${st} Close Fit mult must be 1.0`);
    }
    for (const st of exp.moderate) {
      const fit = Engine.computeFactionStateFit(fac, centerMap[st], game, st);
      assert.strictEqual(fit.tier, 'moderate', `${fid} in ${st} must start as Moderate Turf (got ${fit.tier})`);
      assert.strictEqual(fit.label, 'Moderate Turf', `Moderate turf label must be 'Moderate Turf' (got ${fit.label})`);
      assert.strictEqual(fit.mult, 0.5, `${fid} in ${st} Moderate Turf mult must be 0.5`);
    }
    const hostileFit = Engine.computeFactionStateFit(fac, centerMap[exp.hostileSample], game, exp.hostileSample);
    assert.strictEqual(hostileFit.tier, 'hostile', `${fid} in ${exp.hostileSample} must start as Hostile Turf (got ${hostileFit.tier})`);
    assert.ok(hostileFit.mult >= 0.1 && hostileFit.mult <= 0.2, `${fid} Hostile Turf mult must be distance-scaled 0.10-0.20 (got ${hostileFit.mult})`);
  }

  // Extremist Tier 1, Tier 2, Tier 3 (solo) progression
  const conGame = Engine.createGame({ baseTemplateId: 'constitution', seed: 127002 });
  Engine.syncFactionTurfProgression(conGame, { constitution: 1 });
  const conState1 = conGame.factionTurfStates.con_christian_dominionists;
  assert.strictEqual(conState1.close.length, 3, `Constitution Tier 1 must have 3 Close Fit states (got ${conState1.close.length})`);
  assert.ok(conState1.moderate.includes('PA') && conState1.moderate.includes('MO'), 'Constitution Tier 1 must add PA and MO to Moderate Turf');
  assert.strictEqual(conState1.moderate.length, 7, `Constitution Tier 1 must have 7 Moderate Turf states (6 - 1 + 2 = 7, got ${conState1.moderate.length})`);

  Engine.syncFactionTurfProgression(conGame, { constitution: 2 });
  const conState2 = conGame.factionTurfStates.con_christian_dominionists;
  assert.strictEqual(conState2.close.length, 4, `Constitution Tier 2 must have 4 Close Fit states (got ${conState2.close.length})`);
  assert.strictEqual(conState2.moderate.length, 8, `Constitution Tier 2 must have 8 Moderate Turf states (7 - 1 + 2 = 8, got ${conState2.moderate.length})`);

  Engine.syncFactionTurfProgression(conGame, { constitution: 3 });
  const conState3 = conGame.factionTurfStates.con_christian_dominionists;
  assert.strictEqual(conState3.close.length, 5, `Constitution Tier 3 solo must have 5 Close Fit states (got ${conState3.close.length})`);
  assert.strictEqual(conState3.moderate.length, 9, `Constitution Tier 3 solo must have 9 Moderate Turf states (8 - 1 + 2 = 9, got ${conState3.moderate.length})`);

  // Extremist Tier 3 BLOCKED when another faction is in the party
  const socGameBlocked = Engine.createGame({ baseTemplateId: 'socialist', seed: 127003 });
  Engine.syncFactionTurfProgression(socGameBlocked, { socialist: 2 });
  const socBeforeT3Close = socGameBlocked.factionTurfStates.soc_socialists.close.length;
  const socBeforeT3Mod = socGameBlocked.factionTurfStates.soc_socialists.moderate.length;
  socGameBlocked.factions.push({
    id: 'soc_extra_ally',
    name: 'Extra Ally',
    partyId: 'socialist',
    active: true,
    voters: 100000,
    ideology: { social: 3.0, economic: 3.0, governance: 5.0 },
  });
  Engine.syncFactionTurfProgression(socGameBlocked, { socialist: 3 });
  assert.strictEqual(socGameBlocked.factionTurfStates.soc_socialists.close.length, socBeforeT3Close, 'Extremist Tier 3 must NOT promote if another faction is in party');
  assert.strictEqual(socGameBlocked.factionTurfStates.soc_socialists.moderate.length, socBeforeT3Mod, 'Extremist Tier 3 must NOT add moderate turfs if another faction is in party');

  // Libertarian & Green Tier 2 Future Turf ordering: Future Turf added BEFORE random Moderate -> Close promotion
  let sawFuturePromotedToClose = false;
  for (let s = 1; s <= 40; s++) {
    const libG = Engine.createGame({ baseTemplateId: 'liberty', seed: 127100 + s });
    Engine.syncFactionTurfProgression(libG, { liberty: 2 });
    const ancState = libG.factionTurfStates.lib_ancaps;
    assert.strictEqual(ancState.close.length, 2, 'AnCaps Tier 2 must have 2 Close Fit states (1 start + 1 promoted)');
    assert.strictEqual(ancState.moderate.length, 4, 'AnCaps Tier 2 must have 4 Moderate Turf states (3 start + 2 future - 1 promoted)');
    if (ancState.close.includes('SD') || ancState.close.includes('ND')) {
      sawFuturePromotedToClose = true;
    }
  }
  assert.ok(sawFuturePromotedToClose, 'Future Turf (SD/ND for AnCaps) must be added to Moderate Turf BEFORE random promotion so it can be promoted immediately at Tier 2');

  // Override rule: newly added non-hardcoded faction overrides hardcoded Hostile Turf via best-faction fit
  const overrideGame = Engine.createGame({ baseTemplateId: 'constitution', seed: 127004 });
  const maBeforeOverride = Engine.getStateNonVoterRecruitmentModifier(overrideGame, 'constitution', 'MA', centerMap);
  assert.strictEqual(maBeforeOverride.effectiveFitTier, 'hostile', 'Constitution in MA must start Hostile');
  overrideGame.factions.push({
    id: 'con_ma_override',
    name: 'Bay State Override',
    partyId: 'constitution',
    active: true,
    voters: 50000,
    sliders: { ...centerMap.MA },
  });
  const maAfterOverride = Engine.getStateNonVoterRecruitmentModifier(overrideGame, 'constitution', 'MA', centerMap);
  assert.strictEqual(maAfterOverride.effectiveFitTier, 'close', 'Added faction aligned with MA must override hardcoded Hostile Turf to Close Fit');
  console.log('  PASS [3]: Hardcoded faction turf ratings, Extremist Tier 1/2/3 (and multi-faction block), Lib/Grn Future Turf ordering, and override rule verified');

  // -------------------------------------------------------------------------
  // 4. Additive Bordering State-Legislative Seat Bonus (+0.25%/seat, cap +25%)
  // -------------------------------------------------------------------------
  const borderGame = Engine.createGame({ baseTemplateId: 'liberty', seed: 127005 });
  // Clear all state leg seats for liberty, then set exact seats in states bordering KS (CO, MO, NE, OK)
  for (const stCode of Object.keys(borderGame.stateHouseSeatCounts || {})) {
    borderGame.stateHouseSeatCounts[stCode].liberty = 0;
  }
  for (const stCode of Object.keys(borderGame.stateSenateSeatCounts || {})) {
    borderGame.stateSenateSeatCounts[stCode].liberty = 0;
  }
  const zeroBonus = Engine.getBorderingStateLegBonus(borderGame, 'liberty', 'KS');
  assert.strictEqual(zeroBonus.totalBorderSeats, 0);
  assert.strictEqual(zeroBonus.bonus, 0);

  // Give liberty 20 lower + 10 upper in CO and 10 lower in MO = 40 bordering seats -> +10% (+0.10)
  borderGame.stateHouseSeatCounts.CO.liberty = 20;
  borderGame.stateSenateSeatCounts.CO.liberty = 10;
  borderGame.stateHouseSeatCounts.MO.liberty = 10;
  const fortyBonus = Engine.getBorderingStateLegBonus(borderGame, 'liberty', 'KS');
  assert.strictEqual(fortyBonus.totalBorderSeats, 40, `Expected 40 neighboring seats (got ${fortyBonus.totalBorderSeats})`);
  assert.ok(Math.abs(fortyBonus.bonus - 0.10) < 1e-9, `Expected +0.10 bonus for 40 seats (got ${fortyBonus.bonus})`);

  // Verify cap at +0.25 (100+ seats)
  borderGame.stateHouseSeatCounts.MO.liberty = 120;
  const cappedBonus = Engine.getBorderingStateLegBonus(borderGame, 'liberty', 'KS');
  assert.strictEqual(cappedBonus.totalBorderSeats, 150);
  assert.ok(Math.abs(cappedBonus.bonus - 0.25) < 1e-9, `Expected +0.25 cap (got ${cappedBonus.bonus})`);

  // Verify ADDITIVE before multiplicative minor-party buff:
  // finalMultiplier = (baseFitMult + borderSeatBonus) * (1 + minorBuffBonus)
  const modCheck = Engine.getStateNonVoterRecruitmentModifier(borderGame, 'liberty', 'NE', centerMap);
  const expectedFinal = Number(((modCheck.baseFitMult + modCheck.borderSeatBonus) * (1 + modCheck.minorBuffBonus)).toFixed(4));
  assert.ok(Math.abs(modCheck.finalMultiplier - expectedFinal) < 0.001, `Final mult must be (baseFit + borderBonus) * (1 + minorBuff): expected ${expectedFinal}, got ${modCheck.finalMultiplier}`);

  // Verify it also works for major parties (people / heritage)
  const demBorderBonus = Engine.getBorderingStateLegBonus(game, 'people', 'PA');
  assert.ok(demBorderBonus.totalBorderSeats > 0 && demBorderBonus.bonus > 0, 'Major party (people) must also receive bordering state-legislative seat bonus');
  console.log('  PASS [4]: Additive bordering state-leg seat bonus (+0.25%/seat, cap +25%, pre-multiplicative, all parties) verified');

  // Helper to set exact chamber seat counts on sittingMembers for statehood/amendment tests
  function setChamberPartySeats(g, office, demCount, totalSeats) {
    g.sittingMembers = (g.sittingMembers || []).filter((m) => m.office !== office);
    for (let i = 0; i < totalSeats; i++) {
      g.sittingMembers.push({
        id: `test-${office}-${i}`,
        name: `Member ${i}`,
        office,
        stateId: 'CA',
        party: i < demCount ? 'people' : 'heritage',
        caucus: i < demCount ? 'people' : 'heritage',
      });
    }
  }

  // -------------------------------------------------------------------------
  // 5. Puerto Rico Territory & Statehood
  // -------------------------------------------------------------------------
  const prGame = Engine.createGame({ baseTemplateId: 'people', seed: 127006 });
  assert.strictEqual(prGame.prStatehood, false, 'PR must start as a territory (prStatehood === false)');
  assert.ok(!prGame.voterModel.states.some((s) => s.stateId === 'PR'), 'PR must be excluded from voterModel.states while a territory');

  // Map includes PR even while territory
  const mapStatesBefore = DistrictLoader.getMapStates(prGame);
  const prMapBefore = mapStatesBefore.find((s) => s.id === 'PR' || s.stateId === 'PR');
  assert.ok(prMapBefore, 'Map states must include Puerto Rico even while territory');
  assert.strictEqual(prMapBefore.isTerritory, true, 'PR map state must have isTerritory: true before statehood');

  // All 6 PR factions locked/hidden while territory
  const prFactionsBefore = prGame.factions.filter((f) => f.id.startsWith('pr_'));
  assert.strictEqual(prFactionsBefore.length, 6, `Must have 6 PR-native factions (got ${prFactionsBefore.length})`);
  for (const pf of prFactionsBefore) {
    assert.strictEqual(pf.lockedUntilPrStatehood, true, `${pf.id} must be lockedUntilPrStatehood while territory`);
    assert.strictEqual(pf.inactive, true, `${pf.id} must be inactive while territory`);
    assert.strictEqual(pf.locked, true, `${pf.id} must be locked while territory`);
    assert.strictEqual(pf.hidden, true, `${pf.id} must be hidden while territory`);
  }

  // +5% per-cycle territory growth across every pool
  const spec0 = JSON.parse(JSON.stringify(prGame.prTerritoryData));
  Engine.growPrTerritoryCycle(prGame);
  const spec1 = prGame.prTerritoryData;
  assert.strictEqual(spec1.nonVoters, Math.round(spec0.nonVoters * 1.05), 'PR nonVoters must grow +5% per cycle');
  assert.strictEqual(spec1.minors, Math.round(spec0.minors * 1.05), 'PR minors must grow +5% per cycle');
  assert.strictEqual(spec1.nonCitizens, Math.round(spec0.nonCitizens * 1.05), 'PR nonCitizens must grow +5% per cycle');
  assert.strictEqual(spec1.factions.pr_liberal_statehooders, Math.round(spec0.factions.pr_liberal_statehooders * 1.05), 'PR factions must grow +5% per cycle');

  // A trifecta alone cannot admit a territory. Hold a negotiated roll call.
  prGame.governingParty = 'people';
  prGame.partyLegitimacy = { people: 60, heritage: 40 };
  prGame.phase = 'off-cycle-interlude';
  prGame.offCycle = { active: true };
  prGame.factions = prGame.factions.map(f => ({ ...f, sliders: {
    economic: f.partyId === 'people' ? 4 : 10, social: f.partyId === 'people' ? 4 : 10,
    governance: f.partyId === 'people' ? 4 : 10,
  } }));
  setChamberPartySeats(prGame, 'senate', 59, 100);
  setChamberPartySeats(prGame, 'house', 225, 435);
  assert.equal(Engine.submitLegislation(prGame, { lawId: 'pr_statehood' }).result.passed, false);
  setChamberPartySeats(prGame, 'senate', 60, 100);
  setChamberPartySeats(prGame, 'house', 218, 435);
  assert.equal(prGame.prStatehood, false);
  Object.assign(prGame, Engine.submitLegislation(prGame, { lawId: 'pr_statehood' }).game);
  assert.strictEqual(prGame.prStatehood, true, 'prStatehood must now be true');

  const prVoterState = prGame.voterModel.states.find((s) => s.stateId === 'PR');
  assert.ok(prVoterState, 'PR must be added to voterModel.states upon statehood');

  // All 6 PR factions unlocked and active; fast-leave stats on Liberal Statehooders & Conservative Populares
  const libStatehooders = prGame.factions.find((f) => f.id === 'pr_liberal_statehooders');
  const conPopulares = prGame.factions.find((f) => f.id === 'pr_conservative_populares');
  assert.strictEqual(libStatehooders.inactive, false);
  assert.strictEqual(libStatehooders.locked, false);
  assert.strictEqual(libStatehooders.hidden, false);
  assert.strictEqual(libStatehooders.happiness, 8, `Liberal Statehooders happiness must start at 8 (got ${libStatehooders.happiness})`);
  assert.strictEqual(libStatehooders.confidence, 20, `Liberal Statehooders confidence must start at 20 (got ${libStatehooders.confidence})`);
  assert.strictEqual(libStatehooders.frictionIndex, 100, `Liberal Statehooders frictionIndex must start at 100 (got ${libStatehooders.frictionIndex})`);

  assert.strictEqual(conPopulares.inactive, false);
  assert.strictEqual(conPopulares.locked, false);
  assert.strictEqual(conPopulares.hidden, false);
  assert.strictEqual(conPopulares.happiness, 8, `Conservative Populares happiness must start at 8 (got ${conPopulares.happiness})`);
  assert.strictEqual(conPopulares.confidence, 20, `Conservative Populares confidence must start at 20 (got ${conPopulares.confidence})`);
  assert.strictEqual(conPopulares.frictionIndex, 100, `Conservative Populares frictionIndex must start at 100 (got ${conPopulares.frictionIndex})`);

  // Immediate elections: 1 R Sen (Class 1), 1 D Sen (Class 2), 2 R + 2 D House, Gov, 51/27 state leg
  const prSenators = (prGame.sittingMembers || []).filter((s) => s.stateId === 'PR' && s.office === 'senate');
  assert.strictEqual(prSenators.length, 2, `PR must have 2 Senators (got ${prSenators.length})`);
  const prSenClasses = prSenators.map((s) => s.senateClass).sort();
  assert.strictEqual(JSON.stringify(prSenClasses), JSON.stringify([1, 2]), `PR Senate classes must be [1, 2] (got ${JSON.stringify(prSenClasses)})`);
  const prSenParties = prSenators.map((s) => s.party).sort();
  assert.strictEqual(JSON.stringify(prSenParties), JSON.stringify(['heritage', 'people']), `PR Senators must be 1 Rep + 1 Dem (got ${JSON.stringify(prSenParties)})`);

  const prHouseMembers = (prGame.sittingMembers || []).filter((s) => s.stateId === 'PR' && s.office === 'house');
  assert.strictEqual(prHouseMembers.length, 4, `PR must have 4 House members (got ${prHouseMembers.length})`);
  assert.strictEqual(prHouseMembers.filter((m) => m.party === 'people').length, 2, 'PR must have 2 Dem House members');
  assert.strictEqual(prHouseMembers.filter((m) => m.party === 'heritage').length, 2, 'PR must have 2 Rep House members');

  assert.strictEqual(prGame.temporaryHouseExpansion, 4, 'PR must add temporary +4 House seats');
  assert.strictEqual(prGame.totalHouseSeats, 439, `Temporary House total with PR must be 439 (got ${prGame.totalHouseSeats})`);
  assert.strictEqual(Trifecta.getStateHouseSeatCount(prGame, 'PR'), 4, 'PR must temporarily hold 4 House seats');
  assert.strictEqual(prGame.governorships.PR, 'heritage', 'PR Governor must be seated');
  const prHouseTotalLeg = Object.values(prGame.stateHouseSeatCounts.PR).reduce((a, b) => a + b, 0);
  const prSenTotalLeg = Object.values(prGame.stateSenateSeatCounts.PR).reduce((a, b) => a + b, 0);
  assert.strictEqual(prHouseTotalLeg, 51, `PR state House must have 51 seats (got ${prHouseTotalLeg})`);
  assert.strictEqual(prSenTotalLeg, 27, `PR state Senate must have 27 seats (got ${prSenTotalLeg})`);

  // Verify decennial redistricting resets temporary House expansion to 435 and reapportions PR
  const prAfterRedist = Engine.runDecennialRedistricting(prGame, 2030);
  assert.strictEqual(prAfterRedist.temporaryHouseExpansion, 0, 'temporaryHouseExpansion must reset to 0 on redistricting');
  assert.strictEqual(prAfterRedist.totalHouseSeats, 435, `House total after decennial redistricting must reset to 435 (got ${prAfterRedist.totalHouseSeats})`);
  assert.ok(Trifecta.getStateHouseSeatCount(prAfterRedist, 'PR') >= 1, 'PR must receive reapportioned House seats on redistricting');
  console.log('  PASS [5]: Puerto Rico territory (gray map, locked factions, +5%/cycle growth), statehood trigger, immediate elections, fast-leave stats, and temp +4 -> 435 redistricting reset verified');

  // -------------------------------------------------------------------------
  // 6. Constitutional Amendment System & Two-Phase D.C. Statehood
  // -------------------------------------------------------------------------
  const dcGame = Engine.createGame({ baseTemplateId: 'people', seed: 127007 });
  assert.ok(dcGame.constitutionalAmendments && dcGame.constitutionalAmendments.amendments, 'constitutionalAmendments must be initialized');
  assert.strictEqual(dcGame.constitutionalAmendments.amendments.dc_statehood, undefined, 'dc_statehood starts unproposed');
  assert.strictEqual(dcGame.dcStatehood, false);

  // Phase 1: Does NOT propose below 2/3 Senate & 2/3 House
  setChamberPartySeats(dcGame, 'senate', 66, 100);
  setChamberPartySeats(dcGame, 'house', 290, 435);
  Engine.evaluateConstitutionalAmendmentsCycle(dcGame, 2030, {
    lawId: 'dc_statehood', congressionalVote: { house: 290, senate: 66 },
  });
  assert.strictEqual(dcGame.constitutionalAmendments.amendments.dc_statehood, undefined, 'DC amendment must NOT propose with 66/100 Senate (< 2/3)');

  // Phase 1: Proposes with >= 2/3 Senate (67/100) AND >= 2/3 House (290/435)
  setChamberPartySeats(dcGame, 'senate', 67, 100);
  setChamberPartySeats(dcGame, 'house', 290, 435);
  // Set up exact state control: 37 states non-GOP controlled, 13 states GOP controlled in Governorship
  const allFifty = Object.keys(dcGame.stateHouseSeatCounts).filter((s) => s !== 'DC' && s !== 'PR');
  assert.strictEqual(allFifty.length, 50, 'Should have 50 base states');
  allFifty.forEach((st, idx) => {
    dcGame.stateHouseSeatCounts[st] = { people: 60, heritage: 40 };
    dcGame.stateSenateSeatCounts[st] = { people: 30, heritage: 20 };
    dcGame.stateLegislatures[st] = ['people', 'people'];
    dcGame.governorships[st] = idx < 37 ? 'people' : 'heritage';
  });

  Engine.evaluateConstitutionalAmendmentsCycle(dcGame, 2030);
  assert.equal(dcGame.constitutionalAmendments.amendments.dc_statehood, undefined);
  Engine.evaluateConstitutionalAmendmentsCycle(dcGame, 2030, {
    lawId: 'dc_statehood', congressionalVote: { house: 290, senate: 67 },
  });
  const dcAmend1 = dcGame.constitutionalAmendments.amendments.dc_statehood;
  assert.ok(dcAmend1, 'DC amendment must be created once proposed');
  assert.strictEqual(dcAmend1.status, 'proposed', 'DC amendment must transition to proposed at 2/3 Senate & 2/3 House');
  assert.strictEqual(dcAmend1.ratifiedStates.length, 37, `Exactly 37 non-GOP states should ratify (got ${dcAmend1.ratifiedStates.length})`);
  assert.strictEqual(dcGame.dcStatehood, false, 'DC must NOT become a state at 37 ratifications');

  // Verify permanence even if Dems lose 2/3 supermajority
  setChamberPartySeats(dcGame, 'senate', 45, 100);
  setChamberPartySeats(dcGame, 'house', 200, 435);
  // Flip the 38th state's governor to non-GOP -> reaches 38 states -> DC becomes a state!
  dcGame.governorships[allFifty[37]] = 'people';
  Engine.evaluateConstitutionalAmendmentsCycle(dcGame, 2032);

  assert.strictEqual(dcGame.constitutionalAmendments.amendments.dc_statehood.status, 'ratified', 'DC amendment must be ratified at 38 states');
  assert.strictEqual(dcGame.constitutionalAmendments.amendments.dc_statehood.ratifiedStates.length, 38);
  assert.strictEqual(dcGame.dcStatehood, true, 'dcStatehood must now be true');

  // Verify immediate Dem-sweep elections in DC: 2 Dem Senators (Class 2 & 3), 1 Dem House, Dem Gov, 71/35 state leg
  const dcSenators = (dcGame.sittingMembers || []).filter((s) => s.stateId === 'DC' && s.office === 'senate');
  assert.strictEqual(dcSenators.length, 2, `DC must have 2 Senators (got ${dcSenators.length})`);
  const dcSenClasses = dcSenators.map((s) => s.senateClass).sort();
  assert.strictEqual(JSON.stringify(dcSenClasses), JSON.stringify([2, 3]), `DC Senate classes must be [2, 3] (got ${JSON.stringify(dcSenClasses)})`);
  assert.ok(dcSenators.every((s) => s.party === 'people'), 'Both DC Senators must be Democrats (people)');

  const dcHouseMembers = (dcGame.sittingMembers || []).filter((s) => s.stateId === 'DC' && s.office === 'house');
  assert.strictEqual(dcHouseMembers.length, 1, 'DC must have 1 House member');
  assert.strictEqual(dcHouseMembers[0].party, 'people', 'DC House member must be Democrat');

  assert.strictEqual(dcGame.temporaryHouseExpansion, 1, 'DC must add temporary +1 House seat');
  assert.strictEqual(dcGame.totalHouseSeats, 436, `Temporary House total with DC must be 436 (got ${dcGame.totalHouseSeats})`);
  assert.strictEqual(Trifecta.getStateHouseSeatCount(dcGame, 'DC'), 1, 'DC must temporarily hold 1 House seat');
  assert.strictEqual(dcGame.governorships.DC, 'people', 'DC Governor must be Democrat');
  assert.strictEqual(dcGame.stateHouseSeatCounts.DC.people, 71, 'Democrats must hold all 71 DC state House seats');
  assert.strictEqual(dcGame.stateSenateSeatCounts.DC.people, 35, 'Democrats must hold all 35 DC state Senate seats');

  // Verify 23rd Amendment special EV lock removed & DC participates in reapportionment
  const dcVoterSt = dcGame.voterModel.states.find((s) => s.stateId === 'DC');
  dcVoterSt.representedVoters = 3500000;
  dcVoterSt.nonVotingPopulations.nonVoters = 1500000;
  dcVoterSt.population = 5000000;
  dcVoterSt.totalPop = 5000000;
  const dcAfterRedist = Engine.runDecennialRedistricting(dcGame, 2040);
  assert.strictEqual(dcAfterRedist.temporaryHouseExpansion, 0, 'DC temporaryHouseExpansion must reset to 0 on redistricting');
  const dcSeatsAfterBoost = Trifecta.getStateHouseSeatCount(dcAfterRedist, 'DC');
  const evResult = Trifecta.computeElectoralVotes(dcAfterRedist);
  const dcEvAfterBoost = evResult?.evByState?.DC ?? dcAfterRedist.electoralVotesByState?.DC;
  assert.ok(dcSeatsAfterBoost >= 4, `Large-pop DC must gain House seats during redistricting (got ${dcSeatsAfterBoost})`);
  assert.strictEqual(dcEvAfterBoost, dcSeatsAfterBoost + 2, `DC EVs must equal 2 + House seats without 23rd Amendment cap (got ${dcEvAfterBoost})`);
  console.log('  PASS [6]: Constitutional Amendment System & two-phase D.C. Statehood (2/3 proposal, permanent 38-state ratification, Dem sweep, 71/35 leg, Class 2&3 Sen, 23rd Amendment repeal + reapportionment) verified');

  console.log('\nALL v1.2.7 TESTS PASSED!');
}

runTests();
