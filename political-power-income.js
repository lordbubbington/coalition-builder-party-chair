// ============================================================================
// Coalition Builder: Party Chair — Political Power Income Module
// ============================================================================
// Self-contained UMD module implementing all Political Power (PP) income rules:
//   1. End-of-Cycle Office Control Payouts (House, Senate, State House/Senate
//      chambers, Governorships, Presidency)
//   2. Third-Party Between-Cycle Income (State House reps cap 10, State Senate
//      reps cap 10, minor statewide officials cap 10)
//   3. State Chapter Income (+1 PP on open/upgrade, +10 PP instead when an
//      individual state's chapter reaches its max level)
//   4. Core PP resource hooks (999 hard cap) & end-of-cycle breakdown formatters
// ============================================================================

(function PoliticalPowerIncomeModule(root, factory) {
  const api = factory(root);
  if (typeof window !== 'undefined') {
    window.PoliticalPowerIncome = api;
  }
  if (typeof globalThis !== 'undefined') {
    globalThis.PoliticalPowerIncome = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const MAX_POLITICAL_POWER = 999;
  const DEFAULT_MAX_CHAPTER_LEVEL = 25;

  const INCOME_RATES = {
    officeControl: {
      houseSeat: 1,
      senateSeat: 2,
      stateHouseChamber: 1,
      stateSenateChamber: 1,
      governorship: 2,
      presidency: 25,
    },
    thirdPartyBetweenCycle: {
      stateHouseRepPerSeat: 1,
      stateHouseRepCap: 10,
      stateSenateRepPerSeat: 1,
      stateSenateRepCap: 10,
      minorStatewidePerOfficial: 1,
      minorStatewideCap: 10,
    },
    stateChapters: {
      openOrUpgrade: 1,
      hitMaxLevel: 10,
    },
  };

  let customCoreAdapter = null;

  // --------------------------------------------------------------------------
  // 1. Utility & Party Identity Helpers
  // --------------------------------------------------------------------------

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, Number(n) || 0));
  }

  function round(n, places = 2) {
    const f = 10 ** places;
    return Math.round((Number(n) || 0) * f) / f;
  }

  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolvePlayerPartyId(game) {
    if (game?.player?.custom) return 'player';
    if (game?.player?.id && game.player.id !== 'player') return game.player.id;
    if (game?.player?.baseTemplateId) return game.player.baseTemplateId;
    return 'people';
  }

  function resolvePartyId(game, partyId) {
    if (!partyId || partyId === 'player') {
      return resolvePlayerPartyId(game);
    }
    return partyId;
  }

  function partyMatches(candidateParty, targetPid, game) {
    if (!candidateParty || !targetPid) return false;
    if (candidateParty === targetPid) return true;
    const playerPid = resolvePlayerPartyId(game);
    const isPlayerTarget = targetPid === playerPid || (targetPid === 'player' && Boolean(game?.player?.custom));
    if (isPlayerTarget && candidateParty === 'player') return true;
    if (!game?.player?.custom && isPlayerTarget && candidateParty === game?.player?.baseTemplateId) return true;
    if (!game?.player?.custom && targetPid === game?.player?.baseTemplateId && candidateParty === 'player') return true;
    return false;
  }

  function isThirdPartyForIncome(game, targetPid, options = {}) {
    const resolved = resolvePartyId(game, targetPid);
    const baseTemplate = (resolved === 'player')
      ? (game?.player?.baseTemplateId || 'player')
      : resolved;
    if (['people', 'heritage'].includes(resolved) || ['people', 'heritage'].includes(baseTemplate)) {
      return false;
    }
    if (options.excludeTier5Ascended) {
      const tier = Number(game?.partyTiers?.[resolved] ?? game?.partyTiers?.[targetPid] ?? 0);
      if (tier >= 5) return false;
    }
    return true;
  }

  // --------------------------------------------------------------------------
  // 2. Core Political Power Resource Adapter & Cap Enforcement (0..999)
  // --------------------------------------------------------------------------

  function getExternalCoreAdapter(options = {}) {
    if (options.core && typeof options.core === 'object') return options.core;
    if (customCoreAdapter) return customCoreAdapter;
    const candidates = [
      root?.PoliticalPowerCore,
      root?.PoliticalPower,
      root?.PartyChairPoliticalPower,
      (typeof window !== 'undefined' ? window.PoliticalPowerCore || window.PoliticalPower : null),
    ];
    return candidates.find((c) => c && typeof c === 'object') || null;
  }

  function setCoreResourceAdapter(adapter) {
    customCoreAdapter = adapter && typeof adapter === 'object' ? adapter : null;
  }

  function getPoliticalPower(game, partyId = 'player', options = {}) {
    const ext = getExternalCoreAdapter(options);
    if (ext && typeof ext.getPoliticalPower === 'function') {
      const val = Number(ext.getPoliticalPower(game, partyId));
      if (Number.isFinite(val)) return clamp(Math.round(val), 0, MAX_POLITICAL_POWER);
    }
    if (!game || typeof game !== 'object') return 0;

    const target = resolvePartyId(game, partyId);
    const playerPid = resolvePlayerPartyId(game);
    const isPlayer = target === playerPid || partyId === 'player';

    if (isPlayer) {
      const raw = game.politicalPower ?? game.political_power ?? game.player?.politicalPower ?? game.politicalPowerByParty?.[target];
      if (raw !== undefined && raw !== null && Number.isFinite(Number(raw))) {
        return clamp(Math.round(Number(raw)), 0, MAX_POLITICAL_POWER);
      }
    }

    const fromMap = game.politicalPowerByParty?.[target]
      ?? game.parties?.[target]?.politicalPower
      ?? game.organizations?.[target]?.politicalPower;
    if (fromMap !== undefined && fromMap !== null && Number.isFinite(Number(fromMap))) {
      return clamp(Math.round(Number(fromMap)), 0, MAX_POLITICAL_POWER);
    }

    if (Array.isArray(game.rivals)) {
      const rival = game.rivals.find((r) => r && r.id === target);
      if (rival && Number.isFinite(Number(rival.politicalPower))) {
        return clamp(Math.round(Number(rival.politicalPower)), 0, MAX_POLITICAL_POWER);
      }
    }
    return 0;
  }

  function setPoliticalPowerOnState(game, targetPid, nextValue) {
    const clamped = clamp(Math.round(Number(nextValue) || 0), 0, MAX_POLITICAL_POWER);
    const next = { ...game };
    const playerPid = resolvePlayerPartyId(game);
    const isPlayer = targetPid === playerPid || targetPid === 'player';

    next.politicalPowerByParty = {
      ...(game.politicalPowerByParty || {}),
      [targetPid]: clamped,
    };

    if (isPlayer) {
      next.politicalPower = clamped;
      if (game.political_power !== undefined) next.political_power = clamped;
      if (game.player && typeof game.player === 'object') {
        next.player = { ...game.player, politicalPower: clamped };
      }
    }

    if (game.parties && game.parties[targetPid] && typeof game.parties[targetPid] === 'object') {
      next.parties = {
        ...game.parties,
        [targetPid]: { ...game.parties[targetPid], politicalPower: clamped },
      };
    }

    if (game.organizations && game.organizations[targetPid] && typeof game.organizations[targetPid] === 'object') {
      next.organizations = {
        ...game.organizations,
        [targetPid]: { ...game.organizations[targetPid], politicalPower: clamped },
      };
    }

    if (!isPlayer && Array.isArray(game.rivals)) {
      const idx = game.rivals.findIndex((r) => r && r.id === targetPid);
      if (idx >= 0) {
        next.rivals = game.rivals.map((r, i) => (i === idx ? { ...r, politicalPower: clamped } : r));
      }
    }

    return next;
  }

  function grantPoliticalPower(game, amount, partyId = 'player', options = {}) {
    if (!game || typeof game !== 'object') {
      return {
        game,
        partyId,
        previousPP: 0,
        nextPP: 0,
        requestedGain: 0,
        actualGain: 0,
        clampedAtCap: false,
      };
    }

    const target = resolvePartyId(game, partyId);
    const gain = Math.max(0, Math.round(Number(amount) || 0));
    const previousPP = getPoliticalPower(game, target, options);
    const ext = getExternalCoreAdapter(options);

    let nextGame = game;
    if (ext && typeof ext.addPoliticalPower === 'function') {
      const extResult = ext.addPoliticalPower(game, gain, target, options);
      if (extResult && typeof extResult === 'object') {
        nextGame = extResult.game && typeof extResult.game === 'object' ? extResult.game : extResult;
      }
    } else {
      nextGame = setPoliticalPowerOnState(game, target, previousPP + gain);
    }

    const rawNext = getPoliticalPower(nextGame, target, options);
    const nextPP = clamp(rawNext, 0, MAX_POLITICAL_POWER);
    if (rawNext !== nextPP) {
      nextGame = setPoliticalPowerOnState(nextGame, target, nextPP);
    }

    return {
      game: nextGame,
      partyId: target,
      previousPP,
      nextPP,
      requestedGain: gain,
      actualGain: Math.max(0, nextPP - previousPP),
      clampedAtCap: previousPP + gain > MAX_POLITICAL_POWER,
    };
  }

  function addPoliticalPower(game, amount, partyId = 'player', options = {}) {
    return grantPoliticalPower(game, amount, partyId, options).game;
  }

  // --------------------------------------------------------------------------
  // 3. End-of-Cycle Office Control Payouts (Section 2.1)
  // --------------------------------------------------------------------------

  function countControlledHouseSeats(game, targetPid) {
    const le = game?.lastElection || {};
    const playerPid = resolvePlayerPartyId(game);
    const isPlayer = targetPid === playerPid;

    const explicitMap = game?.houseSeatsByParty || le?.house?.seats;
    if (explicitMap && typeof explicitMap === 'object' && !Array.isArray(explicitMap)) {
      let sum = 0;
      let hasExplicit = false;
      Object.entries(explicitMap).forEach(([k, v]) => {
        if (partyMatches(k, targetPid, game)) {
          sum += Number(v || 0);
          hasExplicit = true;
        }
      });
      if (hasExplicit || Object.keys(explicitMap).length > 0) return sum;
    }

    const houseDistricts = (Array.isArray(le.legislature?.districts) && le.legislature.districts.length)
      ? le.legislature.districts
      : (Array.isArray(game?.representatives) ? game.representatives : null);
    if (Array.isArray(houseDistricts) && houseDistricts.length > 0) {
      return houseDistricts.filter((d) => partyMatches(d?.winner || d?.partyId || d?.party, targetPid, game)).length;
    }

    const sitting = Array.isArray(game?.sittingMembers) ? game.sittingMembers : [];
    const sittingHouse = sitting.filter((m) => m && m.office === 'house');
    if (sittingHouse.length > 0) {
      return sittingHouse.filter((m) => partyMatches(m.caucus || m.party || m.partyId, targetPid, game)).length;
    }

    if (isPlayer && Number.isFinite(Number(game?.seats))) {
      return Math.max(0, Math.round(Number(game.seats)));
    }
    return 0;
  }

  function countControlledSenateSeats(game, targetPid) {
    const le = game?.lastElection || {};

    const explicitMap = game?.senateSeatsByParty || le?.senateSeats;
    if (explicitMap && typeof explicitMap === 'object' && !Array.isArray(explicitMap)) {
      let sum = 0;
      let hasExplicit = false;
      Object.entries(explicitMap).forEach(([k, v]) => {
        if (partyMatches(k, targetPid, game)) {
          sum += Number(v || 0);
          hasExplicit = true;
        }
      });
      if (hasExplicit || Object.keys(explicitMap).length > 0) return sum;
    }

    const sitting = Array.isArray(game?.sittingMembers) ? game.sittingMembers : [];
    const sittingSenate = sitting.filter((m) => m && m.office === 'senate');
    if (sittingSenate.length > 0) {
      return sittingSenate.filter((m) => partyMatches(m.caucus || m.party || m.partyId, targetPid, game)).length;
    }

    const senateRaces = (Array.isArray(le.senate) && le.senate.length)
      ? le.senate
      : (Array.isArray(game?.senateResults) ? game.senateResults : []);
    return senateRaces.filter((r) => partyMatches(r?.winner || r?.party || r?.partyId, targetPid, game)).length;
  }

  function deriveChamberControlFromSeats(row) {
    if (!row || typeof row !== 'object') return null;
    const skip = new Set(['total', 'chamber', 'sourceStatus', 'slateShares', 'unallocated', 'other', 'electoralSystem', 'seatsByParty', 'stvClusters', 'localSeatsByParty', 'listSeatsByParty']);
    const entries = Object.entries(row)
      .filter(([k, v]) => !skip.has(k) && Number.isFinite(Number(v)))
      .sort((a, b) => Number(b[1]) - Number(a[1]));
    if (entries.length === 0) return null;
    if (entries.length >= 2 && Number(entries[0][1]) === Number(entries[1][1])) return 'split';
    return entries[0][0];
  }

  function countControlledStateChambers(game, targetPid) {
    const le = game?.lastElection || {};
    const legs = (game?.stateLegislatures && Object.keys(game.stateLegislatures).length > 0)
      ? game.stateLegislatures
      : (le?.stateLegislatures && Object.keys(le.stateLegislatures).length > 0 ? le.stateLegislatures : null);

    let stateHouseControlled = 0;
    let stateSenateControlled = 0;

    if (legs) {
      Object.entries(legs).forEach(([stateId, chambers]) => {
        if (stateId === 'DC' || !Array.isArray(chambers)) return;
        if (partyMatches(chambers[0], targetPid, game)) stateHouseControlled += 1;
        if (stateId !== 'NE' && partyMatches(chambers[1], targetPid, game)) stateSenateControlled += 1;
      });
      return { stateHouseControlled, stateSenateControlled };
    }

    if (game?.stateHouseSeatCounts) {
      Object.entries(game.stateHouseSeatCounts).forEach(([stateId, row]) => {
        if (stateId === 'DC' || stateId === 'NE') return;
        const ctrl = deriveChamberControlFromSeats(row);
        if (partyMatches(ctrl, targetPid, game)) stateHouseControlled += 1;
      });
    }
    if (game?.stateSenateSeatCounts) {
      Object.entries(game.stateSenateSeatCounts).forEach(([stateId, row]) => {
        if (stateId === 'DC' || stateId === 'NE') return;
        const ctrl = deriveChamberControlFromSeats(row);
        if (partyMatches(ctrl, targetPid, game)) stateSenateControlled += 1;
      });
    }
    return { stateHouseControlled, stateSenateControlled };
  }

  function countControlledGovernorships(game, targetPid) {
    const le = game?.lastElection || {};
    if (game?.governorships && typeof game.governorships === 'object' && Object.keys(game.governorships).length > 0) {
      return Object.entries(game.governorships)
        .filter(([stId, holder]) => stId !== 'DC' && partyMatches(holder, targetPid, game))
        .length;
    }

    const sitting = Array.isArray(game?.sittingMembers) ? game.sittingMembers : [];
    const sittingGovs = sitting.filter((m) => m && m.office === 'governor');
    if (sittingGovs.length > 0) {
      return sittingGovs.filter((m) => partyMatches(m.caucus || m.party || m.partyId, targetPid, game)).length;
    }

    const govRaces = (Array.isArray(le.governors) && le.governors.length)
      ? le.governors
      : (Array.isArray(game?.governorResults) ? game.governorResults : []);
    return govRaces.filter((r) => partyMatches(r?.winner || r?.party || r?.partyId, targetPid, game)).length;
  }

  function isControllingPresidency(game, targetPid) {
    const le = game?.lastElection || {};
    const presHolder = game?.governingParty
      || game?.presidentialWinner
      || le?.presidentialWinner
      || null;
    return partyMatches(presHolder, targetPid, game) ? 1 : 0;
  }

  function computeCycleOfficeControlPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const rates = INCOME_RATES.officeControl;

    const houseSeats = Number.isFinite(options.houseSeats) ? options.houseSeats : countControlledHouseSeats(game, pid);
    const senateSeats = Number.isFinite(options.senateSeats) ? options.senateSeats : countControlledSenateSeats(game, pid);
    const chambers = countControlledStateChambers(game, pid);
    const stateHouseControlled = Number.isFinite(options.stateHouseControlled) ? options.stateHouseControlled : chambers.stateHouseControlled;
    const stateSenateControlled = Number.isFinite(options.stateSenateControlled) ? options.stateSenateControlled : chambers.stateSenateControlled;
    const governorshipsControlled = Number.isFinite(options.governorshipsControlled) ? options.governorshipsControlled : countControlledGovernorships(game, pid);
    const presidencyControlled = Number.isFinite(options.presidencyControlled)
      ? (options.presidencyControlled ? 1 : 0)
      : isControllingPresidency(game, pid);

    const housePP = houseSeats * rates.houseSeat;
    const senatePP = senateSeats * rates.senateSeat;
    const stateHouseChamberPP = stateHouseControlled * rates.stateHouseChamber;
    const stateSenateChamberPP = stateSenateControlled * rates.stateSenateChamber;
    const governorshipPP = governorshipsControlled * rates.governorship;
    const presidencyPP = presidencyControlled * rates.presidency;

    const totalPP = housePP + senatePP + stateHouseChamberPP + stateSenateChamberPP + governorshipPP + presidencyPP;

    return {
      partyId: pid,
      counts: {
        houseSeats,
        senateSeats,
        stateHouseControlled,
        stateSenateControlled,
        governorshipsControlled,
        presidencyControlled,
      },
      ppBySource: {
        houseSeats: housePP,
        senateSeats: senatePP,
        stateHouseChambers: stateHouseChamberPP,
        stateSenateChambers: stateSenateChamberPP,
        governorships: governorshipPP,
        presidency: presidencyPP,
      },
      totalPP,
    };
  }

  // --------------------------------------------------------------------------
  // 4. Third-Party Between-Cycle Income (Section 2.2)
  // --------------------------------------------------------------------------

  function countStateLegSeatsByParty(seatCountsMap, game, targetPid, excludeNE = false) {
    if (!seatCountsMap || typeof seatCountsMap !== 'object') return 0;
    const playerPid = resolvePlayerPartyId(game);
    const isPlayer = targetPid === playerPid;

    return Object.entries(seatCountsMap).reduce((sum, [stateId, row]) => {
      if (stateId === 'DC') return sum;
      if (excludeNE && stateId === 'NE') return sum;
      if (!row || typeof row !== 'object') return sum;
      let n = Number(row[targetPid] || 0);
      if (isPlayer && targetPid !== 'player') n += Number(row.player || 0);
      if (isPlayer && !game?.player?.custom && game?.player?.baseTemplateId && game.player.baseTemplateId !== targetPid) {
        n += Number(row[game.player.baseTemplateId] || 0);
      }
      return sum + Math.max(0, Math.round(n));
    }, 0);
  }

  function countRosterOfficeSeats(game, targetPid, office) {
    const roster = game?.stateLegRoster;
    if (!roster || typeof roster !== 'object') return 0;
    return Object.values(roster).filter((pol) => (
      pol
      && pol.active !== false
      && pol.office === office
      && partyMatches(pol.party || pol.partyId, targetPid, game)
    )).length;
  }

  function countMinorStatewideOfficials(game, targetPid) {
    if (game?.statewideOffices && typeof game.statewideOffices === 'object' && Object.keys(game.statewideOffices).length > 0) {
      return Object.values(game.statewideOffices).filter((holder) => partyMatches(holder, targetPid, game)).length;
    }

    const le = game?.lastElection || {};
    const swList = (Array.isArray(le.statewideResults) && le.statewideResults.length)
      ? le.statewideResults
      : (Array.isArray(game?.statewideOfficesHistory?.[game?.year]) ? game.statewideOfficesHistory[game.year] : []);
    if (swList.length > 0) {
      return swList.filter((r) => partyMatches(r?.winner || r?.party || r?.partyId, targetPid, game)).length;
    }

    const sitting = Array.isArray(game?.sittingMembers) ? game.sittingMembers : [];
    return sitting.filter((m) => (
      m
      && (m.office === 'statewide_executive' || m.office === 'minorStatewide')
      && partyMatches(m.caucus || m.party || m.partyId, targetPid, game)
    )).length;
  }

  function computeThirdPartyBetweenCyclePP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const eligible = isThirdPartyForIncome(game, pid, options);
    if (!eligible) {
      return {
        partyId: pid,
        eligible: false,
        counts: { stateHouseReps: 0, stateSenateReps: 0, minorStatewideOfficials: 0 },
        ppBySource: { stateHouseReps: 0, stateSenateReps: 0, minorStatewideOfficials: 0 },
        caps: {
          stateHouseReps: INCOME_RATES.thirdPartyBetweenCycle.stateHouseRepCap,
          stateSenateReps: INCOME_RATES.thirdPartyBetweenCycle.stateSenateRepCap,
          minorStatewideOfficials: INCOME_RATES.thirdPartyBetweenCycle.minorStatewideCap,
        },
        totalPP: 0,
      };
    }

    const rates = INCOME_RATES.thirdPartyBetweenCycle;
    const shFromCounts = countStateLegSeatsByParty(game?.stateHouseSeatCounts, game, pid, false);
    const shCount = Number.isFinite(options.stateHouseReps)
      ? options.stateHouseReps
      : (game?.stateHouseSeatCounts ? shFromCounts : countRosterOfficeSeats(game, pid, 'stateHouse'));

    const ssFromCounts = countStateLegSeatsByParty(game?.stateSenateSeatCounts, game, pid, true);
    const ssCount = Number.isFinite(options.stateSenateReps)
      ? options.stateSenateReps
      : (game?.stateSenateSeatCounts ? ssFromCounts : countRosterOfficeSeats(game, pid, 'stateSenate'));

    const swCount = Number.isFinite(options.minorStatewideOfficials)
      ? options.minorStatewideOfficials
      : countMinorStatewideOfficials(game, pid);

    const stateHouseRepPP = Math.min(rates.stateHouseRepCap, Math.max(0, Math.round(shCount)) * rates.stateHouseRepPerSeat);
    const stateSenateRepPP = Math.min(rates.stateSenateRepCap, Math.max(0, Math.round(ssCount)) * rates.stateSenateRepPerSeat);
    const minorStatewidePP = Math.min(rates.minorStatewideCap, Math.max(0, Math.round(swCount)) * rates.minorStatewidePerOfficial);

    return {
      partyId: pid,
      eligible: true,
      counts: {
        stateHouseReps: Math.max(0, Math.round(shCount)),
        stateSenateReps: Math.max(0, Math.round(ssCount)),
        minorStatewideOfficials: Math.max(0, Math.round(swCount)),
      },
      ppBySource: {
        stateHouseReps: stateHouseRepPP,
        stateSenateReps: stateSenateRepPP,
        minorStatewideOfficials: minorStatewidePP,
      },
      caps: {
        stateHouseReps: rates.stateHouseRepCap,
        stateSenateReps: rates.stateSenateRepCap,
        minorStatewideOfficials: rates.minorStatewideCap,
      },
      totalPP: stateHouseRepPP + stateSenateRepPP + minorStatewidePP,
    };
  }

  // --------------------------------------------------------------------------
  // 5. Combined End-of-Cycle Income & Breakdown Formatter (Section 2.1 + 2.2)
  // --------------------------------------------------------------------------

  function computeCycleIncomeForParty(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const officeControl = computeCycleOfficeControlPP(game, pid, options);
    const thirdParty = computeThirdPartyBetweenCyclePP(game, pid, options);
    const totalPP = officeControl.totalPP + thirdParty.totalPP;

    const lineItems = [];
    const addItem = (key, label, count, rate, pp, cap = null) => {
      if (count > 0 || pp > 0) {
        lineItems.push({ key, label, count, rate, pp, cap });
      }
    };

    const oc = officeControl.counts;
    const ocp = officeControl.ppBySource;
    const ocr = INCOME_RATES.officeControl;
    addItem('houseSeats', 'U.S. House Seats', oc.houseSeats, ocr.houseSeat, ocp.houseSeats);
    addItem('senateSeats', 'U.S. Senate Seats', oc.senateSeats, ocr.senateSeat, ocp.senateSeats);
    addItem('stateHouseChambers', 'State House Controlled', oc.stateHouseControlled, ocr.stateHouseChamber, ocp.stateHouseChambers);
    addItem('stateSenateChambers', 'State Senate Controlled', oc.stateSenateControlled, ocr.stateSenateChamber, ocp.stateSenateChambers);
    addItem('governorships', 'Governorships Controlled', oc.governorshipsControlled, ocr.governorship, ocp.governorships);
    addItem('presidency', 'Presidency Controlled', oc.presidencyControlled, ocr.presidency, ocp.presidency);

    if (thirdParty.eligible) {
      const tc = thirdParty.counts;
      const tp = thirdParty.ppBySource;
      const tr = INCOME_RATES.thirdPartyBetweenCycle;
      addItem('stateHouseReps', 'State House Reps (3rd-Party)', tc.stateHouseReps, tr.stateHouseRepPerSeat, tp.stateHouseReps, tr.stateHouseRepCap);
      addItem('stateSenateReps', 'State Senate Reps (3rd-Party)', tc.stateSenateReps, tr.stateSenateRepPerSeat, tp.stateSenateReps, tr.stateSenateRepCap);
      addItem('minorStatewideOfficials', 'Minor Statewide Officials (3rd-Party)', tc.minorStatewideOfficials, tr.minorStatewidePerOfficial, tp.minorStatewideOfficials, tr.minorStatewideCap);
    }

    return {
      year: Number(game?.lastElection?.year || game?.year || 2028),
      partyId: pid,
      isThirdParty: thirdParty.eligible,
      officeControl,
      thirdParty,
      lineItems,
      totalPP,
    };
  }

  function applyCyclePoliticalPowerIncome(game, options = {}) {
    if (!game || typeof game !== 'object') return game;
    const rewardYear = Number(options.year || game.lastElection?.year || game.year || 2028);
    if (!options.force && Number(game.ppRewardPaidYear || 0) === rewardYear) {
      return game;
    }

    const playerPid = resolvePlayerPartyId(game);
    const playerCalc = computeCycleIncomeForParty(game, playerPid, options);
    const playerGrant = grantPoliticalPower(game, playerCalc.totalPP, playerPid, options);
    let nextGame = playerGrant.game;

    const byParty = {
      [playerPid]: {
        ...playerCalc,
        previousPP: playerGrant.previousPP,
        nextPP: playerGrant.nextPP,
        actualGain: playerGrant.actualGain,
        clampedAtCap: playerGrant.clampedAtCap,
      },
    };

    if (options.includeRivals !== false) {
      const rivalIds = new Set();
      if (Array.isArray(game.rivals)) {
        game.rivals.forEach((r) => { if (r && r.id) rivalIds.add(r.id); });
      }
      if (game.parties && typeof game.parties === 'object') {
        Object.keys(game.parties).forEach((k) => { if (k !== playerPid) rivalIds.add(k); });
      }
      if (game.organizations && typeof game.organizations === 'object') {
        Object.keys(game.organizations).forEach((k) => { if (k !== playerPid) rivalIds.add(k); });
      }
      rivalIds.forEach((rid) => {
        const rCalc = computeCycleIncomeForParty(nextGame, rid, options);
        const rGrant = grantPoliticalPower(nextGame, rCalc.totalPP, rid, options);
        nextGame = rGrant.game;
        byParty[rid] = {
          ...rCalc,
          previousPP: rGrant.previousPP,
          nextPP: rGrant.nextPP,
          actualGain: rGrant.actualGain,
          clampedAtCap: rGrant.clampedAtCap,
        };
      });
    }

    const playerSummary = byParty[playerPid];
    nextGame.ppRewardPaidYear = rewardYear;
    nextGame.lastCyclePPReward = {
      ...playerSummary,
      year: rewardYear,
    };
    nextGame.lastCyclePPByParty = byParty;

    if (nextGame.lastSeatWinReward && typeof nextGame.lastSeatWinReward === 'object') {
      nextGame.lastSeatWinReward = {
        ...nextGame.lastSeatWinReward,
        politicalPowerGain: playerSummary.actualGain,
        politicalPowerTotal: playerSummary.totalPP,
        politicalPowerBreakdown: playerSummary,
      };
    }

    return nextGame;
  }

  function formatCycleIncomeSummary(ppBreakdown = null, cashReward = null, options = {}) {
    const pp = ppBreakdown || { totalPP: 0, actualGain: 0, lineItems: [] };
    const totalPP = Number(pp.actualGain ?? pp.totalPP ?? 0);
    const totalCashM = cashReward && Number.isFinite(Number(cashReward.totalM)) ? round(cashReward.totalM, 2) : null;

    const ppParts = (Array.isArray(pp.lineItems) ? pp.lineItems : [])
      .filter((item) => item.pp > 0)
      .map((item) => `${item.label}: +${item.pp} PP (${item.count}${item.cap ? ` · cap ${item.cap}` : ''})`);

    const ppHeadline = `+${totalPP} PP` + (pp.clampedAtCap ? ` (capped at ${MAX_POLITICAL_POWER})` : '');
    const cashHeadline = totalCashM !== null ? `+$${totalCashM.toFixed(2)}M` : null;
    const combinedHeadline = cashHeadline
      ? `Cycle Rewards: ${ppHeadline} · ${cashHeadline}`
      : `Cycle Political Power: ${ppHeadline}`;

    const cashParts = [];
    if (cashReward) {
      if (cashReward.presWon > 0) cashParts.push(`Presidency: +$${(cashReward.presWon * 100).toFixed(1)}M`);
      if (cashReward.govWon > 0) cashParts.push(`Governors (${cashReward.govWon}): +$${(cashReward.govWon * 1.0).toFixed(1)}M`);
      if (cashReward.senateWon > 0) cashParts.push(`U.S. Senate (${cashReward.senateWon}): +$${(cashReward.senateWon * 1.0).toFixed(1)}M`);
      if (cashReward.houseWon > 0) cashParts.push(`U.S. House (${cashReward.houseWon}): +$${(cashReward.houseWon * 0.5).toFixed(1)}M`);
      if (cashReward.minorStatewideWon > 0) cashParts.push(`Statewide (${cashReward.minorStatewideWon}): +$${(cashReward.minorStatewideWon * 0.1).toFixed(1)}M`);
      if (cashReward.stateSenateWon > 0) cashParts.push(`State Senate (${cashReward.stateSenateWon}): +$${(cashReward.stateSenateWon * 0.1).toFixed(1)}M`);
      if (cashReward.stateHouseWon > 0) cashParts.push(`State House (${cashReward.stateHouseWon}): +$${(cashReward.stateHouseWon * 0.05).toFixed(1)}M`);
    }

    return {
      totalPP,
      rawPP: Number(pp.totalPP || 0),
      totalCashM,
      ppHeadline,
      cashHeadline,
      combinedHeadline,
      ppLines: ppParts,
      cashLines: cashParts,
      lines: [...ppParts, ...cashParts],
    };
  }

  function renderCycleIncomeBreakdownMarkup(ppBreakdown = null, cashReward = null, options = {}) {
    const summary = formatCycleIncomeSummary(ppBreakdown, cashReward, options);
    const itemsHtml = summary.ppLines.length > 0
      ? summary.ppLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')
      : '<li>No Political Power income earned this cycle.</li>';
    const cashHtml = summary.cashLines.length > 0
      ? `<div class="pp-cash-summary"><strong>Treasury Seat Rewards (${escapeHtml(summary.cashHeadline)}):</strong> ${escapeHtml(summary.cashLines.join(' · '))}</div>`
      : '';

    return `
      <div class="pp-cycle-income-summary" data-pp-income-summary="true">
        <div class="pp-cycle-income-header">
          <strong>${escapeHtml(summary.combinedHeadline)}</strong>
        </div>
        <ul class="pp-cycle-income-lines">${itemsHtml}</ul>
        ${cashHtml}
      </div>
    `.trim();
  }

  // --------------------------------------------------------------------------
  // 6. State Chapter Income (Section 2.3)
  // --------------------------------------------------------------------------

  function getMaxChapterLevel(game, options = {}) {
    if (Number.isFinite(Number(options.maxLevel)) && Number(options.maxLevel) > 0) {
      return Math.round(Number(options.maxLevel));
    }
    if (Number.isFinite(Number(game?.maxStateChapters)) && Number(game.maxStateChapters) > 0) {
      return Math.round(Number(game.maxStateChapters));
    }
    const engineMax = root?.PartyChairEngine?.MAX_STATE_CHAPTERS
      || (typeof window !== 'undefined' ? window.PartyChairEngine?.MAX_STATE_CHAPTERS : null);
    if (Number.isFinite(Number(engineMax)) && Number(engineMax) > 0) {
      return Math.round(Number(engineMax));
    }
    return DEFAULT_MAX_CHAPTER_LEVEL;
  }

  function computeChapterBuildPP(prevLevel, nextLevel, maxLevel = DEFAULT_MAX_CHAPTER_LEVEL) {
    const prev = Math.max(0, Math.round(Number(prevLevel) || 0));
    const maxLvl = Math.max(1, Math.round(Number(maxLevel) || DEFAULT_MAX_CHAPTER_LEVEL));
    const next = clamp(Math.round(Number(nextLevel) || 0), 0, maxLvl);

    if (next <= prev) {
      return {
        ppGranted: 0,
        hitMaxLevel: false,
        prevLevel: prev,
        nextLevel: next,
        maxLevel: maxLvl,
        reason: prev >= maxLvl ? 'already_at_max' : 'no_increase',
      };
    }

    const hitMaxLevel = prev < maxLvl && next >= maxLvl;
    const ppGranted = hitMaxLevel ? INCOME_RATES.stateChapters.hitMaxLevel : INCOME_RATES.stateChapters.openOrUpgrade;

    return {
      ppGranted,
      hitMaxLevel,
      prevLevel: prev,
      nextLevel: next,
      maxLevel: maxLvl,
      reason: hitMaxLevel ? 'chapter_hit_max_level' : 'chapter_opened',
    };
  }

  function applyStateChapterIncome(game, stateId, options = {}) {
    if (!game || typeof game !== 'object') {
      return { game, ppGranted: 0, actualGain: 0, hitMaxLevel: false };
    }
    const pid = resolvePartyId(game, options.partyId || 'player');
    const maxLevel = getMaxChapterLevel(game, options);
    const prevLevel = Number.isFinite(Number(options.prevLevel))
      ? Number(options.prevLevel)
      : Number(game.stateChapters?.[stateId] ?? game.stateOrganizations?.[stateId]?.[pid]?.chapters ?? 0);
    const nextLevel = Number.isFinite(Number(options.nextLevel))
      ? Number(options.nextLevel)
      : Math.min(maxLevel, prevLevel + 1);

    const calc = computeChapterBuildPP(prevLevel, nextLevel, maxLevel);
    if (calc.ppGranted <= 0) {
      return {
        game,
        stateId,
        partyId: pid,
        ...calc,
        previousPP: getPoliticalPower(game, pid, options),
        nextPP: getPoliticalPower(game, pid, options),
        actualGain: 0,
        clampedAtCap: false,
        note: '',
      };
    }

    const grant = grantPoliticalPower(game, calc.ppGranted, pid, options);
    const note = calc.hitMaxLevel
      ? `+${grant.actualGain} PP (Max State Chapter level ${maxLevel} reached in ${stateId})`
      : `+${grant.actualGain} PP (State Chapter built in ${stateId})`;

    return {
      game: grant.game,
      stateId,
      partyId: pid,
      ...calc,
      previousPP: grant.previousPP,
      nextPP: grant.nextPP,
      actualGain: grant.actualGain,
      clampedAtCap: grant.clampedAtCap,
      note,
    };
  }

  function onStateChapterOpenedHook(game, stateId, partyId = 'player', options = {}) {
    return applyStateChapterIncome(game, stateId, { ...options, partyId });
  }

  // --------------------------------------------------------------------------
  // 7. Export Public API
  // --------------------------------------------------------------------------

  return {
    MAX_POLITICAL_POWER,
    DEFAULT_MAX_CHAPTER_LEVEL,
    INCOME_RATES,
    setCoreResourceAdapter,
    getPoliticalPower,
    grantPoliticalPower,
    addPoliticalPower,
    isThirdPartyForIncome,
    computeCycleOfficeControlPP,
    computeThirdPartyBetweenCyclePP,
    computeCycleIncomeForParty,
    applyCyclePoliticalPowerIncome,
    formatCycleIncomeSummary,
    renderCycleIncomeBreakdownMarkup,
    getMaxChapterLevel,
    computeChapterBuildPP,
    applyStateChapterIncome,
    onStateChapterOpenedHook,
  };
});
