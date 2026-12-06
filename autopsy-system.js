// ============================================================================
// COALITION BUILDER: PARTY CHAIR — v0.19.0 POST-CYCLE AUTOPSY ENGINE
// Standalone UMD/IIFE module exposing window.AutopsySystem & module.exports.
// Handles track routing, one-time milestones, hidden Autopsy Points [0..20],
// M1..M10 Major Party scenarios, deterministic 3-of-7 Fisher-Yates draws,
// explicit state naming (<= 5 states), 155M-conserving effect application,
// and player-facing option card rendering.
// ============================================================================
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    window.AutopsySystem = api;
  } else if (root && typeof root === 'object') {
    root.AutopsySystem = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ELECTORATE_TOTAL = 155000000;

  const STATE_NAMES = {
    AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
    CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida',
    GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana',
    IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine',
    MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi',
    MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
    NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota',
    OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
    SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
    VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin',
    WY: 'Wyoming'
  };

  const ALL_FIFTY_STATES = Object.keys(STATE_NAMES).filter((s) => s !== 'DC');
  const DEFAULT_SWING_STATES = ['PA', 'MI', 'WI', 'AZ', 'GA', 'NV', 'NC', 'NH', 'MN', 'VA'];
  const DEFAULT_REFORM_STATES = ['AK', 'ME', 'NY', 'CA', 'CO', 'NV', 'OR', 'WA', 'MA', 'UT'];

  const MILESTONE_DEFS = [
    { id: 'firstHouseSeat', points: 1, check: (c) => c.houseSeats >= 1 },
    { id: 'firstStateLegSeat', points: 1, check: (c) => (c.stateHouseSeats + c.stateSenateSeats) >= 1 },
    { id: 'firstStateLegControl', points: 1, check: (c) => c.stateLegChambersControlled >= 1 },
    { id: 'fiveStateLegs', points: 1, check: (c) => c.stateLegChambersControlled >= 5 },
    { id: 'fiveSenate', points: 1, check: (c) => c.senateSeats >= 5 },
    { id: 'fiveGovernors', points: 1, check: (c) => c.governors >= 5 },
    { id: 'tenStateLegs', points: 1, check: (c) => c.stateLegChambersControlled >= 10 },
    { id: 'tenSenate', points: 1, check: (c) => c.senateSeats >= 10 },
    { id: 'tenGovernors', points: 1, check: (c) => c.governors >= 10 },
    { id: 'twentyFiveHouse', points: 1, check: (c) => c.houseSeats >= 25 },
    { id: 'firstSenateSeat', points: 2, check: (c) => c.senateSeats >= 1 },
    { id: 'firstGovernor', points: 2, check: (c) => c.governors >= 1 }
  ];

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function cloneGame(game) {
    return JSON.parse(JSON.stringify(game || {}));
  }

  function defaultSafe(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolvePartyId(game, partyId) {
    if (partyId && partyId !== 'player') return partyId;
    if (game?.player?.custom) return 'player';
    return game?.player?.baseTemplateId || game?.player?.id || 'people';
  }

  function fnv1aHash(str) {
    let h = 0x811c9dc5;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function makeSeededRng(seedStr) {
    let s = fnv1aHash(seedStr) || 0x9e3779b9;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatStateList(stateIds) {
    const names = (stateIds || []).map((id) => STATE_NAMES[id] || id);
    if (names.length === 0) return 'key target states';
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} & ${names[1]}`;
    return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
  }

  function getPartyCounts(game, partyId, election, context) {
    if (context?.counts) {
      return {
        houseSeats: Number(context.counts.houseSeats ?? 0),
        senateSeats: Number(context.counts.senateSeats ?? 0),
        governors: Number(context.counts.governors ?? 0),
        stateHouseSeats: Number(context.counts.stateHouseSeats ?? 0),
        stateSenateSeats: Number(context.counts.stateSenateSeats ?? 0),
        stateLegChambersControlled: Number(context.counts.stateLegChambersControlled ?? 0)
      };
    }

    const pid = resolvePartyId(game, partyId);
    const matchesParty = (val) => {
      if (!val) return false;
      if (val === pid) return true;
      if (pid === 'player' && (val === 'player' || val === game?.player?.id)) return true;
      if (val === 'player' && pid === (game?.player?.baseTemplateId || game?.player?.id)) return true;
      return false;
    };

    // US House seats
    let houseSeats = 0;
    if (election?.houseSeats?.[pid] !== undefined) {
      houseSeats = Number(election.houseSeats[pid]);
    } else if (election?.seats?.[pid] !== undefined) {
      houseSeats = Number(election.seats[pid]);
    } else if (pid === resolvePartyId(game, 'player') && Number.isFinite(Number(game?.seats))) {
      houseSeats = Number(game.seats);
    } else if (game?.organizations?.[pid]?.seats !== undefined) {
      houseSeats = Number(game.organizations[pid].seats);
    } else if (Array.isArray(game?.representatives)) {
      houseSeats = game.representatives.filter((r) => matchesParty(r?.party || r?.partyId)).length;
    }

    // US Senate seats
    let senateSeats = 0;
    if (election?.senateSeats?.[pid] !== undefined) {
      senateSeats = Number(election.senateSeats[pid]);
    } else if (Number.isFinite(Number(game?.senateSeats?.[pid]))) {
      senateSeats = Number(game.senateSeats[pid]);
    } else if (pid === resolvePartyId(game, 'player') && Number.isFinite(Number(game?.senateSeatsCount))) {
      senateSeats = Number(game.senateSeatsCount);
    } else if (Array.isArray(game?.senateRoster)) {
      senateSeats = game.senateRoster.filter((s) => matchesParty(s?.caucus || s?.party || s?.partyId)).length;
    }

    // Governorships
    let governors = 0;
    if (election?.governors?.[pid] !== undefined) {
      governors = Number(election.governors[pid]);
    } else if (game?.governorships && typeof game.governorships === 'object') {
      governors = Object.values(game.governorships).filter((g) => matchesParty(g)).length;
    }

    // State legislatures
    let stateLegChambersControlled = 0;
    if (Number.isFinite(Number(election?.stateLegChambersControlled?.[pid]))) {
      stateLegChambersControlled = Number(election.stateLegChambersControlled[pid]);
    } else if (game?.stateLegislatures && typeof game.stateLegislatures === 'object') {
      Object.values(game.stateLegislatures).forEach((chambers) => {
        if (Array.isArray(chambers)) {
          chambers.forEach((c) => {
            if (matchesParty(c)) stateLegChambersControlled += 1;
          });
        }
      });
    }

    let stateHouseSeats = Number(game?.stateHouseSeatsCount?.[pid] ?? 0);
    let stateSenateSeats = Number(game?.stateSenateSeatsCount?.[pid] ?? 0);
    if (stateHouseSeats === 0 && game?.stateHouseSeatCounts && typeof game.stateHouseSeatCounts === 'object') {
      Object.values(game.stateHouseSeatCounts).forEach((st) => {
        if (st && typeof st === 'object') {
          stateHouseSeats += Number(st[pid] ?? 0);
        }
      });
    }
    if (stateHouseSeats === 0 && stateLegChambersControlled > 0) {
      stateHouseSeats = stateLegChambersControlled;
    }

    return {
      houseSeats,
      senateSeats,
      governors,
      stateHouseSeats,
      stateSenateSeats,
      stateLegChambersControlled
    };
  }

  function getCatalogGlobals(context) {
    const g = typeof globalThis !== 'undefined' ? globalThis : {};
    const w = typeof window !== 'undefined' ? window : {};
    return {
      minorLow: context?.catalogs?.minorLow || w.AutopsyCatalogMinorLow || g.AutopsyCatalogMinorLow || null,
      minorHigh: context?.catalogs?.minorHigh || w.AutopsyCatalogMinorHigh || g.AutopsyCatalogMinorHigh || null,
      major: context?.catalogs?.major || w.AutopsyCatalogMajor || g.AutopsyCatalogMajor || null
    };
  }

  function extractPoolFromCatalog(catalog, key) {
    if (!catalog) return [];
    if (Array.isArray(catalog)) return catalog;
    const hasKey = key !== undefined && key !== null && key !== '';
    const inner = catalog.AUTOPSY_MINOR_LOW
      || catalog.AUTOPSY_MINOR_HIGH
      || catalog.AUTOPSY_MAJOR
      || catalog.buckets
      || catalog.scenarios
      || catalog;
    if (hasKey && inner && Array.isArray(inner[key])) return inner[key];
    if (hasKey && inner && Array.isArray(inner[String(key)])) return inner[String(key)];
    if (hasKey && Array.isArray(catalog[key])) return catalog[key];
    if (hasKey && catalog.scenarios && Array.isArray(catalog.scenarios[key])) return catalog.scenarios[key];
    if (Array.isArray(catalog.options)) return catalog.options;
    if (Array.isArray(catalog.pool)) return catalog.pool;
    return [];
  }

  // --------------------------------------------------------------------------
  // 1. determineAutopsyTrack
  // --------------------------------------------------------------------------
  function determineAutopsyTrack(game, election, context = {}) {
    let enteringMajorCount = context?.enteringMajorCount ?? election?.enteringMajorCount ?? game?.enteringMajorCount;
    if (!Number.isFinite(Number(enteringMajorCount))) {
      const tiers = game?.enteringPartyTiers || game?.partyTiers || {};
      const majorFromTiers = Object.values(tiers).filter((t) => Number(t) >= 5).length;
      enteringMajorCount = majorFromTiers > 0 ? majorFromTiers : 2;
    } else {
      enteringMajorCount = Number(enteringMajorCount);
    }

    let enteringTier = context?.enteringTier ?? election?.enteringTier ?? game?.enteringTier;
    if (!Number.isFinite(Number(enteringTier))) {
      const pid = resolvePartyId(game, context?.partyId);
      enteringTier = game?.enteringPartyTiers?.[pid] ?? game?.player?.enteringTier ?? game?.player?.tier ?? 5;
    }
    enteringTier = Number(enteringTier);

    if (enteringMajorCount >= 3 || enteringTier < 5) {
      return 'minor';
    }
    return 'major';
  }

  // --------------------------------------------------------------------------
  // 2. evaluateAutopsyMilestones
  // --------------------------------------------------------------------------
  function evaluateAutopsyMilestones(game, partyId, election = null, context = {}) {
    const pid = resolvePartyId(game, partyId);
    const existingMap = JSON.parse(JSON.stringify(game?.autopsyMilestonesEarned || {}));
    const prevRaw = existingMap[pid];
    const earnedSet = new Set(
      Array.isArray(prevRaw)
        ? prevRaw
        : (prevRaw && typeof prevRaw === 'object' ? Object.keys(prevRaw).filter((k) => prevRaw[k]) : [])
    );

    const counts = getPartyCounts(game, pid, election, context);
    const newlyEarnedIds = [];
    let milestonePoints = 0;

    for (const m of MILESTONE_DEFS) {
      if (!earnedSet.has(m.id) && m.check(counts)) {
        earnedSet.add(m.id);
        newlyEarnedIds.push(m.id);
        milestonePoints += m.points;
      }
    }

    existingMap[pid] = [...earnedSet];
    return {
      newlyEarnedIds,
      milestonePoints,
      updatedMilestonesMap: existingMap
    };
  }

  // --------------------------------------------------------------------------
  // 3. computeAutopsyPoints
  // --------------------------------------------------------------------------
  function computeAutopsyPoints(game, election, context = {}) {
    const pid = resolvePartyId(game, context?.partyId);
    const achievedPriorities = clamp(
      Number(context?.achievedPriorities ?? election?.achievedPriorities ?? game?.achievedPriorities ?? 0),
      0,
      3
    );
    const currentTier = clamp(
      Number(context?.currentTier ?? election?.currentTier ?? game?.currentTier ?? game?.player?.tier ?? 0),
      0,
      5
    );
    const enteringTier = clamp(
      Number(context?.enteringTier ?? election?.enteringTier ?? game?.enteringTier ?? game?.enteringPartyTiers?.[pid] ?? currentTier),
      0,
      5
    );

    let milestonePoints = context?.milestonePoints;
    if (!Number.isFinite(Number(milestonePoints))) {
      milestonePoints = evaluateAutopsyMilestones(game, pid, election, context).milestonePoints;
    } else {
      milestonePoints = Number(milestonePoints);
    }

    const rawScore = achievedPriorities + currentTier + Math.max(0, currentTier - enteringTier) * 2 + milestonePoints;
    return clamp(Math.round(rawScore), 0, 20);
  }

  // --------------------------------------------------------------------------
  // 4. determineMajorPartyScenario (M1..M10 strict precedence)
  // --------------------------------------------------------------------------
  function determineMajorPartyScenario(game, election, context = {}) {
    const pid = resolvePartyId(game, context?.partyId);
    const p = Math.max(
      0,
      Number(context?.achievedPriorities ?? election?.achievedPriorities ?? game?.achievedPriorities ?? 0)
    );
    const counts = getPartyCounts(game, pid, election, context);

    const hasPres = Boolean(
      context?.hasPres ??
      election?.hasPres ??
      (election?.presidentParty && election.presidentParty === pid) ??
      (game?.presidentParty && game.presidentParty === pid)
    );
    const hasHouse = Boolean(
      context?.hasHouse ??
      election?.hasHouse ??
      counts.houseSeats >= 218
    );
    const hasSenate = Boolean(
      context?.hasSenate ??
      election?.hasSenate ??
      (counts.senateSeats >= 51 || (counts.senateSeats >= 50 && hasPres))
    );
    const hasTrifecta = Boolean(
      context?.hasTrifecta ??
      election?.hasTrifecta ??
      (hasPres && hasHouse && hasSenate)
    );

    if (p === 0 && !hasPres && !hasHouse && !hasSenate) return 'M1';
    if (p === 0 && !hasPres) return 'M2';
    if (p === 1 && !hasPres) return 'M3';
    if (p === 2 && !hasPres) return 'M4';
    if (p >= 3 && !hasPres) return 'M5';
    if (p === 0 && hasPres) return 'M6';
    if (p === 1 && hasPres) return 'M7';
    if (p === 2 && hasPres) return 'M8';
    if (p >= 3 && hasTrifecta) return 'M10';
    if (p >= 3 && hasPres) return 'M9';
    return 'M2';
  }

  // --------------------------------------------------------------------------
  // 5. resolveTargetStatesForOption
  // --------------------------------------------------------------------------
  function resolveTargetStatesForOption(game, partyId, option) {
    const pid = resolvePartyId(game, partyId);
    const cloned = cloneGame(option || {});
    const targeting = cloned.stateTargeting || null;
    if (!targeting) {
      cloned.resolvedStateIds = cloned.resolvedStateIds || [];
      cloned.resolvedStateNames = cloned.resolvedStateNames || '';
      cloned.summaryText = cloned.summaryText || cloned.summaryTemplate || cloned.description || '';
      return cloned;
    }

    const mode = targeting.mode || 'top_states';
    const count = Number.isFinite(Number(targeting.count)) ? Math.max(1, Number(targeting.count)) : 3;
    const statesList = (typeof window !== 'undefined' && Array.isArray(window.PartyChairData?.STATES))
      ? window.PartyChairData.STATES.map((s) => s.id).filter((id) => id !== 'DC')
      : ALL_FIFTY_STATES;

    let candidateIds = [];

    const rawVmStates = game?.voterModel?.states;
    const stateMap = Array.isArray(rawVmStates)
      ? Object.fromEntries(rawVmStates.filter((s) => s && (s.stateId || s.id)).map((s) => [s.stateId || s.id, s]))
      : (rawVmStates && typeof rawVmStates === 'object' ? rawVmStates : {});

    if (Array.isArray(targeting.explicitStates) && targeting.explicitStates.length > 0) {
      candidateIds = [...targeting.explicitStates];
    } else if (mode === 'all_states') {
      candidateIds = [...statesList];
    } else if (mode === 'top_states') {
      candidateIds = [...statesList].sort((a, b) => {
        const aVal = Number(stateMap[a]?.affiliations?.[pid] ?? game?.stateOrganizations?.[a]?.[pid]?.support ?? 0);
        const bVal = Number(stateMap[b]?.affiliations?.[pid] ?? game?.stateOrganizations?.[b]?.[pid]?.support ?? 0);
        return bVal - aVal || a.localeCompare(b);
      });
    } else if (mode === 'swing_states') {
      const scored = [...statesList].sort((a, b) => {
        const aP = Number(stateMap[a]?.affiliations?.people ?? 50);
        const aH = Number(stateMap[a]?.affiliations?.heritage ?? 50);
        const bP = Number(stateMap[b]?.affiliations?.people ?? 50);
        const bH = Number(stateMap[b]?.affiliations?.heritage ?? 50);
        const diffA = Math.abs(aP - aH);
        const diffB = Math.abs(bP - bH);
        if (diffA !== diffB) return diffA - diffB;
        const idxA = DEFAULT_SWING_STATES.indexOf(a);
        const idxB = DEFAULT_SWING_STATES.indexOf(b);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.localeCompare(b);
      });
      candidateIds = Object.keys(stateMap).length > 0 ? scored : [...DEFAULT_SWING_STATES, ...statesList];
    } else if (mode === 'uncertified_ballot') {
      const access = game?.ballotAccess?.[pid] || game?.ballotAccess?.player || {};
      candidateIds = statesList.filter((sid) => !access[sid] && !access.presidential?.[sid]);
      if (candidateIds.length === 0) candidateIds = [...DEFAULT_SWING_STATES];
    } else if (mode === 'reform_states') {
      const systems = game?.stateElectoralSystems || {};
      const activeReforms = statesList.filter((sid) => {
        const sys = systems[sid];
        if (!sys) return false;
        return typeof sys === 'string'
          ? sys !== 'fptp'
          : Boolean((sys.allRaces && sys.allRaces !== 'fptp') || (sys.legislative && sys.legislative !== 'fptp'));
      });
      candidateIds = activeReforms.length > 0 ? activeReforms : [...DEFAULT_REFORM_STATES];
    } else if (mode === 'lost_statehouse') {
      const legs = game?.stateLegislatures || {};
      const lost = statesList.filter((sid) => {
        const chambers = legs[sid];
        return Array.isArray(chambers) && chambers.some((c) => c && c !== pid);
      });
      candidateIds = lost.length > 0 ? lost : [...DEFAULT_SWING_STATES];
    } else {
      candidateIds = [...statesList];
    }

    // Deduplicate & slice
    const unique = [];
    for (const id of candidateIds) {
      if (id && !unique.includes(id)) unique.push(id);
    }
    const resolvedStateIds = mode === 'all_states' ? unique : unique.slice(0, count);
    cloned.resolvedStateIds = resolvedStateIds;

    // Explicit state naming rule for <= 5 states
    let resolvedStateNames = '';
    if (count <= 5 || (mode !== 'all_states' && resolvedStateIds.length <= 5)) {
      resolvedStateNames = formatStateList(resolvedStateIds);
    } else {
      resolvedStateNames = `${resolvedStateIds.length} states`;
    }
    cloned.resolvedStateNames = resolvedStateNames;

    const template = cloned.summaryTemplate || cloned.summaryText || cloned.description || '';
    if (template.includes('{STATES}')) {
      cloned.summaryText = template.replace(/\{STATES\}/g, resolvedStateNames);
    } else if (count <= 5 && resolvedStateNames && template) {
      cloned.summaryText = `${template} (${resolvedStateNames})`;
    } else {
      cloned.summaryText = template;
    }

    return cloned;
  }

  // --------------------------------------------------------------------------
  // 6. buildPendingAutopsy
  // --------------------------------------------------------------------------
  function buildPendingAutopsy(game, election, context = {}) {
    const pid = resolvePartyId(game, context?.partyId);
    const track = determineAutopsyTrack(game, election, { ...context, partyId: pid });
    const milestoneEval = evaluateAutopsyMilestones(game, pid, election, context);
    const autopsyPoints = computeAutopsyPoints(game, election, {
      ...context,
      partyId: pid,
      milestonePoints: milestoneEval.milestonePoints
    });

    const catalogs = getCatalogGlobals(context);
    let scenarioId = null;
    let bucket = track === 'minor' ? Math.max(0, Math.min(20, Math.round(autopsyPoints))) : 'major';
    let pool = [];

    if (track === 'minor') {
      const cat = bucket <= 10 ? catalogs.minorLow : catalogs.minorHigh;
      pool = extractPoolFromCatalog(cat, bucket);
      if (!pool.length) {
        // Fallback for isolated mock tests that pass a flat array or 'low'/'high' object
        pool = extractPoolFromCatalog(cat, bucket <= 10 ? 'low' : 'high');
      }
    } else {
      scenarioId = determineMajorPartyScenario(game, election, { ...context, partyId: pid });
      bucket = scenarioId;
      pool = extractPoolFromCatalog(catalogs.major, scenarioId);
    }

    // Deterministic Fisher-Yates draw of 3 unique options
    const seed = game?.seed ?? context?.seed ?? 2028;
    const year = election?.year ?? game?.year ?? 2028;
    const rng = makeSeededRng(`${seed}:${year}:${pid}:${bucket}`);
    const shuffled = pool.map((item) => cloneGame(item));
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    const drawn = shuffled.slice(0, 3).map((opt) => resolveTargetStatesForOption(game, pid, opt));

    return {
      track,
      scenarioId,
      options: drawn,
      updatedMilestonesEarned: milestoneEval.updatedMilestonesMap
    };
  }

  // --------------------------------------------------------------------------
  // 7. applyAutopsyOption (155M Electorate Conservation + Effect Dispatch)
  // --------------------------------------------------------------------------
  function syncThirdPartyTotal(aff) {
    if (!aff || typeof aff !== 'object') return;
    if (aff.thirdParty !== undefined) {
      aff.thirdParty = Math.round(
        Number(aff.liberty || 0) +
        Number(aff.green || 0) +
        Number(aff.constitution || 0) +
        Number(aff.socialist || 0) +
        Number(aff.other || 0)
      );
    }
  }

  function buildVoterStateMap(vm) {
    const raw = vm?.states;
    if (Array.isArray(raw)) {
      return Object.fromEntries(raw.filter((s) => s && (s.stateId || s.id)).map((s) => [s.stateId || s.id, s]));
    }
    return (raw && typeof raw === 'object') ? raw : {};
  }

  function transferElectorateVoters(game, partyId, deltaVoters, targetStateIds) {
    const delta = Math.round(Number(deltaVoters || 0));
    if (!delta || !game?.voterModel) return 0;

    const pid = resolvePartyId(game, partyId);
    const vm = game.voterModel;
    const is1to1 = vm.voterScale === '1:1' || Number(vm.sampleVoters || 0) >= 10000000;
    const scaleFactor = is1to1 ? 1 : 100;
    const stateMap = buildVoterStateMap(vm);
    const allStateKeys = Object.keys(stateMap).filter((s) => stateMap[s]?.affiliations);

    // 1) State-level proportional transfer with strict conservation (supports Array or Object vm.states)
    if (allStateKeys.length > 0) {
      const sids = (Array.isArray(targetStateIds) && targetStateIds.length > 0)
        ? targetStateIds.filter((s) => stateMap[s]?.affiliations)
        : allStateKeys;
      const effectiveSids = sids.length > 0 ? sids : allStateKeys;
      const scaledDelta = Math.round(delta / scaleFactor);
      if (scaledDelta === 0) return 0;

      const perState = Math.trunc(scaledDelta / effectiveSids.length);
      let remainder = scaledDelta - perState * effectiveSids.length;
      let stateTotalMoved = 0;

      const engAut = (typeof window !== 'undefined' && window.PartyChairEngine) || (typeof global !== 'undefined' && global.PartyChairEngine) || null;
      const syncAutFactions = (stObj, pKey, repDelta) => {
        if (!stObj || !pKey || !repDelta) return;
        if (engAut?.distributePartyVoterDeltaToStateFactions) {
          engAut.distributePartyVoterDeltaToStateFactions(vm, stObj, pKey, repDelta, { factions: game.factions });
          return;
        }
        stObj.factions = stObj.factions || {};
        vm.factions = vm.factions || {};
        const liveFacs = Array.isArray(game.factions) ? game.factions : (window?.PartyChairData?.FACTIONS_CATALOG || []);
        const pFacs = liveFacs.filter((f) => f && f.partyId === pKey);
        if (!pFacs.length) return;
        if (repDelta > 0) {
          const baseAdd = Math.floor(repDelta / pFacs.length);
          const rem = repDelta - baseAdd * pFacs.length;
          pFacs.forEach((f, idx) => {
            const d = baseAdd + (idx === 0 ? rem : 0);
            stObj.factions[f.id] = Number(stObj.factions[f.id] || 0) + d;
            vm.factions[f.id] = Number(vm.factions[f.id] || 0) + d;
          });
        } else {
          const availTot = pFacs.reduce((s, f) => s + Math.max(0, Number(stObj.factions[f.id] || 0)), 0);
          if (availTot <= 0) return;
          let left = Math.min(Math.abs(repDelta), availTot);
          pFacs.forEach((f, idx) => {
            const cur = Math.max(0, Number(stObj.factions[f.id] || 0));
            if (cur <= 0 || left <= 0) return;
            const take = idx === pFacs.length - 1 ? Math.min(cur, left) : Math.min(cur, Math.round(Math.abs(repDelta) * (cur / availTot)));
            left -= take;
            stObj.factions[f.id] = cur - take;
            vm.factions[f.id] = Math.max(0, Number(vm.factions[f.id] || 0) - take);
          });
        }
      };

      for (const sid of effectiveSids) {
        const stObj = stateMap[sid];
        const stAff = stObj.affiliations;
        const stepDelta = perState + (remainder !== 0 ? Math.sign(remainder) : 0);
        if (remainder !== 0) remainder -= Math.sign(remainder);
        if (!stepDelta) continue;

        if (stepDelta > 0) {
          const donorKeys = Object.keys(stAff).filter((k) => k !== pid && k !== 'thirdParty' && Number(stAff[k] || 0) > 0);
          const totalDonorPool = donorKeys.reduce((sum, k) => sum + Math.max(0, Number(stAff[k] || 0)), 0);
          const want = Math.min(stepDelta, totalDonorPool);
          if (want > 0 && totalDonorPool > 0) {
            const takenByDonor = {};
            let movedHere = 0;
            donorKeys.forEach((k, idx) => {
              const avail = Math.max(0, Number(stAff[k] || 0));
              let take = idx === donorKeys.length - 1
                ? Math.min(avail, want - movedHere)
                : Math.min(avail, Math.round((avail / totalDonorPool) * want));
              if (take < 0) take = 0;
              stAff[k] = Math.max(0, Math.round(avail - take));
              movedHere += take;
              if (take > 0) takenByDonor[k] = (takenByDonor[k] || 0) + take;
            });
            if (movedHere < want) {
              for (const k of donorKeys) {
                if (movedHere >= want) break;
                const avail = Math.max(0, Number(stAff[k] || 0));
                const extra = Math.min(avail, want - movedHere);
                if (extra > 0) {
                  stAff[k] = Math.round(avail - extra);
                  movedHere += extra;
                  takenByDonor[k] = (takenByDonor[k] || 0) + extra;
                }
              }
            }
            Object.entries(takenByDonor).forEach(([dk, tUnits]) => {
              if (tUnits > 0) syncAutFactions(stObj, dk, -(tUnits * scaleFactor));
            });
            stAff[pid] = Math.max(0, Math.round(Number(stAff[pid] || 0) + movedHere));
            if (movedHere > 0) syncAutFactions(stObj, pid, movedHere * scaleFactor);
            stateTotalMoved += movedHere;
          }
        } else {
          const availParty = Math.max(0, Number(stAff[pid] || 0));
          const loss = Math.min(Math.abs(stepDelta), availParty);
          stAff[pid] = Math.max(0, Math.round(availParty - loss));
          stAff.independent = Math.max(0, Math.round(Number(stAff.independent || 0) + loss));
          if (loss > 0) {
            syncAutFactions(stObj, pid, -(loss * scaleFactor));
            syncAutFactions(stObj, 'independent', loss * scaleFactor);
          }
          stateTotalMoved -= loss;
        }
        syncThirdPartyTotal(stAff);
      }

      // Recompute national voterModel.affiliations + thirdParty totals from updated states
      if (vm.affiliations && typeof vm.affiliations === 'object') {
        const totals = {};
        for (const sid of allStateKeys) {
          const stAff = stateMap[sid].affiliations;
          for (const k of Object.keys(stAff)) {
            if (k === 'thirdParty') continue;
            totals[k] = (totals[k] || 0) + Math.max(0, Number(stAff[k] || 0));
          }
        }
        const aff = vm.affiliations;
        for (const k of Object.keys(totals)) {
          if (k === 'people' || k === 'heritage' || k === 'independent' || k === 'player' || aff[k]) {
            aff[k] = aff[k] || { name: k };
            aff[k].sampleVoters = Math.round(totals[k]);
            aff[k].representedVoters = Math.round(totals[k] * scaleFactor);
          }
        }
        if (aff.thirdParty && typeof aff.thirdParty === 'object') {
          aff.thirdParty.byParty = aff.thirdParty.byParty || {};
          const tpKeys = ['liberty', 'green', 'constitution', 'socialist', 'other'];
          let tpSample = 0;
          tpKeys.forEach((k) => {
            const v = Math.round(totals[k] || 0);
            aff.thirdParty.byParty[k] = v;
            tpSample += v;
          });
          aff.thirdParty.sampleVoters = tpSample;
          aff.thirdParty.representedVoters = Math.round(tpSample * scaleFactor);
        }
      }

      return Math.round(stateTotalMoved * scaleFactor);
    }

    // 2) Fallback for national-only mock voterModel without vm.states
    let actualMoved = 0;
    if (vm.affiliations && typeof vm.affiliations === 'object') {
      const aff = vm.affiliations;
      const partyNode = aff[pid] || (aff[pid] = { name: pid, sampleVoters: 0, representedVoters: 0 });
      const indNode = aff.independent || (aff.independent = { name: 'Independent', sampleVoters: 0, representedVoters: 0 });

      if (delta > 0) {
        const take = Math.min(delta, Math.max(0, Number(indNode.representedVoters || 0)));
        indNode.representedVoters = Math.round(Number(indNode.representedVoters || 0) - take);
        partyNode.representedVoters = Math.round(Number(partyNode.representedVoters || 0) + take);
        actualMoved = take;
        if (take < delta) {
          let rem = delta - take;
          for (const k of Object.keys(aff)) {
            if (rem <= 0) break;
            if (k === pid || k === 'independent' || k === 'thirdParty') continue;
            const avail = Math.max(0, Number(aff[k]?.representedVoters || 0));
            const extra = Math.min(rem, avail);
            if (extra > 0) {
              aff[k].representedVoters = Math.round(avail - extra);
              partyNode.representedVoters = Math.round(Number(partyNode.representedVoters || 0) + extra);
              actualMoved += extra;
              rem -= extra;
            }
          }
        }
      } else {
        const loss = Math.min(Math.abs(delta), Math.max(0, Number(partyNode.representedVoters || 0)));
        partyNode.representedVoters = Math.round(Number(partyNode.representedVoters || 0) - loss);
        indNode.representedVoters = Math.round(Number(indNode.representedVoters || 0) + loss);
        actualMoved = -loss;
      }

      for (const k of Object.keys(aff)) {
        if (aff[k] && typeof aff[k] === 'object' && k !== 'thirdParty') {
          aff[k].sampleVoters = is1to1
            ? Math.round(Number(aff[k].representedVoters || 0))
            : Math.round(Number(aff[k].representedVoters || 0) / 100);
        }
      }
      if (aff.thirdParty && typeof aff.thirdParty === 'object') {
        const tpSum = ['liberty', 'green', 'constitution', 'socialist', 'other'].reduce(
          (s, k) => s + Number(aff[k]?.representedVoters || 0),
          0
        );
        aff.thirdParty.representedVoters = Math.round(tpSum);
        aff.thirdParty.sampleVoters = is1to1 ? Math.round(tpSum) : Math.round(tpSum / 100);
      }
    }

    return actualMoved;
  }

  function applyAutopsyOption(game, optionId) {
    const next = cloneGame(game);
    const pendingList = Array.isArray(next.pendingAutopsyOptions)
      ? next.pendingAutopsyOptions
      : (Array.isArray(next.pendingAutopsy?.options) ? next.pendingAutopsy.options : []);

    const option = pendingList.find((o) => o && o.id === optionId);
    if (!option) {
      return next;
    }

    const pid = resolvePartyId(next, option.partyId || next.pendingAutopsy?.partyId);
    const resolvedOption = option.resolvedStateIds
      ? option
      : resolveTargetStatesForOption(next, pid, option);
    const targetStates = resolvedOption.resolvedStateIds || [];
    const fx = resolvedOption.effects || resolvedOption;

    // 1. Electorate Voters (strict 155M conservation)
    const voterDelta = Number(fx.addPartyVoters ?? fx.voterGain ?? fx.voterDelta ?? fx.voters ?? 0);
    if (voterDelta !== 0) {
      transferElectorateVoters(next, pid, voterDelta, targetStates);
    }

    // 2. Treasury [0, 250]
    const treasuryDelta = Number(fx.treasury ?? fx.treasuryDelta ?? fx.fundsDelta ?? 0);
    if (treasuryDelta !== 0) {
      next.treasury = clamp(Math.round((Number(next.treasury || 0) + treasuryDelta) * 10) / 10, 0, 250);
    }

    // 3. Trust (canonical supporters / independents / opponents) [0, 100]
    const supTrustDelta = fx.supporterTrust ?? fx.baseTrustDelta;
    const indTrustDelta = fx.independentTrust ?? fx.indTrustDelta;
    const oppTrustDelta = fx.opponentTrust ?? fx.oppTrustDelta;
    if (fx.trustDelta !== undefined || supTrustDelta !== undefined || indTrustDelta !== undefined || oppTrustDelta !== undefined) {
      next.trust = next.trust || { supporters: 50, independents: 50, opponents: 20 };
      const allDelta = Number(fx.trustDelta || 0);
      const curSup = Number(next.trust.supporters ?? next.trust.base ?? 50);
      const nextSup = clamp(curSup + allDelta + Number(supTrustDelta || 0), 0, 100);
      next.trust.supporters = nextSup;
      if (next.trust.base !== undefined) next.trust.base = nextSup;
      next.trust.independents = clamp(Number(next.trust.independents ?? 50) + allDelta + Number(indTrustDelta || 0), 0, 100);
      next.trust.opponents = clamp(Number(next.trust.opponents ?? 20) + Number(oppTrustDelta || 0), 0, 100);
      if (next.player && typeof next.player === 'object') {
        next.player.trust = { ...next.trust };
      }
    }

    const playerFids = new Set((next.factions || []).filter((f) => f && f.partyId === pid).map((f) => f.id));

    // 4. Faction Happiness (all player factions)
    const happinessDelta = Number(fx.happinessDelta ?? fx.factionHappinessDelta ?? fx.factionHappiness ?? 0);
    if (happinessDelta !== 0) {
      if (next.factionStandings && typeof next.factionStandings === 'object') {
        for (const fid of playerFids) {
          if (next.factionStandings[fid] !== undefined) {
            next.factionStandings[fid] = clamp(Number(next.factionStandings[fid] || 50) + happinessDelta, 0, 100);
          }
        }
      }
      if (next.factionHappiness && typeof next.factionHappiness === 'object') {
        next.factionHappiness = { ...next.factionHappiness };
        for (const fid of playerFids) {
          next.factionHappiness[fid] = clamp(Number(next.factionHappiness[fid] ?? 50) + happinessDelta, 0, 100);
        }
      }
      if (Array.isArray(next.factions)) {
        next.factions = next.factions.map((f) => (f && playerFids.has(f.id)
          ? { ...f, happiness: clamp(Number(f.happiness ?? next.factionHappiness?.[f.id] ?? 50) + happinessDelta, 0, 100) }
          : f));
      }
    }

    // 4b. Top / Lowest Faction Happiness
    const applyTargetedFactionHappiness = (deltaVal, pickHighest) => {
      const delta = Number(deltaVal || 0);
      if (!delta || !Array.isArray(next.factions)) return;
      const pFacs = next.factions.filter((f) => f && f.partyId === pid);
      if (!pFacs.length) return;
      const getH = (f) => Number(next.factionHappiness?.[f.id] ?? f.happiness ?? 50);
      const chosen = pFacs.slice().sort((a, b) => (pickHighest ? getH(b) - getH(a) : getH(a) - getH(b)))[0];
      if (!chosen) return;
      const nextH = clamp(getH(chosen) + delta, 0, 100);
      next.factionHappiness = { ...(next.factionHappiness || {}), [chosen.id]: nextH };
      if (chosen.name) next.factionHappiness[chosen.name] = nextH;
      if (next.factionStandings && typeof next.factionStandings === 'object') {
        next.factionStandings[chosen.id] = nextH;
      }
      next.factions = next.factions.map((f) => (f && f.id === chosen.id ? { ...f, happiness: nextH } : f));
    };
    if (fx.topFactionHappiness !== undefined) applyTargetedFactionHappiness(fx.topFactionHappiness, true);
    if (fx.lowestFactionHappiness !== undefined) applyTargetedFactionHappiness(fx.lowestFactionHappiness, false);

    // 4c. Sitting Member Happiness (independent of factionHappiness)
    if (fx.sittingMemberHappiness !== undefined) {
      next.sittingMemberHappiness = clamp(Number(next.sittingMemberHappiness ?? 60) + Number(fx.sittingMemberHappiness || 0), 0, 100);
    }

    // 5. Faction Confidence (per-faction factionConfidence + f.confidence)
    const confDelta = Number(fx.factionConfidence ?? fx.confidenceDelta ?? 0);
    if (confDelta !== 0) {
      next.factionConfidence = { ...(next.factionConfidence || {}) };
      for (const fid of playerFids) {
        next.factionConfidence[fid] = clamp(Number(next.factionConfidence[fid] ?? 50) + confDelta, 0, 100);
      }
      if (Array.isArray(next.factions)) {
        next.factions = next.factions.map((f) => (f && playerFids.has(f.id)
          ? { ...f, confidence: clamp(Number(f.confidence ?? next.factionConfidence?.[f.id] ?? 50) + confDelta, 0, 100) }
          : f));
      }
      if (fx.confidenceDelta !== undefined) {
        next.chairConfidence = clamp(Number(next.chairConfidence ?? 50) + confDelta, 0, 100);
      }
    }

    // 6. Faction Friction (per-faction f.frictionIndex)
    const fricDelta = Number(fx.factionFriction ?? fx.frictionDelta ?? 0);
    if (fricDelta !== 0) {
      if (Array.isArray(next.factions)) {
        next.factions = next.factions.map((f) => (f && playerFids.has(f.id)
          ? { ...f, frictionIndex: clamp(Number(f.frictionIndex ?? 0) + fricDelta, 0, 100) }
          : f));
      }
      if (fx.frictionDelta !== undefined) {
        next.caucusFriction = clamp(Number(next.caucusFriction ?? 0) + fricDelta, 0, 100);
      }
    }

    if (fx.approvalDelta !== undefined) {
      if (next.leaderApproval !== undefined) {
        next.leaderApproval = clamp(Number(next.leaderApproval || 50) + Number(fx.approvalDelta || 0), 0, 100);
      }
      if (next.partyApproval !== undefined) {
        next.partyApproval = clamp(Number(next.partyApproval || 50) + Number(fx.approvalDelta || 0), 0, 100);
      }
    }

    // 7. Wave Momentum, National Environment Shift, Presidential Approval
    if (fx.waveMomentum !== undefined) {
      const cap = Number(next.waveMomentumCap || 15);
      next.waveMomentum = clamp(Math.round((Number(next.waveMomentum || 0) + Number(fx.waveMomentum || 0)) * 100) / 100, -cap, cap);
    }
    if (fx.nationalEnvShift !== undefined) {
      const envSign = pid === 'heritage' ? -1 : 1;
      const envDelta = Number(fx.nationalEnvShift || 0) * envSign;
      next.nationalEnvironment = clamp(Math.round((Number(next.nationalEnvironment || 0) + envDelta) * 100) / 100, -25, 25);
    }
    if (fx.presidentialApproval !== undefined) {
      next.presidentialApproval = clamp(Math.round((Number(next.presidentialApproval ?? 45) + Number(fx.presidentialApproval || 0)) * 10) / 10, 10, 90);
    }

    // 8. Ballot Access (supports numeric count or array/boolean)
    let ballotStates = [];
    if (typeof fx.ballotAccessStates === 'number' && fx.ballotAccessStates > 0) {
      const baCount = Math.floor(fx.ballotAccessStates);
      const curAccess = next.ballotAccess?.[pid] || {};
      const uncertPool = ALL_FIFTY_STATES.filter((sid) => !curAccess[sid] && !curAccess.presidential?.[sid]);
      const combined = [...targetStates, ...uncertPool];
      for (const sid of combined) {
        if (ballotStates.length >= baCount) break;
        if (sid && !ballotStates.includes(sid)) ballotStates.push(sid);
      }
    } else if (Array.isArray(fx.ballotAccessStates)) {
      ballotStates = fx.ballotAccessStates;
    } else if (Array.isArray(fx.grantBallotAccess)) {
      ballotStates = fx.grantBallotAccess;
    } else if (fx.grantBallotAccess === true) {
      ballotStates = targetStates;
    }
    if (ballotStates.length > 0) {
      next.ballotAccess = next.ballotAccess || {};
      next.ballotAccess[pid] = next.ballotAccess[pid] || { senate: {}, governor: {}, house: {}, leg: {}, presidential: {} };
      const pa = next.ballotAccess[pid];
      pa.presidential = pa.presidential || {};
      pa.senate = pa.senate || {};
      pa.governor = pa.governor || {};
      pa.house = pa.house || {};
      pa.leg = pa.leg || {};
      for (const sid of ballotStates) {
        pa[sid] = true;
        pa.presidential[sid] = true;
        pa.senate[sid] = true;
        pa.governor[sid] = true;
        pa.house[sid] = true;
        pa.leg[sid] = true;
      }
    }

    // 9. Petition Cost Discount Pct
    if (fx.petitionCostDiscountPct !== undefined && Number(fx.petitionCostDiscountPct) > 0) {
      const pct = clamp(Number(fx.petitionCostDiscountPct), 0, 90);
      next.autopsyPetitionCostDiscountPct = Math.max(Number(next.autopsyPetitionCostDiscountPct || 0), pct);
      next.petitionCostDiscountPct = next.autopsyPetitionCostDiscountPct;
    }

    // 10. Chapters
    const chaptersDelta = Number(fx.chapters ?? fx.addChapters ?? fx.chaptersDelta ?? 0);
    if (chaptersDelta !== 0 && targetStates.length > 0) {
      next.stateChapters = next.stateChapters || {};
      next.stateOrganizations = next.stateOrganizations || {};
      for (const sid of targetStates) {
        next.stateChapters[sid] = Math.max(0, Number(next.stateChapters[sid] || 0) + chaptersDelta);
        next.stateOrganizations[sid] = next.stateOrganizations[sid] || {};
        next.stateOrganizations[sid][pid] = next.stateOrganizations[sid][pid] || { chapters: 0 };
        next.stateOrganizations[sid][pid].chapters = Math.max(
          0,
          Number(next.stateOrganizations[sid][pid].chapters || 0) + chaptersDelta
        );
      }
    }

    // 11. Organizing Actions
    const bonusActionsDelta = Number(fx.organizingActions ?? fx.organizingActionsDelta ?? fx.bonusActions ?? 0);
    if (bonusActionsDelta !== 0) {
      next.bonusActions = Math.max(0, Number(next.bonusActions || 0) + bonusActionsDelta);
      if (Number.isFinite(Number(next.actionsLeft))) {
        next.actionsLeft = Math.max(0, Number(next.actionsLeft) + bonusActionsDelta);
      }
      if (Number.isFinite(Number(next.organizingActionsRemaining))) {
        next.organizingActionsRemaining = Math.max(0, Number(next.organizingActionsRemaining) + bonusActionsDelta);
      }
    }

    // 12. State Legislative Slates (Bonus Slates capped at 5) & Free House/Senate Slates
    const slatesDelta = Number(fx.addStateLegSlates ?? fx.slatesDelta ?? 0);
    if (slatesDelta !== 0 && targetStates.length > 0) {
      next.stateLegSlates = next.stateLegSlates || {};
      next.stateLegSlates[pid] = next.stateLegSlates[pid] || { house: {}, senate: {} };
      next.bonusStateHouseSlates = next.bonusStateHouseSlates || {};
      next.bonusStateSenateSlates = next.bonusStateSenateSlates || {};
      next.contestedStateHouseSlates = next.contestedStateHouseSlates || {};
      next.contestedStateSenateSlates = next.contestedStateSenateSlates || {};
      const pSlates = next.stateLegSlates[pid];
      pSlates.house = pSlates.house || {};
      pSlates.senate = pSlates.senate || {};
      for (const sid of targetStates) {
        pSlates.house[sid] = clamp(Number(pSlates.house[sid] || 0) + slatesDelta, 0, 5);
        pSlates.senate[sid] = clamp(Number(pSlates.senate[sid] || 0) + slatesDelta, 0, 5);
        if (slatesDelta > 0) {
          next.bonusStateHouseSlates[sid] = clamp(Number(next.bonusStateHouseSlates[sid] || 0) + slatesDelta, 0, 5);
          next.bonusStateSenateSlates[sid] = clamp(Number(next.bonusStateSenateSlates[sid] || 0) + slatesDelta, 0, 5);
          next.contestedStateHouseSlates[sid] = Math.max(Number(next.contestedStateHouseSlates[sid] || 0), next.bonusStateHouseSlates[sid]);
          next.contestedStateSenateSlates[sid] = Math.max(Number(next.contestedStateSenateSlates[sid] || 0), next.bonusStateSenateSlates[sid]);
        }
      }
    }
    const freeHouse = Math.max(0, Math.floor(Number(fx.freeHouseSlates || 0)));
    const freeSenate = Math.max(0, Math.floor(Number(fx.freeSenateSlates || 0)));
    if (freeHouse > 0 || freeSenate > 0) {
      next.freeHouseSlates = Number(next.freeHouseSlates || 0) + freeHouse;
      next.freeSenateSlates = Number(next.freeSenateSlates || 0) + freeSenate;
      next.stateLegSlatePool = Number(next.stateLegSlatePool || 0) + freeHouse + freeSenate;
    }

    // 13. Electoral Reforms (canonical object shape { allRaces, legislative })
    const reformCount = Number(fx.enactAntiSpoilerReformStates || 0);
    if (reformCount > 0) {
      next.stateElectoralSystems = next.stateElectoralSystems || {};
      const fptpPool = ALL_FIFTY_STATES.filter((sid) => {
        const cur = next.stateElectoralSystems[sid];
        if (!cur) return true;
        if (typeof cur === 'string') return cur === 'fptp';
        return (!cur.allRaces || cur.allRaces === 'fptp') && (!cur.legislative || cur.legislative === 'fptp');
      });
      const reformTargets = [];
      for (const sid of [...targetStates, ...fptpPool]) {
        if (reformTargets.length >= reformCount) break;
        if (sid && !reformTargets.includes(sid)) reformTargets.push(sid);
      }
      for (const sid of reformTargets) {
        const existing = next.stateElectoralSystems[sid];
        if (existing && typeof existing === 'object') {
          next.stateElectoralSystems[sid] = {
            ...existing,
            allRaces: existing.allRaces && existing.allRaces !== 'fptp' ? existing.allRaces : 'rcv',
            legislative: existing.legislative && existing.legislative !== 'fptp' ? existing.legislative : 'rcv',
          };
        } else {
          next.stateElectoralSystems[sid] = { allRaces: 'rcv', legislative: 'rcv' };
        }
      }
    } else if (fx.enactReform && targetStates.length > 0) {
      next.stateElectoralSystems = next.stateElectoralSystems || {};
      const reformVal = typeof fx.enactReform === 'string'
        ? { allRaces: fx.enactReform, legislative: fx.enactReform }
        : fx.enactReform;
      for (const sid of targetStates) {
        const existing = next.stateElectoralSystems[sid];
        next.stateElectoralSystems[sid] = (existing && typeof existing === 'object' && typeof reformVal === 'object')
          ? { ...existing, ...reformVal }
          : { ...reformVal };
      }
    }

    // 14. Caucus Strength & Historic Hardening
    const caucusDelta = Number(fx.caucusStrength ?? fx.caucusStrengthDelta ?? 0);
    const upgradeHistoric = Boolean(fx.upgradeCaucusesHistoric ?? fx.hardenCaucusHistoric);
    if ((caucusDelta !== 0 || upgradeHistoric) && Array.isArray(next.caucuses)) {
      const partyCaucuses = next.caucuses.filter((c) => c && c.partyId === pid && c.status !== 'solo');
      if (partyCaucuses.length > 0) {
        const targetCaucus = partyCaucuses[0];
        if (caucusDelta !== 0) {
          targetCaucus.strength = clamp(Number(targetCaucus.strength || 50) + caucusDelta, 0, 100);
        }
        if (upgradeHistoric) {
          targetCaucus.status = 'historic';
        }
      }
    }

    // 15. Candidate Spawning (spawnCandidates { count, quality, fame } + legacy spawnCandidate)
    if (fx.spawnCandidates || fx.spawnCandidate) {
      next.recruitedCandidates = Array.isArray(next.recruitedCandidates) ? next.recruitedCandidates : [];
      const spec = (fx.spawnCandidates && typeof fx.spawnCandidates === 'object')
        ? fx.spawnCandidates
        : (typeof fx.spawnCandidate === 'object' ? fx.spawnCandidate : { count: Number(fx.spawnCandidates || 1) });
      const spawnCount = Math.max(1, Math.floor(Number(spec.count ?? 1)));
      const basePool = targetStates.length > 0 ? targetStates : ['PA', 'MI', 'WI', 'AZ', 'GA'];
      for (let i = 0; i < spawnCount; i++) {
        const stateId = spec.stateId || basePool[i % basePool.length] || 'PA';
        const candObj = {
          id: spec.id ? `${spec.id}_${i}` : `autopsy_cand_${next.year || 2028}_${stateId}_${i}`,
          name: spec.name || `${STATE_NAMES[stateId] || stateId} Reform Nominee`,
          party: pid,
          partyId: pid,
          stateId,
          office: spec.office || 'house',
          quality: clamp(Number(spec.quality ?? 7), 1, 10),
          fame: clamp(Number(spec.fame ?? 48), 1, 100),
          source: 'autopsy'
        };
        next.recruitedCandidates.push(candObj);
        if (Array.isArray(next.politicians)) {
          next.politicians.push(candObj);
        }
      }
    }

    // 16. Candidate Fame Boost ({ count, delta })
    if (fx.candidateFameBoost && typeof fx.candidateFameBoost === 'object') {
      const boostCount = Math.max(1, Math.floor(Number(fx.candidateFameBoost.count || 1)));
      const boostDelta = Number(fx.candidateFameBoost.delta || 0);
      if (boostDelta !== 0) {
        const targetSet = new Set(targetStates);
        const matchesPid = (c) => c && typeof c === 'object' && (c.partyId === pid || c.party === pid || c.caucus === pid);
        const pools = [
          ...(Array.isArray(next.candidates) ? next.candidates.filter(matchesPid) : []),
          ...(Array.isArray(next.recruitedCandidates) ? next.recruitedCandidates.filter(matchesPid) : []),
          ...(Array.isArray(next.sittingMembers) ? next.sittingMembers.filter(matchesPid) : []),
          ...(Array.isArray(next.politicians) ? next.politicians.filter(matchesPid) : []),
        ];
        const seen = new Set();
        const uniqueCands = [];
        for (const c of pools) {
          const k = c.id || c.name;
          if (!k || seen.has(k)) continue;
          seen.add(k);
          uniqueCands.push(c);
        }
        uniqueCands.sort((a, b) => {
          const aIn = targetSet.has(a.stateId || a.state) ? 1 : 0;
          const bIn = targetSet.has(b.stateId || b.state) ? 1 : 0;
          if (aIn !== bIn) return bIn - aIn;
          return Number(b.quality || 5) - Number(a.quality || 5) || Number(b.fame || 0) - Number(a.fame || 0);
        });
        uniqueCands.slice(0, boostCount).forEach((c) => {
          c.fame = clamp(Number(c.fame || 20) + boostDelta, 0, 100);
        });
      }
    }

    // 17. Lawmaker Recruitment (numeric recruitSittingLawmakers + legacy recruitLawmaker)
    const lawmakerCount = Math.floor(Number(fx.recruitSittingLawmakers ?? (fx.recruitLawmaker ? 1 : 0)));
    if (lawmakerCount > 0 && Array.isArray(next.sittingMembers)) {
      let recruited = 0;
      for (const m of next.sittingMembers) {
        if (recruited >= lawmakerCount) break;
        if (m && !m.vacant && m.party !== pid && m.caucus !== pid) {
          m.party = pid;
          m.partyId = pid;
          m.caucus = pid;
          m.recruitedViaAutopsy = true;
          recruited += 1;
        }
      }
    }

    // 18. Faction Recruitment (numeric recruitFactions + legacy recruitFaction)
    if (fx.recruitFaction && typeof fx.recruitFaction === 'object' && fx.recruitFaction.id && Array.isArray(next.factions)) {
      next.factions.push({ ...fx.recruitFaction, partyId: pid });
    } else {
      const facCount = Math.floor(Number(fx.recruitFactions ?? (fx.recruitFaction ? 1 : 0)));
      if (facCount > 0 && Array.isArray(next.factions)) {
        let recruitedFacs = 0;
        for (const f of next.factions) {
          if (recruitedFacs >= facCount) break;
          if (f && f.partyId === 'independent' && !f.isIdentityBloc) {
            f.partyId = pid;
            recruitedFacs += 1;
          }
        }
      }
    }

    // 19. Boost Super PACs
    if (fx.boostSuperPacs && !next.federalReforms?.superPacsBanned && Array.isArray(next.superPacs)) {
      next.superPacs = next.superPacs.map((pac) => {
        if (!pac) return pac;
        const aligned = Array.isArray(pac.alignedParties) && pac.alignedParties.includes(pid);
        if (!aligned) return pac;
        return {
          ...pac,
          pool: Math.round((Number(pac.pool || 0) + 6.0) * 10) / 10,
          standing: clamp(Number(pac.standing ?? 65) + 8, 0, 100),
        };
      });
    }

    // 20. Rival Treasury
    if (fx.rivalTreasury !== undefined && Number(fx.rivalTreasury) !== 0) {
      const rivalDelta = Number(fx.rivalTreasury);
      const rivalPid = pid === 'people' ? 'heritage' : 'people';
      if (next.organizations && next.organizations[rivalPid]) {
        next.organizations[rivalPid].treasury = Math.max(0, Math.round((Number(next.organizations[rivalPid].treasury || 0) + rivalDelta) * 10) / 10);
      }
      if (next.parties && next.parties[rivalPid]) {
        next.parties[rivalPid].treasury = Math.max(0, Math.round((Number(next.parties[rivalPid].treasury || 0) + rivalDelta) * 10) / 10);
      }
      if (Array.isArray(next.rivals)) {
        next.rivals = next.rivals.map((r) => {
          if (r && (r.id === rivalPid || r.baseTemplateId === rivalPid) && r.treasury !== undefined) {
            return { ...r, treasury: Math.max(0, Math.round((Number(r.treasury || 0) + rivalDelta) * 10) / 10) };
          }
          return r;
        });
      }
      if (next.rivalParties && next.rivalParties[rivalPid]) {
        next.rivalParties[rivalPid].treasury = Math.max(0, Math.round((Number(next.rivalParties[rivalPid].treasury || 0) + rivalDelta) * 10) / 10);
      }
      if (next.partyTreasuries && next.partyTreasuries[rivalPid] !== undefined) {
        next.partyTreasuries[rivalPid] = Math.max(0, Math.round((Number(next.partyTreasuries[rivalPid] || 0) + rivalDelta) * 10) / 10);
      }
    }

    // 21. Prevent Defection Cycles
    if (fx.preventDefectionCycles !== undefined && Number(fx.preventDefectionCycles) > 0) {
      next.preventDefectionCycles = Math.max(Number(next.preventDefectionCycles || 0), Math.floor(Number(fx.preventDefectionCycles)));
    }

    // 22. Viability Breakthrough States
    const vbCount = Math.floor(Number(fx.viabilityBreakthroughStates || 0));
    if (vbCount > 0) {
      next.viabilityBreakthroughs = next.viabilityBreakthroughs || {};
      next.viabilityBreakthroughs[pid] = next.viabilityBreakthroughs[pid] || {};
      const vbTargets = targetStates.slice(0, vbCount);
      for (const sid of vbTargets) {
        if (sid) next.viabilityBreakthroughs[pid][sid] = true;
      }
    }

    // Clear pending options and record disposition
    next.pendingAutopsyOptions = [];
    if (next.pendingAutopsy) {
      next.pendingAutopsy = null;
    }
    next.autopsyDisposition = {
      optionId: resolvedOption.id,
      title: resolvedOption.title || resolvedOption.id,
      theme: resolvedOption.theme || '',
      track: next.pendingAutopsy?.track || resolvedOption.track || null,
      scenarioId: next.pendingAutopsy?.scenarioId || resolvedOption.scenarioId || null,
      resolvedStateIds: targetStates,
      resolvedStateNames: resolvedOption.resolvedStateNames || '',
      year: next.year || 2028
    };
    next.lastNote = `Post-Cycle Autopsy Path Selected: ${resolvedOption.title || resolvedOption.id}. ${resolvedOption.summaryText || ''}`.trim();

    return next;
  }

  // --------------------------------------------------------------------------
  // 8. renderAutopsyOptionsMarkup
  // --------------------------------------------------------------------------
  function renderAutopsyOptionsMarkup(game, safe) {
    const esc = typeof safe === 'function' ? safe : defaultSafe;
    const options = Array.isArray(game?.pendingAutopsyOptions)
      ? game.pendingAutopsyOptions
      : (Array.isArray(game?.pendingAutopsy?.options) ? game.pendingAutopsy.options : []);

    if (!options.length) {
      return '<div class="autopsy-options-empty">No post-cycle autopsy paths available.</div>';
    }

    const cards = options.map((opt) => {
      const resolved = opt.resolvedStateIds ? opt : resolveTargetStatesForOption(game, game?.player?.id, opt);
      const stateBadge = (resolved.resolvedStateIds && resolved.resolvedStateIds.length > 0 && resolved.resolvedStateIds.length <= 5 && resolved.resolvedStateNames)
        ? `<div class="disp-subtitle" style="color:var(--gold);margin-bottom:6px">Target: ${esc(resolved.resolvedStateNames)}</div>`
        : '';
      return `
        <article class="disposition-card" data-autopsy-card="${esc(resolved.id)}" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px">
          <div>
            <div class="eyebrow" style="font-size:11px;color:var(--gold);margin-bottom:4px">${esc(resolved.theme || 'Strategic Pivot')}</div>
            <div class="disp-title">${esc(resolved.name || resolved.title || resolved.id)}</div>
            ${stateBadge}
            <p style="font-size:13px;line-height:1.45;color:var(--muted);margin:6px 0 0">${esc(resolved.summaryText || resolved.description || '')}</p>
          </div>
          <div style="margin-top:8px">
            <button type="button" class="button button-gold autopsy-choose-btn" data-autopsy-option-id="${esc(resolved.id)}" style="width:100%">Choose This Path</button>
          </div>
        </article>`;
    }).join('');

    return `<div class="disposition-cards-grid">${cards}</div>`;
  }

  return {
    ELECTORATE_TOTAL,
    STATE_NAMES,
    MILESTONE_DEFS,
    determineAutopsyTrack,
    evaluateAutopsyMilestones,
    computeAutopsyPoints,
    determineMajorPartyScenario,
    resolveTargetStatesForOption,
    buildPendingAutopsy,
    applyAutopsyOption,
    renderAutopsyOptionsMarkup
  };
});
