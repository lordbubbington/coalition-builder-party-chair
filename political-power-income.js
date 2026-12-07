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
//   4. Core PP resource hooks (9,999 hard cap) & end-of-cycle breakdown formatters
//   5. Cycle Priority PP rewards, Faction Loyalty Dividends, State Trifectas,
//      Underdog Safe-Seat Upsets, and Tier-Specific / Out-of-Power Midterm Flips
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

  const MAX_POLITICAL_POWER = 9999;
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
      stateLegPer10Seats: 1,
      stateLegSeatsStep: 10,
      stateHouseRepPerSeat: 0.1,
      stateHouseRepCap: 9999,
      stateSenateRepPerSeat: 0.1,
      stateSenateRepCap: 9999,
      minorStatewidePerOfficial: 1,
      minorStatewideCap: 10,
    },
    stateChapters: {
      openOrUpgrade: 1,
      hitMaxLevel: 10,
    },
    priorityDifficultyPP: {
      Easy: 5,
      Medium: 10,
      Hard: 25,
      Insane: 50,
      NONE: 0,
    },
    factionLoyalty: {
      minHappiness: 60,
      step: 10,
      majorOrLeadingMultiplier: 2,
    },
    stateTrifecta: 5,
    newSeatWins: {
      stateLegChamber: 2,
      houseSeat: 2,
      senateSeat: 4,
      governorship: 4,
    },
    underdogUpset: {
      stateLeg: 10,
      house: 12,
      senate: 16,
      governor: 20,
    },
    tierPerformance: {
      tier0FieldingPerRace: 1,
      tier1StateLegSeat: 0.1,
      tier1StateLegSeatsStep: 10,
      tier2StateLegChamber: 30,
      tier34HouseSeat: 40,
      tier34SenateSeat: 100,
      tier34Governorship: 100,
      tier5OutOfPowerMidtermFlips: {
        stateLegChamber: 2,
        houseSeat: 4,
        senateSeat: 6,
        governorship: 10,
      },
    },
    activeActionPushPerTier: 5,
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

    const stateHouseReps = Math.max(0, Math.round(shCount));
    const stateSenateReps = Math.max(0, Math.round(ssCount));
    const totalStateLegSeats = stateHouseReps + stateSenateReps;
    const stateLegSeatsStep = Math.max(1, Number(rates.stateLegSeatsStep || 10));
    const stateLegPer10PP = Math.floor(totalStateLegSeats / stateLegSeatsStep) * Number(rates.stateLegPer10Seats || 1);
    const minorStatewidePP = Math.min(rates.minorStatewideCap, Math.max(0, Math.round(swCount)) * rates.minorStatewidePerOfficial);

    return {
      partyId: pid,
      eligible: true,
      counts: {
        stateHouseReps,
        stateSenateReps,
        totalStateLegSeats,
        minorStatewideOfficials: Math.max(0, Math.round(swCount)),
      },
      ppBySource: {
        stateLegSeats: stateLegPer10PP,
        stateHouseReps: stateLegPer10PP,
        stateSenateReps: 0,
        minorStatewideOfficials: minorStatewidePP,
      },
      caps: {
        stateHouseReps: rates.stateHouseRepCap,
        stateSenateReps: rates.stateSenateRepCap,
        minorStatewideOfficials: rates.minorStatewideCap,
      },
      totalPP: stateLegPer10PP + minorStatewidePP,
    };
  }

  // --------------------------------------------------------------------------
  // 5. v1.0.1 Expanded PP Generators (Priorities, Loyalty, Trifectas, Upsets, Tiers)
  // --------------------------------------------------------------------------

  function getPartyTierForIncome(game, targetPid, options = {}) {
    const pid = resolvePartyId(game, targetPid);
    if (Number.isFinite(Number(options.tier))) {
      return clamp(Math.round(Number(options.tier)), 0, 5);
    }
    const enteringMap = game?.enteringPartyTiers;
    if (options.useEnteringTier && enteringMap && Number.isFinite(Number(enteringMap[pid]))) {
      return clamp(Math.round(Number(enteringMap[pid])), 0, 5);
    }
    if (game?.partyTiers && Number.isFinite(Number(game.partyTiers[pid]))) {
      return clamp(Math.round(Number(game.partyTiers[pid])), 0, 5);
    }
    if (pid === resolvePlayerPartyId(game) && game?.partyTiers && Number.isFinite(Number(game.partyTiers.player))) {
      return clamp(Math.round(Number(game.partyTiers.player)), 0, 5);
    }
    const engTierFn = root?.PartyChairEngine?.getPartyInstitutionalTier
      || (typeof window !== 'undefined' ? window.PartyChairEngine?.getPartyInstitutionalTier : null);
    if (typeof engTierFn === 'function') {
      return clamp(Math.round(Number(engTierFn(game, pid))), 0, 5);
    }
    if (['people', 'heritage'].includes(pid) && !game?.player?.custom) return 5;
    if (['liberty', 'green'].includes(pid)) return 1;
    return 0;
  }

  function computePriorityCompletionPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const playerPid = resolvePlayerPartyId(game);
    const isPlayer = pid === playerPid || targetPid === 'player';
    if (!isPlayer && !options.questOutcomes) {
      return { partyId: pid, completedCount: 0, totalPP: 0, details: [] };
    }

    const questOutcomes = Array.isArray(options.questOutcomes)
      ? options.questOutcomes
      : (Array.isArray(game?.lastElection?.questOutcomes)
        ? game.lastElection.questOutcomes
        : (game?.lastElection?.questOutcome ? [game.lastElection.questOutcome] : []));

    const questCatalog = (typeof window !== 'undefined' && window.PartyChairData?.OVERALL_PRIORITY_QUESTS)
      || root?.PartyChairData?.OVERALL_PRIORITY_QUESTS
      || [];

    const details = [];
    let totalPP = 0;
    let completedCount = 0;

    questOutcomes.forEach((q) => {
      if (!q || !q.completed) return;
      completedCount += 1;
      const qDef = questCatalog.find((x) => x && x.id === (q.questId || q.id)) || null;
      const diff = q.difficulty || qDef?.difficulty || 'Easy';
      const basePP = Number(INCOME_RATES.priorityDifficultyPP[diff] ?? 0);
      const overrideRaw = q.ppRewardOverride ?? qDef?.ppRewardOverride;
      const bonusRaw = q.bonusPP ?? qDef?.bonusPP ?? 0;
      const computedPP = Number.isFinite(Number(overrideRaw))
        ? Math.max(0, Math.round(Number(overrideRaw)))
        : Math.max(0, Math.round(basePP + Number(bonusRaw || 0)));
      const pp = Number.isFinite(Number(q.ppAwarded))
        ? Math.max(0, Math.round(Number(q.ppAwarded)))
        : computedPP;
      totalPP += pp;
      details.push({
        questId: q.questId || q.id || '',
        questName: q.questName || q.name || qDef?.name || 'Cycle Priority',
        difficulty: diff,
        pp,
      });
    });

    return {
      partyId: pid,
      completedCount,
      totalPP,
      details,
    };
  }

  function computeFactionLoyaltyDividendPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const factions = Array.isArray(options.factions)
      ? options.factions
      : (Array.isArray(game?.factions) ? game.factions : []);

    const cfg = INCOME_RATES.factionLoyalty;
    const isPlayer = pid === resolvePlayerPartyId(game) || targetPid === 'player';
    const leadingId = isPlayer ? (game?.leadingFactionId || null) : null;
    const byFaction = [];
    let totalPP = 0;
    let qualifiedCount = 0;
    let majorOrLeadingCount = 0;

    factions.forEach((f) => {
      if (!f || !partyMatches(f.partyId, pid, game)) return;
      const rawHap = options.factionHappiness?.[f.id]
        ?? game?.factionHappiness?.[f.id]
        ?? game?.parties?.[pid]?.factionHappiness?.[f.id]
        ?? f.happiness
        ?? 50;
      const hap = clamp(Number(rawHap), 0, 100);
      if (hap < cfg.minHappiness) return;

      const basePP = Math.floor((hap - cfg.minHappiness) / cfg.step) + 1;
      const isMajorOrLeading = Boolean(
        f.status === 'major'
        || f.status === 'leading'
        || f.isLeading
        || (leadingId && f.id === leadingId)
        || game?.factionDesignations?.[f.id] === 'leading'
      );
      const mult = isMajorOrLeading ? cfg.majorOrLeadingMultiplier : 1;
      const pp = basePP * mult;
      qualifiedCount += 1;
      if (isMajorOrLeading) majorOrLeadingCount += 1;
      totalPP += pp;
      byFaction.push({
        factionId: f.id,
        name: f.name || f.id,
        happiness: round(hap, 1),
        basePP,
        multiplier: mult,
        isMajorOrLeading,
        pp,
      });
    });

    return {
      partyId: pid,
      qualifiedCount,
      majorOrLeadingCount,
      totalPP,
      byFaction,
    };
  }

  function computeStateTrifectaPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const legs = {
      ...(game?.stateLegislatures || {}),
      ...(game?.lastElection?.stateLegislatures || {}),
    };
    const govs = game?.governorships || {};
    const trifectaStates = [];

    Object.entries(legs).forEach(([stateId, chambers]) => {
      if (stateId === 'DC') return;
      if (stateId === 'NE' && !options.includeNebraskaTrifecta) return;
      if (!Array.isArray(chambers) || chambers.length < 2) return;
      const govHolder = govs[stateId];
      if (
        partyMatches(govHolder, pid, game)
        && partyMatches(chambers[0], pid, game)
        && partyMatches(chambers[1], pid, game)
      ) {
        trifectaStates.push(stateId);
      }
    });

    const count = trifectaStates.length;
    return {
      partyId: pid,
      count,
      states: trifectaStates,
      rate: INCOME_RATES.stateTrifecta,
      totalPP: count * INCOME_RATES.stateTrifecta,
    };
  }

  function resolvePartyCodeFromRatingLabel(ratingStr) {
    const raw = String(ratingStr || '').trim();
    if (!raw) return null;
    const lower = raw.toLowerCase();
    if (lower.endsWith(' dem') || lower.endsWith(' d') || lower.endsWith(' democratic')) return 'people';
    if (lower.endsWith(' gop') || lower.endsWith(' r') || lower.endsWith(' republican')) return 'heritage';
    const token = raw.split(/\s+/).pop().toUpperCase();
    const map = {
      DEM: 'people',
      D: 'people',
      GOP: 'heritage',
      R: 'heritage',
      LIB: 'liberty',
      GRN: 'green',
      CON: 'constitution',
      SOC: 'socialist',
      IND: 'independent',
    };
    return map[token] || token.toLowerCase();
  }

  function isOpponentSafeRating(ratingEntry, targetPid, game) {
    if (!ratingEntry) return false;
    const ratingStr = typeof ratingEntry === 'string'
      ? ratingEntry
      : String(ratingEntry.rating || ratingEntry.consensus || '');
    const trimmed = ratingStr.trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    // Strictly Safe / Solid only — never Likely, Very Likely, Lean, Favored, Tilt, or Toss-Up
    if (!(lower.startsWith('safe ') || lower.startsWith('solid '))) {
      return false;
    }
    const ratedLeader = (typeof ratingEntry === 'object' && ratingEntry.leader)
      ? ratingEntry.leader
      : resolvePartyCodeFromRatingLabel(trimmed);
    if (!ratedLeader) return false;
    return !partyMatches(ratedLeader, targetPid, game);
  }

  function computeUnderdogUpsetPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const opening = options.openingRatings || game?.cycleOpeningRatings || null;
    if (!opening || typeof opening !== 'object') {
      return {
        partyId: pid,
        count: 0,
        totalPP: 0,
        counts: { stateLeg: 0, house: 0, senate: 0, governor: 0 },
        ppBySource: { stateLeg: 0, house: 0, senate: 0, governor: 0 },
      };
    }

    const le = game?.lastElection || {};
    const rates = INCOME_RATES.underdogUpset;
    let govUpsets = 0;
    let senateUpsets = 0;
    let houseUpsets = 0;
    let stateLegUpsets = 0;

    // 1. Governorships (+10 PP from opponent Safe)
    const govRaces = (Array.isArray(le.governors) && le.governors.length)
      ? le.governors
      : (Array.isArray(game?.governorResults) ? game.governorResults : []);
    govRaces.forEach((r) => {
      if (!r || !r.stateId || r.stateId === 'DC') return;
      if (!partyMatches(r.winner || r.party || r.partyId, pid, game)) return;
      const openRating = opening.governor?.[r.stateId] ?? opening[`governor:${r.stateId}`];
      if (isOpponentSafeRating(openRating, pid, game)) govUpsets += 1;
    });

    // 2. U.S. Senate (+8 PP from opponent Safe)
    const senRaces = (Array.isArray(le.senate) && le.senate.length)
      ? le.senate
      : (Array.isArray(game?.senateResults) ? game.senateResults : []);
    senRaces.forEach((r) => {
      if (!r || !r.stateId || r.stateId === 'DC') return;
      if (!partyMatches(r.winner || r.party || r.partyId, pid, game)) return;
      const openRating = opening.senate?.[r.stateId] ?? opening[`senate:${r.stateId}`];
      if (isOpponentSafeRating(openRating, pid, game)) senateUpsets += 1;
    });

    // 3. U.S. House (+6 PP from opponent Safe)
    const houseDists = (Array.isArray(le.legislature?.districts) && le.legislature.districts.length)
      ? le.legislature.districts
      : (Array.isArray(le.house?.districts) && le.house.districts.length
        ? le.house.districts
        : (Array.isArray(game?.representatives) ? game.representatives : []));
    houseDists.forEach((d) => {
      const distId = d?.districtId || d?.id;
      if (!distId) return;
      if (!partyMatches(d.winner || d.partyId || d.party, pid, game)) return;
      const openRating = opening.house?.[distId] ?? opening[`house:${distId}`];
      if (isOpponentSafeRating(openRating, pid, game)) houseUpsets += 1;
    });

    // 4. State Legislature chamber flip from opponent Safe (+5 PP per chamber flipped)
    const priorLegs = options.priorStateLegislatures
      || opening.holders?.stateLegislatures
      || game?.priorStateLegislatures
      || {};
    const curLegs = (le.stateLegislatures && Object.keys(le.stateLegislatures).length > 0)
      ? { ...(game?.stateLegislatures || {}), ...le.stateLegislatures }
      : (game?.stateLegislatures || {});
    Object.entries(curLegs).forEach(([stId, chambers]) => {
      if (stId === 'DC' || !Array.isArray(chambers)) return;
      const openRating = opening.stateLeg?.[stId] ?? opening[`stateLeg:${stId}`];
      if (!isOpponentSafeRating(openRating, pid, game)) return;
      const prevChambers = Array.isArray(priorLegs[stId]) ? priorLegs[stId] : [];
      if (partyMatches(chambers[0], pid, game) && !partyMatches(prevChambers[0], pid, game)) {
        stateLegUpsets += 1;
      }
      if (stId !== 'NE' && chambers.length >= 2 && partyMatches(chambers[1], pid, game) && !partyMatches(prevChambers[1], pid, game)) {
        stateLegUpsets += 1;
      }
    });

    const stateLegPP = stateLegUpsets * rates.stateLeg;
    const housePP = houseUpsets * rates.house;
    const senatePP = senateUpsets * rates.senate;
    const governorPP = govUpsets * rates.governor;

    return {
      partyId: pid,
      count: stateLegUpsets + houseUpsets + senateUpsets + govUpsets,
      counts: { stateLeg: stateLegUpsets, house: houseUpsets, senate: senateUpsets, governor: govUpsets },
      ppBySource: { stateLeg: stateLegPP, house: housePP, senate: senatePP, governor: governorPP },
      totalPP: stateLegPP + housePP + senatePP + governorPP,
    };
  }

  function countFieldedRacesForParty(game, pid, rewardYear, options = {}) {
    if (Number.isFinite(Number(options.fieldedRacesCount))) {
      return Math.max(0, Math.round(Number(options.fieldedRacesCount)));
    }
    const raceKeys = new Set();
    const playerPid = resolvePlayerPartyId(game);
    const isPlayer = pid === playerPid;

    if (Array.isArray(game?.fieldedRaces?.[pid])) {
      game.fieldedRaces[pid].forEach((rk) => { if (rk) raceKeys.add(String(rk)); });
    }
    (game?.primaryResults || []).forEach((r) => {
      if (r && r.raceId && partyMatches(r.partyId, pid, game)) {
        raceKeys.add(String(r.raceId));
      }
    });
    if (isPlayer && game?.candidateFunding && typeof game.candidateFunding === 'object') {
      Object.entries(game.candidateFunding).forEach(([rk, rec]) => {
        if (rec && rk) raceKeys.add(String(rk));
      });
    }
    if (isPlayer) {
      const shSlates = game?.contestedStateHouseSlates || {};
      const ssSlates = game?.contestedStateSenateSlates || {};
      const genSlates = game?.contestedStateLegSlates || {};
      Object.entries(shSlates).forEach(([st, n]) => {
        if (Number(n || 0) > 0) raceKeys.add(`stateLegHouse:${st}`);
      });
      Object.entries(ssSlates).forEach(([st, n]) => {
        if (st !== 'NE' && Number(n || 0) > 0) raceKeys.add(`stateLegSenate:${st}`);
      });
      Object.entries(genSlates).forEach(([st, active]) => {
        if (active && !raceKeys.has(`stateLegHouse:${st}`) && !raceKeys.has(`stateLegSenate:${st}`)) {
          raceKeys.add(`stateLeg:${st}`);
        }
      });
    }
    if (rewardYear % 4 === 0 && (game?.presidentialTicket?.[pid] || (isPlayer && (game?.presidentialTicket?.player || game?.nomineeId)))) {
      const hasPresKey = Array.from(raceKeys).some((rk) => rk.startsWith('presidential:') || rk.startsWith('president:'));
      if (!hasPresKey) raceKeys.add('presidential:US');
    }
    return raceKeys.size;
  }

  function computeTierSpecificElectionPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const rewardYear = Number(options.year || game?.lastElection?.year || game?.year || 2028);
    const le = game?.lastElection || {};
    const rates = INCOME_RATES.tierPerformance;
    const currentTier = getPartyTierForIncome(game, pid, { ...options, useEnteringTier: false });
    const tierForRules = (options.tier !== undefined)
      ? clamp(Math.round(Number(options.tier)), 0, 5)
      : (currentTier === 0 || Number(game?.enteringPartyTiers?.[pid] ?? game?.enteringPartyTiers?.player ?? currentTier) === 0
        ? (getPartyTierForIncome(game, pid, { ...options, useEnteringTier: true }) === 0 ? 0 : currentTier)
        : currentTier);

    const out = {
      partyId: pid,
      tier: tierForRules,
      counts: {
        fieldedRaces: 0,
        stateLegSeats: 0,
        stateLegChambers: 0,
        houseWins: 0,
        senateWins: 0,
        governorWins: 0,
        midtermStateLegFlips: 0,
        midtermHouseFlips: 0,
        midtermSenateFlips: 0,
        midtermGovFlips: 0,
      },
      ppBySource: {
        tier0Fielding: 0,
        tier1StateLegSeats: 0,
        tier2StateLegChambers: 0,
        tier34HouseWins: 0,
        tier34SenateWins: 0,
        tier34GovernorWins: 0,
        tier5MidtermStateLegFlips: 0,
        tier5MidtermHouseFlips: 0,
        tier5MidtermSenateFlips: 0,
        tier5MidtermGovFlips: 0,
      },
      tier5MidtermActive: false,
      totalPP: 0,
    };

    if (tierForRules === 0) {
      const fielded = countFieldedRacesForParty(game, pid, rewardYear, options);
      out.counts.fieldedRaces = fielded;
      out.ppBySource.tier0Fielding = fielded * rates.tier0FieldingPerRace;
    } else if (tierForRules === 1) {
      const shCount = countStateLegSeatsByParty(le.stateHouseSeatCounts || game?.stateHouseSeatCounts, game, pid, false);
      const ssCount = countStateLegSeatsByParty(le.stateSenateSeatCounts || game?.stateSenateSeatCounts, game, pid, true);
      const seats = Number.isFinite(options.stateLegSeatsWon) ? Math.max(0, Math.round(options.stateLegSeatsWon)) : (shCount + ssCount);
      out.counts.stateLegSeats = seats;
      // Avoid double counting in computeCycleIncomeForParty; computeThirdPartyBetweenCyclePP already awards +1 PP per 10 state leg seats
      out.ppBySource.tier1StateLegSeats = options._fromCombinedIncome ? 0 : Math.floor(seats / Math.max(1, Number(rates.tier1StateLegSeatsStep || 10)));
    } else if (tierForRules === 2) {
      const chambers = countControlledStateChambers(game, pid);
      const totalChambers = Number.isFinite(options.stateLegChambersWon)
        ? Math.max(0, Math.round(options.stateLegChambersWon))
        : (chambers.stateHouseControlled + chambers.stateSenateControlled);
      out.counts.stateLegChambers = totalChambers;
      out.ppBySource.tier2StateLegChambers = totalChambers * rates.tier2StateLegChamber;
    } else if (tierForRules === 3 || tierForRules === 4) {
      const houseWins = Number.isFinite(options.houseSeats) ? Math.max(0, Math.round(options.houseSeats)) : countControlledHouseSeats(game, pid);
      const senRaces = (Array.isArray(le.senate) && le.senate.length)
        ? le.senate
        : (Array.isArray(game?.senateResults) ? game.senateResults : null);
      const senateWins = Number.isFinite(options.senateWins)
        ? Math.max(0, Math.round(options.senateWins))
        : (senRaces ? senRaces.filter((r) => partyMatches(r?.winner || r?.party || r?.partyId, pid, game)).length : countControlledSenateSeats(game, pid));
      const govRaces = (Array.isArray(le.governors) && le.governors.length)
        ? le.governors
        : (Array.isArray(game?.governorResults) ? game.governorResults : null);
      const governorWins = Number.isFinite(options.governorWins)
        ? Math.max(0, Math.round(options.governorWins))
        : (govRaces ? govRaces.filter((r) => partyMatches(r?.winner || r?.party || r?.partyId, pid, game)).length : countControlledGovernorships(game, pid));

      out.counts.houseWins = houseWins;
      out.counts.senateWins = senateWins;
      out.counts.governorWins = governorWins;
      out.ppBySource.tier34HouseWins = houseWins * rates.tier34HouseSeat;
      out.ppBySource.tier34SenateWins = senateWins * rates.tier34SenateSeat;
      out.ppBySource.tier34GovernorWins = governorWins * rates.tier34Governorship;
    } else if (tierForRules === 5) {
      const isMidterm = (rewardYear % 4 === 2);
      const governing = game?.governingParty;
      const isOutOfPower = Boolean(governing && !partyMatches(governing, pid, game));
      if (isMidterm && isOutOfPower) {
        out.tier5MidtermActive = true;
        const flipRates = rates.tier5OutOfPowerMidtermFlips;
        const openingHolders = game?.cycleOpeningRatings?.holders || {};

        // 1. State Leg chambers flipped
        const priorLegs = options.priorStateLegislatures || game?.priorStateLegislatures || openingHolders.stateLegislatures || {};
        const curLegs = (le.stateLegislatures && Object.keys(le.stateLegislatures).length > 0)
          ? { ...(game?.stateLegislatures || {}), ...le.stateLegislatures }
          : (game?.stateLegislatures || {});
        let legFlips = 0;
        Object.entries(curLegs).forEach(([stId, ch]) => {
          if (stId === 'DC' || !Array.isArray(ch)) return;
          const prev = Array.isArray(priorLegs[stId]) ? priorLegs[stId] : [];
          if (prev.length > 0) {
            if (partyMatches(ch[0], pid, game) && !partyMatches(prev[0], pid, game)) legFlips += 1;
            if (stId !== 'NE' && ch.length >= 2 && partyMatches(ch[1], pid, game) && !partyMatches(prev[1], pid, game)) legFlips += 1;
          }
        });

        // 2. U.S. House seats flipped
        const priorHouseMap = { ...(openingHolders.houseByDistrict || {}) };
        (game?.priorSittingMembers || []).forEach((m) => {
          if (m && m.office === 'house' && (m.districtId || m.district)) {
            priorHouseMap[m.districtId || m.district] = m.caucus || m.party || m.partyId;
          }
        });
        const curHouse = (Array.isArray(le.legislature?.districts) && le.legislature.districts.length)
          ? le.legislature.districts
          : (Array.isArray(le.house?.districts) && le.house.districts.length ? le.house.districts : (Array.isArray(game?.representatives) ? game.representatives : []));
        let houseFlips = 0;
        curHouse.forEach((d) => {
          const distId = d?.districtId || d?.id;
          if (!distId) return;
          const winP = d.winner || d.partyId || d.party;
          if (!partyMatches(winP, pid, game)) return;
          const prevP = d.priorParty || d.incumbentParty || priorHouseMap[distId];
          if (prevP && !partyMatches(prevP, pid, game)) houseFlips += 1;
        });

        // 3. U.S. Senate seats flipped
        const activeClass = Number(le.senateClass || game?.activeSenateClass || (rewardYear === 2030 ? 2 : (rewardYear === 2032 ? 3 : 1)));
        const priorSenMap = { ...(openingHolders.senateByState || {}) };
        (game?.priorSittingMembers || []).forEach((m) => {
          if (m && m.office === 'senate' && m.stateId && Number(m.senateClass || m.class || activeClass) === activeClass) {
            priorSenMap[m.stateId] = m.caucus || m.party || m.partyId;
          }
        });
        const curSen = (Array.isArray(le.senate) && le.senate.length)
          ? le.senate
          : (Array.isArray(game?.senateResults) ? game.senateResults : []);
        let senFlips = 0;
        curSen.forEach((r) => {
          if (!r || !r.stateId) return;
          const winP = r.winner || r.party || r.partyId;
          if (!partyMatches(winP, pid, game)) return;
          const prevP = r.priorParty || r.incumbentParty || priorSenMap[r.stateId];
          if (prevP && !partyMatches(prevP, pid, game)) senFlips += 1;
        });

        // 4. Governorships flipped
        const priorGovs = options.priorGovernorships || game?.priorGovernorships || openingHolders.governorships || {};
        const curGovs = (Array.isArray(le.governors) && le.governors.length)
          ? le.governors
          : (Array.isArray(game?.governorResults) ? game.governorResults : []);
        let govFlips = 0;
        curGovs.forEach((r) => {
          if (!r || !r.stateId || r.stateId === 'DC') return;
          const winP = r.winner || r.party || r.partyId;
          if (!partyMatches(winP, pid, game)) return;
          const prevP = r.priorParty || r.incumbentParty || priorGovs[r.stateId];
          if (prevP && !partyMatches(prevP, pid, game)) govFlips += 1;
        });

        out.counts.midtermStateLegFlips = legFlips;
        out.counts.midtermHouseFlips = houseFlips;
        out.counts.midtermSenateFlips = senFlips;
        out.counts.midtermGovFlips = govFlips;
        out.ppBySource.tier5MidtermStateLegFlips = legFlips * flipRates.stateLegChamber;
        out.ppBySource.tier5MidtermHouseFlips = houseFlips * flipRates.houseSeat;
        out.ppBySource.tier5MidtermSenateFlips = senFlips * flipRates.senateSeat;
        out.ppBySource.tier5MidtermGovFlips = govFlips * flipRates.governorship;
      }
    }

    out.totalPP = Object.values(out.ppBySource).reduce((s, v) => s + Number(v || 0), 0);
    return out;
  }

  // --------------------------------------------------------------------------
  // 6. Combined End-of-Cycle Income & Breakdown Formatter (v1.0.1)
  // --------------------------------------------------------------------------

  function computeNewSeatWinsPP(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const le = game?.lastElection || {};
    const openingHolders = game?.cycleOpeningRatings?.holders || {};
    const rates = INCOME_RATES.newSeatWins;
    const rewardYear = Number(options.year || le.year || game?.year || 2028);

    // 1. State Leg chambers newly won (only count when prior holder snapshot exists)
    const priorLegs = options.priorStateLegislatures || game?.priorStateLegislatures || openingHolders.stateLegislatures || {};
    const curLegs = (le.stateLegislatures && Object.keys(le.stateLegislatures).length > 0)
      ? { ...(game?.stateLegislatures || {}), ...le.stateLegislatures }
      : (game?.stateLegislatures || {});
    let legFlips = 0;
    Object.entries(curLegs).forEach(([stId, ch]) => {
      if (stId === 'DC' || !Array.isArray(ch)) return;
      const prev = Array.isArray(priorLegs[stId]) ? priorLegs[stId] : [];
      if (prev.length > 0) {
        if (partyMatches(ch[0], pid, game) && !partyMatches(prev[0], pid, game)) legFlips += 1;
        if (stId !== 'NE' && ch.length >= 2 && partyMatches(ch[1], pid, game) && !partyMatches(prev[1], pid, game)) legFlips += 1;
      }
    });

    // 2. U.S. House seats newly flipped
    const priorHouseMap = { ...(openingHolders.houseByDistrict || {}) };
    (game?.priorSittingMembers || []).forEach((m) => {
      if (m && m.office === 'house' && (m.districtId || m.district)) {
        priorHouseMap[m.districtId || m.district] = m.caucus || m.party || m.partyId;
      }
    });
    const curHouse = (Array.isArray(le.legislature?.districts) && le.legislature.districts.length)
      ? le.legislature.districts
      : (Array.isArray(le.house?.districts) && le.house.districts.length ? le.house.districts : (Array.isArray(game?.representatives) ? game.representatives : []));
    let houseFlips = 0;
    curHouse.forEach((d) => {
      const distId = d?.districtId || d?.id;
      if (!distId) return;
      const winP = d.winner || d.partyId || d.party;
      if (!partyMatches(winP, pid, game)) return;
      const prevP = d.priorParty || d.incumbentParty || priorHouseMap[distId];
      if (prevP && !partyMatches(prevP, pid, game)) houseFlips += 1;
    });

    // 3. U.S. Senate seats newly flipped
    const activeClass = Number(le.senateClass || game?.activeSenateClass || (rewardYear === 2030 ? 2 : (rewardYear === 2032 ? 3 : 1)));
    const priorSenMap = { ...(openingHolders.senateByState || {}) };
    (game?.priorSittingMembers || []).forEach((m) => {
      if (m && m.office === 'senate' && m.stateId && Number(m.senateClass || m.class || activeClass) === activeClass) {
        priorSenMap[m.stateId] = m.caucus || m.party || m.partyId;
      }
    });
    const curSen = (Array.isArray(le.senate) && le.senate.length)
      ? le.senate
      : (Array.isArray(game?.senateResults) ? game.senateResults : []);
    let senFlips = 0;
    curSen.forEach((r) => {
      if (!r || !r.stateId) return;
      const winP = r.winner || r.party || r.partyId;
      if (!partyMatches(winP, pid, game)) return;
      const prevP = r.priorParty || r.incumbentParty || priorSenMap[r.stateId];
      if (prevP && !partyMatches(prevP, pid, game)) senFlips += 1;
    });

    // 4. Governorships newly flipped
    const priorGovs = options.priorGovernorships || game?.priorGovernorships || openingHolders.governorships || {};
    const curGovs = (Array.isArray(le.governors) && le.governors.length)
      ? le.governors
      : (Array.isArray(game?.governorResults) ? game.governorResults : []);
    let govFlips = 0;
    curGovs.forEach((r) => {
      if (!r || !r.stateId || r.stateId === 'DC') return;
      const winP = r.winner || r.party || r.partyId;
      if (!partyMatches(winP, pid, game)) return;
      const prevP = r.priorParty || r.incumbentParty || priorGovs[r.stateId];
      if (prevP && !partyMatches(prevP, pid, game)) govFlips += 1;
    });

    const totalCount = legFlips + houseFlips + senFlips + govFlips;
    const totalPP = legFlips * rates.stateLegChamber
      + houseFlips * rates.houseSeat
      + senFlips * rates.senateSeat
      + govFlips * rates.governorship;

    return {
      partyId: pid,
      count: totalCount,
      counts: { stateLeg: legFlips, house: houseFlips, senate: senFlips, governor: govFlips },
      ppBySource: {
        stateLeg: legFlips * rates.stateLegChamber,
        house: houseFlips * rates.houseSeat,
        senate: senFlips * rates.senateSeat,
        governor: govFlips * rates.governorship,
      },
      totalPP,
    };
  }

  function computeCycleIncomeForParty(game, targetPid = 'player', options = {}) {
    const pid = resolvePartyId(game, targetPid);
    const officeControl = computeCycleOfficeControlPP(game, pid, options);
    const thirdParty = computeThirdPartyBetweenCyclePP(game, pid, options);
    const priorities = computePriorityCompletionPP(game, pid, options);
    const factionLoyalty = computeFactionLoyaltyDividendPP(game, pid, options);
    const stateTrifectas = computeStateTrifectaPP(game, pid, options);
    const newSeatWins = computeNewSeatWinsPP(game, pid, options);
    const underdogUpsets = computeUnderdogUpsetPP(game, pid, options);
    const tierPerformance = computeTierSpecificElectionPP(game, pid, { ...options, _fromCombinedIncome: true });

    const totalPP = officeControl.totalPP
      + thirdParty.totalPP
      + priorities.totalPP
      + factionLoyalty.totalPP
      + stateTrifectas.totalPP
      + newSeatWins.totalPP
      + underdogUpsets.totalPP
      + tierPerformance.totalPP;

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

    if (stateTrifectas.totalPP > 0) {
      addItem('stateTrifectas', 'State Trifectas (+5 PP each)', stateTrifectas.count, INCOME_RATES.stateTrifecta, stateTrifectas.totalPP);
    }
    if (priorities.totalPP > 0) {
      addItem('cyclePriorities', 'Cycle Priorities Completed', priorities.completedCount, null, priorities.totalPP);
    }
    if (factionLoyalty.totalPP > 0) {
      addItem('factionLoyalty', 'Faction Loyalty Dividend', factionLoyalty.qualifiedCount, null, factionLoyalty.totalPP);
    }
    if (newSeatWins.totalPP > 0) {
      addItem('newSeatWins', 'New Seats Won / Flipped (2× Bonus)', newSeatWins.count, null, newSeatWins.totalPP);
    }
    if (underdogUpsets.totalPP > 0) {
      addItem('underdogUpsets', 'Underdog Upsets (Safe Seats)', underdogUpsets.count, null, underdogUpsets.totalPP);
    }

    if (thirdParty.eligible) {
      const tc = thirdParty.counts;
      const tp = thirdParty.ppBySource;
      const tr = INCOME_RATES.thirdPartyBetweenCycle;
      addItem('stateLegSeats', 'State Leg Seats (3rd-Party · +1 PP / 10)', tc.totalStateLegSeats, 0.1, tp.stateLegSeats);
      addItem('minorStatewideOfficials', 'Minor Statewide Officials (3rd-Party)', tc.minorStatewideOfficials, tr.minorStatewidePerOfficial, tp.minorStatewideOfficials, tr.minorStatewideCap);
    }

    const tpc = tierPerformance.counts;
    const tpp = tierPerformance.ppBySource;
    const tpr = INCOME_RATES.tierPerformance;
    addItem('tier0Fielding', 'Tier 0 Races Fielded', tpc.fieldedRaces, tpr.tier0FieldingPerRace, tpp.tier0Fielding);
    addItem('tier1StateLegSeats', 'Tier 1 State Leg Seats Won', tpc.stateLegSeats, tpr.tier1StateLegSeat, tpp.tier1StateLegSeats);
    addItem('tier2StateLegChambers', 'Tier 2 State Leg Chambers Won', tpc.stateLegChambers, tpr.tier2StateLegChamber, tpp.tier2StateLegChambers);
    addItem('tier34HouseWins', 'Tier 3-4 U.S. House Wins', tpc.houseWins, tpr.tier34HouseSeat, tpp.tier34HouseWins);
    addItem('tier34SenateWins', 'Tier 3-4 U.S. Senate Wins', tpc.senateWins, tpr.tier34SenateSeat, tpp.tier34SenateWins);
    addItem('tier34GovernorWins', 'Tier 3-4 Governorship Wins', tpc.governorWins, tpr.tier34Governorship, tpp.tier34GovernorWins);
    addItem('tier5MidtermStateLegFlips', 'Out-of-Power Midterm State Leg Flips', tpc.midtermStateLegFlips, tpr.tier5OutOfPowerMidtermFlips.stateLegChamber, tpp.tier5MidtermStateLegFlips);
    addItem('tier5MidtermHouseFlips', 'Out-of-Power Midterm House Flips', tpc.midtermHouseFlips, tpr.tier5OutOfPowerMidtermFlips.houseSeat, tpp.tier5MidtermHouseFlips);
    addItem('tier5MidtermSenateFlips', 'Out-of-Power Midterm Senate Flips', tpc.midtermSenateFlips, tpr.tier5OutOfPowerMidtermFlips.senateSeat, tpp.tier5MidtermSenateFlips);
    addItem('tier5MidtermGovFlips', 'Out-of-Power Midterm Governor Flips', tpc.midtermGovFlips, tpr.tier5OutOfPowerMidtermFlips.governorship, tpp.tier5MidtermGovFlips);

    return {
      year: Number(game?.lastElection?.year || game?.year || 2028),
      partyId: pid,
      isThirdParty: thirdParty.eligible,
      officeControl,
      thirdParty,
      priorities,
      factionLoyalty,
      stateTrifectas,
      newSeatWins,
      underdogUpsets,
      tierPerformance,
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
      .map((item) => {
        if (item.key === 'stateTrifectas') {
          return `State Trifectas (${item.count} × +5 PP): +${item.pp} PP`;
        }
        return `${item.label}: +${item.pp} PP (${item.count}${item.cap ? ` · cap ${item.cap}` : ''})`;
      });

    const ppHeadline = `+${totalPP.toLocaleString('en-US')} PP` + (pp.clampedAtCap ? ` (capped at ${MAX_POLITICAL_POWER.toLocaleString('en-US')})` : '');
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
    getPartyTierForIncome,
    computeCycleOfficeControlPP,
    computeThirdPartyBetweenCyclePP,
    computePriorityCompletionPP,
    computeFactionLoyaltyDividendPP,
    computeStateTrifectaPP,
    computeNewSeatWinsPP,
    computeUnderdogUpsetPP,
    computeTierSpecificElectionPP,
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
