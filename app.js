(async function PartyChairApp() {
try {
const { BILLS, CONVENTIONS, FACTIONS, MEMBERS, PARTY_ARCHETYPES, REGIONS, STATES } = window.PartyChairData;
const { advanceYear, createGame, currentEvent, factionPenalty, isMajorParty: engineIsMajorParty, legislativeDistricts, loadGame, nationalPoll, normalizeGame, partyList, presidentialForecast, presidentialStateMargin, primaryScore, resolveConvention, resolveEvent, saveGame, supportByState, takeAction, exportSave } = window.PartyChairEngine;
const isMajorParty = (g, p) => (engineIsMajorParty ? engineIsMajorParty(g, p) : (window.PartyChairV07 ? window.PartyChairV07.isMajorParty(g, p) : ['people', 'heritage'].includes(playerIdentity())));
const V07 = window.PartyChairV07;
await window.PartyChairData.VERSION_03_MAPS_READY;
if (V07) V07.applySenate2026AuditToMaps();
const MAPS = window.PartyChairData.VERSION_03_MAPS;
const VOTER_MODEL = window.PartyChairData.VERSION_05_VOTER_MODEL;

const app = document.querySelector('#app');
let game = (typeof window.PartyChairEngine.loadGameAsync === 'function')
  ? await window.PartyChairEngine.loadGameAsync()
  : loadGame();
if (game && V07 && (!game.sittingMembers?.length || !game.trust || !game.leadershipRoles)) {
  game = V07.hydrateV07GameState(game);
}

let selectedTemplate = 'people';
let custom = false;
let selectedLeaderArchetype = 'former-politician';
let customIssueCategory = 'All';
let customIssuePositions = null;
let customPartyName = '';
let customPartyColor = '#8b5cf6';
let customLeaderName = '';
let customPoliticianOffice = 'governor';
let customPoliticianState = 'PA';
let customPoliticianSeat = 'PA';
let customPartyCode = 'CGP';
let customPartyMotto = 'Pragmatism over partisanship.';
let customFoundingStateId = 'PA';
let customSelectedEmblem = 'compass';
let customOrigin = 'civic_reform';
let customSchismParent = 'people';
let customCharterTraits = ['big_tent_pragmatism', 'state_first_federation'];
let customSelectedFactionIds = [];
let customLeadingFactionId = null;
let custom100kName = 'Heartland Civic League';
let custom100kSliders = { economic: 5.0, social: 5.0, governance: 5.0 };
let custom100kIssues = ['campaign-finance', 'healthcare-model'];
let custom100kStateAllocations = { PA: 100000 };
let stateSubview = 'directory';
let regSortCol = 'state';
let regSortDir = 'asc';
let activeMap = 'house';
let senateMapClass = 'universal';
let mapState = 'PA';
let showVotingSystemsOverlay = false;
const votingReformsUiState = { lensMode: 'legislative', selectedStateId: 'PA' };
let primaryRace = 'senate:GA';
let primaryFilter = 'senate';
let primaryStatewideState = null;
let saveSlotsModalOpen = false;
let cachedSaveSlots = null;
let cachedStorageEstimate = null;
let saveSlotStatusMsg = null;
let primaryArchiveOpen = false;
let primaryArchiveParty = 'people';
let primaryArchiveYear = null;
let primaryFilterStatePick = '';
let primaryFilterAssets = { politicalCapital: true, staffSupport: false, donorConduits: false };
let primaryParty = 'people';
let issueCategory = 'Economy & Affordability';
let priorityIssueCategory = 'All';
let allowExtraRegions = false;
let stateRegionFilter = 'All';
let stateSearch = '';
let stateBillEligibleOnly = false;
let roleCategoryFilter = 'all';
let campaignTriageFilter = 'all';
let campaignTriageSearch = '';
let campaignTriageWithinPct = '';
let campaignTriageSortCol = null;
let campaignTriageSortDir = 'asc';
let campaignRequestingMoneyOpen = false;
const campaignLocalScope = {
  'campaign-recruitment-drive': 'state',
  'campaign-get-out-the-vote': 'state',
  'campaign-barnstorming': 'state',
};
let deploymentModalOpen = false;
let questModalOpen = false;
let questModalTargetSlot = 0;
let forecasterRaceFilter = 'all';
let forecasterMapSource = 'consensus';
let historyViewTab = 'all';
let seatHistoryCategory = 'governors';
let seatHistoryScope = 'national';
let seatHistoryFullScale = false;
let seatHistoryShowZeroParties = false;
let seatHistoryHiddenParties = new Set();
let seatHistorySelectedYear = null;
let majorPrioritiesConfirmModalOpen = false;
let sittingMembersFilter = 'all';
let campaignPollingTab = 'senate';
let commissionPollModalOpen = false;
let summitModalOpen = false;
let finalMapsModalOpen = false;
let finalMapsMode = 'presidential';
let summitModalFactionId = null;
let commissionedPollsModalOpen = false;
let factionCategoryFilter = 'player';
let factionInspectorState = 'CA';
let factionWebViewMode = '3d';
let factionWebPartyFilter = 'all';
let factionWebYaw = -0.60;
let factionWebPitch = 0.44;
let factionWebZoom = 1.0;
let factionWebPanX = 0;
let factionWebPanY = 0;
let factionWebSelectedId = null;
let kingmakerSelectedPartner = null;
let kingmakerSelectedConcession = 'gavels';
let kingmakerReformType = 'rcv';
let kingmakerTargetState1 = 'PA';
let kingmakerTargetState2 = 'CO';
let contingentEndorseParty = 'people';
let contingentConcession = 'cabinet';
let contingentCabinetRole = 'cabinet_state';
let contingentReformType = 'rcv';
let fusionPartnerSelection = null;
let eraDossierModalOpen = false;
let allocValidationModalOpen = false;
let allocValidationSum = 0;

function resetCustomPartySetupDefaults() {
  custom = false;
  selectedLeaderArchetype = 'former-politician';
  customIssueCategory = 'All';
  customIssuePositions = null;
  customPartyName = '';
  customPartyColor = '#8b5cf6';
  customLeaderName = '';
  customPoliticianOffice = 'governor';
  customPoliticianState = 'PA';
  customPoliticianSeat = 'PA';
  customPartyCode = 'CGP';
  customPartyMotto = 'Pragmatism over partisanship.';
  customFoundingStateId = 'PA';
  customSelectedEmblem = 'compass';
  customOrigin = 'civic_reform';
  customSchismParent = 'people';
  customCharterTraits = ['big_tent_pragmatism', 'state_first_federation'];
  customSelectedFactionIds = [];
  customLeadingFactionId = null;
  custom100kName = 'Heartland Civic League';
  custom100kSliders = { economic: 5.0, social: 5.0, governance: 5.0 };
  custom100kIssues = ['campaign-finance', 'healthcare-model'];
  custom100kStateAllocations = { PA: 100000 };
  allocValidationModalOpen = false;
  allocValidationSum = 0;
}

function allocationValidationModalMarkup() {
  if (!allocValidationModalOpen) return '';
  return `
    <div class="v08-modal-overlay" id="alloc-validation-modal-overlay">
      <div class="v08-modal-content" style="max-width:480px;padding:24px;border:1px solid var(--line);background:var(--panel);border-radius:8px">
        <div class="eyebrow" style="color:var(--gold);margin-bottom:8px">State Allocation Incomplete</div>
        <h3 style="margin:0 0 12px;color:#fff">Voter Allocation Error</h3>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:var(--text-muted)">
          State voter allocations sum to ${allocValidationSum.toLocaleString()} / 100,000. Please allocate exactly 100,000 voters before launching.
        </p>
        <div style="display:flex;justify-content:flex-end">
          <button type="button" class="button button-gold" id="btn-close-alloc-modal">Understood</button>
        </div>
      </div>
    </div>
  `;
}

function activePlatformIssues() {
  if (game && window.PartySystemsEngine?.getActiveIssuesForGame) {
    return window.PartySystemsEngine.getActiveIssuesForGame(game);
  }
  return window.PartyChairData.VERSION_021_ISSUES || [];
}

function issueStanceText(issueId, value) {
  if (game && window.PartySystemsEngine?.getIssueStanceDescription) {
    return window.PartySystemsEngine.getIssueStanceDescription(game, issueId, value);
  }
  return window.PartyChairData.STANCE_DESCRIPTIONS?.[issueId]?.[value]
    || 'Balanced national policy framework prioritizing pragmatic compromises.';
}

function candidateEraBadgeMarkup(candidate, stateId = null) {
  if (!game || !candidate || !window.PartySystemsEngine) return '';
  const pse = window.PartySystemsEngine;
  const eraId = game.partySystems?.currentEraId || 'era_07_baseline';
  if (eraId === 'era_07_baseline') return '';
  const badges = [];
  if (eraId === 'era_11_generational_succession') {
    const age = pse.resolveCandidateAge(candidate, game.year || 2028);
    if (age > 65) {
      badges.push(`<span class="v07-mini-badge" style="background:rgba(217,119,6,0.18);border-color:#d97706;color:#fbbf24" title="Senior contender facing generational turnout headwinds in the current political climate">Senior Generation</span>`);
    } else if (age < 45) {
      badges.push(`<span class="v07-mini-badge" style="background:rgba(16,185,129,0.18);border-color:#10b981;color:#6ee7b7" title="Next-generation contender inspiring surging youth volunteer energy">Next-Gen Surge</span>`);
    }
  } else if (eraId === 'era_12_digital_syndicate' && Number(candidate.fame || 0) > 80) {
    badges.push(`<span class="v07-mini-badge" style="background:rgba(14,165,233,0.18);border-color:#0ea5e9;color:#7dd3fc" title="High-profile digital communicator capable of viral small-dollar fundraising surges">Viral Reach</span>`);
  } else if (eraId === 'era_21_metro_vs_heartland' && stateId && stateId !== 'US') {
    const arch = pse.resolveCandidateGeoArchetype(candidate);
    const stMetro = pse.isMetroState(stateId);
    if (arch !== 'balanced') {
      const matched = (arch === 'metro' && stMetro) || (arch === 'heartland' && !stMetro);
      const label = arch === 'metro' ? 'Metro Profile' : 'Heartland Profile';
      const tip = matched
        ? 'Geographic identity aligns closely with local electorate density.'
        : 'Geographic archetype clashes with local voters, creating steep general-election headwinds.';
      const style = matched
        ? 'background:rgba(16,185,129,0.18);border-color:#10b981;color:#6ee7b7'
        : 'background:rgba(239,68,68,0.18);border-color:#ef4444;color:#fca5a5';
      badges.push(`<span class="v07-mini-badge" style="${style}" title="${safe(tip)}">${safe(label)}${matched ? ' ✓' : ' ⚠'}</span>`);
    }
  } else if (eraId === 'era_26_post_citizens_united' && pse.hasSqueakyCleanTrait(candidate)) {
    badges.push(`<span class="v07-mini-badge" style="background:rgba(5,150,105,0.2);border-color:#059669;color:#6ee7b7" title="Squeaky Clean reputation qualifies this campaign for enhanced public matching funds">Public Match Eligible</span>`);
  } else if ((eraId === 'era_08_ideologies_cool' || eraId === 'era_01_anti_extremist') && pse.isExtremistCandidate(candidate, game)) {
    badges.push(`<span class="v07-mini-badge" style="background:rgba(239,68,68,0.18);border-color:#ef4444;color:#fca5a5" title="Hardline ideological profile risks general-election backlash in the prevailing moderate climate">Polarization Risk</span>`);
  }
  return badges.join('');
}

function eraChairSwitcherMarkup() {
  if (!game || !window.PartySystemsEngine) return '';
  const pse = window.PartySystemsEngine;
  const ps = game.partySystems;
  const eraId = ps?.currentEraId || 'era_07_baseline';
  const currentKey = game.player?.custom ? 'player' : (game.player?.baseTemplateId || 'people');

  let switchOptions = [];
  let heading = '';

  if (eraId === 'era_03_six_party_system') {
    heading = 'Six-Party Republic Chair Switcher';
    switchOptions = ['people', 'heritage', 'liberty', 'green', 'socialist', 'constitution'].map((id) => ({
      id,
      label: pse.getPartyDisplayName(game, id),
    }));
  } else if (eraId === 'era_02_moderate_party' || ps?.moderateParty?.active) {
    heading = 'Moderate Realignment Chair Command';
    const baseIds = ['moderate', 'people', 'heritage'];
    if (!baseIds.includes(currentKey) && currentKey !== 'player') baseIds.push(currentKey);
    switchOptions = baseIds.map((id) => ({
      id,
      label: pse.getPartyDisplayName(game, id),
    }));
  } else if (eraId === 'era_10_regional_parties' && ps?.regionalParties?.active) {
    heading = 'Territorial Regional Powerhouses';
    const absorbed = new Set(ps.regionalParties.absorbedPartyIds || []);
    switchOptions = (ps.regionalParties.parties || [])
      .filter((r) => !absorbed.has(r.id))
      .map((r) => ({ id: r.id, label: `${r.shortName || r.name} (${r.regionLabel})`, color: r.color }));
  }

  if (!switchOptions.length) return '';
  return `
    <div class="era-chair-switcher" style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.18)">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:6px">${safe(heading)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${switchOptions.map((opt) => {
          const isActive = opt.id === currentKey;
          const borderStyle = opt.color ? `border-color:${safe(opt.color)}` : '';
          return `<button type="button" class="button button-small ${isActive ? 'button-gold' : ''}" data-switch-chair-party="${safe(opt.id)}" ${isActive ? 'disabled' : ''} style="${borderStyle}" title="${isActive ? 'Currently chairing this national committee' : `Switch leadership to chair ${safe(opt.label)}`}">${isActive ? '✓ ' : ''}${safe(opt.label)}</button>`;
        }).join('')}
      </div>
    </div>`;
}

function eraRegionalMergerMarkup() {
  if (!game || !window.PartySystemsEngine) return '';
  const pse = window.PartySystemsEngine;
  if (!pse.isRegionalMergerEnabled(game)) return '';
  const currentKey = game.player?.custom ? 'player' : (game.player?.baseTemplateId || 'people');
  if (String(currentKey).startsWith('reg_')) return '';
  const rp = game.partySystems?.regionalParties;
  if (!rp || !Array.isArray(rp.parties) || !rp.parties.length) return '';
  const absorbed = new Set(rp.absorbedPartyIds || []);
  const canAfford = Number(game.treasury || 0) >= 6;

  return `
    <div class="era-regional-merger-panel" style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.18)">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:6px">Neo-Federalist Cross-Regional Mergers ($6M)</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${rp.parties.map((r) => {
          const isAbsorbed = absorbed.has(r.id);
          if (isAbsorbed) {
            return `<span class="v07-mini-badge" style="background:rgba(16,185,129,0.16);border-color:#10b981;color:#6ee7b7" title="Regional machine unified into a national coalition">✓ ${safe(r.regionLabel)} Reunified</span>`;
          }
          return `<button type="button" class="button button-small" data-absorb-regional-party="${safe(r.id)}" ${canAfford ? '' : 'disabled'} style="border-color:${safe(r.color || '#c48f45')}" title="Negotiate a Neo-Federalist merger to absorb ${safe(r.name)} across ${(r.homeStates || []).join(', ')}">Absorb ${safe(r.shortName || r.name)} (${safe(r.regionLabel)})</button>`;
        }).join('')}
      </div>
    </div>`;
}

function regionalStateBadgeMarkup(stateId, compact = false) {
  if (!game || !window.PartySystemsEngine) return '';
  const reg = window.PartySystemsEngine.getRegionalPartyForState(game, stateId);
  if (!reg) return '';
  return `<span class="v159-sys-badge era-regional-badge" style="background:${safe(reg.color || '#8b5a2b')}26;border-color:${safe(reg.color || '#8b5a2b')};color:var(--text)" title="${safe(reg.name)} commands a fiercely rooted territorial stronghold across ${safe(reg.regionLabel)}.">${compact ? `⚑ ${safe(reg.shortName || reg.regionLabel)}` : `⚑ ${safe(reg.name)}`}</span>`;
}

function activeEraFeedbackBannerMarkup() {
  if (!game || !window.PartySystemsEngine) return '';
  const pse = window.PartySystemsEngine;
  const ps = game.partySystems;
  const eraId = ps?.currentEraId || 'era_07_baseline';
  if (eraId === 'era_07_baseline') return '';
  const meta = pse.getEraMetadata(eraId);
  const advisory = pse.getActiveEraAdvisory(game);
  const accent = meta?.accentColor || '#c48f45';
  const es = ps?.eraState || {};
  const chips = [];

  if (eraId === 'era_02_moderate_party' || ps?.moderateParty?.active) {
    const defCount = Number(ps?.moderateParty?.defectedCount || 0);
    chips.push(`<span class="v07-mini-badge" style="background:rgba(92,158,122,0.2);border-color:#5C9E7A;color:#a7f3d0" title="Sitting moderate lawmakers crossed the aisle to establish the Moderate Party">Moderate Party Active${defCount > 0 ? ` · ${defCount} Defected Officials` : ''}</span>`);
  }
  if (eraId === 'era_03_six_party_system') {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(168,66,20,0.2);border-color:#a84214;color:#fdba74" title="Legislative majorities require cross-party coalition accords across six evenly matched national parties">Six-Party Republic · Coalition Majorities Required</span>`);
  }
  if (eraId === 'era_05_independent_surge') {
    const indCount = Object.keys(es.independentDownballotRaces || {}).length;
    chips.push(`<span class="v07-mini-badge" title="Independent candidates are competing aggressively across Congress with no wasted-vote stigma">Independent Wave · ${indCount} Contested Races</span>`);
  }
  if (eraId === 'era_10_regional_parties') {
    const activeRegs = (ps?.regionalParties?.parties || []).filter((p) => !(ps?.regionalParties?.absorbedPartyIds || []).includes(p.id)).length;
    chips.push(`<span class="v07-mini-badge" style="background:rgba(180,83,9,0.2);border-color:#b45309;color:#fcd34d" title="Six territorial regional parties dominate local loyalties across their home regions">${activeRegs} Territorial Regional Powerhouses Active</span>`);
  }
  if (eraId === 'era_14_tripartite_corporatist') {
    chips.push(`<span class="v07-mini-badge" title="Enacting state bills requires endorsements from both a Labor bloc and a Business bloc">Tripartite Labor + Business Sign-Off Required</span>`);
  }
  if (eraId === 'era_15_ai_boom' && es.aiAlignments?.player?.label) {
    chips.push(`<span class="v07-mini-badge" title="Current platform posture along the defining Artificial Intelligence realignment">AI Posture: ${safe(es.aiAlignments.player.label)}</span>`);
  }
  if (eraId === 'era_17_ecological_collapse') {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(16,185,129,0.2);border-color:#10b981;color:#6ee7b7" title="Existential climate crises have propelled the Green Party into national ascendancy with effortless chapter organizing and surging small-dollar enthusiasm">Ecological Crisis · Green Party Ascendant</span>`);
  }
  if (eraId === 'era_19_charismatic_movement' && es.successionWarActive) {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(239,68,68,0.2);border-color:#ef4444;color:#fca5a5" title="An open movement leadership transition has triggered fierce intraparty primary competition">Succession War Active</span>`);
  }
  if (eraId === 'era_22_neo_federalist') {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(59,130,246,0.2);border-color:#3b82f6;color:#93c5fd" title="National party committees can now negotiate cross-regional mergers to reunify splintered regional machines">Unionist Restoration · Cross-Regional Mergers Open</span>`);
  }
  if (eraId === 'era_23_secular_enlightenment') {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(14,165,233,0.2);border-color:#0ea5e9;color:#7dd3fc" title="A sweeping secular constitutionalist revival is energizing young and non-sectarian voters">Secular Constitutionalist Revival</span>`);
  }
  if (eraId === 'era_24_human_verified') {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(217,119,6,0.2);border-color:#d97706;color:#fde68a" title="Voters reward brick-and-mortar chapters and in-person state tours while recoiling from algorithmic media blitzes">Human-Verified Analog Surge</span>`);
  }
  if (eraId === 'era_25_planetary_thermostat') {
    const disputed = es.disputedBlocName || 'Arid Southwest Basin';
    chips.push(`<span class="v07-mini-badge" style="background:rgba(2,132,199,0.2);border-color:#0284c7;color:#7dd3fc" title="Regional rainfall and geo-engineering blocs are driving fierce local turnout swings">Water & Rainfall Flashpoint: ${safe(disputed)}</span>`);
  }
  if (eraId === 'era_26_post_citizens_united') {
    chips.push(`<span class="v07-mini-badge" style="background:rgba(5,150,105,0.2);border-color:#059669;color:#6ee7b7" title="Super PACs are dissolved nationwide; grassroots chapters and public matching lead campaign finance">Grassroots & Public Match Era</span>`);
  }

  return `
    <div class="era-campaign-briefing" style="margin:0 0 14px;padding:12px 14px;border-radius:10px;border:1px solid ${safe(accent)}55;border-left:4px solid ${safe(accent)};background:linear-gradient(135deg,#131b26,#0f1620)">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
        <strong style="font-size:13.5px;color:var(--text)">🏛️ Active Political Climate: ${safe(meta?.title || 'Realigned Era')}</strong>
        <button type="button" class="button button-small" data-open-era-dossier title="Open the full Political Era Dossier">Inspect Dossier</button>
      </div>
      ${advisory ? `<p style="margin:0;font-size:12.5px;line-height:1.45;color:var(--muted)">${safe(advisory)}</p>` : ''}
      ${chips.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${chips.join('')}</div>` : ''}
      ${eraChairSwitcherMarkup()}
      ${eraRegionalMergerMarkup()}
    </div>`;
}
let fusionPledgeSelection = 'pledge-electoral-reform';
const ACTION_STATE_SELECT_IDS = new Set([
  'chapter-state', 'reg-state', 'bill-state', 'tour-state', 'fundraise-state',
  'petition-state', 'petition-buffer', 'voting-law-state', 'ballot-init-state', 'ballot-init-archetype',
  'oppo-select', 'self-vet-select', 'volunteer-state-select', 'joint-state-select', 'ballot-state-select',
  'v0180-microtarget-state', 'v0180-microtarget-faction', 'v0180-barnstorm-state', 'v0180-persuasion-state',
  'v0180-wedge-state', 'v0180-oppo-state', 'v0180-summit-faction-a', 'v0180-summit-faction-b',
  'oc-chapter-state', 'oc-scout-state', 'oc-scout-office', 'oc-target-race', 'oc-faction-select',
  'oc-media-channel', 'oc-surrogate-select', 'oc-court-pol-select', 'oc-court-fac-select', 'oc-wedge-fac-select',
  'quest-target-state-select', 'kingmaker-state-1', 'kingmaker-state-2', 'cps-pact-state',
  'bill-endorser', 'bill-choice', 'step4-recruit-race', 'commission-race-select',
]);
let bicameralChamberFilter = 'all';
let selectedSlateMapState = 'PA';
let campaignSlatesReminderOpen = false;

// v1.1.1 / [minor-1a]: 6 distinct sequential color gradients for State Legislature Slates interactive map
const STATE_SLATE_GRADIENTS = [
  { tier: 0, id: 'slate-grad-0', fill: 'url(#slate-grad-0)', label: 'Uncontested (0)', rangeLabel: '0 slates', startColor: '#1e293b', endColor: '#0f172a', swatch: '#1e293b' },
  { tier: 1, id: 'slate-grad-1', fill: 'url(#slate-grad-1)', label: 'Level 1 · Token Foothold', rangeLabel: '1 (1–2 All)', startColor: '#2563eb', endColor: '#1e3a8a', swatch: '#1d4ed8' },
  { tier: 2, id: 'slate-grad-2', fill: 'url(#slate-grad-2)', label: 'Level 2 · Targeted', rangeLabel: '2 (3–4 All)', startColor: '#14b8a6', endColor: '#0f766e', swatch: '#0d9488' },
  { tier: 3, id: 'slate-grad-3', fill: 'url(#slate-grad-3)', label: 'Level 3 · Competitive', rangeLabel: '3 (5–6 All)', startColor: '#22c55e', endColor: '#15803d', swatch: '#16a34a' },
  { tier: 4, id: 'slate-grad-4', fill: 'url(#slate-grad-4)', label: 'Level 4 · Broad Slate', rangeLabel: '4 (7–8 All)', startColor: '#f59e0b', endColor: '#b45309', swatch: '#d97706' },
  { tier: 5, id: 'slate-grad-5', fill: 'url(#slate-grad-5)', label: 'Level 5 · Full Slate', rangeLabel: '5 (9–10 All)', startColor: '#fde047', endColor: '#ca8a04', swatch: '#eab308' },
];

function computeSlateMapStateInfo(g, stateObj, filterMode = 'all', chambersByKey = null, isMajorFlag = false, yearOverride = null) {
  const sid = typeof stateObj === 'string' ? stateObj : (stateObj?.id || 'PA');
  const yr = Number(yearOverride || g?.year || 2028);
  let chMap = chambersByKey;
  if (!chMap) {
    const list = window.PartyChairData?.getBicameralChambersForYear ? window.PartyChairData.getBicameralChambersForYear(yr) : [];
    chMap = new Map(list.map((c) => [`${c.stateId}:${c.chamber}`, c]));
  }
  const houseCh = chMap.get(`${sid}:house`) || null;
  const senateCh = chMap.get(`${sid}:senate`) || chMap.get(`${sid}:unicameral`) || null;
  const hTier = isMajorFlag ? 5 : Math.max(0, Math.min(5, Number(g?.contestedStateHouseSlates?.[sid] || 0)));
  const sTier = isMajorFlag ? 5 : Math.max(0, Math.min(5, Number(g?.contestedStateSenateSlates?.[sid] || 0)));
  const bonusH = isMajorFlag ? 0 : Math.max(0, Math.min(5, Number(g?.bonusStateHouseSlates?.[sid] || 0)));
  const bonusS = isMajorFlag ? 0 : Math.max(0, Math.min(5, Number(g?.bonusStateSenateSlates?.[sid] || 0)));

  let isOffCycle = false;
  let level = 0;
  let displayVal = 0;
  let maxVal = 5;

  if (filterMode === 'house') {
    isOffCycle = !houseCh || !houseCh.isOnCycle;
    level = isOffCycle ? 0 : hTier;
    displayVal = isOffCycle ? 0 : hTier;
    maxVal = 5;
  } else if (filterMode === 'senate') {
    isOffCycle = !senateCh || !senateCh.isOnCycle;
    level = isOffCycle ? 0 : sTier;
    displayVal = isOffCycle ? 0 : sTier;
    maxVal = 5;
  } else {
    const hOn = Boolean(houseCh?.isOnCycle);
    const sOn = Boolean(senateCh?.isOnCycle);
    const activeCount = (hOn ? 1 : 0) + (sOn ? 1 : 0);
    if (activeCount === 0) {
      isOffCycle = true;
      level = 0;
      displayVal = 0;
      maxVal = 0;
    } else if (activeCount === 1) {
      const onlyTier = sOn && !hOn ? sTier : hTier;
      level = onlyTier;
      displayVal = onlyTier;
      maxVal = 5;
    } else {
      const totalSum = hTier + sTier;
      displayVal = totalSum;
      maxVal = 10;
      level = totalSum <= 0 ? 0 : totalSum <= 2 ? 1 : totalSum <= 4 ? 2 : totalSum <= 6 ? 3 : totalSum <= 8 ? 4 : 5;
    }
  }

  const grad = STATE_SLATE_GRADIENTS[Math.max(0, Math.min(5, level))] || STATE_SLATE_GRADIENTS[0];
  return {
    stateId: sid,
    name: stateObj?.name || STATES.find((s) => s.id === sid)?.name || sid,
    isOffCycle,
    level,
    displayVal,
    maxVal,
    hTier,
    sTier,
    bonusH,
    bonusS,
    houseCh,
    senateCh,
    gradient: grad,
  };
}

function resolveStateSlateClickTarget(g, stateId, filterMode = 'all', delta = 1) {
  const sid = String(stateId || '').toUpperCase();
  const yr = Number(g?.year || 2028);
  const allChambers = window.PartyChairData?.getBicameralChambersForYear ? window.PartyChairData.getBicameralChambersForYear(yr) : [];
  const houseCh = allChambers.find((c) => c.stateId === sid && c.chamber === 'house') || null;
  const senateCh = allChambers.find((c) => c.stateId === sid && (c.chamber === 'senate' || c.chamber === 'unicameral')) || null;

  if (filterMode === 'house') {
    return { chamber: 'house', delta };
  }
  if (filterMode === 'senate') {
    return { chamber: sid === 'NE' ? 'unicameral' : 'senate', delta };
  }

  const onCycle = [houseCh, senateCh].filter((c) => c && c.isOnCycle);
  if (onCycle.length === 0) {
    return { chamber: houseCh ? 'house' : (sid === 'NE' ? 'unicameral' : 'senate'), delta };
  }
  if (onCycle.length === 1) {
    return { chamber: onCycle[0].chamber, delta };
  }

  const isMajorFlag = V07 ? V07.isMajorParty(g, 'player') : ['people', 'heritage'].includes(g?.player?.baseTemplateId);
  if (isMajorFlag) {
    return { chamber: 'house', delta };
  }

  const hTier = Math.max(0, Math.min(5, Number(g?.contestedStateHouseSlates?.[sid] || 0)));
  const sTier = Math.max(0, Math.min(5, Number(g?.contestedStateSenateSlates?.[sid] || 0)));
  const hBonus = Math.max(0, Math.min(5, Number(g?.bonusStateHouseSlates?.[sid] || 0)));
  const sBonus = Math.max(0, Math.min(5, Number(g?.bonusStateSenateSlates?.[sid] || 0)));

  if (delta > 0) {
    if (hTier < 5 && (hTier <= sTier || sTier >= 5)) return { chamber: 'house', delta };
    if (sTier < 5) return { chamber: senateCh.chamber, delta };
    return { chamber: 'house', delta };
  }

  if (sTier > sBonus && (sTier >= hTier || hTier <= hBonus)) {
    return { chamber: senateCh.chamber, delta };
  }
  if (hTier > hBonus) {
    return { chamber: 'house', delta };
  }
  return { chamber: 'house', delta };
}
const actionStateSelections = {};
function isPersistedActionSelect(selectId) {
  if (!selectId) return false;
  if (ACTION_STATE_SELECT_IDS.has(selectId)) return true;
  return /(state|region|local-|oc-|v0180-|ballot-init-|cps-pact-|ms-)/i.test(selectId);
}
function getSelectedActionState(selectId, fallback) {
  return actionStateSelections[selectId] || fallback || mapState || 'PA';
}
function setSelectedActionState(selectId, stateId) {
  if (selectId && stateId) actionStateSelections[selectId] = stateId;
}
let savedFocusStateBeforeRender = null;
function captureActiveFocusState() {
  if (typeof document === 'undefined') return null;
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const tag = String(el.tagName || '').toUpperCase();
  if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') return null;
  const type = String(el.type || '').toLowerCase();
  if (tag === 'INPUT' && ['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'image'].includes(type)) return null;
  const stateAlloc = el.dataset?.stateAlloc || null;
  const id = el.id || null;
  const name = el.getAttribute ? el.getAttribute('name') : null;
  if (!id && !stateAlloc && !name) return null;
  let selectionStart = null;
  let selectionEnd = null;
  let selectionDirection = 'none';
  try {
    if (typeof el.selectionStart === 'number') selectionStart = el.selectionStart;
    if (typeof el.selectionEnd === 'number') selectionEnd = el.selectionEnd;
    if (el.selectionDirection) selectionDirection = el.selectionDirection;
  } catch (_) {}
  return { id, stateAlloc, name, tag, type, selectionStart, selectionEnd, selectionDirection };
}
function restoreActiveFocusState(snapshot) {
  if (!snapshot || typeof document === 'undefined') return;
  let target = snapshot.id ? document.getElementById(snapshot.id) || document.querySelector(`#${snapshot.id}`) : null;
  if (!target && snapshot.stateAlloc) {
    target = document.querySelector(`[data-state-alloc="${snapshot.stateAlloc}"]`);
  }
  if (!target && snapshot.name) {
    target = document.querySelector(`${snapshot.tag.toLowerCase()}[name="${snapshot.name}"]`);
  }
  if (!target || target.disabled) return;
  try {
    if (document.activeElement !== target && typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch (_) { target.focus(); }
    }
    if (
      typeof target.setSelectionRange === 'function' &&
      snapshot.selectionStart !== null &&
      snapshot.selectionStart !== undefined &&
      !['range', 'color', 'date', 'number'].includes(snapshot.type)
    ) {
      const len = String(target.value || '').length;
      const start = Math.max(0, Math.min(len, Number(snapshot.selectionStart)));
      const end = Math.max(start, Math.min(len, Number(snapshot.selectionEnd ?? start)));
      target.setSelectionRange(start, end, snapshot.selectionDirection || 'none');
    }
  } catch (_) {}
}

function captureActionSelectSelections() {
  if (typeof app === 'undefined' || !app || typeof app.querySelectorAll !== 'function') return;
  app.querySelectorAll('select[id]').forEach((sel) => {
    if (sel && sel.id && !sel.disabled && sel.value && isPersistedActionSelect(sel.id)) {
      actionStateSelections[sel.id] = sel.value;
    }
  });
}
function restoreActionSelectSelections() {
  if (typeof app === 'undefined' || !app || typeof app.querySelectorAll !== 'function') return;
  app.querySelectorAll('select[id]').forEach((sel) => {
    if (!sel || !sel.id || !isPersistedActionSelect(sel.id)) return;
    const saved = actionStateSelections[sel.id];
    if (!saved || sel.value === saved) return;
    const opts = sel.options ? Array.from(sel.options) : [];
    if (opts.some((opt) => opt && opt.value === saved)) {
      sel.value = saved;
    }
  });
}
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('change', (e) => {
    const el = e && e.target;
    if (el && el.id && isPersistedActionSelect(el.id) && el.value) {
      actionStateSelections[el.id] = el.value;
      if (el.id === 'chapter-state' || el.id === 'ballot-init-state' || el.id === 'reg-state') {
        if (typeof render === 'function') render();
      }
    }
  });
}

function formatPartyDisplayName(partyId, format = 'short') {
  if (partyId === 'people') return format === 'short' ? 'Dem' : 'Democratic';
  if (partyId === 'heritage') return format === 'short' ? 'GOP' : 'Republican';
  if (partyId === 'nonpartisan') return 'Nonpartisan';
  return partyId;
}

const FALLBACK_INSTITUTIONAL_TIERS = [
  { tier: 0, id: 'extremist', name: 'Extremist Movement', shortLabel: 'Extremist', maxFocusSlots: 1, badgeColor: '#b91c1c', description: 'Operating on the ideological periphery under intense civic stigma, radioactive ballot scrutiny, and severe media hostility.', nextRequirement: 'Build a broad grassroots base, win state legislative footholds, secure multi-state ballot access, or break through in federal voting to become a recognized Fringe Party.' },
  { tier: 1, id: 'fringe', name: 'Fringe Party', shortLabel: 'Fringe', maxFocusSlots: 3, badgeColor: '#6b7280', description: 'Operating outside national broadcast coverage with limited ballot lines.', nextRequirement: 'Reach 2% national presidential vote or secure full ballot access in 10+ states to become Ballot-Qualified.' },
  { tier: 2, id: 'ballot_qualified', name: 'Ballot-Qualified Minor', shortLabel: 'Ballot-Qualified', maxFocusSlots: 4, badgeColor: '#0284c7', description: 'Unlocks Faction Recruitment, Courting Politicians, Fusion cross-endorsement deals, 4 Focus Slots, and 40 starting Statehouse slates.', nextRequirement: 'Hold >= 1 state legislature, win >= 5% presidential vote, or hold >= 10 combined House/Gov/Senate seats.' },
  { tier: 3, id: 'federally_recognized', name: 'Federally Recognized Party', shortLabel: 'Recognized', maxFocusSlots: 5, badgeColor: '#7c3aed', description: 'Removes spoiler effect in states where you hold federal/gov office, unlocks Regional Chapter Momentum (+2% neighbor spillover), 5 Focus Slots, and 100 starting Statehouse slates.', nextRequirement: 'Hold >= 5 state legislatures, win >= 10% presidential vote, hold >= 50 House + >= 5 Sen/Gov, or hold >= 10 Sen/Gov.' },
  { tier: 4, id: 'debate_contender', name: 'Debate-Qualified Contender', shortLabel: 'Contender', maxFocusSlots: 6, badgeColor: '#d97706', description: 'Shatters Media Blackout, guarantees Debate qualification, halves Duverger spoiler in ALL races, 6 Focus Slots, and 250 starting Statehouse slates.', nextRequirement: 'Hold >= 15 state legislatures, win >= 20% presidential vote, or hold >= 100 House + 10 Governors + 10 Senators.' },
  { tier: 5, id: 'major_party', name: 'Major Party', shortLabel: 'Major', maxFocusSlots: 7, badgeColor: '#059669', description: 'Full national institutional parity with 7 Party Focus slots and immunity to tactical wasted-vote squeezes.', nextRequirement: 'Maximum institutional standing achieved.' },
];

function getPlayerTierInfo(g = game) {
  const tierNum = window.PartyChairEngine?.getPartyInstitutionalTier
    ? window.PartyChairEngine.getPartyInstitutionalTier(g, 'player')
    : (V07?.getPartyInstitutionalTier ? V07.getPartyInstitutionalTier(g, 'player') : (isMajorParty(g, 'player') ? 5 : 1));
  const catalog = window.PartyChairData?.INSTITUTIONAL_TIERS || FALLBACK_INSTITUTIONAL_TIERS;
  return catalog.find((t) => t.tier === tierNum) || FALLBACK_INSTITUTIONAL_TIERS.find((t) => t.tier === tierNum) || FALLBACK_INSTITUTIONAL_TIERS[0];
}

function getPlayerMaxFocusSlots(g = game) {
  if (window.PartyChairEngine?.getMaxFocusSlots) return window.PartyChairEngine.getMaxFocusSlots(g, 'player');
  if (V07?.getMaxFocusSlots) return V07.getMaxFocusSlots(g, 'player');
  return getPlayerTierInfo(g).maxFocusSlots || 3;
}

function ascensionGauntletProgressStripMarkup(g = game) {
  const info = getPlayerTierInfo(g);
  if (info.tier !== 0) return '';
  const evalFn = window.PartyChairEngine?.evaluateAscensionGauntlet || V07?.evaluateAscensionGauntlet;
  const status = evalFn ? evalFn(g, 'player') : null;
  const paths = status?.paths || {};
  const pathMeta = [
    { key: 'grassroots_expansion', label: 'Grassroots Base' },
    { key: 'statehouse_foothold', label: 'Statehouse Foothold' },
    { key: 'multi_state_footprint', label: 'Multi-State Ballot Footprint' },
    { key: 'popular_vote_beachhead', label: 'Federal Vote Beachhead' },
  ];
  let best = { label: 'Grassroots Base', ratio: 0 };
  pathMeta.forEach((pm) => {
    const r = Number(paths[pm.key]?.ratio || 0);
    if (r >= best.ratio) best = { label: pm.label, ratio: r };
  });
  const cue = best.ratio >= 0.85
    ? 'On the Threshold of Fringe Recognition'
    : best.ratio >= 0.55
      ? 'Gathering Breakout Momentum'
      : best.ratio >= 0.25
        ? 'Early Grassroots Traction'
        : 'Deep Ideological Isolation';
  return `<div class="v164-gauntlet-strip" title="Operating on the ideological periphery under intense civic stigma, radioactive ballot scrutiny, and severe media hostility."><span class="v164-gauntlet-label">Ascension Gauntlet · ${safe(best.label)}</span><span class="v164-gauntlet-cue">${safe(cue)}</span></div>`;
}

function institutionalStatusBadgeMarkup(g = game, compact = false) {
  const info = getPlayerTierInfo(g);
  if (info.tier === 0) {
    const tier0Tooltip = 'Operating on the ideological periphery under intense civic stigma, radioactive ballot scrutiny, and severe media hostility.';
    if (compact) {
      return `<span class="v159-resource-tier-line tier-0" style="color:${info.badgeColor}" title="${safe(tier0Tooltip)}"><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${info.badgeColor}"></i>[ Tier 0 · Extremist Movement ]</span>`;
    }
    return `<span class="v159-tier-badge tier-0" style="background:${info.badgeColor}" title="${safe(tier0Tooltip)}"><span class="v159-tier-dot"></span><span>[ Tier 0 · Extremist Movement ]</span></span>${ascensionGauntletProgressStripMarkup(g)}`;
  }
  const tooltip = `${info.name} (Tier ${info.tier} of 5) — ${info.description} Next rung: ${info.nextRequirement}`;
  if (compact) {
    return `<span class="v159-resource-tier-line" style="color:${info.badgeColor}" title="${safe(tooltip)}"><i style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${info.badgeColor}"></i>${safe(info.name)} (${info.maxFocusSlots} Focus Slots)</span>`;
  }
  return `<span class="v159-tier-badge tier-${info.tier}" title="${safe(tooltip)}"><span class="v159-tier-dot"></span><span>${safe(info.shortLabel)} · Tier ${info.tier}</span></span>`;
}

function partyDoctrineBadgeMarkup(g = game) {
  const doc = g?.identityCrisis?.doctrine;
  if (!doc) return '';
  if (doc === 'big_tent') {
    return `<span class="v159-doctrine-badge doctrine-big-tent" title="Permanent Party Doctrine: Moderate & Professionalize — Institutional donors unlocked, reduced coalition friction, and elevated Independent standing.">🏛️ Big-Tent Coalition</span>`;
  }
  return `<span class="v159-doctrine-badge doctrine-vanguard" title="Permanent Party Doctrine: Populist Vanguard — Elevated base turnout, amplified grassroots energy, and firm ideological identity.">🔥 Populist Vanguard</span>`;
}

function getStateElectoralBadgesMarkup(stateId, compact = false) {
  const sys = window.PartyChairEngine?.getStateElectoralSystem
    ? window.PartyChairEngine.getStateElectoralSystem(game, stateId)
    : (game?.stateElectoralSystems?.[stateId] || (stateId === 'AK' ? { allRaces: 'rcv', legislative: 'plurality' } : { allRaces: 'plurality', legislative: 'plurality' }));
  const defs = window.PartyChairData?.ELECTORAL_SYSTEM_DEFINITIONS || {};
  const badges = [];
  if (sys.allRaces === 'rcv') {
    badges.push(`<span class="v159-sys-badge sys-rcv" title="${safe(defs.rcv?.description || 'Ranked-Choice Voting eliminates wasted-vote spoiler penalties.')}">RCV</span>`);
  } else if (sys.allRaces === 'approval') {
    badges.push(`<span class="v159-sys-badge sys-approval" title="${safe(defs.approval?.description || 'Approval Voting eliminates wasted-vote spoiler penalties.')}">Approval</span>`);
  }
  if (sys.legislative === 'proportional') {
    badges.push(`<span class="v159-sys-badge sys-prop" title="${safe(defs.proportional?.description || 'Proportional Representation allocates U.S. House and State Legislature seats proportionally.')}">${compact ? 'Prop. Leg' : 'Proportional House/Leg'}</span>`);
  }
  if (!badges.length && !compact) {
    badges.push(`<span class="v159-sys-badge sys-plurality" title="${safe(defs.plurality?.description || 'Standard winner-take-all plurality voting.')}">Plurality</span>`);
  }
  const regionalBadge = regionalStateBadgeMarkup(stateId, compact);
  if (regionalBadge) badges.push(regionalBadge);
  return badges.join('');
}

function getStateBreakthroughBadgeMarkup(stateId, compact = false) {
  const playerKey = game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people');
  if (!game?.player?.custom && ['people', 'heritage'].includes(playerKey)) return '';
  const btMap = game?.viabilityBreakthroughs?.[playerKey] || {};
  if (btMap[stateId]) {
    return `<span class="v159-breakthrough-badge shattered" title="Your party shattered the local viability ceiling in this state — voters no longer abandon your ballot line over spoiler fears.">${compact ? '⚡ Shattered' : '⚡ Viability Ceiling Shattered'}</span>`;
  }
  const stateRegs = stateOverlappingRegions(stateId);
  const spilloverNeighbor = Object.keys(btMap).find((btSt) => {
    if (!btMap[btSt] || btSt === stateId) return false;
    const neighborRegs = stateOverlappingRegions(btSt);
    return neighborRegs.some((r) => stateRegs.includes(r));
  });
  if (spilloverNeighbor) {
    const nName = STATES.find((s) => s.id === spilloverNeighbor)?.name || spilloverNeighbor;
    return `<span class="v159-breakthrough-badge spillover" title="Regional breakthrough momentum from ${safe(nName)} is easing tactical voting headwinds across this region.">${compact ? '🌊 Spillover' : `🌊 Regional Spillover (${safe(nName)})`}</span>`;
  }
  return '';
}

function pollingMarginColor(canonicalPartyId, margin, fallbackColor = '#9333ea') {
  const absM = Math.abs(Number(margin) || 0);
  if (absM < 3.0) {
    if (canonicalPartyId === 'people') return '#dbeafe';
    if (canonicalPartyId === 'heritage') return '#fee2e2';
    return '#cbd5e1';
  }
  if (canonicalPartyId === 'people') {
    if (absM >= 20) return '#1d4ed8';
    if (absM >= 10) return '#2563eb';
    return '#60a5fa';
  }
  if (canonicalPartyId === 'heritage') {
    if (absM >= 20) return '#b91c1c';
    if (absM >= 10) return '#dc2626';
    return '#f87171';
  }
  if (canonicalPartyId === 'liberty') {
    if (absM >= 20) return '#b45309';
    if (absM >= 10) return '#d97706';
    return '#f59e0b';
  }
  if (canonicalPartyId === 'green') {
    if (absM >= 20) return '#047857';
    if (absM >= 10) return '#10b981';
    return '#34d399';
  }
  if (canonicalPartyId === 'constitution') {
    if (absM >= 20) return '#581c87';
    if (absM >= 10) return '#7e22ce';
    return '#a855f7';
  }
  if (canonicalPartyId === 'socialist') {
    if (absM >= 20) return '#881337';
    if (absM >= 10) return '#be123c';
    return '#f43f5e';
  }
  if (canonicalPartyId === 'independent') {
    if (absM >= 20) return '#0f766e';
    if (absM >= 10) return '#14b8a6';
    return '#2dd4bf';
  }
  const tierHint = absM >= 20 ? 'solid' : absM >= 10 ? 'likely' : 'lean';
  return proceduralCustomColor(tierHint, fallbackColor);
}

function getStatePollingBreakdown(stateObj, districtObj = null, raceId = null) {
  const fullState = STATES.find((s) => s.id === (stateObj?.id || stateObj)) || stateObj;
  // [v0.18.4 MINOR-PARTY-FIXES] Pass raceId when polling downballot contests so ballot-certified minor parties show real shares
  const rawSupport = fullState ? supportByState(game, fullState, raceId ? { raceId } : undefined) : {};
  const parties = partyList(game);
  const rows = parties.map((p) => {
    const canonicalId = (p.id === 'player' && !p.custom) ? (p.baseTemplateId || 'people') : p.id;
    const shortName = canonicalId === 'people' ? 'Dem'
      : canonicalId === 'heritage' ? 'Rep'
      : canonicalId === 'green' ? 'Green'
      : canonicalId === 'liberty' ? 'Lib'
      : canonicalId === 'constitution' ? 'Const'
      : canonicalId === 'socialist' ? 'PFP'
      : p.name.split(' ')[0];
    return {
      id: p.id,
      canonicalId,
      shortName,
      name: p.name,
      color: p.color || '#8b5cf6',
      share: Number(rawSupport[p.id] ?? rawSupport[canonicalId] ?? 0),
    };
  });

  const hasDistLean = districtObj && fullState && (
    (typeof districtObj.leanPercent === 'number' && Number.isFinite(districtObj.leanPercent))
    || (typeof districtObj.lean === 'number' && Number.isFinite(districtObj.lean))
  );
  if (hasDistLean) {
    const stateBaseLean = fullState.leanPercent !== undefined ? fullState.leanPercent : (fullState.lean !== undefined ? -fullState.lean * 100 : 0);
    const distLean = (typeof districtObj.leanPercent === 'number' && Number.isFinite(districtObj.leanPercent))
      ? districtObj.leanPercent
      : (Math.abs(districtObj.lean) > 0 && Math.abs(districtObj.lean) < 1 ? -districtObj.lean * 100 : districtObj.lean);
    let delta = (distLean - stateBaseLean) * 0.5;
    if (districtObj.id && Array.isArray(game?.representatives)) {
      const normDistId = (val) => String(val || '').trim().toUpperCase().replace(/-0*(\d+)$/, '-$1');
      const targetDistKey = normDistId(districtObj.id);
      const houseInc = game.representatives.find((r) => r && normDistId(r.districtId || r.district) === targetDistKey);
      if (houseInc) {
        const rawIncParty = houseInc.partyId || houseInc.party;
        const playerIdentityId = game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people');
        const incParty = (rawIncParty === 'player' && !game?.player?.custom) ? playerIdentityId : rawIncParty;
        if (incParty === 'people' || incParty === 'heritage') {
          const incQual = Number(houseInc.quality ?? 6);
          const qualFn = window.PartyChairEngine?.getQualityIncumbencyModifier;
          const qualMod = typeof qualFn === 'function'
            ? qualFn(incQual)
            : Math.max(0.8, Math.min(4.5, (incQual - 3) * 0.55));
          delta += (incParty === 'people' ? 1 : -1) * (qualMod * 0.5);
        }
      }
    }
    const demRow = rows.find((r) => r.canonicalId === 'people');
    const repRow = rows.find((r) => r.canonicalId === 'heritage');
    if (demRow && repRow) {
      demRow.share = Math.max(1.5, demRow.share + delta);
      repRow.share = Math.max(1.5, repRow.share - delta);
      const total = rows.reduce((s, r) => s + r.share, 0) || 100;
      rows.forEach((r) => { r.share = (r.share / total) * 100; });
    }
  }

  // Apply Candidate Budget Triage funding lift & race-specific ad modifiers to live race polling breakdown
  // Note: state-leg races already apply getStateLegSlateFundingLift inside computeStateLegislatureVoteShares
  const isStateLegRaceId = Boolean(raceId && (String(raceId).startsWith('state-leg:') || String(raceId).startsWith('stateLeg:')));
  if (raceId && fullState) {
    const eng = window.PartyChairEngine;
    const funding = game?.candidateFunding?.[raceId];
    const adLift = Number(game?.campaign?.raceAdModifiers?.[raceId] || 0);
    let fundLift = 0;
    if (!isStateLegRaceId && funding && (Number(funding.allocated || 0) > 0 || funding.pulled || funding.unhappy)) {
      const raceVoters = eng?.getRaceVoterCount ? eng.getRaceVoterCount(game, raceId) : 1000000;
      const rawLift = eng?.computeFundingPollingLift ? eng.computeFundingPollingLift(funding.allocated || 0, raceVoters) : Number(funding.pollingLift || 0);
      fundLift = rawLift - (funding.pulled ? 1.5 : 0) - (funding.unhappy ? 1.0 : 0);
    }
    const totalPlayerRaceLift = fundLift + adLift;
    if (Math.abs(totalPlayerRaceLift) > 0.001) {
      const playerRow = rows.find((r) => r.id === 'player')
        || rows.find((r) => r.canonicalId === (game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people')));
      if (playerRow) {
        const prevShare = Math.max(0, Number(playerRow.share || 0));
        const nextShare = Math.max(0.1, Math.min(95, prevShare + totalPlayerRaceLift));
        const actualDelta = nextShare - prevShare;
        playerRow.share = nextShare;
        const others = rows.filter((r) => r !== playerRow && r.share > 0);
        const otherSum = others.reduce((s, r) => s + r.share, 0);
        if (otherSum > 0 && Math.abs(actualDelta) > 0.001) {
          others.forEach((r) => {
            r.share = Math.max(0, r.share - actualDelta * (r.share / otherSum));
          });
        }
      }
    }
  }

  // Apply Duverger / Reverse-Duverger strategic voting to live polling for plurality federal & gubernatorial races
  if (fullState && fullState.id !== 'DC' && typeof window !== 'undefined' && typeof window.PartyChairEngine?.applyDuvergerDefectionToShares === 'function') {
    const rk = raceId ? String(raceId).split(':')[0] : (districtObj ? 'house' : 'presidential');
    if (['presidential', 'senate', 'governor', 'house'].includes(rk)) {
      const shareMap = {};
      rows.forEach((r) => { shareMap[r.id] = r.share; });
      const effectiveRk = raceId || (districtObj ? `house:${districtObj.id}` : `${rk}:${fullState.id}`);
      const defOut = window.PartyChairEngine.applyDuvergerDefectionToShares(game, shareMap, fullState.id, rk, { raceKey: effectiveRk });
      if (defOut && defOut.shares) {
        rows.forEach((r) => {
          if (defOut.shares[r.id] !== undefined) r.share = Number(defOut.shares[r.id]);
        });
      }
    }
  }

  // Normalize displayed polling average so party totals sum to 98%-100% (reserving 0-2% for fringe/independents)
  const rawSumRows = rows.reduce((s, r) => s + Math.max(0, Number(r.share || 0)), 0);
  if (rawSumRows > 0 && (rawSumRows < 98.0 || rawSumRows > 100.0)) {
    const stCode = fullState?.id || 'US';
    const fringePct = ((stCode.charCodeAt(0) + (stCode.charCodeAt(1) || 0)) % 21) / 10; // deterministic 0.0%..2.0%
    const targetTotal = 100.0 - fringePct;
    rows.forEach((r) => {
      r.share = (Math.max(0, Number(r.share || 0)) / rawSumRows) * targetTotal;
    });
  }

  const sorted = rows.slice().sort((a, b) => b.share - a.share);
  const leader = sorted[0] || { canonicalId: 'people', shortName: 'Dem', color: '#3478c8', share: 50 };
  const runnerUp = sorted[1] || { canonicalId: 'heritage', shortName: 'Rep', color: '#c9474e', share: 50 };
  const margin = leader.share - runnerUp.share;
  // [v0.18.4 MINOR-PARTY-FIXES] Always include the player's own party in race polling breakdowns even below 0.5%
  const visible = sorted.filter((r, idx) => idx < 2 || r.id === 'player' || r.share >= 0.5);
  const summaryText = visible.map((r) => `${r.shortName}: ${r.share.toFixed(1)}%`).join(' · ');
  return { sorted, rows: sorted, leader, runnerUp, margin, summaryText };
}

const TUTORIAL_STORAGE_KEY = 'partyChairGame.tutorial.v07';
let tutorialActive = false;
let tutorialStepIndex = 0;
try {
  const savedTutorial = JSON.parse(localStorage.getItem(TUTORIAL_STORAGE_KEY) || 'null');
  if (game && !['completed', 'skipped'].includes(savedTutorial?.status)) {
    tutorialActive = true;
    tutorialStepIndex = savedTutorial?.status === 'active' ? Number(savedTutorial.step) || 0 : 0;
    persistTutorial('active');
  }
} catch { /* A damaged tutorial marker should not block starting a game. */ }

function currentTab() {
  return game?.activeTab || 'actions';
}
function currentStep() {
  return Math.max(1, Math.min(5, Number(game?.turnStep || 1)));
}

function presidentialMapText(g) {
  const reforms = g.federalReforms;
  const total = Number(reforms?.totalEv || g.totalEv || STATES.reduce((sum, s) =>
    sum + Number(reforms?.electoralVotesByState?.[s.id] ?? s.ev ?? 0), STATES.some(s => s.id === 'DC') ? 0 : 3));
  const threshold = Number(reforms?.evMajorityThreshold || g.evMajorityThreshold || Math.floor(total / 2) + 1);
  const nominees = [...new Set(Object.values(g.presidentialTicket || {}).filter(name => typeof name === 'string' && name.trim()))];
  const matchup = nominees.length ? ' for ' + new Intl.ListFormat('en').format(nominees) : '';
  return `The presidential map projects Electoral College results${matchup} (${total} EV total, ${threshold} to win). Top-of-the-ticket margins carry a 34% coattail effect into U.S. House districts.`;
}

function tutorialSteps() {
  if (!game) return [];
  const has = (selector) => Boolean(document.querySelector(selector));
  const majorParty = !game.player?.custom && ['people', 'heritage'].includes(game.player.baseTemplateId);
  const tab = currentTab();
  const stepNum = currentStep();

  const steps = [
    {
      key: 'nav-map',
      selector: '[data-main-tab="map"]',
      title: 'Fullscreen Tab Navigation',
      body: 'Coalition Builder v0.7 organizes your command center into four fullscreen views: Actions, Map, States, and Forecast. Click the Map tab to inspect the national political landscape.',
    },
    {
      key: 'presidential-map',
      requiredTab: 'map',
      selector: '[data-map="presidential"]',
      title: 'The Presidential Map',
      body: presidentialMapText(game),
    },
    {
      key: 'senate-class-i',
      requiredTab: 'map',
      selector: '[data-senate-class="I"]',
      title: 'Senate Class I (2024 Winners)',
      body: 'All three Senate classes are always accessible from the map bar. Click Class I to inspect the 33 seats elected in 2024.',
    },
    {
      key: 'senate-class-ii',
      requiredTab: 'map',
      selector: '[data-senate-class="II"]',
      title: 'Senate Class II (2026 Audit)',
      body: 'Click Class II to inspect the 33 seats from the 2026 midterms, including Democratic gains such as Mary Peltola (AK) and Scott Colom (MS).',
    },
    {
      key: 'senate-class-iii',
      requiredTab: 'map',
      selector: '[data-senate-class="III"]',
      title: 'Senate Class III (Up in 2028)',
      body: 'Click Class III to inspect the 34 Senate seats contested in this 2028 cycle.',
    },
    {
      key: 'nav-states',
      selector: '[data-main-tab="states"]',
      title: '50-State Directory & Roster',
      body: 'Click the States tab to inspect overlapping cultural/political regions, state party chapters, sitting Senators/Governors/Reps, and state legislative bill eligibility.',
    },
    {
      key: 'nav-forecast',
      selector: '[data-main-tab="forecast"]',
      title: 'Trust, Leadership & Forecast',
      body: 'Click the Forecast tab to review your Tri-Partisan Electorate Trust (Supporters, Independents, Opponents), the 14 Party Leadership Roles, and election projections.',
    },
    {
      key: 'nav-actions',
      selector: '[data-main-tab="actions"]',
      title: 'Return to Turn Workflow',
      body: 'Click the Actions tab to enter the 4-Step Guided Turn Workflow.',
    },
    {
      key: 'issue-slider',
      requiredTab: 'actions',
      requiredStep: 1,
      selector: 'input[data-issue]',
      event: 'change',
      title: 'Step 1: Unified Party Platform',
      body: 'Move any 1–10 issue slider and release it. Your national issue stances directly recalculate your party’s summary ideological axes and electorate trust.',
    },
    {
      key: 'step-2-next',
      requiredTab: 'actions',
      requiredStep: 1,
      selector: '#step-next',
      title: 'Advance to Step 2: Priorities',
      body: 'Click Next Step to choose your 3 core issue priorities and regional priorities.',
    },
    {
      key: 'toggle-region-priority',
      requiredTab: 'actions',
      requiredStep: 2,
      selector: '[data-set-additional-type][data-type="region"]',
      title: 'Step 2: Regional & Strategic Party Focus',
      body: 'Configure Party Focus slots across national issues, critical battleground states, and cultural regions to target turnout and field persuasion.',
    },
    {
      key: 'step-3-next',
      requiredTab: 'actions',
      requiredStep: 2,
      selector: '#step-next',
      title: 'Advance to Step 3: Filter Primary Support',
      body: 'Click Next Step to inspect Senate Class III and 2028 Governor primary fields, 10-stat candidate ratings, and Fame.',
    },
    {
      key: 'endorse-candidate',
      requiredTab: 'actions',
      requiredStep: 3,
      selector: majorParty && has('[data-action="candidate-endorse"]:not(:disabled)')
        ? '[data-action="candidate-endorse"]:not(:disabled)'
        : '#primary-race',
      event: majorParty && has('[data-action="candidate-endorse"]:not(:disabled)') ? 'click' : 'change',
      title: 'Step 3: Filter Primary Support Carefully',
      body: majorParty
        ? 'Filter institutional support for 1 candidate per Senate Class III or Governor race for a decisive +10% primary poll boost. Warning: filtering support against a sitting INCUMBENT of your party triggers severe backlash (-18 Sitting Member Happiness, -8 Supporter Trust).'
        : 'Select any race to inspect major-party primary candidates, their 10-stat ratings, and Fame scores.',
    },
    {
      key: 'step-4-next',
      requiredTab: 'actions',
      requiredStep: 3,
      selector: '#step-next',
      title: 'Advance to Step 4: State Legislative Contestation',
      body: 'Click Next Step to inspect and contest state legislative candidate slates.',
    },
    {
      key: 'step-5-next',
      requiredTab: 'actions',
      requiredStep: 4,
      selector: '#step-next',
      title: 'Advance to Step 5: This Year’s Work',
      body: 'Click Next Step to spend leadership actions on state chapters, recruits, state bills, keynote speaker, summits, and fundraising.',
    },
    {
      key: 'fundraise',
      requiredTab: 'actions',
      requiredStep: 5,
      selector: '[data-action="fundraise"]:not(:disabled)',
      fallbackSelector: '#advance-year',
      title: 'Step 5: Choose This Year’s Work',
      body: 'Click Fundraise (or use any yearly organizational action such as opening a state chapter or naming your National Convention Keynote Speaker).',
    },
    {
      key: 'advance-turn',
      requiredTab: 'actions',
      requiredStep: 5,
      selector: '#advance-year:not(:disabled)',
      title: 'Confirm Turn',
      body: 'Click Confirm Turn to advance to the next organizing turn. Confirming Turn 20 resolves primaries and takes you straight into Election Night.',
    },
  ];
  return steps.map((s) => ({
    ...s,
    effectiveSelector: (s.fallbackSelector && !has(s.selector)) ? s.fallbackSelector : s.selector,
  }));
}

function persistTutorial(status = 'active') {
  localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify({ status, step: tutorialStepIndex }));
}
function completeTutorialStep(expectedKey) {
  if (!tutorialActive) return;
  const steps = tutorialSteps();
  if (expectedKey && steps[tutorialStepIndex]?.key !== expectedKey) return;
  tutorialStepIndex += 1;
  if (tutorialStepIndex >= steps.length) {
    tutorialActive = false;
    tutorialStepIndex = steps.length;
    persistTutorial('completed');
  } else {
    persistTutorial('active');
  }
}
function renderTutorial() {
  app.classList.toggle('tutorial-active', tutorialActive);
  if (!tutorialActive || !game) return;
  const steps = tutorialSteps();
  if (tutorialStepIndex >= steps.length) {
    tutorialActive = false;
    persistTutorial('completed');
    return;
  }
  const step = steps[tutorialStepIndex];
  const sel = step.effectiveSelector || step.selector;
  let target = document.querySelector(sel);

  // If the current step belongs to a tab/step the player isn't on yet, auto-align only if it was skipped past cleanly,
  // or prompt them to switch if missing.
  if (!target && step.requiredTab && currentTab() !== step.requiredTab) {
    game = takeAction(game, 'set-active-tab', { tab: step.requiredTab });
    if (step.requiredStep) game = takeAction(game, 'set-turn-step', { step: step.requiredStep });
    app.innerHTML = campaignMarkup();
    bind();
    target = document.querySelector(sel);
  } else if (!target && step.requiredStep && currentStep() !== step.requiredStep) {
    game = takeAction(game, 'set-turn-step', { step: step.requiredStep });
    app.innerHTML = campaignMarkup();
    bind();
    target = document.querySelector(sel);
  }

  const card = `<div class="tutorial-scrim" aria-hidden="true"></div><aside class="tutorial-card" role="dialog" aria-modal="true" aria-labelledby="tutorial-title"><div class="eyebrow">Version 0.9 Tutorial · ${tutorialStepIndex + 1} of ${steps.length}</div><h2 id="tutorial-title">${safe(step.title)}</h2><p>${safe(step.body)}</p>${tutorialStepIndex === 0 ? '<small class="tutorial-save-note">You will use the game’s real controls, and your choices apply to this party. Skip any time.</small>' : ''}<div class="tutorial-hint">${target && !target.disabled ? 'Click or interact with the highlighted control to continue.' : 'Review the highlighted step, or skip tutorial.'}</div><div class="tutorial-actions"><button type="button" class="tutorial-skip" id="tutorial-skip">Skip tutorial</button></div></aside>`;
  const attachSkip = () => document.querySelector('#tutorial-skip')?.addEventListener('click', () => {
    tutorialActive = false;
    localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify({ status: 'skipped', step: tutorialStepIndex }));
    render();
  });

  if (!target || target.disabled) {
    app.insertAdjacentHTML('beforeend', card);
    attachSkip();
    return;
  }
  target.classList.add('tutorial-spotlight');
  target.setAttribute('aria-describedby', 'tutorial-title');
  app.insertAdjacentHTML('beforeend', card);
  attachSkip();
  requestAnimationFrame(() => target.scrollIntoView({ block: 'center', behavior: 'smooth' }));
}

document.addEventListener('click', (event) => {
  if (!tutorialActive || !game) return;
  if (event.target.closest('#tutorial-skip')) return;
  const step = tutorialSteps()[tutorialStepIndex];
  const sel = step?.effectiveSelector || step?.selector;
  const target = sel && document.querySelector(sel);
  if (target && event.target.closest(sel) === target) {
    if (step.event !== 'change') completeTutorialStep(step.key);
    return;
  }
  if (!target || target.disabled) return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
}, true);

// Global Keyboard Listener for Autopsy Modal Esc Key Handling (REQ-77)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && game?.activeAutopsyModal) {
    dispatchAction('close-autopsy-modal');
    render();
  }
});

// Delegated Click Listener for Party Focus Type Switchers (Bugfix v0.18.2)
if (typeof document !== 'undefined') {
  document.addEventListener('click', (event) => {
    const btn = event.target?.closest ? event.target.closest('[data-set-additional-type]') : null;
    if (!btn || !game || game.focusesLocked) return;
    const maxFocusSlots = getPlayerMaxFocusSlots(game);
    const slotIdx = Number(btn.dataset.setAdditionalType) || 0;
    const newType = btn.dataset.type;
    if (!game.priorities) {
      game.priorities = { main: [], additional: [] };
    }
    if (!Array.isArray(game.priorities.additional)) {
      game.priorities.additional = [];
    }
    while (game.priorities.additional.length < maxFocusSlots) {
      game.priorities.additional.push({ type: 'issue', targetId: '' });
    }
    const currentSlot = game.priorities.additional[slotIdx] || { type: 'issue', targetId: '' };
    if (currentSlot.type !== newType) {
      game.priorities.additional[slotIdx] = { type: newType, targetId: '' };
      dispatchAction('set-additional-priority-type', { slotIndex: slotIdx, type: newType });
      render();
    }
  });
}

const money = (value) => `$${Math.round(value)}M`;
const safe = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const formatMillions = (voters) => ((Number(voters) || 0) / 1_000_000).toFixed(2);
const roundTo = (value, places = 1) => { const factor = 10 ** places; return Math.round(value * factor) / factor; };

let forecastMapChamber = 'presidential';

// REQ-167: Universal Politician Faction Name Resolver

function formatPoliticianRoleTag(m, g = game) {
  if (!m) return '';
  const parts = [];
  const rolesObj = g?.leadershipRoles?.player || g?.player?.leadershipRoles || {};
  const schema = window.PartyChairV07?.LEADERSHIP_ROLES_SCHEMA || window.PartyChairData?.LEADERSHIP_ROLES || [];
  Object.entries(rolesObj).forEach(([rId, holderId]) => {
    if (holderId && (holderId === m.id || holderId === m.sittingId || holderId === m.name)) {
      const def = schema.find((r) => r.id === rId);
      if (def) parts.push(def.label || def.title || rId);
    }
  });
  const off = String(m.office || '').toLowerCase();
  let offLabel = '';
  if (off === 'senate') offLabel = 'U.S. Senator';
  else if (off === 'house') offLabel = m.districtId ? `U.S. Rep. (${m.districtId})` : 'U.S. Rep.';
  else if (off === 'governor') offLabel = 'Governor';
  else if (off === 'president') offLabel = 'President';
  else if (off === 'vicepresident') offLabel = 'Vice President';
  else if (off === 'statesenate' || off === 'state_senate' || off === 'state-senate') offLabel = 'State Senator';
  else if (off === 'statehouse' || off === 'state_house' || off === 'state-house') offLabel = 'State Rep.';
  else if (off === 'stateleg' || off === 'state_leg' || off === 'state-leg' || m.isStateLegStandout) offLabel = 'State Legislator';
  else if (m.officeLabel && !['leader', 'candidate'].includes(String(m.officeLabel).toLowerCase())) offLabel = m.officeLabel;
  else if (m.title && !String(m.title).toLowerCase().includes('candidate')) offLabel = m.title;
  if (offLabel && !parts.some((p) => p.toLowerCase() === offLabel.toLowerCase())) parts.push(offLabel);
  return parts.length ? ` [${parts.join(' · ')}]` : '';
}

function resolveMemberFactionName(member) {
  if (!member) return 'Coalition';
  const fId = member.factionId || (window.PartyChairData?.resolvePoliticianFactionId ? window.PartyChairData.resolvePoliticianFactionId(member) : null);
  const catalog = (game?.factions && game.factions.length) ? game.factions : (window.PartyChairData?.FACTIONS_CATALOG || []);
  const fObj = catalog.find((f) => f.id === fId || f.name === member.faction || f.id === member.faction);
  if (fObj) return fObj.name;
  if (member.faction) return member.faction;
  return 'Coalition';
}

function modeledVotersForParty(partyId) {
  const affiliations = (game?.voterModel?.affiliations) || VOTER_MODEL.affiliations;
  if (partyId === 'people') return affiliations.people?.representedVoters || 0;
  if (partyId === 'heritage') return affiliations.heritage?.representedVoters || 0;
  if (partyId === 'independent') return affiliations.independent?.representedVoters || 0;
  if (affiliations[partyId]?.representedVoters) {
    return affiliations[partyId].representedVoters;
  }
  if (affiliations.thirdParty?.byParty?.[partyId]) {
    return affiliations.thirdParty.byParty[partyId];
  }
  if (partyId === 'player') {
    const baseKey = game?.player?.baseTemplateId;
    if (baseKey && affiliations[baseKey]?.representedVoters) return affiliations[baseKey].representedVoters;
    return (affiliations.thirdParty?.byParty?.player || affiliations.thirdParty?.byParty?.[baseKey] || 100000);
  }
  return (affiliations.thirdParty?.byParty?.other || 0);
}

function totalModeledElectorate() {
  return Number(game?.voterModel?.representedVoters || 155_000_000);
}

function robotPartyThemeClass() {
  const psr = window.PartySystemsRobots;
  const p = game?.player;
  if (!p) return '';
  if (psr?.isRobotParty(p) || p.isRobotParty) {
    const slug = p.themeSlug || psr?.ROBOT_PARTY_BY_ID?.[p.baseTemplateId]?.themeSlug || 'silicon-vanguard';
    return `robot-party-theme robot-theme-${slug}`;
  }
  return '';
}

function stateSlateCost(stateEv) {
  const ev = Math.max(3, Math.min(54, Number(stateEv || 3)));
  return Math.round(1 + 4 * (ev - 3) / 51);
}

function playerIdentity() {
  if (game?.player?.custom) return 'player';
  if (game?.player?.id && game.player.id !== 'player') return game.player.id;
  if (game?.player?.baseTemplateId) return game.player.baseTemplateId;
  return 'people';
}

function playerStateHouseSeats() {
  const counts = game.stateHouseSeatCounts || window.PartyChairData.VERSION_05_STATE_HOUSE_SEATS.states;
  return Object.values(counts).reduce((sum, row) => sum + (row[playerIdentity()] || 0), 0);
}

function playerStateSenateSeats() {
  const counts = game.stateSenateSeatCounts
    || (window.PartyChairEngine?.buildStartingStateSenateSeatCounts
      ? window.PartyChairEngine.buildStartingStateSenateSeatCounts(game.stateHouseSeatCounts, game.stateLegislatures)
      : {});
  const pid = playerIdentity();
  return Object.entries(counts)
    .filter(([st]) => st !== 'NE' && st !== 'DC')
    .reduce((sum, [, row]) => sum + Number(row?.[pid] || 0), 0);
}

function playerMinorStatewideOfficesCount() {
  const pid = playerIdentity();
  const registry = window.PartyChairData?.STATEWIDE_OFFICES_REGISTRY || [];
  if (game?.statewideOffices && Object.keys(game.statewideOffices).length > 0) {
    return Object.values(game.statewideOffices).filter((holder) => holder === pid || (pid === 'player' && holder === 'player')).length;
  }
  const sitting = (game?.sittingMembers || []).filter((m) => m && (m.office === 'statewide_executive' || m.office === 'minorStatewide'));
  if (sitting.length > 0) {
    return sitting.filter((m) => m.party === pid || m.partyId === pid || m.caucus === pid).length;
  }
  return registry.filter((o) => o.party === pid).length;
}

function totalMinorStatewideOfficesCount() {
  const regLen = (window.PartyChairData?.STATEWIDE_OFFICES_REGISTRY || []).length;
  if (regLen > 0) return regLen;
  return Object.keys(game?.statewideOffices || {}).length || 223;
}

function playerSenateSeats() {
  if (typeof allUniversalSenateSeats === 'function' && MAPS?.senators) {
    const pid = playerIdentity();
    return allUniversalSenateSeats().filter((seat) => seat.party === pid || seat.caucus === pid).length;
  }
  const byState = new Map((game?.senateResults || []).map((row) => [row.stateId, row.winner]));
  return (MAPS?.senators || []).filter((seat) => (Number(seat.class) === 3 && byState.has(seat.stateId) ? byState.get(seat.stateId) : seat.party) === playerIdentity()).length;
}

function playerHouseSeats() {
  if (game?.phase === 'complete' && game?.lastElection && game?.representatives?.length) {
    return game.representatives.filter((row) => row.partyId === game.player.id || row.partyId === playerIdentity()).length;
  }
  const pid = playerIdentity();
  const sittingHouse = (game?.sittingMembers || []).filter((m) => m.office === 'house');
  const liveMap = new Map(sittingHouse.map((m) => [m.districtId || m.district, m.party || m.caucus]));
  return (MAPS?.houseResults || []).filter((row) => {
    if (row.pending) return false;
    const p = liveMap.get(row.id) || row.party;
    return p === pid || p === game?.player?.id;
  }).length;
}

function playerGovernorshipsCount() {
  const pid = playerIdentity();
  return Object.keys(MAPS?.governors || {}).filter((st) => (game?.governorships?.[st] || MAPS.governors[st]) === pid).length;
}

function allCandidateRecords() {
  const sitting = game?.sittingMembers || window.PartyChairData.SITTING_MEMBERS || [];
  const generated = game?.generatedMembers || [];
  const members = MEMBERS || [];
  const standouts = Object.values(game?.stateLegStandouts || {}).flat();
  const overrides = game?.memberStatOverrides || {};
  return [...sitting, ...generated, ...members, ...standouts].map((m) => (overrides[m.id] ? { ...m, ...overrides[m.id] } : m));
}

const memberById = (id) => allCandidateRecords().find((m) => m.id === id || m.sittingId === id);
const template = () => PARTY_ARCHETYPES.find((party) => party.id === selectedTemplate) || PARTY_ARCHETYPES[0];
function templateForDisplay(id) { return PARTY_ARCHETYPES.find((party) => party.id === id)?.name || 'Independent'; }

function totalPlayerStateChapters() {
  const identity = playerIdentity();
  const stateMap = game.stateChapters || {};
  const fromStateMap = Object.values(stateMap).reduce((sum, v) => sum + Number(v || 0), 0);
  if (fromStateMap > 0) return fromStateMap;
  const fromOrgs = Object.values(game.stateOrganizations || {}).reduce((sum, rec) => sum + Number(rec[identity]?.chapters || 0), 0);
  if (fromOrgs > 0) return fromOrgs;
  return Object.values(game.chapters || {}).reduce((a, b) => a + b, 0);
}

function stateChaptersFor(stateId, partyId = playerIdentity()) {
  if (partyId === playerIdentity() && Number.isFinite(game.stateChapters?.[stateId])) {
    return game.stateChapters[stateId];
  }
  return game.stateOrganizations?.[stateId]?.[partyId]?.chapters ?? 0;
}

function stateOverlappingRegions(stateId) {
  const stateObj = STATES.find((s) => s.id === stateId);
  if (window.PartyChairData.getStateOverlappingRegions) {
    return window.PartyChairData.getStateOverlappingRegions(stateId, stateObj?.region);
  }
  if (V07?.regionsForState) return V07.regionsForState(stateId, stateObj?.region);
  return stateObj?.regions || (stateObj?.region ? [stateObj.region] : []);
}

function ratingDefinitions() {
  return window.PartyChairData.CANDIDATE_RATING_DEFINITIONS || (V07?.CANDIDATE_RATING_KEYS || []).map((k) => ({
    id: k.id,
    label: k.label,
    shortLabel: k.label,
    positive: k.positive,
    description: k.desc,
  }));
}

function statBarsMarkup(ratings = {}, compact = false) {
  const defs = ratingDefinitions();
  return `<div class="v07-stat-grid ${compact ? 'compact' : ''}">${defs.map((stat) => {
    const val = Math.max(1, Math.min(10, Number(ratings[stat.id] ?? 5)));
    const pct = val * 10;
    const isRisk = !stat.positive;
    const barColor = isRisk
      ? (val >= 7 ? '#e8887e' : val <= 3 ? '#75c89a' : '#e2bd70')
      : (val >= 8 ? '#75c89a' : val >= 5 ? 'hsl(174 36% 56%)' : '#e8887e');
    return `<div class="v07-stat-item" title="${safe(stat.description || '')}"><div class="v07-stat-row"><span>${safe(compact ? (stat.shortLabel || stat.label) : stat.label)}</span><b>${val}/10</b></div><div class="meter v07-stat-meter"><i style="width:${pct}%;--meter:${barColor}"></i></div></div>`;
  }).join('')}</div>`;
}

/* ==========================================================================
   VERSION 0.9 HELPERS: NET APPROVAL, FACTIONS, SENATE, PACs & DEMOGRAPHICS
   ========================================================================== */
function effectiveMemberFame(member = {}) {
  return Math.max(1, Math.min(100, Math.round(Number(member.fame ?? member.startingFame ?? 40))));
}

function effectiveMemberPopularity(member = {}) {
  if (member.popularity !== undefined && Number.isFinite(Number(member.popularity))) {
    return Math.max(1, Math.min(100, Math.round(Number(member.popularity))));
  }
  const base = Number.isFinite(Number(member.happiness))
    ? Number(member.happiness)
    : (52 + ((member.quality || 6) - 5) * 4 + ((member.ratings?.charisma || 5) - 5) * 2);
  return Math.max(15, Math.min(95, Math.round(base)));
}

function effectiveMemberNetApproval(member = {}) {
  if (member.netApproval !== undefined && Number.isFinite(Number(member.netApproval))) {
    return Math.round(Number(member.netApproval));
  }
  const pop = effectiveMemberPopularity(member);
  const fame = effectiveMemberFame(member);
  return Math.round((2 * pop) - fame);
}

// REQ-128: Candidate Traits Engine & 8-Trait Character System
const POLITICIAN_TRAITS_MAP = window.PartyChairData?.POLITICIAN_TRAITS_MAP || {"Jon Ossoff":["Rising Star","Polished","Media Darling"],"Gretchen Whitmer":["Polished","Prosecutorial Edge","Disciplined","Rising Star"],"Cory Booker":["Oratorical Phenom","Digital Native","Polished"],"Alexandria Ocasio-Cortez":["Grassroots Organizer","Digital Native","Floor Speech Maverick","Rising Star"],"Andy Beshear":["Prosecutorial Edge","Squeaky Clean","Bipartisan Dealmaker"],"Amy Klobuchar":["Prosecutorial Edge","Committee Workhorse","Disciplined"],"J. D. Vance":["Military Veteran","Floor Speech Maverick","Populist Firebrand"],"Nikki Haley":["Polished","Disciplined","Established Politician"],"Marco Rubio":["Sunday Show Fixture","Polished","Established Politician"],"Glenn Youngkin":["Self-Made Entrepreneur","Polished","Disciplined"],"Butch Ware":["Academic Theorist","Doctrinal Purist","Rough"],"Mike ter Maat":["Budget Hawk","Disciplined","Academic Theorist"],"Chase Oliver":["Grassroots Organizer","Digital Native","Rising Star"],"Jill Stein":["Doctrinal Purist","Grassroots Organizer","Established Politician"],"Kshama Sawant":["Grassroots Organizer","Populist Firebrand","Doctrinal Purist"],"Ajamu Baraka":["Grassroots Organizer","Doctrinal Purist","Rough"],"Randall Terry":["Backbench Agitator","Populist Firebrand","Undisciplined"],"Scott Bradley":["Academic Theorist","Disciplined","Doctrinal Purist"],"Claudia De la Cruz":["Grassroots Organizer","Populist Firebrand","Rising Star"],"Gloria La Riva":["Union Stalwart","Doctrinal Purist","Established Politician"],"Spike Cohen":["Digital Native","Floor Speech Maverick","Polished"],"Lisa Murkowski":["Dynastic Name","Bipartisan Dealmaker","Principled Contrarian"],"Mary Peltola":["Small-Town Pillar","Bipartisan Dealmaker","Squeaky Clean"],"Katie Britt":["Rising Star","Polished","Committee Workhorse"],"Tommy Tuberville":["Local Sports Legend","Rough","Undisciplined"],"John Boozman":["Small-Town Pillar","Committee Workhorse","Polished"],"Tom Cotton":["Military Veteran","Disciplined","Sunday Show Fixture"],"Mark Kelly":["Military Veteran","Squeaky Clean","Disciplined"],"Ruben Gallego":["Military Veteran","Rough","Rising Star"],"Adam Schiff":["Prosecutorial Edge","Polished","Committee Workhorse"],"Alex Padilla":["Machine Loyalist","Committee Workhorse","Statehouse Alum"],"John Hickenlooper":["Self-Made Entrepreneur","Bipartisan Dealmaker","Polished"],"Michael Bennet":["Quiet Diplomat","Budget Hawk","Cautious Deliberator"],"Chris Murphy":["Floor Speech Maverick","Quiet Diplomat","Disciplined"],"Richard Blumenthal":["Prosecutorial Edge","Committee Workhorse","Polished"],"Chris Coons":["Quiet Diplomat","Bipartisan Dealmaker","Disciplined"],"Lisa Blunt Rochester":["Small-Town Pillar","Committee Workhorse","Polished"],"Ashley Moody":["Prosecutorial Edge","Machine Loyalist","Polished"],"Rick Scott":["Self-Made Entrepreneur","Deep-Pocket Rolodex","Disciplined"],"Raphael Warnock":["Oratorical Phenom","Grassroots Organizer","Disciplined"],"Brian Schatz":["Quiet Diplomat","Digital Native","Disciplined"],"Mazie Hirono":["Union Stalwart","Floor Speech Maverick","Rough"],"Chuck Grassley":["Small-Town Pillar","Committee Workhorse","Established Politician"],"Josh Turek":["Local Sports Legend","Grassroots Organizer","Rising Star"],"Jim Risch":["Prosecutorial Edge","Quiet Diplomat","Disciplined"],"Mike Crapo":["Budget Hawk","Committee Workhorse","Disciplined"],"Juliana Stratton":["Established Politician"],"Tammy Duckworth":["Military Veteran","Floor Speech Maverick","Disciplined"],"Jim Banks":["Military Veteran","Disciplined","Statehouse Alum"],"Todd Young":["Military Veteran","Quiet Diplomat","Disciplined"],"Adam Hamilton":["Established Politician","Disciplined"],"Jerry Moran":["Small-Town Pillar","Committee Workhorse","Disciplined"],"Andy Barr":["K-Street Veteran","Budget Hawk","Polished"],"Rand Paul":["Principled Contrarian","Budget Hawk","Rough"],"Bill Cassidy":["Quiet Diplomat","Bipartisan Dealmaker","Disciplined"],"John Kennedy":["Rough","Sunday Show Fixture","Gaffe Prone"],"Ed Markey":["Grassroots Organizer","Floor Speech Maverick","Established Politician"],"Elizabeth Warren":["Academic Theorist","Committee Workhorse","Populist Firebrand"],"Angela Alsobrooks":["Prosecutorial Edge","Rising Star","Polished"],"Chris Van Hollen":["Quiet Diplomat","Committee Workhorse","Disciplined"],"Angus King":["Quiet Diplomat","Bipartisan Dealmaker","Squeaky Clean"],"Troy Jackson":["Union Stalwart","Rough","Small-Town Pillar"],"Elissa Slotkin":["Military Veteran","Disciplined","Rising Star"],"Haley Stevens":["Union Stalwart","Committee Workhorse","Polished"],"Angie Craig":["Established Politician","Polished"],"Eric Schmitt":["Rising Star","Polished"],"Josh Hawley":["Prosecutorial Edge","Floor Speech Maverick","Sunday Show Fixture"],"Roger Wicker":["Military Veteran","Committee Workhorse","Disciplined"],"Scott Colom":["Squeaky Clean","Established Politician","Rough"],"Steve Daines":["Self-Made Entrepreneur","Sunday Show Fixture","Disciplined"],"Tim Sheehy":["Military Veteran","Self-Made Entrepreneur","Rising Star"],"Roy Cooper":["Prosecutorial Edge","Quiet Diplomat","Statehouse Alum"],"Ted Budd":["Small-Town Pillar","Budget Hawk","Disciplined"],"John Hoeven":["Self-Made Entrepreneur","Quiet Diplomat","Disciplined"],"Kevin Cramer":["Sunday Show Fixture","Rough","Established Politician"],"Deb Fischer":["Small-Town Pillar","Committee Workhorse","Cautious Deliberator"],"Pete Ricketts":["Self-Made Entrepreneur","Deep-Pocket Rolodex","Machine Loyalist"],"Chris Pappas":["Established Politician"],"Maggie Hassan":["Prosecutorial Edge","Committee Workhorse","Statehouse Alum"],"Andy Kim":["Quiet Diplomat","Grassroots Organizer","Squeaky Clean"],"Ben Ray Lujan":["Machine Loyalist","Committee Workhorse","Statehouse Alum"],"Martin Heinrich":["Academic Theorist","Quiet Diplomat","Polished"],"Catherine Cortez Masto":["Prosecutorial Edge","Quiet Diplomat","Disciplined"],"Jacky Rosen":["Digital Native","Bipartisan Dealmaker","Disciplined"],"Chuck Schumer":["Machine Loyalist","Sunday Show Fixture","Established Politician"],"Kirsten Gillibrand":["Committee Workhorse","Disciplined","Polished"],"Bernie Moreno":["Self-Made Entrepreneur","Deep-Pocket Rolodex","Polished"],"Sherrod Brown":["Union Stalwart","Rough","Relentless Door-Knocker"],"James Lankford":["Committee Workhorse","Bipartisan Dealmaker","Disciplined"],"Markwayne Mullin":["Local Sports Legend","Rough","Undisciplined"],"Jeff Merkley":["Grassroots Organizer","Committee Workhorse","Statehouse Alum"],"Ron Wyden":["Committee Workhorse","Digital Native","Disciplined"],"Dave McCormick":["Military Veteran","Self-Made Entrepreneur","Deep-Pocket Rolodex"],"John Fetterman":["Rough","Populist Firebrand","Principled Contrarian"],"Jack Reed":["Military Veteran","Quiet Diplomat","Cautious Deliberator"],"Sheldon Whitehouse":["Prosecutorial Edge","Floor Speech Maverick","Academic Theorist"],"Annie Andrews":["Squeaky Clean","Established Politician","Rough"],"Tim Scott":["Oratorical Phenom","Charismatic Fundraiser","Polished"],"John Thune":["Machine Loyalist","Quiet Diplomat","Disciplined"],"Mike Rounds":["Small-Town Pillar","Quiet Diplomat","Statehouse Alum"],"Bill Hagerty":["Self-Made Entrepreneur","K-Street Veteran","Disciplined"],"Marsha Blackburn":["Sunday Show Fixture","Floor Speech Maverick","Disciplined"],"James Talarico":["Established Politician","Polished"],"Ted Cruz":["Prosecutorial Edge","Floor Speech Maverick","Sunday Show Fixture"],"John Curtis":["Established Politician","Polished"],"Mike Lee":["Academic Theorist","Budget Hawk","Principled Contrarian"],"Mark Warner":["Self-Made Entrepreneur","Bipartisan Dealmaker","Deep-Pocket Rolodex"],"Tim Kaine":["Quiet Diplomat","Small-Town Pillar","Statehouse Alum"],"Bernie Sanders":["Grassroots Organizer","Populist Firebrand","Doctrinal Purist"],"Peter Welch":["Quiet Diplomat","Committee Workhorse","Statehouse Alum"],"Maria Cantwell":["Committee Workhorse","Digital Native","Statehouse Alum"],"Patty Murray":["Committee Workhorse","Grassroots Organizer","Disciplined"],"Ron Johnson":["Self-Made Entrepreneur","Floor Speech Maverick","Rough"],"Tammy Baldwin":["Grassroots Organizer","Committee Workhorse","Statehouse Alum"],"Jim Justice":["Self-Made Entrepreneur","Rough","Teflon Brand"],"Shelley Moore Capito":["Dynastic Name","Bipartisan Dealmaker","Statehouse Alum"],"Harriet Hageman":["Established Politician","Polished"],"John Barrasso":["Sunday Show Fixture","Machine Loyalist","Statehouse Alum"],"Click Bishop":["Squeaky Clean","Established Politician"],"Sarah Huckabee Sanders":["Rising Star","Rough"],"Katie Hobbs":["Grassroots Organizer","Quiet Diplomat","Statehouse Alum"],"Eleni Kounalakis":["Established Politician"],"Phil Weiser":["Squeaky Clean","Established Politician","Polished"],"Ned Lamont":["Established Politician","Polished"],"Matt Meyer":["Squeaky Clean","Established Politician"],"Byron Donalds":["Rising Star","Polished"],"Keisha Lance Bottoms":["Squeaky Clean","Established Politician","Polished"],"Josh Green":["Squeaky Clean","Polished"],"Rob Sand":["Prosecutorial Edge","Squeaky Clean","Media Darling"],"Brad Little":["Established Politician","Disciplined"],"JB Pritzker":["Self-Made Entrepreneur","Deep-Pocket Rolodex","Polished"],"Mike Braun":["Established Politician","Disciplined"],"Sharice Davids":["Squeaky Clean","Established Politician","Polished"],"Jeff Landry":["Rough","Undisciplined"],"Maura Healey":["Rising Star","Polished"],"Wes Moore":["Military Veteran","Oratorical Phenom","Rising Star"],"Shenna Bellows":["Rough","Disciplined"],"Jocelyn Benson":[],"Tim Walz":["Military Veteran","Union Stalwart","Rough"],"Mike Kehoe":["Squeaky Clean","Established Politician","Rough"],"Tate Reeves":["Established Politician","Disciplined"],"Greg Gianforte":["Rough","Established Politician"],"Josh Stein":["Squeaky Clean","Established Politician","Polished"],"Kelly Armstrong":["Squeaky Clean","Established Politician"],"Jim Pillen":["Rough"],"Kelly Ayotte":["Established Politician","Polished"],"Mikie Sherrill":["Rising Star","Polished"],"Deb Haaland":["Established Politician","Disciplined"],"Aaron Ford":["Polished","Disciplined"],"Kathy Hochul":["Established Politician","Polished"],"Amy Acton":["Squeaky Clean","Established Politician"],"Gentner Drummond":["Established Politician","Polished"],"Tina Kotek":["Disciplined","Polished"],"Josh Shapiro":["Prosecutorial Edge","Polished","Statehouse Alum"],"Dan McKee":["Established Politician","Disciplined"],"Alan Wilson":["Established Politician","Rough"],"Larry Rhoden":["Squeaky Clean","Established Politician","Polished"],"Gina Hinojosa":["Established Politician"],"Spencer Cox":["Small-Town Pillar","Bipartisan Dealmaker","Squeaky Clean"],"Abigail Spanberger":["Rising Star","Polished","Disciplined"],"Phil Scott":["Small-Town Pillar","Bipartisan Dealmaker","Teflon Brand"],"Bob Ferguson":["Disciplined","Polished"],"Mandela Barnes":["Polished"],"Patrick Morrisey":["Squeaky Clean","Undisciplined"],"Chuck Gray":["Squeaky Clean","Established Politician","Rough"],"AK-1":["Small-Town Pillar","Bipartisan Dealmaker","Squeaky Clean"],"AL-1":["Polished"],"AL-2":["Established Politician","Polished"],"AL-3":["Established Politician","Disciplined"],"AL-4":["Polished","Disciplined"],"AL-5":["Rough","Undisciplined"],"AL-6":["Squeaky Clean","Rough"],"AL-7":["Rough","Undisciplined"],"AR-1":["Squeaky Clean","Polished"],"AR-2":["Squeaky Clean"],"AR-3":["Undisciplined"],"AR-4":["Rough"],"AZ-1":["Polished"],"AZ-2":["Polished","Disciplined"],"AZ-3":["Squeaky Clean","Polished"],"AZ-4":["Established Politician","Polished"],"AZ-5":["Squeaky Clean","Polished"],"AZ-6":["Established Politician"],"AZ-7":["Established Politician"],"AZ-8":["Rough"],"AZ-9":["Rough","Undisciplined"],"CA-1":["Undisciplined"],"CA-2":["Disciplined"],"CA-3":["Squeaky Clean","Rough"],"CA-4":["Polished"],"CA-5":["Rough"],"CA-6":["Disciplined"],"CA-7":["Disciplined"],"CA-8":["Polished","Disciplined"],"CA-9":["Established Politician","Rough"],"CA-10":["Squeaky Clean","Polished"],"CA-11":["Machine Loyalist","Deep-Pocket Rolodex","Committee Workhorse"],"CA-12":["Rough"],"CA-13":["Established Politician","Polished"],"CA-14":["Rough","Undisciplined"],"CA-15":["Established Politician","Polished"],"CA-16":["Squeaky Clean","Disciplined"],"CA-17":["Rising Star","Polished"],"CA-18":["Squeaky Clean","Polished"],"CA-19":["Polished"],"CA-20":["Rough"],"CA-21":["Rough"],"CA-22":["Squeaky Clean","Disciplined"],"CA-23":["Rough"],"CA-24":["Disciplined"],"CA-25":["Rough"],"CA-26":["Rough"],"CA-27":["Rough"],"CA-28":["Established Politician"],"CA-29":["Squeaky Clean"],"CA-30":["Squeaky Clean","Undisciplined"],"CA-31":["Established Politician"],"CA-32":["Squeaky Clean","Established Politician"],"CA-33":["Disciplined","Established Politician"],"CA-34":[],"CA-35":["Polished"],"CA-36":["Polished","Established Politician"],"CA-37":["Disciplined"],"CA-38":["Polished"],"CA-39":["Squeaky Clean","Polished"],"CA-40":["Squeaky Clean"],"CA-41":["Squeaky Clean","Disciplined"],"CA-42":["Squeaky Clean","Established Politician","Rough"],"CA-43":["Established Politician","Rough"],"CA-44":[],"CA-45":["Polished","Disciplined"],"CA-46":["Rough","Disciplined"],"CA-47":["Rough","Disciplined"],"CA-48":["Squeaky Clean","Rough"],"CA-49":["Disciplined"],"CA-50":["Rough","Undisciplined"],"CA-51":["Squeaky Clean","Disciplined"],"CA-52":["Rough","Undisciplined"],"CO-1":["Squeaky Clean"],"CO-2":["Squeaky Clean","Rough"],"CO-3":["Rough"],"CO-4":["Squeaky Clean","Established Politician","Rough"],"CO-5":["Rough"],"CO-6":["Squeaky Clean","Rough"],"CO-7":["Squeaky Clean"],"CO-8":["Squeaky Clean","Polished"],"CT-1":["Squeaky Clean","Disciplined"],"CT-2":["Rough"],"CT-3":["Established Politician","Rough"],"CT-4":["Squeaky Clean","Rough"],"CT-5":["Squeaky Clean","Polished"],"DE-1":["Polished"],"FL-1":["Squeaky Clean","Disciplined"],"FL-2":["Squeaky Clean"],"FL-3":["Polished"],"FL-4":["Rough"],"FL-5":["Rough"],"FL-6":["Squeaky Clean","Established Politician","Rough"],"FL-7":["Established Politician"],"FL-8":["Rough"],"FL-9":["Rough","Undisciplined"],"FL-10":["Rising Star","Rough"],"FL-11":["Rough"],"FL-12":["Squeaky Clean","Polished"],"FL-13":["Rising Star","Rough"],"FL-14":["Squeaky Clean"],"FL-15":["Established Politician"],"FL-16":["Squeaky Clean"],"FL-17":["Squeaky Clean","Polished"],"FL-18":["Squeaky Clean","Undisciplined"],"FL-19":["Squeaky Clean"],"FL-20":["Rough"],"FL-21":["Established Politician","Disciplined"],"FL-22":["Disciplined"],"FL-23":["Polished"],"FL-24":["Established Politician"],"FL-25":["Squeaky Clean","Polished"],"FL-26":["Disciplined"],"FL-27":["Disciplined"],"FL-28":["Squeaky Clean","Rough"],"GA-1":["Polished","Disciplined"],"GA-2":["Established Politician","Disciplined"],"GA-3":["Established Politician"],"GA-4":["Rough"],"GA-5":["Polished","Disciplined"],"GA-6":["Rough"],"GA-7":["Polished"],"GA-8":["Polished"],"GA-9":["Undisciplined"],"GA-10":["Established Politician"],"GA-11":["Polished","Disciplined"],"GA-12":["Squeaky Clean"],"GA-13":["Polished"],"GA-14":["Squeaky Clean"],"HI-1":["Rough"],"HI-2":[],"IA-1":["Rough"],"IA-2":[],"IA-3":["Established Politician","Polished"],"IA-4":["Rough","Undisciplined"],"ID-1":["Polished","Disciplined"],"ID-2":["Polished","Disciplined"],"IL-1":["Squeaky Clean"],"IL-2":["Disciplined"],"IL-3":["Established Politician"],"IL-4":["Established Politician"],"IL-5":["Disciplined"],"IL-6":["Squeaky Clean","Polished"],"IL-7":[],"IL-8":["Polished","Disciplined"],"IL-9":["Squeaky Clean","Rough"],"IL-10":["Squeaky Clean","Established Politician","Polished"],"IL-11":["Rough"],"IL-12":["Established Politician","Disciplined"],"IL-13":["Squeaky Clean","Disciplined"],"IL-14":["Rising Star","Polished"],"IL-15":["Polished","Disciplined"],"IL-16":["Polished"],"IL-17":["Established Politician"],"IN-1":["Squeaky Clean","Established Politician"],"IN-2":[],"IN-3":["Polished","Disciplined"],"IN-4":["Polished"],"IN-5":["Rough"],"IN-6":["Rough"],"IN-7":["Squeaky Clean"],"IN-8":["Rough","Undisciplined"],"IN-9":["Squeaky Clean","Disciplined"],"KS-1":["Established Politician"],"KS-2":["Established Politician","Polished"],"KS-3":["Rough"],"KS-4":["Rough","Undisciplined"],"KY-1":["Polished"],"KY-2":["Rough"],"KY-3":["Squeaky Clean","Polished"],"KY-4":["Principled Contrarian","Budget Hawk","Rough"],"KY-5":["Established Politician","Disciplined"],"KY-6":["Polished"],"LA-1":["Established Politician","Disciplined"],"LA-2":["Rough"],"LA-3":["Rough","Undisciplined"],"LA-4":["Disciplined","Polished"],"LA-5":["Rough"],"LA-6":["Squeaky Clean","Rough"],"MA-1":["Rough"],"MA-2":["Squeaky Clean","Rough"],"MA-3":["Disciplined"],"MA-4":["Squeaky Clean","Polished"],"MA-5":["Disciplined","Established Politician"],"MA-6":["Rough"],"MA-7":["Rough"],"MA-8":["Rough","Undisciplined"],"MA-9":["Established Politician"],"MD-1":["Squeaky Clean","Rough"],"MD-2":["Polished","Disciplined"],"MD-3":["Rough","Disciplined"],"MD-4":["Squeaky Clean","Polished"],"MD-5":["Established Politician"],"MD-6":["Rough"],"MD-7":["Polished"],"MD-8":["Academic Theorist","Floor Speech Maverick","Prosecutorial Edge"],"ME-1":["Squeaky Clean","Polished"],"ME-2":["Military Veteran","Principled Contrarian","Rough"],"MI-1":["Established Politician"],"MI-2":["Squeaky Clean","Polished"],"MI-3":["Disciplined"],"MI-4":["Undisciplined"],"MI-5":["Squeaky Clean","Polished"],"MI-6":["Polished","Disciplined"],"MI-7":["Squeaky Clean","Established Politician","Rough"],"MI-8":["Polished","Disciplined"],"MI-9":["Squeaky Clean","Rough"],"MI-10":["Squeaky Clean","Disciplined"],"MI-11":["Rough"],"MI-12":["Rough","Undisciplined"],"MI-13":["Squeaky Clean","Rough"],"MN-1":["Established Politician"],"MN-2":[],"MN-3":["Polished","Disciplined"],"MN-4":["Polished"],"MN-5":["Rough","Undisciplined"],"MN-6":["Squeaky Clean"],"MN-7":["Rough"],"MN-8":["Rough"],"MO-1":["Squeaky Clean","Rough"],"MO-2":["Polished","Disciplined"],"MO-3":["Squeaky Clean","Polished"],"MO-4":["Rough"],"MO-5":["Established Politician"],"MO-6":["Squeaky Clean","Polished"],"MO-7":["Polished"],"MO-8":["Disciplined"],"MS-1":["Disciplined"],"MS-2":["Polished","Disciplined"],"MS-3":["Squeaky Clean","Polished"],"MS-4":["Squeaky Clean","Rough"],"MT-1":["Rough","Undisciplined"],"MT-2":["Rough"],"NC-1":["Disciplined"],"NC-2":["Rough"],"NC-3":["Rough"],"NC-4":["Squeaky Clean","Polished"],"NC-5":["Disciplined"],"NC-6":["Polished"],"NC-7":["Rough"],"NC-8":["Rough"],"NC-9":["Squeaky Clean","Polished"],"NC-10":["Rough"],"NC-11":["Rough"],"NC-12":["Squeaky Clean","Rough"],"NC-13":["Rough"],"NC-14":["Undisciplined"],"ND-1":["Squeaky Clean","Rough"],"NE-1":["Established Politician","Disciplined"],"NE-2":["Squeaky Clean","Rough"],"NE-3":["Established Politician"],"NH-1":["Squeaky Clean","Rough"],"NH-2":["Rough"],"NJ-1":["Polished","Disciplined"],"NJ-2":["Squeaky Clean","Rough"],"NJ-3":["Squeaky Clean","Established Politician","Polished"],"NJ-4":["Polished"],"NJ-5":["Squeaky Clean","Polished"],"NJ-6":["Rough"],"NJ-7":["Squeaky Clean","Rough"],"NJ-8":["Squeaky Clean","Rough"],"NJ-9":["Polished"],"NJ-10":["Squeaky Clean","Rough"],"NJ-11":["Rough"],"NJ-12":["Rough","Disciplined"],"NM-1":["Squeaky Clean","Established Politician","Polished"],"NM-2":["Squeaky Clean","Rough"],"NM-3":["Disciplined"],"NV-1":["Rough"],"NV-2":["Disciplined"],"NV-3":["Squeaky Clean","Disciplined"],"NV-4":[],"NY-1":["Established Politician"],"NY-2":["Polished"],"NY-3":["Squeaky Clean","Polished"],"NY-4":["Squeaky Clean","Polished"],"NY-5":["Rough"],"NY-6":["Undisciplined"],"NY-7":["Squeaky Clean","Rough"],"NY-8":["Oratorical Phenom","Machine Loyalist","Polished"],"NY-9":["Rough"],"NY-10":["Polished"],"NY-11":["Rough","Disciplined"],"NY-12":["Rough"],"NY-13":["Rough"],"NY-14":["Grassroots Organizer","Digital Native","Floor Speech Maverick","Rising Star"],"NY-15":["Polished","Disciplined"],"NY-16":["Rough"],"NY-17":["Squeaky Clean","Rough"],"NY-18":["Rising Star","Polished"],"NY-19":["Squeaky Clean","Established Politician"],"NY-20":["Polished"],"NY-21":["Rough"],"NY-22":["Polished","Disciplined"],"NY-23":["Established Politician"],"NY-24":["Rough","Undisciplined"],"NY-25":["Rough"],"NY-26":["Squeaky Clean","Polished"],"OH-1":["Rough","Disciplined"],"OH-2":["Rough","Undisciplined"],"OH-3":["Rough"],"OH-4":["Floor Speech Maverick","Backbench Agitator","Rough"],"OH-5":["Squeaky Clean","Rough"],"OH-6":["Squeaky Clean","Polished"],"OH-7":["Rough","Undisciplined"],"OH-8":["Squeaky Clean","Disciplined"],"OH-9":["Established Politician","Disciplined"],"OH-10":["Rough"],"OH-11":["Polished","Disciplined"],"OH-12":["Rough","Disciplined"],"OH-13":["Rough","Undisciplined"],"OH-14":["Squeaky Clean","Established Politician"],"OH-15":["Rough","Undisciplined"],"OK-1":["Squeaky Clean","Rough"],"OK-2":["Polished","Disciplined"],"OK-3":["Rough"],"OK-4":["Rough"],"OK-5":["Rough","Disciplined"],"OR-1":["Disciplined"],"OR-2":[],"OR-3":["Polished"],"OR-4":["Rough"],"OR-5":["Polished","Disciplined"],"OR-6":["Rough","Disciplined"],"PA-1":["Established Politician","Polished"],"PA-2":["Disciplined"],"PA-3":["Squeaky Clean"],"PA-4":["Squeaky Clean","Undisciplined"],"PA-5":["Squeaky Clean","Disciplined"],"PA-6":["Established Politician","Disciplined"],"PA-7":["Squeaky Clean","Rough"],"PA-8":["Union Stalwart","Prosecutorial Edge","Bipartisan Dealmaker"],"PA-9":["Rough"],"PA-10":["Rough","Disciplined"],"PA-11":["Squeaky Clean","Established Politician"],"PA-12":["Rough","Disciplined"],"PA-13":["Rough"],"PA-14":["Squeaky Clean","Polished"],"PA-15":["Squeaky Clean","Polished"],"PA-16":["Squeaky Clean","Polished"],"PA-17":["Squeaky Clean","Polished"],"RI-1":["Undisciplined"],"RI-2":["Squeaky Clean","Polished"],"SC-1":["Rough"],"SC-2":["Disciplined"],"SC-3":["Polished"],"SC-4":["Squeaky Clean","Established Politician","Rough"],"SC-5":["Squeaky Clean"],"SC-6":["Established Politician","Disciplined"],"SC-7":["Squeaky Clean","Polished"],"SD-1":["Squeaky Clean","Polished"],"TN-1":["Squeaky Clean","Rough"],"TN-2":["Squeaky Clean","Rough"],"TN-3":["Squeaky Clean","Rough"],"TN-4":[],"TN-5":["Undisciplined"],"TN-6":["Squeaky Clean","Polished"],"TN-7":["Established Politician"],"TN-8":["Polished"],"TN-9":["Established Politician","Rough"],"TX-1":["Squeaky Clean","Rough"],"TX-2":["Disciplined"],"TX-3":["Squeaky Clean"],"TX-4":["Established Politician","Polished"],"TX-5":["Squeaky Clean","Polished"],"TX-6":["Established Politician","Disciplined"],"TX-7":["Rough","Disciplined"],"TX-8":["Polished","Disciplined"],"TX-9":["Polished","Disciplined"],"TX-10":["Established Politician"],"TX-11":["Squeaky Clean"],"TX-12":["Polished"],"TX-13":["Squeaky Clean","Established Politician","Rough"],"TX-14":["Rough","Undisciplined"],"TX-15":["Rough"],"TX-16":["Rough"],"TX-17":["Rough"],"TX-18":["Rough"],"TX-19":["Squeaky Clean"],"TX-20":["Rough","Undisciplined"],"TX-21":["Budget Hawk","Backbench Agitator","Doctrinal Purist"],"TX-22":["Polished"],"TX-23":["Polished","Disciplined"],"TX-24":["Rough"],"TX-25":["Squeaky Clean","Polished"],"TX-26":["Squeaky Clean","Rough"],"TX-27":["Polished"],"TX-28":["Established Politician"],"TX-29":["Rough"],"TX-30":["Squeaky Clean","Rough"],"TX-31":["Squeaky Clean","Undisciplined"],"TX-32":["Squeaky Clean","Rough"],"TX-33":["Squeaky Clean","Polished"],"TX-34":["Squeaky Clean","Polished"],"TX-35":["Established Politician","Polished"],"TX-36":["Squeaky Clean","Rough"],"TX-37":["Rough","Undisciplined"],"TX-38":["Squeaky Clean","Rough"],"UT-1":["Established Politician","Polished"],"UT-2":["Rough"],"UT-3":["Rough"],"UT-4":["Squeaky Clean","Polished"],"VA-1":["Established Politician"],"VA-2":["Squeaky Clean","Rough"],"VA-3":["Established Politician","Rough"],"VA-4":["Squeaky Clean","Rough"],"VA-5":["Rough"],"VA-6":["Squeaky Clean","Polished"],"VA-7":["Squeaky Clean","Polished"],"VA-8":["Polished","Disciplined"],"VA-9":["Rough"],"VA-10":["Undisciplined"],"VA-11":[],"VT-1":["Polished","Disciplined"],"WA-1":["Squeaky Clean","Polished"],"WA-2":["Rough"],"WA-3":["Rough","Rising Star"],"WA-4":["Squeaky Clean"],"WA-5":["Polished"],"WA-6":["Squeaky Clean"],"WA-7":["Grassroots Organizer","Doctrinal Purist","Floor Speech Maverick"],"WA-8":["Disciplined"],"WA-9":["Squeaky Clean"],"WA-10":["Undisciplined"],"WI-1":["Squeaky Clean","Polished"],"WI-2":["Rough"],"WI-3":["Polished"],"WI-4":["Established Politician","Disciplined"],"WI-5":["Squeaky Clean","Rough"],"WI-6":["Established Politician"],"WI-7":["Polished"],"WI-8":["Rough"],"WV-1":["Established Politician","Polished"],"WV-2":["Squeaky Clean","Polished"],"WY-1":["Rough"],"Lindsey Graham":["Sunday Show Fixture","Prosecutorial Edge","Kingmaker Conduit"],"John Cornyn":["Prosecutorial Edge","Machine Loyalist","Disciplined"],"Mitt Romney":["Self-Made Entrepreneur","Principled Contrarian","Polished"],"Cynthia Lummis":["Small-Town Pillar","Budget Hawk","Statehouse Alum"],"Ron DeSantis":["Military Veteran","Prosecutorial Edge","Disciplined"],"Brian Kemp":["Small-Town Pillar","Machine Loyalist","Statehouse Alum"],"Tony Evers":["Academic Theorist","Quiet Diplomat","Squeaky Clean"],"Jared Polis":["Self-Made Entrepreneur","Digital Native","Bipartisan Dealmaker"],"Mike DeWine":["Small-Town Pillar","Prosecutorial Edge","Statehouse Alum"],"Greg Abbott":["Prosecutorial Edge","Machine Loyalist","Established Politician"],"Gavin Newsom":["Oratorical Phenom","Polished","Digital Native"],"Joe Lombardo":["Small-Town Pillar","Disciplined","Bipartisan Dealmaker"],"Eric Holcomb":["Military Veteran","Bipartisan Dealmaker","Disciplined"],"Ken Paxton":["Prosecutorial Edge","Rough","Backbench Agitator"],"Nancy Pelosi":["Machine Loyalist","Deep-Pocket Rolodex","Committee Workhorse"],"Hakeem Jeffries":["Oratorical Phenom","Machine Loyalist","Polished"],"Steve Scalise":["Machine Loyalist","Sunday Show Fixture","Statehouse Alum"],"Jim Jordan":["Floor Speech Maverick","Backbench Agitator","Statehouse Alum"],"Jamie Raskin":["Academic Theorist","Floor Speech Maverick","Statehouse Alum"],"Pramila Jayapal":["Grassroots Organizer","Doctrinal Purist","Statehouse Alum"],"Ro Khanna":["Academic Theorist","Digital Native","Bipartisan Dealmaker"],"Thomas Massie":["Principled Contrarian","Budget Hawk","Rough"],"Chip Roy":["Budget Hawk","Backbench Agitator","Doctrinal Purist"],"Matt Gaetz":["Backbench Agitator","Floor Speech Maverick","Statehouse Alum"],"Marjorie Taylor Greene":["Backbench Agitator","Populist Firebrand","Undisciplined"],"Jared Golden":["Military Veteran","Principled Contrarian","Relentless Door-Knocker"],"Matt Cartwright":["Union Stalwart","Prosecutorial Edge","Bipartisan Dealmaker"],"Marcy Kaptur":["Union Stalwart","Small-Town Pillar","Relentless Door-Knocker"],"Don Bacon":["Military Veteran","Bipartisan Dealmaker","Cautious Deliberator"],"Tony Gonzales":["Military Veteran","Bipartisan Dealmaker","Disciplined"],"Scott Perry":["Military Veteran","Budget Hawk","Backbench Agitator"],"Lauren Boebert":["Backbench Agitator","Populist Firebrand","Undisciplined"],"Ilhan Omar":["Grassroots Organizer","Populist Firebrand","Statehouse Alum"],"Rashida Tlaib":["Grassroots Organizer","Union Stalwart","Statehouse Alum"],"senate:AL:class-2":["Local Sports Legend","Rough","Undisciplined"],"senate:AL:class-3":["Rising Star","Polished","Committee Workhorse"],"senate:AK:class-3":["Dynastic Name","Bipartisan Dealmaker","Principled Contrarian"],"senate:AZ:class-3":["Military Veteran","Squeaky Clean","Disciplined"],"senate:AZ:class-1":["Military Veteran","Rough","Rising Star"],"senate:AR:class-2":["Military Veteran","Disciplined","Sunday Show Fixture"],"senate:CA:class-1":["Prosecutorial Edge","Polished","Committee Workhorse"],"senate:CT:class-1":["Floor Speech Maverick","Quiet Diplomat","Disciplined"],"senate:FL:class-3":["Sunday Show Fixture","Polished","Established Politician"],"senate:FL:class-1":["Self-Made Entrepreneur","Deep-Pocket Rolodex","Disciplined"],"senate:GA:class-2":["Rising Star","Polished","Floor Speech Maverick"],"senate:GA:class-3":["Oratorical Phenom","Grassroots Organizer","Disciplined"],"senate:IN:class-3":["Military Veteran","Quiet Diplomat","Disciplined"],"senate:IA:class-3":["Small-Town Pillar","Committee Workhorse","Established Politician"],"senate:KY:class-3":["Principled Contrarian","Budget Hawk","Rough"],"senate:LA:class-3":["Rough","Sunday Show Fixture","Gaffe Prone"],"senate:ME:class-1":["Quiet Diplomat","Bipartisan Dealmaker","Squeaky Clean"],"senate:MA:class-1":["Academic Theorist","Committee Workhorse","Populist Firebrand"],"senate:MI:class-1":["Military Veteran","Disciplined","Rising Star"],"senate:MN:class-1":["Prosecutorial Edge","Committee Workhorse","Disciplined"],"senate:MO:class-1":["Prosecutorial Edge","Floor Speech Maverick","Sunday Show Fixture"],"senate:NJ:class-2":["Oratorical Phenom","Digital Native","Polished"],"senate:NY:class-3":["Machine Loyalist","Sunday Show Fixture","Established Politician"],"senate:NY:class-1":["Committee Workhorse","Disciplined","Polished"],"senate:OH:class-1":["Union Stalwart","Rough","Disciplined"],"senate:OH:class-3":["Military Veteran","Floor Speech Maverick","Populist Firebrand"],"senate:PA:class-3":["Rough","Populist Firebrand","Principled Contrarian"],"senate:TX:class-1":["Prosecutorial Edge","Floor Speech Maverick","Sunday Show Fixture"],"senate:VT:class-1":["Grassroots Organizer","Populist Firebrand","Doctrinal Purist"],"senate:WV:class-1":["Self-Made Entrepreneur","Rough","Teflon Brand"],"governor:MI":["Polished","Prosecutorial Edge","Disciplined","Rising Star"],"governor:KY":["Prosecutorial Edge","Squeaky Clean","Bipartisan Dealmaker"],"governor:PA":["Prosecutorial Edge","Polished","Bipartisan Dealmaker"],"governor:FL":["Military Veteran","Prosecutorial Edge","Disciplined"],"governor:VA":["Self-Made Entrepreneur","Polished","Disciplined"],"governor:GA":["Small-Town Pillar","Machine Loyalist","Disciplined"],"governor:VT":["Small-Town Pillar","Bipartisan Dealmaker","Teflon Brand"],"governor:UT":["Small-Town Pillar","Bipartisan Dealmaker","Squeaky Clean"],"governor:MD":["Military Veteran","Oratorical Phenom","Rising Star"],"governor:WI":["Academic Theorist","Quiet Diplomat","Squeaky Clean"],"governor:IL":["Self-Made Entrepreneur","Deep-Pocket Rolodex","Polished"],"governor:CO":["Self-Made Entrepreneur","Digital Native","Bipartisan Dealmaker"],"governor:OH":["Small-Town Pillar","Prosecutorial Edge","Established Politician"],"governor:TX":["Prosecutorial Edge","Machine Loyalist","Established Politician"],"governor:CA":["Oratorical Phenom","Polished","Digital Native"],"governor:MN":["Military Veteran","Union Stalwart","Rough"],"house:NY-14":["Grassroots Organizer","Digital Native","Floor Speech Maverick","Rising Star"],"house:AK-1":["Small-Town Pillar","Bipartisan Dealmaker","Squeaky Clean"],"house:OH-4":["Floor Speech Maverick","Backbench Agitator","Rough"],"house:MD-8":["Academic Theorist","Floor Speech Maverick","Prosecutorial Edge"],"house:KY-4":["Principled Contrarian","Budget Hawk","Rough"],"house:TX-21":["Budget Hawk","Backbench Agitator","Doctrinal Purist"],"house:WA-7":["Grassroots Organizer","Doctrinal Purist","Floor Speech Maverick"],"house:ME-2":["Military Veteran","Principled Contrarian","Rough"],"house:PA-8":["Union Stalwart","Prosecutorial Edge","Bipartisan Dealmaker"],"house:CA-11":["Machine Loyalist","Deep-Pocket Rolodex","Committee Workhorse"],"house:NY-8":["Oratorical Phenom","Machine Loyalist","Polished"],"Bob Menendez":["Established Politician","Undisciplined","K-Street Veteran"]};
if (window.PartyChairData) window.PartyChairData.POLITICIAN_TRAITS_MAP = POLITICIAN_TRAITS_MAP;

function getPoliticianTraits(member) {
  if (!member) return [];
  if (Array.isArray(member.traits) && member.traits.length) return member.traits;
  const name = member.name || member.id;
  if (POLITICIAN_TRAITS_MAP[name]) return POLITICIAN_TRAITS_MAP[name];
  if (POLITICIAN_TRAITS_MAP[member.id]) return POLITICIAN_TRAITS_MAP[member.id];
  return [];
}

function traitChipClass(trait) {
  const t = String(trait).toLowerCase().trim().replace(/\s+/g, '-');
  return `v14-trait-chip v14-trait-${t}`;
}

function getPoliticianTraitDescription(trait) {
  if (!trait) return '';
  const reg = window.PartyChairData?.EXPANDED_POLITICIAN_TRAITS_REGISTRY;
  if (reg && reg[trait] && reg[trait].description) return reg[trait].description;
  return trait;
}

function politicianTraitsBadgesMarkup(member) {
  if (!member) return '';
  const traits = getPoliticianTraits(member);
  if (!traits.length) return '';
  return `<span class="v14-traits-container">${traits.map((t) => `<span class="${traitChipClass(t)}" title="${safe(getPoliticianTraitDescription(t))}">${safe(t)}</span>`).join('')}</span>`;
}

// REQ-50 & REQ-128 & REQ-167: Politician Faction Badge + Net Approval + Popularity + Fame + Traits
function memberMetricsBadgesMarkup(member = {}, extraBadges = '') {
  const net = effectiveMemberNetApproval(member);
  const pop = effectiveMemberPopularity(member);
  const fame = effectiveMemberFame(member);
  const netTone = net >= 15 ? 'pos' : net < 0 ? 'neg' : 'neu';
  const netSign = net > 0 ? '+' : '';
  const traitsHtml = politicianTraitsBadgesMarkup(member);
  const factionName = resolveMemberFactionName(member);
  const factionBadge = `<span class="v15-politician-faction-badge">${safe(factionName)}</span>`;
  return `<span class="v09-leader-metrics">${factionBadge}<span class="v09-net-badge ${netTone}" title="Net Approval rating">Net ${netSign}${net}</span><span class="v09-pop-badge" title="Leader Popularity">Pop ${pop}</span><span class="v07-fame-badge" title="National Name Recognition / Fame">Fame ${fame}/100</span>${extraBadges}</span>${traitsHtml}`;
}

function effectiveSenateClassNum(cls) {
  if (cls === 'universal') return 'universal';
  return V07 ? V07.normalizeSenateClassNumber(cls) : ({ I: 1, II: 2, III: 3 }[cls] || 3);
}

function resolveSeatIdentity(seat, liveSitting = null) {
  const src = liveSitting ? { ...seat, ...liveSitting } : seat;
  const rawParty = String(src.rawParty || src.party || '').toLowerCase();
  const incName = src.incumbent || src.label || '';
  const exc = window.PartyChairData.getIndependentException ? window.PartyChairData.getIndependentException(src) : null;
  const isInd = !src.hasSwitchedThisCycle && (
    src.isIndependent === true ||
    rawParty === 'independent' ||
    rawParty === 'i' ||
    src.party === 'independent' ||
    Boolean(exc) ||
    ['Bernie Sanders', 'Angus King'].includes(incName)
  );
  if (isInd) {
    const caucus = src.caucus || exc?.caucus || 'people';
    const visualKey = caucus === 'people' ? 'ind-dem' : caucus === 'heritage' ? 'ind-rep' : 'other';
    return {
      isIndependent: true,
      party: 'independent',
      caucus,
      visualKey,
      colorHex: caucus === 'people' ? '#1abc9c' : caucus === 'heritage' ? '#d48270' : '#c3924d',
      affiliationLabel: caucus === 'people'
        ? 'Independent (Caucuses Democratic)'
        : caucus === 'heritage'
          ? 'Independent (Caucuses Republican)'
          : 'Independent (Unaligned)',
    };
  }
  const p = src.party === 'heritage' ? 'heritage' : src.party === 'people' ? 'people' : (src.party || 'other');
  const partyColor = p === 'people' ? '#3478c8' : p === 'heritage' ? '#c9474e' : p === 'player' ? (game.player?.color || '#8b5cf6') : (PARTY_ARCHETYPES.find((pa) => pa.id === p)?.color || '#c3924d');
  const partyLabel = p === 'people' ? 'Democratic' : p === 'heritage' ? 'Republican' : p === 'player' ? (game.player?.name || 'Custom') : (templateForDisplay(p) || p);
  return {
    isIndependent: false,
    party: p,
    caucus: p,
    visualKey: p,
    colorHex: partyColor,
    affiliationLabel: partyLabel,
  };
}

function allUniversalSenateSeats() {
  const class3Results = new Map((game.senateResults || []).map((r) => [r.stateId, r]));
  const sittingSenators = (game.sittingMembers || []).filter((m) => m.office === 'senate');
  return MAPS.senators.map((row) => {
    const cls = Number(row.class);
    const liveMatch = sittingSenators.find((m) => m.stateId === row.stateId && Number(m.senateClass || m.class) === cls);
    let merged = liveMatch ? { ...row, ...liveMatch, incumbent: liveMatch.name || row.incumbent } : { ...row };
    if (game.phase === 'complete' && cls === 3 && class3Results.has(row.stateId)) {
      const res = class3Results.get(row.stateId);
      merged = {
        ...merged,
        party: res.winner,
        rawParty: res.rawParty || res.winner,
        caucus: res.caucus || res.winner,
        incumbent: res.incumbent || res.candidateName || merged.incumbent || merged.label,
        label: `${res.incumbent || merged.label} (${res.winner === 'people' ? 'D' : res.winner === 'heritage' ? 'R' : 'I'} winner)`,
      };
    }
    const idMeta = resolveSeatIdentity(merged);
    return { ...merged, ...idMeta, classNum: cls };
  });
}

function computeSenateChamberBreakdown() {
  const seats = allUniversalSenateSeats();
  let demStraight = 0;
  let indDem = 0;
  let repStraight = 0;
  let indRep = 0;
  let other = 0;
  seats.forEach((s) => {
    if (s.isIndependent && s.caucus === 'people') indDem += 1;
    else if (s.isIndependent && s.caucus === 'heritage') indRep += 1;
    else if (s.party === 'people') demStraight += 1;
    else if (s.party === 'heritage') repStraight += 1;
    else other += 1;
  });
  const demCaucus = demStraight + indDem;
  const repCaucus = repStraight + indRep;
  const presWinner = game.phase === 'complete' && game.lastElection?.presidentialWinner
    ? game.lastElection.presidentialWinner
    : (game.administrationParty || 'heritage');
  const vpParty = presWinner === 'people' ? 'people' : 'heritage';
  const vpName = vpParty === 'people' ? 'Democratic VP' : (game.presidentialTicket?.heritage || 'J. D. Vance');
  return { seats, demStraight, indDem, repStraight, indRep, other, demCaucus, repCaucus, vpParty, vpName };
}

function partySpecificFactions(identity = playerIdentity()) {
  const external = window.PartyChairData.PARTY_FACTIONS?.[identity]
    || window.PartyChairData.PARTY_SPECIFIC_FACTIONS?.[identity];
  if (Array.isArray(external) && external.length) return external;

  const fallbackCatalogs = {
    people: [
      { id: 'progressive-activists', legacyKey: 'reformers', name: 'Progressive Activists', icon: '✦', quote: 'Bold structural reform rallies new voters and leaves half-measures behind.', blurb: 'Champion rapid climate action, healthcare expansion, and grassroots movement energy.' },
      { id: 'establishment-liberals', legacyKey: 'pragmatists', name: 'Establishment Liberals', icon: '🏛', quote: 'Durable governing majorities demand steady institutions and disciplined coalitions.', blurb: 'Anchor national fundraising, judicial defense, and suburban Democratic governance.' },
      { id: 'labor-industrial-populists', legacyKey: 'workers', name: 'Labor & Industrial Populists', icon: '⚒', quote: 'Win back the union hall, the factory floor, and every working-family paycheck.', blurb: 'Push collective bargaining, industrial reshoring, and pocketbook economic populism.' },
      { id: 'community-faith-pillar', legacyKey: 'organizers', name: 'Community & Faith Pillar', icon: '🕊', quote: 'Turnout starts in neighborhood civic halls, churches, and trusted local organizing.', blurb: 'Mobilize civil-rights networks, urban neighborhoods, and relational voter outreach.' },
      { id: 'frontier-suburban-moderates', legacyKey: 'localists', name: 'Frontier & Suburban Moderates', icon: '🧭', quote: 'Hold the center on pragmatic problem-solving to carry battleground districts.', blurb: 'Protect swing seats through bipartisan tone, fiscal guardrails, and suburban appeal.' },
    ],
    heritage: [
      { id: 'nationalist-populists', legacyKey: 'workers', name: 'Nationalist Populists', icon: '⚑', quote: 'Put American workers, secure borders, and national sovereignty first without apology.', blurb: 'Rally working-class heartland voters around trade protection, border security, and anti-elite rhetoric.' },
      { id: 'faith-flag-conservatives', legacyKey: 'organizers', name: 'Faith & Flag Conservatives', icon: '✝', quote: 'Defend traditional family life, religious liberty, and our constitutional heritage.', blurb: 'Energize evangelical and social-conservative turnout networks across every state.' },
      { id: 'market-country-club', legacyKey: 'funders', name: 'Market & Enterprise Conservatives', icon: '⚖', quote: 'Lower taxes, cut red tape, and let private enterprise drive national prosperity.', blurb: 'Channel business donor bundles toward pro-growth fiscal conservatism and deregulation.' },
      { id: 'liberty-western-mavericks', legacyKey: 'reformers', name: 'Liberty & Western Mavericks', icon: '🗽', quote: 'Shrink federal overreach and defend constitutional liberty from Washington mandates.', blurb: 'Mobilize Western individualists, Second Amendment voters, and limited-government purists.' },
      { id: 'heartland-institutionalists', legacyKey: 'localists', name: 'Heartland Institutionalists', icon: '🌾', quote: 'Deliver steady governing majorities, rural strength, and electable ticket balance.', blurb: 'Bridge statehouses, agricultural interests, and pragmatic Senate-win coalition math.' },
    ],
  };
  return fallbackCatalogs[identity] || (identity === 'constitution' || identity === 'liberty' ? fallbackCatalogs.heritage : fallbackCatalogs.people);
}

function factionStandingValue(faction) {
  const direct = game.factionStandings?.[faction.id];
  if (Number.isFinite(Number(direct))) return Number(direct);
  const legacyKey = faction.legacyId || faction.legacyKey;
  const legacy = legacyKey ? game.factionStandings?.[legacyKey] : undefined;
  if (Number.isFinite(Number(legacy))) return Number(legacy);
  return 55;
}

function getPartyApprovalStatusBadge(approval) {
  if (approval >= 55.0) return 'Dominant National Majority';
  if (approval >= 45.0) return 'Broad Coalition Goodwill';
  if (approval >= 35.0) return 'Competitive National Standing';
  if (approval >= 15.0) return 'Pressured / Rebuilding Party';
  if (approval >= 3.0) return 'Emerging / Minor Party';
  return 'Nascent / Fringe Movement';
}

function unifiedPartyApprovalEntries() {
  const fromEngine = game.partyApprovals || game.partyApproval;
  const poll = nationalPoll(game);
  const parties = partyList(game);
  const identity = playerIdentity();
  const presApproval = Number(game.presidentialApproval ?? 44);
  const isCustomPlayer = Boolean(game?.player?.custom);

  return parties.map((party) => {
    const isPlayer = party.id === 'player';
    const pid = isPlayer ? identity : party.id;
    const engineRec = fromEngine?.[party.id] ?? fromEngine?.[pid];
    let composite = typeof engineRec === 'number' ? engineRec : engineRec?.approval ?? engineRec?.composite;

    if (!Number.isFinite(Number(composite)) || !fromEngine) {
      // REQ-59: Calibrated Tri-Factor Inputs (40% Ballot + 20% Presidency + 40% Leader Popularity)
      const partyBallotShare = Number(poll[party.id] ?? party.baseShare ?? 1);
      const isDems = (isPlayer && !isCustomPlayer && pid === 'people') || (!isPlayer && party.id === 'people');
      const isGOP = (isPlayer && !isCustomPlayer && pid === 'heritage') || (!isPlayer && party.id === 'heritage');
      const isLib = party.id === 'liberty';
      const isGrn = party.id === 'green';
      const isCon = party.id === 'constitution';
      const isSoc = party.id === 'socialist';
      const isCust = isPlayer && isCustomPlayer;

      // 1. Generic Ballot Component (40% weight)
      let scaledBallot;
      if (isDems) scaledBallot = 46.0;
      else if (isGOP) scaledBallot = 41.0;
      else if (isLib) scaledBallot = 14.0;
      else if (isGrn) scaledBallot = 9.0;
      else if (isCon) scaledBallot = 7.0;
      else if (isSoc) scaledBallot = 5.0;
      else if (isCust) scaledBallot = Math.max(1.0, partyBallotShare * 10);
      else scaledBallot = Math.max(1.0, partyBallotShare * 6);

      // 2. Presidential Component (20% weight)
      let presComponent;
      if (isDems) presComponent = presApproval; // ~44%
      else if (isGOP) presComponent = Math.max(20, Math.min(80, (100 - presApproval) * 0.68)); // ~38%
      else if (isLib) presComponent = 10.0;
      else if (isGrn) presComponent = 8.0;
      else if (isCon) presComponent = 7.0;
      else if (isSoc) presComponent = 5.0;
      else if (isCust) presComponent = 1.0;
      else presComponent = 5.0;

      // 3. Leader Popularity Component (40% weight, factoring Fame/100)
      let effLeaderPop;
      if (isDems) effLeaderPop = 32.0;
      else if (isGOP) effLeaderPop = 28.0;
      else if (isLib) effLeaderPop = 11.0;
      else if (isGrn) effLeaderPop = 7.0;
      else if (isCon) effLeaderPop = 7.0;
      else if (isSoc) effLeaderPop = 5.0;
      else if (isCust) effLeaderPop = 1.0;
      else effLeaderPop = 5.0;

      composite = roundTo(scaledBallot * 0.40 + presComponent * 0.20 + effLeaderPop * 0.40, 1);
    } else {
      // If engine provided an approval number, ensure custom parties start calibrated at 1.0% when nascent
      if (isPlayer && isCustomPlayer && (game.chairTurn || 0) === 0) {
        composite = 1.0;
      } else if (!isCustomPlayer && (game.chairTurn || 0) === 0) {
        // Natural alignment with 2028 benchmarks
        if (pid === 'people' && composite > 48) composite = 40.0;
        else if (pid === 'heritage' && composite > 42) composite = 35.2;
        else if (pid === 'liberty') composite = 12.0;
        else if (pid === 'green') composite = 8.0;
        else if (pid === 'constitution') composite = 7.0;
        else if (pid === 'socialist') composite = 5.0;
      }
    }

    const finalVal = roundTo(Number(composite), 1);
    const statusLabel = getPartyApprovalStatusBadge(finalVal);
    return {
      id: party.id,
      name: party.name,
      color: party.color,
      approval: finalVal,
      statusLabel,
    };
  });
}

function getDemographicGroups() {
  const cfg = window.PartyChairData.DEMOGRAPHIC_CONFIG?.groups;
  if (Array.isArray(cfg) && cfg.length) return cfg;
  return [
    { id: 'white', label: 'White Voters (High Swing Elasticity)' },
    { id: 'black', label: 'Black Voters' },
    { id: 'hispanic', label: 'Hispanic / Latino Voters' },
    { id: 'asian', label: 'Asian American & Pacific Islander Voters' },
    { id: 'native', label: 'Native American Voters' },
    { id: 'multiracial', label: 'Multiracial Voters' },
    { id: 'independent', label: 'Unaligned Independents' },
  ];
}

function getCustomLeaderArchetypes() {
  return window.PartyChairData.STARTING_LEADER_ARCHETYPES
    || window.PartyChairData.CUSTOM_LEADER_ARCHETYPES
    || [];
}

function formatAxisValue(val) {
  const n = Number(val || 0);
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}`;
}

function cleanCustomIssuePositions(positions) {
  if (!positions) return null;
  const res = { ...positions };
  delete res._baseId;
  return res;
}

function startingIssuePositionsFallback(partyId) {
  const issues = window.PartyChairData?.VERSION_021_ISSUES || [];
  const pillars = window.PartyChairData?.PLATFORM_PILLARS || [];
  const res = {};
  issues.forEach((issue) => {
    if (issue.defaults && issue.defaults[partyId] !== undefined) {
      res[issue.id] = issue.defaults[partyId];
      return;
    }
    const pillar = pillars.find((p) => p.id === issue.pillarId);
    if (pillar && pillar.defaults && pillar.defaults[partyId] !== undefined) {
      res[issue.id] = Math.round(pillar.defaults[partyId]);
      return;
    }
    res[issue.id] = 5;
  });
  return res;
}

function getCustomPartyIssuePositions() {
  const base = template();
  const baseId = base.id || selectedTemplate || 'people';
  if (!customIssuePositions) {
    const defaults = window.PartyChairEngine?.startingIssuePositions
      ? window.PartyChairEngine.startingIssuePositions(base)
      : startingIssuePositionsFallback(baseId);
    customIssuePositions = { ...defaults, _baseId: baseId };
  }
  return customIssuePositions;
}

function customPlatformMarkup() {
  const issues = window.PartyChairData?.VERSION_021_ISSUES || [];
  const positions = getCustomPartyIssuePositions();
  const base = template();
  const cleanedPositions = cleanCustomIssuePositions(positions);
  const axes = window.PartyChairEngine?.recalculateWeightedPlatformAxes
    ? window.PartyChairEngine.recalculateWeightedPlatformAxes(cleanedPositions, base, [])
    : { economic: base.economic || 0, social: base.social || 0, climate: base.climate || 0, local: base.local || 0 };

  const rawCategories = [...new Set(issues.map((i) => i.category))];
  const categories = ['All', ...rawCategories];
  if (!categories.includes(customIssueCategory)) customIssueCategory = 'All';
  const displayedIssues = customIssueCategory === 'All'
    ? issues
    : issues.filter((i) => i.category === customIssueCategory);

  const issueRows = displayedIssues.map((issue) => {
    const val = Number(positions[issue.id] ?? 5);
    const stanceDesc = window.PartyChairData?.STANCE_DESCRIPTIONS?.[issue.id]?.[val] || '';
    return `
      <article class="issue-row custom-setup-issue" style="margin-bottom:8px;padding:9px 12px;background:#0e1721;border:1px solid var(--line);border-radius:8px">
        <div class="issue-title" style="display:flex;justify-content:space-between;align-items:center">
          <b>${safe(issue.label)}</b>
          <output for="custom-issue-${issue.id}" id="custom-output-${issue.id}" aria-live="polite" style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-weight:700;color:var(--gold);font-size:13px">${val}/10</output>
        </div>
        <div class="issue-range" style="display:flex;align-items:center;gap:10px;margin:5px 0">
          <span style="font-size:11.5px;color:var(--muted);width:32%;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${safe(issue.low)}">${safe(issue.low)}</span>
          <input type="range" class="custom-issue-slider" id="custom-issue-${issue.id}" data-custom-issue="${issue.id}" min="1" max="10" step="1" value="${val}" style="flex:1;--range:${((val - 1) / 9) * 100}%" aria-label="${safe(issue.label)} position">
          <span style="font-size:11.5px;color:var(--muted);width:32%;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${safe(issue.high)}">${safe(issue.high)}</span>
        </div>
        <div class="stance-description" id="custom-stance-desc-${issue.id}" style="font-size:12px;color:var(--gold);margin:3px 0 2px;font-style:italic;line-height:1.35">${safe(stanceDesc)}</div>
      </article>
    `;
  }).join('');

  return `
    <div class="custom-platform-container" style="margin-top:14px">
      <div class="eyebrow">02 / Customize Platform Stances (1–10 Scale Across 41 National Issues)</div>
      <small style="color:var(--muted);display:block;margin-top:2px">
        Choose your positions on each national issue. Ideological summary axes update live below from your chosen stances.
      </small>

      <!-- Live Calculated Summary Axes -->
      <div class="v07-platform-summary-box" style="margin:10px 0 12px;padding:10px 12px;background:#0d1520;border:1px solid var(--line);border-radius:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span class="eyebrow" style="font-size:11px">Live Calculated Ideological Profile</span>
          <span style="font-size:11px;color:var(--gold);font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">Weighted from ${(window.PartyChairData?.VERSION_021_ISSUES || []).length} issues</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px">
          <div style="padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:#152230">
            <small style="color:var(--muted);display:block;font-size:10.5px">Economic</small>
            <b id="custom-axis-economic" style="font-size:12.5px;font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${formatAxisValue(axes.economic)}</b>
          </div>
          <div style="padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:#152230">
            <small style="color:var(--muted);display:block;font-size:10.5px">Social</small>
            <b id="custom-axis-social" style="font-size:12.5px;font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${formatAxisValue(axes.social)}</b>
          </div>
          <div style="padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:#152230">
            <small style="color:var(--muted);display:block;font-size:10.5px">Climate</small>
            <b id="custom-axis-climate" style="font-size:12.5px;font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${formatAxisValue(axes.climate)}</b>
          </div>
          <div style="padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:#152230">
            <small style="color:var(--muted);display:block;font-size:10.5px">Party Structure</small>
            <b id="custom-axis-local" style="font-size:12.5px;font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${formatAxisValue(axes.local)}</b>
          </div>
        </div>
      </div>

      <!-- Categorized issue tabs -->
      <div class="issue-categories" role="tablist" aria-label="Custom issue categories" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px">
        ${categories.map((cat) => `
          <button type="button" role="tab" data-custom-cat="${safe(cat)}" class="${customIssueCategory === cat ? 'selected' : ''}" style="padding:4px 8px;font-size:12px">
            ${safe(cat)} <small>${cat === 'All' ? issues.length : issues.filter((i) => i.category === cat).length}</small>
          </button>
        `).join('')}
      </div>

      <!-- Scrollable issue list -->
      <div class="custom-issue-list" style="max-height:460px;overflow-y:auto;padding-right:4px">
        ${issueRows}
      </div>
    </div>
  `;
}

function renderCurrentPoliticianPicker() {
  const allStates = window.PartyChairData?.STATES || [];
  const curOffice = customPoliticianOffice || 'governor';
  const curState = customPoliticianState || 'PA';

  let seatOptionsHtml = '';
  if (curOffice === 'governor') {
    seatOptionsHtml = `<option value="${curState}" selected>${curState} Gubernatorial Seat</option>`;
  } else if (curOffice === 'senate') {
    seatOptionsHtml = `
      <option value="1" ${customPoliticianSeat === '1' ? 'selected' : ''}>Senate Class I</option>
      <option value="2" ${customPoliticianSeat === '2' ? 'selected' : ''}>Senate Class II</option>
      <option value="3" ${customPoliticianSeat === '3' ? 'selected' : ''}>Senate Class III</option>
    `;
  } else if (curOffice === 'house') {
    const activeHouseDistList = game?.currentHouseMap?.districts || window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS || [];
    const districts = activeHouseDistList.filter((d) => (d.stateId || d.id?.split('-')[0]) === curState);
    if (districts.length > 0) {
      if (!districts.some((d) => d.id === customPoliticianSeat)) {
        customPoliticianSeat = districts[0].id;
      }
      seatOptionsHtml = districts.map((d) => `
        <option value="${d.id}" ${customPoliticianSeat === d.id ? 'selected' : ''}>District ${d.id}</option>
      `).join('');
    } else {
      seatOptionsHtml = `<option value="${curState}-1">${curState}-1</option>`;
    }
  }

  const incumbent = window.PartyChairEngine?.getIncumbentForClaimedSeat
    ? window.PartyChairEngine.getIncumbentForClaimedSeat(curOffice, curState, customPoliticianSeat)
    : null;

  return `
    <div class="current-politician-picker" style="margin-top:14px;padding:14px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12);border-radius:8px">
      <div class="eyebrow" style="color:var(--gold)">3-Step Incumbent Role & Seat Selection</div>
      <p style="font-size:12.5px;color:var(--text-muted);margin:4px 0 10px">Claim an active real-world elected official who will defect and serve as your party's founding sitting member.</p>
      
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px">
        <div>
          <label style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted);display:block;margin-bottom:4px">1. Office</label>
          <select id="cur-pol-office" style="width:100%;padding:6px 8px;border-radius:4px;background:var(--surface,#18202c);color:#fff;border:1px solid rgba(255,255,255,0.2)">
            <option value="governor" ${curOffice === 'governor' ? 'selected' : ''}>Governor</option>
            <option value="senate" ${curOffice === 'senate' ? 'selected' : ''}>U.S. Senate</option>
            <option value="house" ${curOffice === 'house' ? 'selected' : ''}>U.S. House</option>
          </select>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted);display:block;margin-bottom:4px">2. State</label>
          <select id="cur-pol-state" style="width:100%;padding:6px 8px;border-radius:4px;background:var(--surface,#18202c);color:#fff;border:1px solid rgba(255,255,255,0.2)">
            ${allStates.map((s) => `<option value="${s.id}" ${curState === s.id ? 'selected' : ''}>${safe(s.name)} (${s.id})</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted);display:block;margin-bottom:4px">3. Seat</label>
          <select id="cur-pol-seat" style="width:100%;padding:6px 8px;border-radius:4px;background:var(--surface,#18202c);color:#fff;border:1px solid rgba(255,255,255,0.2)">
            ${seatOptionsHtml}
          </select>
        </div>
      </div>

      <div class="claimed-incumbent-card" style="padding:10px 12px;background:rgba(0,0,0,0.25);border-radius:6px;border-left:3px solid var(--gold);display:flex;justify-content:space-between;align-items:center">
        <div>
          <small style="color:var(--gold);text-transform:uppercase;font-size:10.5px;font-weight:700;display:block">Real-World Incumbent Identified</small>
          <b style="font-size:14px;color:#fff">${incumbent ? safe(incumbent.name) : 'Incumbent Politician'}</b>
          <span style="font-size:12px;color:var(--text-muted);margin-left:6px">(${incumbent ? incumbent.rawParty : 'D/R'}) · ${incumbent ? safe(incumbent.title) : `${curState} ${curOffice}`}</span>
        </div>
        <span class="v07-incumbent-badge" style="font-size:11px;padding:3px 8px;background:rgba(226,189,112,0.15);color:var(--gold);border:1px solid var(--gold);border-radius:4px">DEFECTION TARGET</span>
      </div>
    </div>
  `;
}

/* ==========================================================================
   VERSION 0.16.2: CUSTOM PARTY CREATOR & FACTION ANCHORING
   ========================================================================== */
// [v0.18.5 CORE-MODULARIZATION] Setup & Custom Party Creator views delegated to window.UiSetupViews
function getUiSetupViews() {
  if (typeof window !== 'undefined' && window.UiSetupViews) return window.UiSetupViews;
  if (typeof globalThis !== 'undefined' && globalThis.UiSetupViews) return globalThis.UiSetupViews;
  if (typeof require === 'function') { try { return require('./ui-setup-views.js'); } catch { return null; } }
  return null;
}
function renderCustomEmblemSvg(emblemId) {
  const uiv = getUiSetupViews();
  return uiv ? uiv.renderCustomEmblemSvg(emblemId) : '';
}
function customPartyCreatorMarkup() {
  const uiv = getUiSetupViews();
  if (!uiv) return '';
  return uiv.customPartyCreatorMarkup(
    {
      STATES, customSelectedEmblem, customOrigin, customCharterTraits, custom100kStateAllocations,
      custom100kName, custom100kSliders, custom100kIssues, customSelectedFactionIds, customLeadingFactionId, customSchismParent,
      customPartyName, customPartyCode, customFoundingStateId, customPartyColor, customPartyMotto,
      customLeaderName, selectedLeaderArchetype, unaffiliatedPartyIds: ['independent', 'none', 'unaffiliated'],
    },
    { safe, getCustomLeaderArchetypes, renderCurrentPoliticianPicker, customPlatformMarkup }
  );
}
function setupMarkup() {
  const leaderArchetypes = getCustomLeaderArchetypes();
  if (leaderArchetypes.length && !leaderArchetypes.some((a) => a.id === selectedLeaderArchetype)) {
    selectedLeaderArchetype = leaderArchetypes[0].id;
  }
  const isCustomMode = custom || selectedTemplate === 'custom';
  return `
    <header class="topbar"><div class="brand"><img class="brand-icon" src="assets/coalition-builder-icon.svg" alt=""> COALITION BUILDER: <i>PARTY CHAIR</i></div><div class="topbar-actions"><button type="button" class="text-button" id="open-save-slots-1" data-dup-id="open-save-slots">Load Saved Game (5 Slots)</button><span class="top-status">VERSION 1.2.7</span></div></header>
    <main class="screen setup-screen">
      <section class="hero panel">
        <div class="eyebrow">Build a party that lasts</div>
        <h1>Politics is a long game.<br><span>Make sure your party wins it.</span></h1>
        <p class="hero-copy">Lead an American political party through the years—shaping platforms, guiding contested Presidential Primaries, commanding an interactive 5-month (8-action/month) General Election War Room, and watching live Election Night returns unfold from 2028 onward.</p>
      </section>
      <div class="setup-grid">
        <section class="panel setup-card">
          <div class="eyebrow">01 / Choose the party you will chair</div>
          <h2>Which party will you lead?</h2>
          <div class="archetype-grid">
            ${PARTY_ARCHETYPES.map((party) => {
              const budget = V07 ? V07.startingBudgetForParty(party.id, false) : (party.startingBudget || 300);
              return `<button type="button" data-template="${party.id}" class="archetype ${selectedTemplate === party.id && !isCustomMode ? 'selected' : ''}" style="--party:${party.color}"><span class="party-dot"></span><b>${party.name}</b><small>${party.description} <span class="setup-budget-pill">$${budget}M starting funds · ${party.isMajor ? 'Major Party' : 'Minor Party'}</span></small></button>`;
            }).join('')}
          </div>
          <div style="margin-top:14px">
            <button type="button" id="btn-create-custom-party" class="button ${isCustomMode ? 'button-gold' : ''}" style="width:100%;padding:14px;font-size:14.5px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px;border:1.5px dashed var(--gold);background:${isCustomMode ? 'rgba(226,189,112,0.15)' : 'rgba(255,255,255,0.02)'}">
              <span style="font-size:18px">✦</span>
              <span>CREATE CUSTOM PARTY <small style="font-weight:400;opacity:0.85;margin-left:6px">(Start fresh — no preset template inherited)</small></span>
            </button>
          </div>
          ${isCustomMode ? customPartyCreatorMarkup() : ''}
          ${isCustomMode && customOrigin !== 'not_major_movement' && (!customSelectedFactionIds || customSelectedFactionIds.length === 0) ? '<p style="color:#f59e0b;font-size:12.5px;margin:8px 0 4px">Select at least one starting faction (including extremist or unaffiliated wings), or choose "Not a Major Movement" to build a custom 100K faction.</p>' : ''}
          <!-- [v0.18.4 ATLAS-HOTSEAT] -->
          ${window.AtlasMultiplayerSystem ? window.AtlasMultiplayerSystem.renderHotseatSetupToggle(isCustomMode ? 'player' : selectedTemplate) : ''}
          <button type="button" id="start-game" class="button button-gold start-button" ${isCustomMode && ((customOrigin === 'not_major_movement' && Object.values(custom100kStateAllocations || {}).reduce((s, v) => s + (Number(v) || 0), 0) !== 100000) || (customOrigin !== 'not_major_movement' && (!customSelectedFactionIds || customSelectedFactionIds.length === 0))) ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>Take the chair <span>→</span></button>
          <p class="setup-foot">Version 1.2.7 · Voting &amp; Constitutional Reforms · Local autosave</p>
        </section>
        <aside class="panel setup-aside">
          <div class="eyebrow">The ${game?.year || 2028} turn loop</div>
          <div class="loop-step"><i>1</i><span><b>Issue Positions (${window.PartyChairData.VERSION_021_ISSUES.length} Issues)</b><small>Adjust the unified ${window.PartyChairData.VERSION_021_ISSUES.length}-issue platform; your summary ideological axes update automatically.</small></span></div>
          <div class="loop-step"><i>2</i><span><b>Major & Party Focus Priorities</b><small>Select 3 Major Priorities from the Strategic Quests catalog, plus up to 10 Party Focus targets across issues, states, and regions.</small></span></div>
          <div class="loop-step"><i>3</i><span><b>Filter Primary Support</b><small>Inspect 10-stat candidate profiles, Net Approval & Fame in Senate Class III and Governor races. Respect sitting incumbents or face backlash.</small></span></div>
          <div class="loop-step"><i>4</i><span><b>Party Machine Operations</b><small>Spend your 20 pre-campaign leadership actions on 50-state chapters, bills, voter drives, and recruits before the 5-month general campaign.</small></span></div>
          <div class="aside-divider"></div>
          <p class="eyebrow">${game?.year || 2028} Presidential Ticket</p>
          <p class="aside-copy">Jon Ossoff carries the Democratic ticket; J. D. Vance carries the Republican ticket. Top-of-the-ticket margins exert a 34% coattail effect on House districts.</p>
        </aside>
      </div>
      ${allocationValidationModalMarkup()}
    </main>`;
}

function axisSlider(id, label, left, right, value) {
  return `<label class="axis-control"><span><b>${label}</b><small>${left} <em>↔</em> ${right}</small></span><input type="range" min="-1" max="1" step="0.1" value="${value}" id="axis-${id}"></label>`;
}

/* ==========================================================================
   SHARED & CORE METRICS MARKUP
   ========================================================================== */
// REQ-166: Deprecated in v0.15.3 in favor of fullscreen Factions tab
function factionsMarkup() {
  return '';
}

function getPillarProseStance(pillar, avg) {
  const roundStance = Math.max(1, Math.min(10, Math.round(avg)));
  const labels = {
    'tax-economy': {
      1: 'Max Progressive Revenue & Universal Guarantees',
      2: 'Aggressive High-Earner Tax Expansion',
      3: 'Targeted Working-Family Relief & 28% Corporate Rate',
      4: 'Pragmatic Revenue & Loophole Reform',
      5: 'Revenue-Neutral Baseline & Stable Brackets',
      6: 'Competitive Pro-Growth Tax Cuts',
      7: 'Broad-Based Individual & Corporate Relief',
      8: 'Supply-Side Low-Tax & Deregulation Focus',
      9: 'Drastic Spending & Regulatory Reductions',
      10: 'Pure Laissez-Faire & Consumption Tax Transition',
    },
    'foreign-policy': {
      1: 'Anti-Imperialist Restraint & Global Demilitarization',
      2: 'Strict Multilateralism & Treaty Diplomacy',
      3: 'Diplomatic Coalitions & Defense Streamlining',
      4: 'Selective Engagement & Strategic Prudence',
      5: 'Balanced Defense & Alliance Commitments',
      6: 'Active Global Deterrence & Forward Posture',
      7: 'Robust Modernization & Counter-Rival Pivot',
      8: 'Peace Through Strength & Military Dominance',
      9: 'Unilateral Decisive Force & Defense Surge',
      10: 'Unquestioned Global Hegemony & Maximum Arms',
    },
    'climate-policy': {
      1: 'Emergency Green Transformation & Zero Emissions',
      2: 'Rapid Renewable Subsidies & Fossil Phaseout',
      3: 'Clean Energy Incentives & Pragmatic Targets',
      4: 'All-of-the-Above Transition with Natural Gas',
      5: 'Market-Based Incentives & Grid Reliability',
      6: 'Domestic Permitting Reform & Base Production',
      7: 'Energy Independence & Accelerated Leasing',
      8: 'Fossil Energy Dominance & Subsidy Rollbacks',
      9: 'Complete Climate Regulation Elimination',
      10: 'Unrestricted Extraction & Fossil Primacy',
    },
    'religious-policy': {
      1: 'Strict Secularism & Separation of Church and State',
      2: 'Public Sphere Secular Neutrality',
      3: 'Pluralistic Coexistence & Nondiscrimination',
      4: 'Individual Conscience & Civil Accommodations',
      5: 'Balanced Accommodation & Faith-Based Charities',
      6: 'Broad Religious Liberty Protections',
      7: 'Institutional Religious Freedom Guarantees',
      8: 'Heritage & Faith Affirmation in Public Life',
      9: 'Civic Moral Integration & Religious Primacy',
      10: 'Explicit Religious Governance & Moral Law',
    },
    'social-services': {
      1: 'Universal Single-Payer & Guaranteed Public Goods',
      2: 'Major Public Option & Expanded Entitlements',
      3: 'Strengthened Safety Net & Subsidized Access',
      4: 'Targeted Supports with Fiscal Guardrails',
      5: 'Public-Private Balance & Means-Tested Care',
      6: 'Private Competition & Personal Savings Focus',
      7: 'Market Choice & Block-Grant Flexibilities',
      8: 'Entitlement Restructuring & Work Incentives',
      9: 'Private Accounts & Deep Federal Reductions',
      10: 'Complete Market Provision & Philanthropy',
    },
    'social-justice': {
      1: 'Systemic Equity Mandates & Reparative Rights',
      2: 'Comprehensive Civil Rights & Inclusion Protections',
      3: 'Equal Opportunity & Robust Antidiscrimination',
      4: 'Bipartisan Fairness & Merit-Based Opportunity',
      5: 'Neutral Legal Protections & Balanced Norms',
      6: 'Colorblind Legal Standards & Traditional Values',
      7: 'Community Standards & Conscience Safeguards',
      8: 'Traditional Social Norms & Family Protections',
      9: 'Faith-Rooted Cultural Restoration',
      10: 'Strict Traditional Moral Legislation',
    },
    'party-structure': {
      1: 'Radical Grassroots Sovereignty & Local Member Voting',
      2: 'Decentralized Community Chapter Governance',
      3: 'Broad Field Empowerment & Chapter Voice',
      4: 'Collaborative State-National Coordination',
      5: 'Equitable Federal Balance & Shared Direction',
      6: 'Disciplined Committee Guidance & State Chapters',
      7: 'Strong National Leadership & Strategic Alignment',
      8: 'Centralized Resource Management & Unified Direction',
      9: 'Top-Down Machine Coordination & Executive Control',
      10: 'Strict National Command & Hierarchical Authority',
    },
    'party-ideology': {
      1: 'Uncompromising Movement Purity & Anti-Compromise',
      2: 'Strict Platform Fidelity & Base Enforcement',
      3: 'Principled Cohesion with Deliberative Debate',
      4: 'Cohesive Vision with Pragmatic Coalitions',
      5: 'Big-Tent Inclusivity & Balanced Compromise',
      6: 'Candidate Autonomy in Swing Battlegrounds',
      7: 'Broad Ideological Leeway & District Tailoring',
      8: 'Decentralized Candidate Autonomy & Open Factions',
      9: 'Minimal Ideological Constraints & Free Votes',
      10: 'Total Candidate Autonomy & Zero Platform Enactment',
    },
    'democracy-policy': {
      1: 'Universal Automatic Enfranchisement & Voting Expansion',
      2: 'National Voting Access Standards & Ethics Reform',
      3: 'Strengthened Electoral Integrity & Access Guarantees',
      4: 'Modernized State Administration & Fair Procedures',
      5: 'Balanced Integrity Safeguards & Equal Ballot Access',
      6: 'Standardized Identification & Security Protocols',
      7: 'Voter Identification & Accurate Roll Maintenance',
      8: 'Strict Ballot Security & State-Led Oversight',
      9: 'Tighter Registration Verification & State Autonomy',
      10: 'Restricted Executive Authority & Maximal Security',
    },
    'establishment-stance': {
      1: 'Total Institutional Stewardship & Unwavering Norms',
      2: 'Dedicated Institutional Defense & Reform',
      3: 'Respect for Established Governance & Precedent',
      4: 'Constructive Reform Through Institutional Channels',
      5: 'Pragmatic Modernization with Stable Continuity',
      6: 'Skeptical Reform of Entrenched Bureaucracies',
      7: 'Outsider Scrutiny & Federal Agency Downsizing',
      8: 'Populist Challenge to Entrenched Institutions',
      9: 'Aggressive Disruption of Bureaucratic Elites',
      10: 'Full Populist Dismantling of Unaccountable Systems',
    },
  };
  return labels[pillar.id]?.[roundStance] || (avg < 4 ? pillar.lowLabel : avg > 7 ? pillar.highLabel : 'Balanced Policy Framework');
}

function platformMarkup() {
  const pillars = window.PartyChairData?.PLATFORM_PILLARS;
  if (!pillars || !pillars.length) {
    const axes = [
      ['economic', 'Economic policy', 'Public investment', 'Market freedom'],
      ['social', 'Social policy', 'Progressive', 'Traditional'],
      ['climate', 'Climate', 'Rapid transition', 'Gradual transition'],
      ['local', 'Party structure', 'Local control', 'National direction'],
    ];
    return axes.map(([id, label, left, right]) => {
      const value = Number(game.player[id] || 0);
      return `<div class="platform-row"><div><b>${label}</b><small>${left}<span>${value.toFixed(2)}</span><span>${right}</span></small></div><div class="platform-track"><i style="left:${(value + 1) * 50}%"></i></div></div>`;
    }).join('');
  }

  const pId = playerIdentity();
  return pillars.map((pillar) => {
    const issueIds = pillar.issues || [];
    let sum = 0;
    let count = 0;
    issueIds.forEach((id) => {
      const val = Number(game.issuePositions?.[id]);
      if (Number.isFinite(val)) {
        sum += val;
        count++;
      }
    });
    const avg = count > 0 ? (sum / count) : (pillar.defaults?.[pId] ?? 5.5);
    const pct = Math.max(0, Math.min(100, ((avg - 1) / 9) * 100));
    const isInternal = !pillar.impactsVoters;
    const internalBadge = isInternal
      ? `<span class="v07-mini-badge" style="background:#2b3342;color:#94a3b8;font-size:10px;margin-left:6px;border:1px solid #475569" title="Internal party discipline & organization; does not shift public voter preference">Internal Party Machinery (Does Not Impact Voters)</span>`
      : '';
    const proseStance = getPillarProseStance(pillar, avg);
    // [LAYOUT-GEO-FIX] GEO-02: Enforce min-width/max-width/box-sizing on pillar rows and wrapping flex children
    return `<div class="platform-row v09-pillar-row" style="margin-bottom:12px;min-width:0;max-width:100%;box-sizing:border-box">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px;min-width:0;max-width:100%">
        <b style="min-width:0;max-width:100%">${pillar.number}. ${safe(pillar.shortName || pillar.name)}${internalBadge}</b>
        <span class="v09-pillar-stance-badge">${safe(proseStance)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;font-size:10.5px;color:var(--muted);margin:3px 0 5px;min-width:0;max-width:100%">
        <span>${safe(pillar.lowLabel)}</span>
        <span>${safe(pillar.highLabel)}</span>
      </div>
      <div class="platform-track"><i style="left:${pct}%" title="${safe(pillar.name)}: ${safe(proseStance)}"></i></div>
    </div>`;
  }).join('');
}

function pollMarkup() {
  const poll = nationalPoll(game);
  const parties = partyList(game);
  const sorted = parties.slice().sort((a, b) => poll[b.id] - poll[a.id]);
  const isComplete = game.phase === 'complete';
  return `<div class="poll-list">${sorted.map((party) => `<div class="poll-row"><div class="poll-label"><i style="background:${party.color}"></i><b>${safe(party.name)}</b>${isComplete ? `<strong>${poll[party.id]}%</strong>` : '<small style="color:var(--muted)">Outlook Only</small>'}</div><div class="meter"><i style="width:${isComplete ? poll[party.id] : 50}%;--meter:${party.color}"></i></div></div>`).join('')}</div>`;
}

function memberCohortsMarkup() {
  const aff = (game?.voterModel?.affiliations) || VOTER_MODEL.affiliations;
  const totalRep = (game?.voterModel?.representedVoters) || VOTER_MODEL.representedVoters || 155_000_000;
  const libertyVoters = aff.thirdParty?.byParty?.liberty ? aff.thirdParty.byParty.liberty : (aff.liberty?.representedVoters || 1_147_900);
  const greenVoters = aff.thirdParty?.byParty?.green ? aff.thirdParty.byParty.green : (aff.green?.representedVoters || 493_400);
  const rawOther = aff.thirdParty?.byParty?.other ? aff.thirdParty.byParty.other : (aff.other?.representedVoters || 3_602_200);

  const conVoters = aff.thirdParty?.byParty?.constitution ? aff.thirdParty.byParty.constitution : Math.round(rawOther * 0.45);
  const socVoters = aff.thirdParty?.byParty?.socialist ? aff.thirdParty.byParty.socialist : Math.round(rawOther * 0.40);

  const isCustomPlayer = Boolean(game?.player?.custom || game?.player?.id === 'custom');
  const customVoters = isCustomPlayer
    ? (aff.thirdParty?.byParty?.custom ? aff.thirdParty.byParty.custom : Math.round(rawOther * 0.15))
    : 0;

  // Strict invariant: minor parties are never bundled into generic 'Other' or '3rd party'
  const rows = [
    ['people', 'Democratic Party', aff.people.representedVoters, '#3478c8'],
    ['heritage', 'Republican Party', aff.heritage.representedVoters, '#c9474e'],
    ['independent', 'Independent / Unaffiliated', aff.independent.representedVoters, '#a9b4bf'],
    ['liberty', 'Libertarian Party', libertyVoters, '#e2bd45'],
    ['green', 'Green Party', greenVoters, '#55bf78'],
    ['constitution', 'Constitution Party', conVoters, '#a84214'],
    ['socialist', 'Peace and Freedom Party', socVoters, '#d62828'],
  ];

  if (isCustomPlayer) {
    rows.push(['custom', game.player.name || 'Custom Party', customVoters, game.player.color || '#8b5cf6']);
  }

  return rows.map(([, label, count, color]) => {
    const share = count / totalRep * 100;
    return `<div class="cohort-row"><div><b>${label}</b><strong>${formatMillions(count)}M</strong></div><div class="meter"><i style="width:${share}%;--meter:${color}"></i></div><small>${share.toFixed(1)}% of modeled electorate (155.00M represented voters)</small></div>`;
  }).join('');
}

function electionMarkup() {
  const election = game.lastElection;
  if (!election) return '';
  const winner = partyList(game).find((party) => party.id === election.winner);
  const pres = election.presidential;
  const isPresidential = (election.type === 'presidential' || election.cycleType === 'presidential' || ((election.year || game.year || 2028) % 4 === 0));
  const presWinnerId = election.presidentialWinner || (election.ev?.people >= 270 ? 'people' : election.ev?.heritage >= 270 ? 'heritage' : (Object.entries(election.evByParty || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || 'heritage'));
  const presWinnerName = presWinnerId === 'people'
    ? (game.presidentialTicket?.people || 'Jon Ossoff')
    : presWinnerId === 'heritage'
      ? (game.presidentialTicket?.heritage || 'J. D. Vance')
      : (game.presidentialTicket?.[presWinnerId] || `${resolveControlPartyLabel(presWinnerId, game)} Nominee`);
  const presWinnerParty = resolveControlPartyLabel(presWinnerId, game);
  const presEv = (election.evByParty?.[presWinnerId] ?? (presWinnerId === 'people' ? (election.ev?.people || pres?.demEv) : presWinnerId === 'heritage' ? (election.ev?.heritage || pres?.repEv) : 0)) || 270;
  const presOtherEv = Math.max(0, 538 - presEv);
  const presRunnerName = presWinnerId === 'people' ? (game.presidentialTicket?.heritage || 'J. D. Vance') : (game.presidentialTicket?.people || 'Jon Ossoff');

  const presCard = isPresidential
    ? `
    <div class="presidential-outcome-card">
      <div class="outcome-badge">${election.year || game.year || 2028} Presidential Election Result</div>
      <h3>${safe(presWinnerName)} (${presWinnerParty}) elected President</h3>
      <p>Electoral College: <b>${presEv}</b> to <b>${presOtherEv}</b> EV for ${safe(presRunnerName)} (270 to win). Top-of-the-ticket margins exerted a <b>34% coattail effect</b> across all 435 U.S. House districts.</p>
    </div>`
    : `
    <div class="presidential-outcome-card">
      <div class="outcome-badge">${election.year || game.year} Midterm Election Result</div>
      <h3>Midterm General Election Decided</h3>
      <p>In this midterm cycle, national governing headwinds and local coalition organizing shaped congressional, gubernatorial, and state legislative battlegrounds across the nation.</p>
    </div>`;

  if (election.senate) {
    const legSeats = election.seats || election.legislature?.seats || {};
    const houseWinnerId = election.legislature?.winner || winner?.id;
    const houseWinner = partyList(game).find((p) => p.id === houseWinnerId) || winner;
    const senateCount = (election.senate || []).filter((race) => race.winner === 'people').length;
    const senateTotal = (election.senate || []).length || 33;
    const senateClassRoman = election.senateClass === 1 ? 'I' : election.senateClass === 2 ? 'II' : election.senateClass === 3 ? 'III' : (game.activeSenateClass === 1 ? 'I' : game.activeSenateClass === 2 ? 'II' : 'III');
    const govCount = (election.governors || []).filter((race) => race.winner === 'people').length;
    const govTotal = (election.governors || []).length;
    const stateLegCount = Object.values(election.stateLegislatures || {}).reduce((sum, chambers) => sum + chambers.filter((party) => party === 'people').length, 0);
    return `<section class="panel election-panel ${election.playerWon ? 'win' : 'loss'}">
      <div class="eyebrow">${election.year || game.year || 2028} ${isPresidential ? 'Presidential' : 'Midterm'} General Election · All Maps Called</div>
      <h2>Election Night is Decided</h2>
      ${presCard}
      <p>${safe(houseWinner?.name || 'Coalition')} leads the U.S. House with ${legSeats[houseWinner?.id] ?? game.seats ?? 0} seats. Your 20-turn organizing machine shaped ${isPresidential ? 'presidential, ' : ''}House, Senate Class ${senateClassRoman}, gubernatorial, and state legislative outcomes.</p>
      <div class="election-pills">
        ${isPresidential ? `<span style="--party:#3478c8"><i></i>Presidency · ${safe(presWinnerName)} (${presEv} EV)</span>` : `<span style="--party:#3478c8"><i></i>White House · ${safe(presWinnerName)} (${presWinnerParty})</span>`}
        <span style="--party:#2459b3"><i></i>Democrats · ${senateCount}/${senateTotal} Senate Class ${senateClassRoman} · ${govCount}/${govTotal} Governors · ${stateLegCount} State Chambers</span>
        <span style="--party:${game.player.color}"><i></i>${safe(game.player.name)} · ${legSeats.player ?? game.seats ?? 0} U.S. House seats · ${election.nationalVote?.player ?? 0}% national vote</span>
      </div>
      ${game.lastCyclePPReward && window.PoliticalPowerIncome?.renderCycleIncomeBreakdownMarkup ? window.PoliticalPowerIncome.renderCycleIncomeBreakdownMarkup(game.lastCyclePPReward, game.lastSeatWinReward) : ''}
    </section>`;
  }
  return '';
}

/* ==========================================================================
   TAB 1: ACTIONS — FULLSCREEN 4-STEP GUIDED TURN WORKFLOW
   ========================================================================== */
function getTurnStepButtonState() {
  const isComplete = game.phase === 'complete';
  if (isComplete) return { canConfirm: false, confirmLabel: 'Election Complete' };
  if (game.phase === 'organizing') {
    return {
      canConfirm: true,
      confirmLabel: 'Resolve Primaries & Launch General Election Campaign',
    };
  }
  const turnNum = Math.min(20, (game.chairTurn || 0) + 1);
  if (turnNum >= 20) {
    return { canConfirm: true, confirmLabel: 'Confirm Turn 20 · Resolve Primaries & Election Night' };
  }
  return { canConfirm: true, confirmLabel: `Confirm Turn ${turnNum}/20` };
}

function step1IssuesMarkup() {
  const issues = activePlatformIssues();
  const categories = [...new Set(issues.map((issue) => issue.category))];
  if (!categories.includes(issueCategory)) issueCategory = categories[0];
  const selected = issues.filter((issue) => issue.category === issueCategory);
  const controlsDisabled = game.phase === 'complete';
  const priorities = new Set(game.issuePriorities || []);

  const rows = selected.map((issue) => {
    const value = game.issuePositions?.[issue.id] || 5;
    const isPriority = priorities.has(issue.id);
    const stanceDesc = issueStanceText(issue.id, value);
    return `<article class="issue-row v09-text-first-issue ${isPriority ? 'v07-priority-highlight' : ''}">
      <div class="issue-title">
        <div class="v09-issue-header">
          <b>${safe(issue.label)}</b>
          ${isPriority ? '<span class="v07-mini-badge">PRIORITY 2x</span>' : ''}
        </div>
        <output for="issue-${issue.id}" aria-live="polite" class="v09-stance-callout">${safe(stanceDesc)}</output>
      </div>
      <div class="issue-range">
        <span class="v09-range-pole">${safe(issue.low)}</span>
        <input type="range" id="issue-${issue.id}" data-issue="${issue.id}" min="1" max="10" step="1" value="${value}" aria-label="${safe(issue.label)} position: ${safe(stanceDesc)}" style="--range:${(value - 1) / 9 * 100}%" ${controlsDisabled ? 'disabled' : ''}>
        <span class="v09-range-pole high">${safe(issue.high)}</span>
      </div>
      <div class="stance-description" id="stance-desc-${issue.id}" style="display:none">${safe(stanceDesc)}</div>
      ${issue.poll ? `<small class="issue-salience">${safe(issue.poll)}</small>` : '<small class="issue-salience">Unified platform stance directly informs voter trust and party coalition profile.</small>'}
    </article>`;
  }).join('');

  // [LAYOUT-GEO-FIX] GEO-02: Enforce containment on issue-panel and platform-grid
  return `
    <section class="panel section-panel issue-panel" style="min-width:0;max-width:100%;box-sizing:border-box">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Step 1 of 4 · Unified Party Platform (Text-First Stances)</div>
          <h2>Set Your Issue Positions</h2>
        </div>
        <span class="turnout-chip">Live Policy Prose Platform</span>
      </div>
      <p class="section-intro">Adjust your national platform across ${issues.length} policy issues. Every position is rendered as complete, descriptive legislative text. Moving any stance directly recalibrates your 10 Platform Pillars below (weighted 2x for issues prioritized in Step 2) and shifts Electorate Trust.</p>

      <div class="v07-platform-summary-box">
        <div class="eyebrow">Dynamic Platform Summary (10 Platform Pillars)</div>
        <div class="platform-list v07-platform-grid" style="min-width:0;max-width:100%;box-sizing:border-box">${platformMarkup()}</div>
      </div>

      <div class="issue-categories" role="tablist" aria-label="Issue categories">
        ${categories.map((category) => `<button type="button" role="tab" aria-selected="${issueCategory === category}" data-issue-category="${safe(category)}" class="${issueCategory === category ? 'selected' : ''}">${safe(category)} <small>${issues.filter((issue) => issue.category === category).length}</small></button>`).join('')}
      </div>
      <div class="issue-list">${rows}</div>
    </section>`;
}

const QUEST_REQUIREMENTS_MAP = {
  'win-re-election': 'Requires holding the White House during a Presidential election year with a first-term incumbent eligible for re-election.',
  'affirm-succession': 'Requires holding the White House during a Presidential election year with a term-limited (second-term) incumbent.',
  'take-back-white-house': 'Requires a Presidential election year where your party does not hold the White House but has won the Presidency within the last 20 years.',
  'win-white-house': 'Requires a Presidential election year for an emerging party that has not held the White House in the last 20 years, with at least 20.0% national polling/generic ballot.',
  'building-brand': 'Requires a Presidential election year for an out-of-power party with fewer than 100K registered members.',
  'win-first-seat': 'Requires being a minor or emerging party with 0 current seats in Congress or governorships.',
  'win-first-house-seat': 'Requires being a minor or emerging party with 0 current U.S. House seats.',
  'win-first-senate-seat': 'Requires being a minor or emerging party with 0 current U.S. Senate seats.',
  'win-first-governor': 'Requires being a minor or emerging party with 0 current Governorships.',
  'growing-in-state': 'Requires choosing a target state to expand party registration, vote share, and local chapters.',
  'passing-state-legislation': 'Requires holding legislative presence to sponsor and pass state policy bills.',
};

function questSelectionModalMarkup() {
  const allQuests = window.PartyChairEngine?.OVERALL_PRIORITY_QUESTS || [];
  const eligibleQuests = (window.PartyChairEngine?.getEligibleOverallQuests ? window.PartyChairEngine.getEligibleOverallQuests(game) : allQuests);
  const activeMainPriorities = (game.priorities?.main || (game.activeOverallQuest ? [game.activeOverallQuest] : [])).filter(Boolean);

  const diffBadgeColor = {
    Easy: '#55bf78',
    Medium: '#e2bd45',
    Hard: '#e67e22',
    Insane: '#e74c3c',
    Impossible: '#9b59b6',
  };

  const questCatalogCards = allQuests.map((quest) => {
    const isEligible = eligibleQuests.some((q) => q.id === quest.id);
    const isAlreadySelected = activeMainPriorities.includes(quest.id);
    const diffColor = diffBadgeColor[quest.difficulty] || '#e2bd45';
    const reqText = quest.eligibilityRequirementText || QUEST_REQUIREMENTS_MAP[quest.id] || quest.triggerRequirement || quest.requirementText || 'Open to all parties';
    const isGrowingInState = quest.id === 'growing-in-state';
    const chosenState = game.priorities?.targetState || game.activeOverallQuestTargetState || 'PA';

    return `
      <div class="quest-catalog-card ${isAlreadySelected ? 'already-active' : ''}" style="${!isEligible ? 'opacity:0.4;filter:grayscale(0.6)' : ''}">
        <div>
          <div class="quest-card-header">
            <b>${safe(quest.name)}</b>
            <span class="v07-mini-badge" style="background:${diffColor};color:#0b1118;font-weight:700">${safe(quest.difficulty)}</span>
          </div>
          <div class="quest-trigger-requirement ${isEligible ? 'eligible' : 'ineligible'}">
            ${isEligible
              ? `<b>Requirement:</b> <span class="met-condition">Eligible ✓</span> <small style="display:block;margin-top:2px;color:var(--muted)">(${safe(reqText)})</small>`
              : `<b>Eligibility Requirements:</b> <span class="unmet-condition">${safe(reqText)}</span>`}
          </div>
          ${isGrowingInState ? `
            <div class="quest-state-picker" style="margin: 8px 0;">
              <label for="quest-target-state-select" style="font-size:12px;color:var(--gold);font-weight:600;display:block;margin-bottom:4px">Target State:</label>
              <select id="quest-target-state-select" class="v07-select" style="width:100%;padding:6px 8px">
                ${STATES.map((s) => `<option value="${s.id}" ${chosenState === s.id ? 'selected' : ''}>${s.name} (${s.id})</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <div class="quest-goal-desc">${safe(quest.description)}</div>
          <div class="quest-acceptance-bonus">
            ⚡ <b>Acceptance Bonus:</b> ${safe(quest.acceptanceBonusText || 'None')}
          </div>
          <div class="quest-reward-text">
            🏆 <b>Reward:</b> ${safe(quest.rewardText || `+${quest.happinessReward || 8} Member Happiness`)}
          </div>
        </div>
        <div style="margin-top:14px;display:flex;justify-content:flex-end">
          ${isAlreadySelected ? `
            <span class="v07-mini-badge" style="background:var(--gold);color:#0b1118;font-weight:700;padding:6px 12px;font-size:12px">ACTIVE MAJOR PRIORITY ✓</span>
          ` : isEligible ? `
            <button type="button" class="button button-gold button-small" data-pick-main-quest="${safe(quest.id)}" data-slot-index="${questModalTargetSlot}">
              Select for Slot ${questModalTargetSlot + 1} →
            </button>
          ` : `
            <button type="button" class="button button-small" disabled style="opacity:0.5">Ineligible</button>
          `}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="v08-modal-overlay" id="quest-modal-overlay">
      <div class="v08-modal-content quest-modal-content">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px">
          <div>
            <div class="eyebrow">Strategic Quests Catalog · Slot ${questModalTargetSlot + 1}</div>
            <h2 style="margin:2px 0;font-family:'Spectral',Georgia,serif;font-size:26px">Select Major Priority Quest</h2>
            <p style="margin:4px 0 0;color:var(--muted);font-size:13.5px">
              Choose an overarching national strategic quest for your party this cycle. Displays requirements, immediate acceptance bonuses, and victory rewards.
            </p>
          </div>
          <button type="button" class="button button-gold" id="close-quest-modal">Cancel ✕</button>
        </div>

        <div class="quest-catalog-filter-bar">
          <span style="font-size:13px;color:var(--muted)">Showing <b>${allQuests.length}</b> Quests Catalog (<b>${eligibleQuests.length}</b> Eligible for your party)</span>
          <span style="font-size:12px;color:var(--gold)">⚡ Acceptance bonus awarded upon cycle confirmation and lock-in</span>
        </div>

        <div class="quest-catalog-grid">
          ${questCatalogCards}
        </div>
      </div>
    </div>
  `;
}

function majorPrioritiesConfirmModalMarkup() {
  const allQuests = window.PartyChairEngine?.OVERALL_PRIORITY_QUESTS || [];
  const selectedIds = game.priorities?.main || [];
  const bonusesListMarkup = selectedIds.map((id) => {
    const q = allQuests.find((x) => x.id === id);
    if (!q) return '';
    return `<li><b>${safe(q.name)}:</b> ${safe(q.acceptanceBonusText || 'Acceptance bonus granted')}</li>`;
  }).filter(Boolean).join('');

  return `
    <div class="v08-modal-overlay" id="major-priorities-modal-overlay">
      <div class="v08-modal-content major-priorities-confirm-modal">
        <div class="confirm-modal-icon">🔒</div>
        <h2 class="confirm-modal-title">Lock Major Priorities?</h2>
        <p class="confirm-modal-prompt">Are you sure? This can't change after being selected.</p>
        <p class="confirm-modal-desc">
          Your 3 Major Priorities define the national party's core commitments for the entire ${game?.year || 2028} election cycle. Once confirmed and locked, they are permanently binding through election night and cannot be altered or substituted.
        </p>
        <div class="pending-acceptance-bonuses">
          <b>Acceptance Bonuses Awarded Upon Lock-In:</b>
          <ul>${bonusesListMarkup || '<li>Standard cycle lock-in bonuses apply</li>'}</ul>
        </div>
        <div class="confirm-modal-actions">
          <button type="button" class="button button-gold" id="btn-lock-major-priorities-confirm">Confirm & Lock Major Priorities</button>
          <button type="button" class="button" id="btn-lock-major-priorities-cancel">Go Back / Review</button>
        </div>
      </div>
    </div>
  `;
}

// REQ-255: Targetable Opponent Stronghold Dropdown Qualification Indicator (>= 55% opponent share)
function renderTargetTerritorySelectorMarkup(game, quest, currentTarget, knownSharesMatrix) {
  if (!quest?.isTargetable) return '';
  const tracking = game?.customPriorityTracking?.[quest.id] || {};
  let selectedId = currentTarget || tracking.targetId || 'PA';
  const isLocked = Boolean(game?.priorities?.handLocked || game?.prioritiesLocked);
  const playerPid = game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people');

  const getOpponentShare = (st) => {
    if (knownSharesMatrix) {
      const entry = knownSharesMatrix[st.id] !== undefined ? knownSharesMatrix[st.id] : knownSharesMatrix[st.name];
      if (typeof entry === 'number') {
        return entry <= 1.0 ? entry * 100 : entry;
      }
      if (entry && typeof entry === 'object') {
        if (typeof entry.opponentShare === 'number') return entry.opponentShare <= 1.0 ? entry.opponentShare * 100 : entry.opponentShare;
        if (typeof entry.opponent === 'number') return entry.opponent <= 1.0 ? entry.opponent * 100 : entry.opponent;
        const shares = Object.entries(entry).filter(([p]) => p !== playerPid && p !== 'player').map(([_, v]) => Number(v) || 0);
        if (shares.length > 0) {
          const maxVal = Math.max(...shares);
          return maxVal <= 1.0 ? maxVal * 100 : maxVal;
        }
      }
    }
    try {
      if (typeof window?.PartyChairEngine?.supportByState === 'function') {
        const support = window.PartyChairEngine.supportByState(game, st);
        const rivalShares = Object.entries(support).filter(([pid]) => pid !== playerPid && pid !== 'player').map(([_, v]) => Number(v) || 0);
        if (rivalShares.length > 0) return Math.max(...rivalShares);
      }
    } catch (_) {}
    const baseLean = Math.abs(st.basePartisanLean || st.partisanLean || 0);
    return 50 + baseLean;
  };

  const isStrongholdQuest = quest.id === 'crack-opponent-stronghold';
  const threshold = 55.0;

  if (isStrongholdQuest) {
    const selectedStateObj = STATES.find((s) => s.id === selectedId) || STATES[0];
    if (getOpponentShare(selectedStateObj) < threshold) {
      const firstQualifying = STATES.find((s) => getOpponentShare(s) >= threshold);
      if (firstQualifying) selectedId = firstQualifying.id;
    }
  }

  const optionsHtml = STATES.map((st) => {
    const oppShare = getOpponentShare(st);
    const qualifies = !isStrongholdQuest || oppShare >= threshold;
    const isSelected = selectedId === st.id;

    if (isStrongholdQuest) {
      if (qualifies) {
        return `<option value="${st.id}" ${isSelected ? 'selected' : ''}>★ Hostile Stronghold · ${st.name} (${st.id})</option>`;
      } else {
        return `<option value="${st.id}" disabled style="color:var(--dim)">${st.name} (${st.id}) · Uncontested Ground</option>`;
      }
    }
    return `<option value="${st.id}" ${isSelected ? 'selected' : ''}>${st.name} (${st.id})</option>`;
  }).join('');

  return `
    <div style="margin:8px 0">
      <label style="font-size:11px;font-weight:700;color:var(--gold);display:block;margin-bottom:3px">Target Territory:</label>
      <select data-targetable-select="${safe(quest.id)}" ${isLocked ? 'disabled' : ''} style="width:100%;padding:4px 6px;font-size:11.5px;border-radius:4px">
        ${optionsHtml}
      </select>
    </div>
  `;
}

if (typeof window !== 'undefined') {
  window.renderTargetTerritorySelectorMarkup = renderTargetTerritorySelectorMarkup;
  if (window.PartyChairApp) {
    window.PartyChairApp.renderTargetTerritorySelectorMarkup = renderTargetTerritorySelectorMarkup;
  }
}

function step2PrioritiesMarkup() {
  const issues = activePlatformIssues();
  const regionDefs = window.PartyChairData.OVERLAPPING_REGION_DEFINITIONS || [];
  const allQuests = window.PartyChairData?.OVERALL_PRIORITY_QUESTS || window.PartyChairEngine?.OVERALL_PRIORITY_QUESTS || [];
  const isDisabled = game.phase === 'complete';
  const isLocked = Boolean(game.priorities?.handLocked || game.prioritiesLocked);
  const isFocusesLocked = Boolean(game.focusesLocked);

  const identity = playerIdentity();
  const tierInfo = getPlayerTierInfo(game);
  const maxFocusSlots = getPlayerMaxFocusSlots(game);

  // Ensure game.priorities data structure exists with institutional tier-scaled Party Focus slots (3 -> 5 -> 7)
  if (!game.priorities) {
    game.priorities = {
      main: game.activeOverallQuest ? [game.activeOverallQuest] : [],
      additional: [],
      offeredQuestIds: [],
      lockedMainPriorities: [],
      redrawCount: 0,
      handLocked: false,
    };
  }
  if (!Array.isArray(game.priorities.additional)) {
    game.priorities.additional = [];
  }
  if (game.priorities.additional.length > maxFocusSlots) {
    game.priorities.additional = game.priorities.additional.slice(0, maxFocusSlots);
  }
  while (game.priorities.additional.length < maxFocusSlots) {
    game.priorities.additional.push({ type: 'issue', targetId: '' });
  }

  // Ensure Draft-of-7 offered hand is dealt
  if (!Array.isArray(game.priorities.offeredQuestIds) || game.priorities.offeredQuestIds.length === 0) {
    if (window.PartyChairEngine?.generateOfferedPrioritiesHand) {
      const dealt = window.PartyChairEngine.generateOfferedPrioritiesHand(game, game.priorities.redrawCount || 0);
      game.priorities.offeredQuestIds = dealt.map((q) => q.id);
    }
  }

  const mainQuests = game.priorities.main || [];
  const additionalSlots = game.priorities.additional || [];
  const offeredIds = game.priorities.offeredQuestIds || [];

  const canRedraw = !isLocked;

  const diffBadgeColor = {
    Easy: '#55bf78',
    Medium: '#e2bd45',
    Hard: '#e67e22',
    Insane: '#e74c3c',
    Impossible: '#9b59b6',
  };

  // Render 3 Active Major Priority Slots (REQ-97, REQ-98, REQ-230)
  const mainCardsHtml = [0, 1, 2].map((slotIdx) => {
    const questId = mainQuests[slotIdx];
    const quest = allQuests.find((q) => q.id === questId);

    if (!quest) {
      return `
        <div class="main-priority-slot main-priority-empty" style="cursor:default">
          <span class="main-priority-empty-icon">${isLocked ? '🔒' : '✚'}</span>
          <div class="main-priority-empty-label">Major Priority ${slotIdx + 1} ${isLocked ? 'Locked' : 'Unassigned'}</div>
          <small>${isLocked ? 'Priorities locked for this cycle' : 'Select a directive from the Draft-of-7 Hand below'}</small>
        </div>
      `;
    }

    const diffColor = diffBadgeColor[quest.difficulty] || '#e2bd45';
    const tracking = game.customPriorityTracking?.[quest.id] || {};
    const targetStateId = tracking.targetId || game.priorities?.targetState || 'PA';
    const targetStateObj = STATES.find((s) => s.id === targetStateId);

    let displayName = quest.name;
    if (quest.id === 'growing-in-state') {
      displayName = `Grow our party in ${targetStateObj?.name || targetStateId}`;
    } else if (quest.id === 'crack-opponent-stronghold') {
      displayName = `Crack an Opponent Stronghold (${targetStateObj?.name || targetStateId})`;
    } else if (quest.id === 'crack-opponents-fortress') {
      displayName = `Crack an Opponent's Fortress (${targetStateObj?.name || targetStateId})`;
    }

    return `
      <div class="main-priority-slot main-priority-card">
        <div>
          <div class="main-priority-card-top">
            <div>
              <div class="main-priority-badge-row">
                <span class="v07-mini-badge" style="background:${diffColor};color:#0b1118;font-weight:700">${safe(quest.difficulty)}</span>
                <span style="font-size:11.5px;color:var(--gold);text-transform:uppercase;font-weight:700">Slot ${slotIdx + 1}</span>
                ${isLocked ? '<span class="vibe-padlock-badge" style="font-size:11px;color:var(--gold);font-weight:700;margin-left:6px">🔒 LOCKED</span>' : ''}
              </div>
              <h4 class="main-priority-quest-name">${safe(displayName)}</h4>
            </div>
            ${!isLocked ? `
              <button type="button" class="button button-small" data-draft-deselect-quest="${safe(quest.id)}" style="padding:2px 8px;font-size:11px" title="Deselect directive">
                Deselect ✕
              </button>
            ` : ''}
          </div>
          <div class="main-priority-goal">${safe(quest.description)}</div>
          <div class="main-priority-bonus">
            ⚡ <b>Acceptance:</b> ${safe(quest.acceptanceBonusText || 'None')}
          </div>
          <div class="main-priority-reward">
            🏆 <b>Reward:</b> ${safe(quest.rewardText || `+${quest.happinessReward || 8} Member Happiness`)}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Render the 7 Offered Cards (REQ-231)
  const draftCardsHtml = offeredIds.map((qId) => {
    const quest = allQuests.find((q) => q.id === qId);
    if (!quest) return '';

    const isSelected = mainQuests.includes(qId);
    const slotIdx = mainQuests.indexOf(qId);
    const diffColor = diffBadgeColor[quest.difficulty] || '#e2bd45';

    // Targetable state dropdown (REQ-255)
    let targetSelectorHtml = '';
    if (quest.isTargetable) {
      const tracking = game.customPriorityTracking?.[quest.id] || {};
      const currentTarget = tracking.targetId || 'PA';
      targetSelectorHtml = renderTargetTerritorySelectorMarkup(game, quest, currentTarget);
    }

    return `
      <div class="draft-priority-card ${isSelected ? 'selected' : ''} ${isLocked ? 'locked' : ''}">
        <div>
          <div class="draft-card-top">
            <span class="v07-mini-badge" style="background:${diffColor};color:#0b1118;font-weight:700">${safe(quest.difficulty)}</span>
            ${isSelected ? `<span class="v07-mini-badge" style="background:var(--gold);color:#0b1118;font-weight:700">Slot ${slotIdx + 1} Assigned ✓</span>` : ''}
          </div>
          <h4 class="draft-card-title">${safe(quest.name)}</h4>
          <p class="draft-card-desc">${safe(quest.description)}</p>
          ${targetSelectorHtml}
          <div class="draft-card-meta">
            <div class="draft-card-bonus">⚡ <b>Acceptance:</b> ${safe(quest.acceptanceBonusText || 'None')}</div>
            <div class="draft-card-reward">🏆 <b>Reward:</b> ${safe(quest.rewardText || `+${quest.happinessReward || 8} Member Happiness`)}</div>
          </div>
        </div>
        <div class="draft-card-actions">
          ${isSelected ? `
            ${!isLocked ? `
              <button type="button" class="button button-small" data-draft-deselect-quest="${safe(quest.id)}" style="padding:4px 10px;font-size:11.5px">
                Deselect ✕
              </button>
            ` : '<span style="font-size:11.5px;color:var(--gold);font-weight:700">🔒 Committed</span>'}
          ` : `
            ${!isLocked ? `
              <button type="button" class="button button-small button-gold" data-draft-select-quest="${safe(quest.id)}" ${mainQuests.length >= 3 ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''} style="padding:4px 10px;font-size:11.5px;font-weight:700">
                ${mainQuests.length >= 3 ? '3 Slots Full' : 'Select Priority +'}
              </button>
            ` : '<span style="font-size:11.5px;color:var(--muted)">Unselected</span>'}
          `}
        </div>
      </div>
    `;
  }).join('');

  // Render Party Focus slots (REQ-156: 7 for Major, 3 for Minor)
  const additionalRowsHtml = Array.from({ length: maxFocusSlots }, (_, slotIdx) => slotIdx).map((slotIdx) => {
    const slot = additionalSlots[slotIdx] || { type: 'issue', targetId: '' };
    const slotType = slot.type || 'issue';
    const targetId = slot.targetId || '';

    let dropdownHtml = '';
    let noteHtml = '';
    const slotDisabled = isDisabled || isFocusesLocked;
    const usedTargets = new Set(
      additionalSlots
        .filter((s, j) => j !== slotIdx && s && s.type === slotType && s.targetId)
        .map((s) => s.targetId)
    );

    if (slotType === 'issue') {
      dropdownHtml = `
        <select data-additional-target="${slotIdx}" ${slotDisabled ? 'disabled' : ''}>
          <option value="">-- Choose National Issue --</option>
          ${issues.map((i) => `<option value="${safe(i.id)}" ${targetId === i.id ? 'selected' : ''} ${usedTargets.has(i.id) && targetId !== i.id ? 'disabled' : ''}>${safe(i.label)} (${safe(i.category)})</option>`).join('')}
        </select>
      `;
      noteHtml = `<span class="additional-note-badge note-issue">★ Increases party base loyalty (+1.5 Supporter Trust & 2× Weight)</span>`;
    } else if (slotType === 'state') {
      dropdownHtml = `
        <select data-additional-target="${slotIdx}" ${slotDisabled ? 'disabled' : ''}>
          <option value="">-- Choose State --</option>
          ${STATES.map((s) => `<option value="${safe(s.id)}" ${targetId === s.id ? 'selected' : ''} ${usedTargets.has(s.id) && targetId !== s.id ? 'disabled' : ''}>${safe(s.id)} · ${safe(s.name)}</option>`).join('')}
        </select>
      `;
      noteHtml = `<span class="additional-note-badge note-state">✚ +5,000 registered voters in state</span>`;
    } else {
      dropdownHtml = `
        <select data-additional-target="${slotIdx}" ${slotDisabled ? 'disabled' : ''}>
          <option value="">-- Choose Region --</option>
          ${regionDefs.map((r) => `<option value="${safe(r.id)}" ${targetId === r.id ? 'selected' : ''} ${usedTargets.has(r.id) && targetId !== r.id ? 'disabled' : ''}>${safe(r.name || r.id)} (${(r.states || []).length} states)</option>`).join('')}
        </select>
      `;
      noteHtml = `<span class="additional-note-badge note-region">🌐 +10,000 registered voters split equally across region</span>`;
    }

    const isFilled = Boolean(targetId);

    return `
      <div class="additional-priority-row ${isFilled ? 'slot-filled' : ''}">
        <div class="additional-priority-label">
          <span>Party Focus ${slotIdx + 1}</span>
          ${isFilled ? '<span style="color:#8ce4be;font-size:13px">✓</span>' : ''}
        </div>
        <div class="additional-type-selector">
          <button type="button" class="additional-type-btn ${slotType === 'issue' ? 'active' : ''}" data-set-additional-type="${slotIdx}" data-type="issue" ${slotDisabled ? 'disabled style="opacity:0.6;cursor:not-allowed"' : ''}>Issue</button>
          <button type="button" class="additional-type-btn ${slotType === 'state' ? 'active' : ''}" data-set-additional-type="${slotIdx}" data-type="state" ${slotDisabled ? 'disabled style="opacity:0.6;cursor:not-allowed"' : ''}>State</button>
          <button type="button" class="additional-type-btn ${slotType === 'region' ? 'active' : ''}" data-set-additional-type="${slotIdx}" data-type="region" ${slotDisabled ? 'disabled style="opacity:0.6;cursor:not-allowed"' : ''}>Region</button>
        </div>
        <div class="additional-target-wrap">
          ${dropdownHtml}
          ${noteHtml}
        </div>
        <div>
          ${isFilled && !slotDisabled ? `
            <button type="button" class="text-button" data-clear-additional-slot="${slotIdx}" title="Clear slot" style="color:var(--muted);font-size:16px;padding:4px">✕</button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  const activeMainCount = mainQuests.filter(Boolean).length;
  const activeAdditionalCount = additionalSlots.filter((s) => s.targetId).length;

  return `${v0180PollingMissBannerMarkup()}
    <section class="panel section-panel">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Step 2 of 5 · Strategic Priorities</div>
          <h2>Two-Tier National Priority Architecture</h2>
        </div>
        <span class="turnout-chip">${activeMainCount}/3 Major Priorities · ${activeAdditionalCount}/${maxFocusSlots} Party Focus Targets</span>
      </div>
      <p class="section-intro">
        Configure your party's strategic posture for the ${game?.year || 2028} election cycle across two distinct decks: 
        <b>3 Major Priorities</b> chosen from this cycle's Draft-of-7 Hand, plus <b>Party Focus (${maxFocusSlots} slots)</b> spanning national issues, critical battleground states, and cultural regions. Choices stage without bonuses until locked in.
      </p>

      ${isLocked ? `
        <div class="vibe-locked-banner" style="margin-bottom:18px;padding:12px 16px;background:rgba(226,189,112,0.1);border:1px solid var(--gold);border-radius:6px;display:flex;align-items:center;gap:12px">
          <span style="font-size:24px">🔒</span>
          <div>
            <b style="color:var(--gold);font-size:14px">Major Strategic Priorities Locked for Cycle ${game?.year || 2028}</b>
            <span style="display:block;font-size:12.5px;color:var(--text-muted);margin-top:2px">These 3 core national directives are permanently locked and binding on party leadership through the election.</span>
          </div>
        </div>
      ` : ''}

      <!-- Major Priorities Deck (3 Slots) -->
      <div class="priority-deck">
        <div class="priority-deck-header">
          <div class="priority-deck-title">
            <h3>Tier 1 · 3 Active Major Priorities</h3>
            <span class="v07-mini-badge" style="background:var(--gold);color:#0b1118;font-weight:700">Master Strategic Quests</span>
          </div>
          <span style="font-size:13px;color:var(--muted)">${activeMainCount} of 3 Slots Assigned</span>
        </div>
        <div class="main-priorities-grid" style="margin-top:12px">
          ${mainCardsHtml}
        </div>

        ${!isLocked && activeMainCount === 3 ? `
          <div style="margin-top:16px;text-align:center">
            <button type="button" class="button button-gold" id="btn-lock-main-priorities" style="width:100%;padding:12px;font-size:14px;font-weight:700">
              🔒 Lock & Confirm 3 Major Strategic Priorities for Cycle ${game?.year || 2028}
            </button>
            <small style="color:var(--muted);display:block;margin-top:6px">Locking commits these quests for the 2-year cycle and activates immediate acceptance bonuses.</small>
          </div>
        ` : ''}

        <!-- Draft-of-7 Hand -->
        <div class="draft-hand-container">
          <div class="draft-hand-header">
            <div>
              <b style="font-size:13.5px;color:var(--gold)">Draft-of-7 Hand (Cycle ${game?.year || 2028})</b>
              <span style="font-size:12px;color:var(--text-muted);display:block">Select up to 3 strategic directives from this cycle's dealt hand of 7 options.</span>
            </div>
            ${!isLocked ? `
              <button type="button" class="button btn-redraw-hand" id="btn-redraw-hand" ${canRedraw ? '' : 'disabled'}>
                🗘 Redraw Hand
              </button>
            ` : '<span style="font-size:12px;color:var(--muted)">Hand Locked for Cycle</span>'}
          </div>
          <div class="draft-hand-grid">
            ${draftCardsHtml}
          </div>
        </div>
      </div>

      <!-- Party Focus Deck (Tier-scaled slots: 3 -> 5 -> 7) -->
      <div class="priority-deck" style="margin-top:28px">
        <div class="priority-deck-header" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
          <div>
            <div class="priority-deck-title">
              <h3>Tier 2 · Party Focus (${maxFocusSlots} Slots)</h3>
              <span class="v07-mini-badge" style="background:#72bbf6;color:#0b1118;font-weight:700">Geographic & Policy Targets</span>
              ${isFocusesLocked ? '<span class="vibe-padlock-badge" style="font-size:11px;color:var(--gold);font-weight:700;margin-left:8px">🔒 LOCKED FOR CYCLE</span>' : ''}
            </div>
            <p class="priority-deck-subtitle" style="margin:4px 0 0">
              Direct up to ${maxFocusSlots} flexible targeted priorities (${safe(tierInfo.name)}: ${maxFocusSlots} slots unlocked; expands at Federally Recognized [5] and Major Party [7] status). Choices stage without bonuses until locked in.
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span style="font-size:13px;color:var(--muted)">${activeAdditionalCount} of ${maxFocusSlots} Slots Assigned</span>
            ${!isFocusesLocked ? `
              <button type="button" class="button button-gold" id="btn-lock-party-focuses" ${activeAdditionalCount === 0 || isDisabled ? 'disabled' : ''} style="font-weight:700;padding:8px 16px;font-size:13px">
                🔒 Lock In Party Focuses
              </button>
            ` : `
              <button type="button" class="button" disabled style="opacity:0.6;font-size:13px;padding:8px 16px">
                ✔ Focuses Committed
              </button>
            `}
          </div>
        </div>
        <div class="additional-priorities-list" style="margin-top:14px">
          ${additionalRowsHtml}
        </div>
      </div>

      ${majorPrioritiesConfirmModalOpen ? majorPrioritiesConfirmModalMarkup() : ''}
    </section>
  `;
}


/* ==========================================================================
   STEP 4: STATE LEGISLATIVE SLATE CONTESTATION
   ========================================================================== */
function renderStateSlatesInteractiveMapBlock(options = {}) {
  const readOnly = Boolean(options.readOnly);
  const year = game.year || 2028;
  const allChambers = window.PartyChairData?.getBicameralChambersForYear
    ? window.PartyChairData.getBicameralChambersForYear(year)
    : [];
  const houseChambers = allChambers.filter((c) => c.chamber === 'house');
  const senateChambers = allChambers.filter((c) => c.chamber === 'senate' || c.chamber === 'unicameral');
  const chambersByKey = new Map(allChambers.map((c) => [`${c.stateId}:${c.chamber}`, c]));

  const identity = playerIdentity();
  const isMajor = (V07 ? V07.isMajorParty(game, 'player') : ['people', 'heritage'].includes(identity));
  const partyTier = getPlayerTierInfo(game).tier;
  const isTier5 = isMajor || partyTier >= 5 || (window.PartyChairEngine?.isMajorParty ? window.PartyChairEngine.isMajorParty(game, 'player') : false);
  const coattailMap = window.PartyChairData?.SLATE_COATTAIL_BY_PARTY_TIER || { 0: 0.25, 1: 0.50, 2: 1.00, 3: 1.50, 4: 2.50, 5: 2.50 };
  const coattailPerChamber = coattailMap[partyTier] ?? 0.25;
  const tierMatrix = window.PartyChairData?.SLATE_TIER_MATRIX || {};
  const tierForChamber = (ch) => {
    if (isTier5) return 5;
    const map = ch.chamber === 'house' ? (game.contestedStateHouseSlates || {}) : (game.contestedStateSenateSlates || {});
    return Number(map[ch.stateId] || 0);
  };
  const slatePool = Number(game.stateLegSlatePool ?? 0);

  const mapStates = MAPS.states.filter((s) => s.id !== 'DC');
  if (!mapStates.some((s) => s.id === selectedSlateMapState)) {
    selectedSlateMapState = 'PA';
  }
  const stateInfos = mapStates.map((st) => computeSlateMapStateInfo(game, st, bicameralChamberFilter, chambersByKey, isTier5, year));
  const infoByState = new Map(stateInfos.map((info) => [info.stateId, info]));
  const selectedInfo = infoByState.get(selectedSlateMapState) || stateInfos[0];

  const gradDefs = `
    <defs>
      ${STATE_SLATE_GRADIENTS.map((g) => `
        <linearGradient id="${g.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${g.startColor}" />
          <stop offset="100%" stop-color="${g.endColor}" />
        </linearGradient>
      `).join('')}
      <linearGradient id="slate-grad-offcycle" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#111827" />
        <stop offset="100%" stop-color="#090d16" />
      </linearGradient>
    </defs>
  `;

  const statePaths = mapStates.map((st) => {
    const info = infoByState.get(st.id);
    const fill = info.isOffCycle ? 'url(#slate-grad-offcycle)' : (info.gradient.fill || `url(#${info.gradient.id})`);
    const isSel = selectedInfo?.stateId === st.id;
    const statusText = info.isOffCycle
      ? `Off-Cycle in ${year}`
      : bicameralChamberFilter === 'house'
        ? `State House: Tier ${info.hTier}/5${info.bonusH ? ` (Bonus ${info.bonusH})` : ''}`
        : bicameralChamberFilter === 'senate'
          ? `${info.senateCh?.chamber === 'unicameral' ? 'Unicameral' : 'State Senate'}: Tier ${info.sTier}/5${info.bonusS ? ` (Bonus ${info.bonusS})` : ''}`
          : `${info.houseCh?.isOnCycle ? `House ${info.hTier}/5` : 'House Off-Cycle'} · ${info.senateCh?.isOnCycle ? `${info.senateCh.chamber === 'unicameral' ? 'Unicameral' : 'Senate'} ${info.sTier}/5` : 'Senate Off-Cycle'}`;
    const actionHint = readOnly
      ? 'Click state to inspect locked-in slates'
      : isTier5
        ? 'Automatic Tier 5 Full Slate'
        : info.isOffCycle
          ? 'Off-cycle this election'
          : 'Left-click: +1 Slate · Right-click: −1 Slate';
    const title = `${info.name} (${st.id}) · ${statusText} · ${actionHint}`;
    const cls = `map-state-shape v111-slate-state${info.isOffCycle ? ' is-offcycle' : ''}${isSel ? ' is-selected' : ''}`;
    return `<path style="fill:${fill}" class="${cls}" d="${st.q.split('!').map(decodePath).join('')}" data-slate-map-state="${st.id}" ${readOnly ? 'data-slate-map-readonly="true"' : ''} data-slate-level="${info.level}" data-slate-total="${info.displayVal}" data-slate-house="${info.hTier}" data-slate-senate="${info.sTier}" tabindex="0"><title>${safe(title)}</title></path>`;
  }).join('');

  const stateLabels = mapStates.map((st) => {
    const info = infoByState.get(st.id);
    const badge = info.isOffCycle
      ? 'Off'
      : (info.displayVal > 0 ? `${info.displayVal}/${info.maxVal}` : '');
    const smallStates = new Set(['RI', 'DE', 'CT', 'NJ', 'MA', 'NH', 'VT', 'MD', 'HI']);
    const yOffset = smallStates.has(st.id) ? 0 : -2.5;
    return `
      <text x="${st.cx}" y="${st.cy + yOffset}" class="map-label" pointer-events="none">${st.id}</text>
      ${badge && !smallStates.has(st.id) ? `<text x="${st.cx}" y="${st.cy + 6.5}" class="v111-slate-count-badge" pointer-events="none">${badge}</text>` : ''}
    `;
  }).join('');

  const renderInspectorChamberCard = (ch) => {
    if (!ch) return '';
    const curTier = tierForChamber(ch);
    const spec = tierMatrix[curTier] || { label: 'Uncontested' };
    const nextCycleLabel = ch.nextElectionYear % 4 === 0 ? 'Presidential' : 'Midterms';
    const voterShiftPct = (curTier * 0.1).toFixed(1);
    const bonusFloor = isTier5 ? 0 : Math.min(5, Math.max(0, Number((ch.chamber === 'house' ? game.bonusStateHouseSlates?.[ch.stateId] : game.bonusStateSenateSlates?.[ch.stateId]) || 0)));
    return `
      <div class="v165-chamber-card ${ch.isOnCycle ? '' : 'v165-chamber-offcycle'} ${curTier > 0 ? 'is-active' : ''}">
        <div class="v165-chamber-head">
          <div>
            <b>${safe(ch.label)}</b>
            <small>${ch.isOnCycle ? `${ch.seatsUp} of ${ch.totalSeats} seats up in ${year}` : `Off-cycle · ${ch.totalSeats} seats (Next: ${ch.nextElectionYear} ${nextCycleLabel})`}</small>
          </div>
          <span class="v14-slate-status ${!ch.isOnCycle ? 'v14-slate-uncontested' : curTier > 0 ? 'v14-slate-contested' : 'v14-slate-uncontested'}">
            ${!ch.isOnCycle ? 'Off-Cycle' : curTier > 0 ? `Tier ${curTier} / 5` : 'Uncontested'}
          </span>
        </div>
        ${!ch.isOnCycle ? `
          <div class="v165-offcycle-badge">🔒 Off-Cycle in ${year} (${ch.nextElectionYear} ${nextCycleLabel})</div>
        ` : `
          <div class="v165-yield-row">
            <small>${safe(spec.label)}${curTier > 0 ? ` · +${voterShiftPct}% state voters (coattail +${coattailPerChamber.toFixed(2)})` : ''}</small>
          </div>
          ${!readOnly ? `
            <div class="v165-stepper">
              <button type="button" class="button button-small" data-slate-step="-1" data-state="${ch.stateId}" data-chamber="${ch.chamber}" ${isTier5 || curTier <= bonusFloor ? 'disabled' : ''}>−</button>
              <span class="v165-stepper-val">Tier ${curTier} / 5${bonusFloor > 0 ? ` <small style="color:var(--gold)">(Bonus: ${bonusFloor})</small>` : ''}</span>
              <button type="button" class="button button-small button-gold" data-slate-step="1" data-state="${ch.stateId}" data-chamber="${ch.chamber}" ${isTier5 || curTier >= 5 || slatePool < 1 ? 'disabled' : ''}>+</button>
            </div>
          ` : ''}
        `}
      </div>
    `;
  };

  return `
    ${readOnly ? `
      <div class="v07-filter-tabs" style="margin:10px 0 8px">
        <button type="button" data-slate-filter="all" class="${bicameralChamberFilter === 'all' ? 'selected' : ''}">All (${allChambers.length})</button>
        <button type="button" data-slate-filter="house" class="${bicameralChamberFilter === 'house' ? 'selected' : ''}">State House (${houseChambers.length})</button>
        <button type="button" data-slate-filter="senate" class="${bicameralChamberFilter === 'senate' ? 'selected' : ''}">State Senate (${senateChambers.length})</button>
      </div>
    ` : ''}
    <div class="v111-slates-map-wrap" id="state-leg-slates-map-wrap">
      <div class="v111-slates-map-hint">
        <span>${readOnly
          ? `Locked-in ${year} state legislative slate commitments · Click any state below to inspect its chambers.`
          : (isTier5 ? 'Tier 5 major parties automatically field full 5/5 candidate slates across all 50 states.' : '<b>Controls:</b> Left-click a state to add <b>+1 slate</b> · Right-click a state to remove <b>−1 slate</b>')}</span>
        <span>Filter Mode: <b style="color:var(--gold)">${bicameralChamberFilter === 'house' ? 'State House (0–5)' : bicameralChamberFilter === 'senate' ? 'State Senate (0–5)' : 'Combined House + Senate (0–10)'}</b></span>
      </div>

      <svg class="us-map-svg v111-slates-map-svg" viewBox="${MAPS.viewBox}" role="img" aria-label="Interactive State Legislative Slates Map">
        ${gradDefs}
        ${statePaths}
        ${stateLabels}
      </svg>

      <div class="v111-slates-legend" role="list" aria-label="Slate Depth Gradient Legend">
        ${STATE_SLATE_GRADIENTS.map((g) => `
          <span class="v111-slates-legend-item" role="listitem">
            <i class="v111-slates-swatch" style="background:linear-gradient(135deg, ${g.startColor}, ${g.endColor})"></i>
            <b>${safe(g.label)}</b>
            <span>(${bicameralChamberFilter === 'all' ? g.rangeLabel.replace(/^\d+ \(|\)$/g, '') : `Tier ${g.tier}`})</span>
          </span>
        `).join('')}
        <span class="v111-slates-legend-item" role="listitem">
          <i class="v111-slates-swatch" style="background:#0f172a;opacity:0.6"></i>
          <span>Off-Cycle</span>
        </span>
      </div>

      ${selectedInfo ? `
        <div class="v111-slates-inspector">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <small style="color:var(--gold);text-transform:uppercase;letter-spacing:0.04em;font-weight:700">Selected State</small>
              <h3 style="margin:2px 0 0 0;font-size:17px">${safe(selectedInfo.name)} (${selectedInfo.stateId})</h3>
            </div>
            <span class="v14-slate-status ${selectedInfo.displayVal > 0 ? 'v14-slate-contested' : 'v14-slate-uncontested'}">
              ${bicameralChamberFilter === 'house' ? `House ${selectedInfo.hTier}/5` : bicameralChamberFilter === 'senate' ? `Senate ${selectedInfo.sTier}/5` : `Total ${selectedInfo.displayVal}/${selectedInfo.maxVal}`}
            </span>
          </div>
          <div class="v111-slates-inspector-chambers">
            ${selectedInfo.houseCh ? renderInspectorChamberCard(selectedInfo.houseCh) : ''}
            ${selectedInfo.senateCh ? renderInspectorChamberCard(selectedInfo.senateCh) : ''}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function step4StateLegMarkup() {
  const identity = playerIdentity();
  const isMajor = (V07 ? V07.isMajorParty(game, 'player') : ['people', 'heritage'].includes(identity));
  const currentPp = window.PartyChairEngine?.getPoliticalPower
    ? window.PartyChairEngine.getPoliticalPower(game)
    : Number(game.politicalPower ?? 50);
  const contestSlatesPpCost = window.PartyChairEngine?.RECRUITMENT_PP_COSTS?.contestSlates ?? 10;

  // Interactive US Map UI for State Legislative Slate Contestation (6 color gradients, left-click add / right-click remove)
  const year = game.year || 2028;
  const allChambers = window.PartyChairData?.getBicameralChambersForYear
    ? window.PartyChairData.getBicameralChambersForYear(year)
    : [];
  const houseChambers = allChambers.filter((c) => c.chamber === 'house');
  const senateChambers = allChambers.filter((c) => c.chamber === 'senate' || c.chamber === 'unicameral');
  const chambersByKey = new Map(allChambers.map((c) => [`${c.stateId}:${c.chamber}`, c]));

  const partyTier = getPlayerTierInfo(game).tier;
  const isTier5 = isMajor || partyTier >= 5 || (window.PartyChairEngine?.isMajorParty ? window.PartyChairEngine.isMajorParty(game, 'player') : false);
  const tierForChamber = (ch) => {
    if (isTier5) return 5;
    const map = ch.chamber === 'house' ? (game.contestedStateHouseSlates || {}) : (game.contestedStateSenateSlates || {});
    return Number(map[ch.stateId] || 0);
  };
  const contestedChambersCount = allChambers.filter((ch) => ch.isOnCycle && tierForChamber(ch) > 0).length;
  const slatePool = Number(game.stateLegSlatePool ?? 0);
  const slatesPerAct = window.PartyChairEngine?.getSlatesAddedPerAction
    ? window.PartyChairEngine.getSlatesAddedPerAction(partyTier)
    : ({ 0: 1, 1: 2, 2: 3, 3: 5, 4: 10, 5: 0 }[partyTier] ?? 1);

  return `
    <section class="panel section-panel">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Step 4 of 5 · Bicameral Interactive Slates Map (${year})</div>
          <h2>State Legislative Slate Contestation</h2>
        </div>
        <span class="turnout-chip ${contestedChambersCount > 0 ? '' : 'warning'}">${isTier5 ? 'Automatic Major Party Slates (All Chambers)' : `${contestedChambersCount} of ${allChambers.length} Chambers Active`}</span>
      </div>
      <p class="map-summary" style="margin-bottom:12px">
        Here, you can contest the state legislative races. Major parties automatically contest every race, while smaller parties need to get candidates to sign up in bunches. Winning seats gives you a better starting point in future years, regardless of party tier
      </p>

      <div class="v14-slate-card" style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div class="v07-filter-tabs">
            <button type="button" data-slate-filter="all" class="${bicameralChamberFilter === 'all' ? 'selected' : ''}">All (${allChambers.length})</button>
            <button type="button" data-slate-filter="house" class="${bicameralChamberFilter === 'house' ? 'selected' : ''}">State House (${houseChambers.length})</button>
            <button type="button" data-slate-filter="senate" class="${bicameralChamberFilter === 'senate' ? 'selected' : ''}">State Senate (${senateChambers.length})</button>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--text)">
            ${isTier5
              ? '<span><b>Slate Pool:</b> All Unlocked (Tier 5)</span>'
              : `<span><b>Slate Pool:</b> <b style="color:var(--gold)" data-slate-pool-count>${slatePool}</b></span>`}
            <span><b>Political Power:</b> <b style="color:var(--gold)">${currentPp} PP</b></span>
            <button type="button" class="button button-small" id="btn-assign-slates-randomly" ${isTier5 || slatePool <= 0 ? 'disabled' : ''}>Assign Randomly</button>
            <button type="button" class="button button-small" id="btn-clear-all-slates" ${isTier5 ? 'disabled' : ''}>Clear all</button>
            <button type="button" class="button button-small button-gold" id="btn-convert-action-to-slates" ${isTier5 || currentPp < contestSlatesPpCost ? 'disabled' : ''}>${isTier5 ? 'All Slates Unlocked (Tier 5)' : `Contest Slates (${contestSlatesPpCost} PP → +${slatesPerAct} Slates)`}</button>
          </div>
        </div>
      </div>

      ${renderStateSlatesInteractiveMapBlock({ readOnly: false })}
    </section>
  `;
}

function renderStatewideExecutiveDrawerMarkup(year) {
  const data = window.PartyChairData || {};
  const registry = Array.isArray(data.STATEWIDE_OFFICES_REGISTRY) ? data.STATEWIDE_OFFICES_REGISTRY : [];
  const isOnCycle = data.isStatewideOfficeOnCycle || (() => true);
  const onCycleOffices = registry.filter((o) => isOnCycle(o, year));
  if (!onCycleOffices.length) return '';

  const byState = {};
  onCycleOffices.forEach((o) => {
    if (!byState[o.stateId]) byState[o.stateId] = [];
    byState[o.stateId].push(o);
  });
  const stateIds = Object.keys(byState).sort();
  const contestedMap = game.contestedStatewideOffices || {};
  const officers = (game.sittingMembers || []).filter((m) => m.office === 'statewide_executive');
  const officerByOfficeId = new Map(officers.map((m) => [m.officeId || `${m.stateId}-${m.subOffice}`, m]));
  const totalContested = onCycleOffices.filter((o) => contestedMap[o.id] || (window.PartyChairEngine?.hasAutomaticStatewideContestation?.(game, o.stateId))).length;

  return `
    <details class="v14-slate-card" style="margin-top:16px">
      <summary style="cursor:pointer;font-weight:700;display:flex;justify-content:space-between;align-items:center">
        <span>Statewide Elected Executive Offices (${year} · ${onCycleOffices.length} On-Cycle Seats across ${stateIds.length} States)</span>
        <span class="turnout-chip">${totalContested} / ${onCycleOffices.length} Contested</span>
      </summary>
      <p class="map-summary" style="margin:8px 0 12px">
        Contest independent statewide constitutional offices—Attorneys General, Secretaries of State, Treasurers, and sectoral commissioners. States where you hold the Governorship or any statewide seat are contested automatically; other seats cost <b>$500K</b> each or <b>$1.5M</b> for a full state slate.
      </p>
      <div class="v165-chamber-grid">
        ${stateIds.map((stId) => {
          const list = byState[stId];
          const autoFree = Boolean(window.PartyChairEngine?.hasAutomaticStatewideContestation?.(game, stId));
          const allContested = autoFree || list.every((o) => contestedMap[o.id]);
          return `
            <div class="v165-chamber-card ${allContested ? 'is-active' : ''}">
              <div class="v165-chamber-head">
                <div>
                  <b>${safe(stId)} Statewide Ticket</b>
                  <small>${list.length} seat${list.length === 1 ? '' : 's'} on ballot · ${autoFree ? 'Auto-Contested' : allContested ? 'Full Slate Filed' : 'Open Contestation'}</small>
                </div>
                ${!allContested ? `<button type="button" class="button button-small button-gold" data-contest-seo-slate="${safe(stId)}">Full Slate ($1.5M)</button>` : '<span class="v14-slate-status v14-slate-contested">Active</span>'}
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
                ${list.map((o) => {
                  const inc = officerByOfficeId.get(o.id);
                  const holderParty = game.statewideOffices?.[o.id] || inc?.party || 'heritage';
                  const isContested = autoFree || Boolean(contestedMap[o.id]);
                  const partyTag = holderParty === 'people' ? 'D' : holderParty === 'heritage' ? 'R' : '3P';
                  return `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;padding:4px 0;border-top:1px solid var(--line)">
                      <div>
                        <b>${safe(o.title)}</b>
                        <div style="color:var(--muted)">${safe(inc?.name || 'Incumbent')} (${partyTag}) · Q ${Number(inc?.quality || 7.0).toFixed(1)}</div>
                      </div>
                      ${isContested
                        ? '<span class="v14-slate-status v14-slate-contested">Filed</span>'
                        : `<button type="button" class="button button-small" data-contest-seo="${safe(o.id)}">Contest ($500K)</button>`}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </details>
  `;
}

function step3PrimariesMarkup() {
  const data = window.PartyChairData;
  const parties = partyList(game);
  const partyOptions = parties.map((p) => {
    const key = (p.id === 'player' && !p.custom) ? (p.baseTemplateId || 'people') : p.id;
    return { id: key, name: p.name, label: `${p.name} Primary` };
  });

  // REQ-111: Strict Party Scoping for Primary Endorsements
  primaryParty = playerIdentity();

  const currentPartyObj = partyOptions.find((p) => p.id === primaryParty) || partyOptions[0];

  if (game.primariesResolved) {
    return `<section class="panel section-panel"><div class="eyebrow">Step 3 of 5 · Primaries Complete</div><h2>${game?.year || 2028} Primary Nominees Selected</h2><p>${safe(game.primaryResultSummary || `The ${game?.year || 2028} primaries have resolved.`)}</p></section>`;
  }

  const senateClass = game.activeSenateClass || 3;
  const senateClassRoman = senateClass === 1 ? 'I' : senateClass === 2 ? 'II' : 'III';
  const activeSenateRacesList = game.activeSenateRaces || data.VERSION_01_SENATE_RACES || [];
  const activeGovStatesList = game.activeGubernatorialStates || data.VERSION_01_GUBERNATORIAL_ELECTIONS || [];

  const senateRaces = activeSenateRacesList.map((race) => {
    const stateObj = STATES.find((s) => s.id === race.state);
    return { id: `senate:${race.state}`, kind: 'senate', stateId: race.state, label: `${race.state} · ${stateObj?.name || race.state} Senate (Class ${senateClassRoman})` };
  });
  const govRaces = activeGovStatesList.map((stateId) => {
    const stateObj = STATES.find((s) => s.id === stateId);
    return { id: `governor:${stateId}`, kind: 'governor', stateId, label: `${stateId} · ${stateObj?.name || stateId} Governor (${game?.year || 2028})` };
  });
  const houseRaces = (data.VERSION_01_HOUSE_DISTRICTS || []).map((district) => ({
    id: `house:${district.id}`,
    kind: 'house',
    stateId: district.stateId,
    label: `House · ${district.id}`,
  }));
  // v0.16.9.1: Other Statewide Offices (on-cycle partisan statewide executives grouped by state)
  const allStatewideRaces = (data.STATEWIDE_OFFICES_REGISTRY || [])
    .map((o) => {
      const stateObj = STATES.find((s) => s.id === o.stateId);
      return {
        id: `statewide:${o.id}`,
        officeId: o.id,
        kind: 'statewide',
        stateId: o.stateId,
        title: o.title,
        officeDef: o,
        nextElectionYear: o.nextElectionYear,
        label: `${o.stateId} · ${o.title} (${stateObj?.name || o.stateId})`,
      };
    });
  const statewideStates = [...new Set(allStatewideRaces.map((r) => r.stateId))].sort();
  if (primaryFilter === 'statewide') {
    if (!primaryStatewideState || !statewideStates.includes(primaryStatewideState)) {
      const fromRace = primaryRace?.startsWith('statewide:') ? primaryRace.split(':')[1].split('-')[0] : null;
      primaryStatewideState = (fromRace && statewideStates.includes(fromRace)) ? fromRace : (statewideStates[0] || 'NC');
    }
  }
  const statewideRacesForSelectedState = allStatewideRaces.filter((r) => r.stateId === primaryStatewideState);

  // REQ-114: State leg races removed from Step 3 and given dedicated Step 4
  const poolByFilter = {
    senate: senateRaces,
    governor: govRaces,
    statewide: statewideRacesForSelectedState.length ? statewideRacesForSelectedState : allStatewideRaces,
    minor: [...senateRaces, ...govRaces],
    house: houseRaces,
  };
  const currentList = poolByFilter[primaryFilter] || senateRaces;
  if (!currentList.some((r) => r.id === primaryRace)) {
    primaryRace = currentList[0]?.id || 'senate:GA';
  }

  const parts = primaryRace.split(':');
  const stateId = parts[0] === 'state-leg' ? parts[1] : parts[1].split('-')[0];
  const stateObj = STATES.find((s) => s.id === stateId);
  const rawField = game.primaryFields?.[primaryRace]?.[primaryParty]
    || (primaryRace.startsWith('statewide:') && window.PartyChairEngine?.version01CandidateField
      ? window.PartyChairEngine.version01CandidateField(game, primaryRace, primaryParty)
      : data.VERSION_01_PRIMARY_FIELD(primaryRace, stateObj?.name || stateId, primaryParty, game.seed));
  const endorsedId = game.primaryEndorsements?.[primaryRace] || game.raceEndorsements?.[primaryRace];
  const field = (rawField || []).map((c) => {
    const norm = V07 ? V07.normalizeCandidateRecord(c, `${game.seed}:${c.id}`) : c;
    return { ...norm, endorsed: Boolean(norm.endorsed || (endorsedId && norm.id === endorsedId)) };
  });

  const sittingIncumbent = field.find((c) => c.isIncumbent || c.incumbent);
  const recruit = field.find((c) => c.recruit) || (() => {
    const r = data.VERSION_01_STATE_RECRUIT(primaryRace, stateObj?.name || stateId, primaryParty, game.seed, game.chairTurn || 0);
    return V07 ? V07.normalizeCandidateRecord(r, `${game.seed}:${primaryRace}:recruit`, r.quality) : r;
  })();
  const stateStandouts = (game.stateLegStandouts?.[primaryParty] || game.stateLegStandouts?.[game.player?.id] || []);
  const matchingStandout = stateStandouts.find((s) => (s.state || s.stateId) === stateId);
  const isStatehouseStandoutRecruit = Boolean(recruit.isStateLegStandout || recruit.office === 'stateLeg' || matchingStandout);
  const recruitPpCost = window.PartyChairEngine?.getCandidateRecruitmentPpCost
    ? window.PartyChairEngine.getCandidateRecruitmentPpCost(game, primaryRace, { candidate: matchingStandout || recruit })
    : (primaryRace.startsWith('house:') ? 2 : primaryRace.startsWith('senate:') ? 5 : primaryRace.startsWith('governor:') ? 8 : 0);
  const canAffordRecruitPp = window.PartyChairEngine?.canAffordPoliticalPower
    ? window.PartyChairEngine.canAffordPoliticalPower(game, recruitPpCost)
    : (Number(game.politicalPower ?? 50) >= recruitPpCost);
  const filterPpCost = window.PartyChairEngine?.getFilteringSupportPpCost
    ? window.PartyChairEngine.getFilteringSupportPpCost(primaryRace)
    : (primaryRace.startsWith('house:') ? 1 : (primaryRace.startsWith('senate:') || primaryRace.startsWith('governor:')) ? 2 : 0);
  const canAffordFilterPp = window.PartyChairEngine?.canAffordPoliticalPower
    ? window.PartyChairEngine.canAffordPoliticalPower(game, filterPpCost)
    : (Number(game.politicalPower ?? 50) >= filterPpCost);
  const happiness = Math.round(game.sittingMemberHappiness ?? 70);
  const endorsedCount = Object.keys(game.primaryEndorsements || {}).length;

  const threshold = ['NC', 'GA', 'OH', 'PA', 'TX', 'MI', 'WI', 'NV', 'AZ', 'FL'].includes(stateId) ? '5%' : '2%';
  const presMarginVal = window.PartyChairEngine?.presidentialStateMargin ? window.PartyChairEngine.presidentialStateMargin(game, stateId) : 0;
  const isSpoiler = Math.abs(presMarginVal) <= 3.5;
  const isDoubleDigit = field.some((c) => (c.poll || 0) >= 10);
  const commissionedPoll = game.commissionedPolls?.[primaryRace];
  const isHouse = primaryRace.startsWith('house:');
  const pollCost = isHouse ? 1.0 : 2.0;

  const benchMembers = (game.roster || []).map((id) => memberById(id)).filter(Boolean);

  const primaryRaceStateId = primaryRace && primaryRace.includes(':') ? primaryRace.split(':')[1].split('-')[0] : null;
  const candidateCards = field.map((candidate) => {
    const isThisEndorsed = candidate.endorsed || endorsedId === candidate.id;
    const isThisIncumbent = Boolean(candidate.isIncumbent || candidate.incumbent);
    const triggersBacklash = Boolean(sittingIncumbent && !isThisIncumbent);
    const ratings = candidate.ratings || {};
    const eraBadges = candidateEraBadgeMarkup(candidate, primaryRaceStateId || candidate.stateId);

    // REQ-212: Qualitative Vetting Tier & Vet Candidate Action
    const vettingRecord = game.candidateVetting?.[candidate.id] || (candidate.isVetted ? {
      vetted: true,
      tier: candidate.vulnerabilityTier || 'Clean',
      label: candidate.vulnerabilityTier === 'Toxic' ? 'Toxic Record' : candidate.vulnerabilityTier === 'Baggage' ? 'Significant Baggage' : candidate.vulnerabilityTier === 'Minor' ? 'Minor Vulnerabilities' : 'Clean Record',
      summary: candidate.vettingReport || 'Clean Record — Comprehensive vetting reveals no significant liabilities.'
    } : null);
    const isVetted = Boolean(candidate.isVetted || vettingRecord?.vetted);
    const vettingTier = vettingRecord?.tier || (candidate.vulnerabilityTier || 'Clean');
    const tierClass = `tier-${vettingTier.toLowerCase()}`;
    const vettingBadge = isVetted
      ? `<span class="v07-mini-badge v07-vetting-badge ${tierClass}" title="${safe(vettingRecord?.summary || 'Candidate has been formally vetted')}">Vetted: ${safe(vettingRecord?.label || vettingTier)}</span>`
      : '';
    const vetButton = (!isVetted && game.phase === 'organizing')
      ? `<button type="button" class="button button-small v07-vet-btn" data-action="vet-candidate" data-candidate="${candidate.id}" title="Spend $500k to conduct comprehensive background opposition vetting" ${(game.treasury || 0) < 0.5 ? 'disabled' : ''}>Vet Candidate ($500k)</button>`
      : '';

    return `<article class="v07-candidate-card ${isThisEndorsed ? 'endorsed' : ''} ${triggersBacklash ? 'backlash-risk' : ''}">
      <div class="v07-candidate-top">
        <div>
          <div class="v07-candidate-badges">
            <b>${safe(candidate.name)}</b>
            ${isThisIncumbent ? `<span class="v07-incumbent-badge" title="Sitting member of Congress/Governor">INCUMBENT</span>` : ''}
            ${candidate.recruit ? `<span class="v07-mini-badge">STATE RECRUIT</span>` : ''}
            ${(candidate.isStateLegStandout || candidate.office === 'stateLeg') ? `<span class="v07-mini-badge statehouse-standout-badge">★ SITTING STATE LAWMAKER</span>` : ''}
            ${eraBadges}
            ${vettingBadge}
            ${memberMetricsBadgesMarkup(candidate, `<span class="v07-quality-badge">Quality ${candidate.quality || 6}/10</span>`)}
          </div>
          <small>${safe(resolveMemberFactionName(candidate))} · Primary Poll: <b>${Math.max(0, Math.round(candidate.poll || 15))}%</b></small>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          ${vetButton}
          <button type="button" class="button ${isThisEndorsed ? 'button-gold' : ''}"
            data-action="candidate-endorse"
            data-race="${primaryRace}"
            data-party="${primaryParty}"
            data-candidate="${candidate.id}"
            title="${isThisEndorsed ? 'Filtered national party support active for this candidate' : `Filter national party resources and institutional backing (${filterPpCost} PP, +10 pts in primary)`}"
            ${game.phase !== 'organizing' || isThisEndorsed || !canAffordFilterPp ? 'disabled' : ''}>
            ${isThisEndorsed ? 'Filtered Support ✓' : `Filtering support${filterPpCost > 0 ? ` (${filterPpCost} PP)` : ' (0 PP)'}`}
          </button>
        </div>
      </div>
      ${isVetted && vettingRecord?.summary ? `<div class="v07-vetting-report ${tierClass}" style="margin:6px 0;font-size:12px;font-style:italic;color:var(--text-muted);">${safe(vettingRecord.summary)}</div>` : ''}
      ${triggersBacklash ? `<div class="v07-backlash-warning">⚠ Sitting Incumbent Protection Alert: Filtering support for ${safe(candidate.name)} instead of incumbent ${safe(sittingIncumbent.name)} causes <b>-18 Sitting Member Happiness</b> and <b>-8 Base Supporter Trust</b>.</div>` : ''}
      ${statBarsMarkup(ratings, false)}
    </article>`;
  }).join('');

  return `
        <section class="panel section-panel candidate-panel">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Step 3 of 5 · The Recruitment Phase</div>
          <h2>Filter Primary Support</h2>
        </div>
        <div class="v07-happiness-pill ${happiness < 45 ? 'bad' : happiness < 65 ? 'warn' : ''}">
          Sitting Member Happiness: <b>${happiness}/100</b>
        </div>
      </div>
      <p class="section-intro">Inspect 10-stat ratings, Fame scores, and incumbent status across every active <b>Senate Class ${senateClassRoman}</b> and <b>${game?.year || 2028} Governor</b> primary. Filter support for 1 candidate per race (${endorsedCount} total race filtered support allocation${endorsedCount === 1 ? '' : 's'} active). Small parties without filed candidates can recruit state prospects below.</p>

      <div class="v07-filter-tabs">
        <button type="button" data-primary-filter="senate" class="${primaryFilter === 'senate' ? 'selected' : ''}">Senate Class ${senateClassRoman} (${senateRaces.length})</button>
        <button type="button" data-primary-filter="governor" class="${primaryFilter === 'governor' ? 'selected' : ''}">${game?.year || 2028} Governors (${govRaces.length})</button>
        <button type="button" data-primary-filter="statewide" class="${primaryFilter === 'statewide' ? 'selected' : ''}">Other Statewide Offices (${allStatewideRaces.length})</button>
        <button type="button" data-primary-filter="house" class="${primaryFilter === 'house' ? 'selected' : ''}">House (${houseRaces.length})</button>
      </div>

      ${(primaryFilter === 'senate' || primaryFilter === 'governor' || primaryFilter === 'minor') ? `
        <div class="v07-race-pills">
          ${currentList.map((r) => {
            const hasEndorsed = Boolean(game.primaryEndorsements?.[r.id] || game.raceEndorsements?.[r.id]);
            return `<button type="button" class="v07-race-pill ${primaryRace === r.id ? 'selected' : ''} ${hasEndorsed ? 'done' : ''}" data-pick-race="${r.id}">${safe(r.stateId)} ${hasEndorsed ? '✓' : ''}</button>`;
          }).join('')}
        </div>` : ''}

      ${primaryFilter === 'statewide' ? `
        <div class="v07-race-pills" style="margin-bottom:8px">
          ${statewideStates.map((stId) => {
            const stRaces = allStatewideRaces.filter((r) => r.stateId === stId);
            const anyEndorsed = stRaces.some((r) => Boolean(game.primaryEndorsements?.[r.id] || game.raceEndorsements?.[r.id]));
            return `<button type="button" class="v07-race-pill ${primaryStatewideState === stId ? 'selected' : ''} ${anyEndorsed ? 'done' : ''}" data-pick-statewide-state="${stId}">${safe(stId)} (${stRaces.length}) ${anyEndorsed ? '✓' : ''}</button>`;
          }).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;padding:8px 10px;background:var(--panel2);border:1px solid var(--line);border-radius:8px">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${statewideRacesForSelectedState.map((r) => {
              const hasEndorsed = Boolean(game.primaryEndorsements?.[r.id] || game.raceEndorsements?.[r.id]);
              const isOn = data.isStatewideOfficeOnCycle ? data.isStatewideOfficeOnCycle(r.officeDef || r, game.year || 2028) : true;
              const cycleTag = isOn ? '' : ` (Off-Cycle · ${r.nextElectionYear || ((game.year || 2028) + 2)})`;
              return `<button type="button" class="button button-small ${primaryRace === r.id ? 'button-gold' : ''}" data-pick-race="${r.id}" style="${isOn ? '' : 'opacity:0.75'}">${safe(r.title)}${safe(cycleTag)} ${hasEndorsed ? '✓' : ''}</button>`;
            }).join('')}
          </div>
          ${(() => {
            const autoFree = Boolean(window.PartyChairEngine?.hasAutomaticStatewideContestation?.(game, primaryStatewideState));
            const curOfficeId = primaryRace.startsWith('statewide:') ? primaryRace.split(':')[1] : '';
            const curContested = autoFree || Boolean(game.contestedStatewideOffices?.[curOfficeId]);
            const allStContested = autoFree || statewideRacesForSelectedState.every((r) => Boolean(game.contestedStatewideOffices?.[r.officeId]));
            if (allStContested) return '<span class="v14-slate-status v14-slate-contested">Statewide Slate Contested</span>';
            return `<div style="display:flex;gap:6px">
              ${!curContested && curOfficeId ? `<button type="button" class="button button-small" data-contest-seo="${safe(curOfficeId)}">Contest Seat ($500K)</button>` : ''}
              <button type="button" class="button button-small button-gold" data-contest-seo-slate="${safe(primaryStatewideState)}">Full ${safe(primaryStatewideState)} Slate ($1.5M)</button>
            </div>`;
          })()}
        </div>` : ''}

      <div class="inline-controls" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <select id="primary-race" style="flex:2">${currentList.map((race) => `<option value="${race.id}" ${primaryRace === race.id ? 'selected' : ''}>${safe(race.label)} ${game.primaryEndorsements?.[race.id] ? '✓' : ''}</option>`).join('')}</select>
        <select id="primary-party" style="flex:1" disabled title="Locked to your party (${safe(currentPartyObj?.name || primaryParty)})">
          <option value="${safe(primaryParty)}" selected>${safe(currentPartyObj?.name || primaryParty)} Primary (Active)</option>
        </select>
        <button type="button" class="button button-small button-gold" data-action="commission-poll-btn" data-race="${primaryRace}" ${game.treasury < pollCost ? 'disabled' : ''}>
          Commission Poll ($${pollCost}M)
        </button>
      </div>

      <!-- Minor Party Race Tracking & Ballot Access Alerts -->
      <div class="vibe-race-alerts" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px">
        <span class="ballot-access-badge" style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(85,191,120,0.15);border:1px solid #55bf78;border-radius:4px;font-size:12px;font-weight:600;color:#55bf78" title="Statutory retention threshold to preserve statewide minor party ballot line">
          🏛 Ballot Access Battle (${threshold} Retention Threshold)
        </span>
        ${isSpoiler ? `
          <span class="spoiler-alert-badge" style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(231,76,60,0.15);border:1px solid #e74c3c;border-radius:4px;font-size:12px;font-weight:600;color:#e74c3c" title="Projected minor vote margin falls within major party spread">
            ⚠️ Spoiler Contested Race
          </span>
        ` : ''}
        ${isDoubleDigit ? `
          <span class="viability-alert-badge" style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(226,189,112,0.15);border:1px solid var(--gold);border-radius:4px;font-size:12px;font-weight:600;color:var(--gold)" title="Minor party candidate exceeds double-digit statutory benchmark">
            ⚡ Double-Digit Viable (≥10%)
          </span>
        ` : ''}
      </div>

      ${commissionedPoll ? `
        <div class="commissioned-poll-snapshot" style="padding:10px 14px;background:rgba(226,189,112,0.12);border:1px solid var(--gold);border-radius:6px;margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="color:var(--gold);font-size:12px;text-transform:uppercase">🎯 Commissioned Accurate Poll Snapshot</b>
            <small style="color:var(--text-muted)">Conducted ${safe(commissionedPoll.timestamp)}</small>
          </div>
          <div style="display:flex;gap:14px;margin-top:6px;font-size:13px;flex-wrap:wrap">
            <span>Democratic: <b>${commissionedPoll.shares.people}%</b></span>
            <span>Republican: <b>${commissionedPoll.shares.heritage}%</b></span>
            <span>Libertarian: <b>${commissionedPoll.shares.liberty}%</b></span>
            <span>Green: <b>${commissionedPoll.shares.green}%</b></span>
            <span style="color:var(--gold)">Leader: <b>${safe(commissionedPoll.leader)} (+${commissionedPoll.margin}%)</b></span>
          </div>
        </div>
      ` : ''}

      ${benchMembers.length > 0 ? `
        <div class="deploy-bench-leader-strip" style="margin:10px 0 16px;padding:10px 14px;background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.18);border-radius:6px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <b style="font-size:13px;color:var(--gold)">Deploy Bench Leader to Run</b>
            <small style="display:block;color:var(--text-muted)">Transfers personal Fame & Popularity directly into candidate baseline quality.</small>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <select id="deploy-leader-select" style="padding:4px 8px;border-radius:4px;background:var(--surface,#18202c);color:#fff;border:1px solid rgba(255,255,255,0.2)">
              ${benchMembers.map((m) => `<option value="${m.id}">${safe(m.name)} (Fame ${m.fame || 50} · Pop ${m.popularity || 50})</option>`).join('')}
            </select>
            <button type="button" class="button button-small button-gold" data-action="deploy-leader-candidate-btn" data-race="${primaryRace}">Deploy Candidate</button>
          </div>
        </div>
      ` : ''}

      <div class="v07-candidate-grid">
        ${field.length > 0 ? candidateCards : `
          <div class="empty-field-notice" style="grid-column:1 / -1;padding:24px 20px;text-align:center;background:rgba(255,255,255,0.02);border:1px dashed rgba(255,255,255,0.14);border-radius:8px;">
            <p style="margin:0 0 6px 0;font-size:14px;font-weight:600;color:var(--text)">No candidates currently filed in the ${safe(currentPartyObj?.name || primaryParty)} primary.</p>
            <p style="margin:0;font-size:12.5px;color:var(--text-muted)">Encourage and recruit a candidate below to field this seat for your party.</p>
          </div>
        `}
      </div>

      <article class="recruit-prospect v07-recruit-card">
        <div class="v07-recruit-info">
          <div class="eyebrow">${safe(stateObj?.name || stateId)} · ${safe(currentPartyObj?.name || primaryParty)} State Candidate Recruit (Avg Quality 5)</div>
          <div class="v07-candidate-badges">
            <b>${safe(matchingStandout ? matchingStandout.name : recruit.name)}</b>
            ${isStatehouseStandoutRecruit ? `<span class="v07-mini-badge statehouse-standout-badge">★ SITTING STATE LAWMAKER</span>` : ''}
            <span class="v07-quality-badge">Quality: ?/10</span>
          </div>
          ${(() => {
            const activeFactions = (game.factions || []).filter((f) => f && f.partyId === primaryParty);
            const fallbackFactions = activeFactions.length ? activeFactions : (window.PartyChairData?.FACTIONS_CATALOG || []).filter((f) => f && f.partyId === primaryParty);
            const defaultFid = matchingStandout?.factionId || recruit.factionId || fallbackFactions[0]?.id || '';
            if (!fallbackFactions.length) return '';
            return `<label style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:12px;"><span>Faction</span><select id="recruit-faction-select" ${field.some((c) => c.recruit) ? 'disabled' : ''}>${fallbackFactions.map((f) => `<option value="${safe(f.id)}" ${f.id === defaultFid ? 'selected' : ''}>${safe(f.name || f.id)}</option>`).join('')}</select></label>`;
          })()}
        </div>
        <button type="button" class="button button-small" data-action="encourage-state-recruit" data-race="${primaryRace}" data-party="${primaryParty}"
          ${game.phase !== 'organizing' || !canAffordRecruitPp || field.some((c) => c.recruit) ? 'disabled' : ''}>
          ${field.some((c) => c.recruit) ? 'In Primary ✓' : `Recruit · ${recruitPpCost} PP`}
        </button>
      </article>

      ${(() => {
        const isThirdOrCustom = Boolean(game.player?.custom) || !['people', 'heritage'].includes(primaryParty);
        const isFusionRace = ['senate:', 'governor:', 'house:'].some((prefix) => String(primaryRace).startsWith(prefix));
        if (!isThirdOrCustom || !isFusionRace) return '';
        const tierInfo = getPlayerTierInfo(game);
        const incomingReverseOffers = typeof window.PartyChairEngine?.getEligibleReverseFusionOffers === 'function'
          ? window.PartyChairEngine.getEligibleReverseFusionOffers(game)
          : [];
        const reverseOffersHtml = incomingReverseOffers.length ? `
          <div class="v159-fusion-card" style="border-color:var(--gold);margin-bottom:12px">
            <div class="eyebrow" style="color:var(--gold)">Incoming Cross-Endorsement Offer${incomingReverseOffers.length > 1 ? 's' : ''}</div>
            <h4 style="margin:4px 0 8px">Major-Party Endorsement${incomingReverseOffers.length > 1 ? 's' : ''} Available</h4>
            ${incomingReverseOffers.map((off) => `
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;background:rgba(255,255,255,0.03);border:1px solid var(--line);border-radius:8px;margin-bottom:6px">
                <div>
                  <b>${safe(off.majorPartyLabel)}</b> offers to endorse your candidate in <b>${safe(off.raceLabel)}</b>
                  <div style="font-size:12px;color:var(--muted)">Voter share in ${safe(off.stateId)}: You ${off.minorVoterPct.toFixed(1)}% vs ${safe(off.majorPartyLabel)} ${off.majorVoterPct.toFixed(1)}%</div>
                </div>
                <div style="display:flex;gap:6px">
                  <button type="button" class="button button-small button-gold" data-accept-reverse-fusion="${safe(off.raceId)}" data-major-party="${safe(off.majorPartyId)}">Accept Endorsement</button>
                  <button type="button" class="button button-small" data-decline-reverse-fusion="${safe(off.raceId)}" data-major-party="${safe(off.majorPartyId)}">Decline</button>
                </div>
              </div>
            `).join('')}
          </div>` : '';
        const existingFusion = game.fusionEndorsements?.[primaryRace];
        const pledges = window.PartyChairData?.FUSION_POLICY_PLEDGES || [
          { id: 'pledge-electoral-reform', label: 'Ballot Access & Ranked-Choice Pledge', description: 'Commits the cross-endorsed nominee to back open ballot access and anti-spoiler electoral reforms.' },
        ];
        const defaultPartner = fusionPartnerSelection || (['green', 'socialist'].includes(primaryParty) ? 'people' : ['liberty', 'constitution'].includes(primaryParty) ? 'heritage' : 'people');
        const activePledge = pledges.find((pl) => pl.id === fusionPledgeSelection) || pledges[0];
        const totalFusions = Object.keys(game.fusionEndorsements || {}).length;
        const leverage = Number(game.fusionLegislativeLeverage || 0);

        if (existingFusion) {
          return `${reverseOffersHtml}
            <div class="v159-fusion-card v159-fusion-active">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <div class="eyebrow" style="color:var(--gold)">Active Fusion Ballot Line · Cross-Endorsement Secured</div>
                  <b style="font-size:15px">${safe(existingFusion.candidateName)} (${existingFusion.partnerPartyId === 'people' ? 'Democratic' : 'Republican'} + ${safe(game.player.name)} Fusion Line)</b>
                </div>
                <span class="v159-sys-badge sys-rcv">Fusion Active ✓</span>
              </div>
              <p style="margin:6px 0 0;font-size:12.5px;color:var(--muted)">
                Signed Pledge: <b style="color:var(--text)">${safe(existingFusion.policyPledgeLabel)}</b> · Delivers state ballot retention credit, fusion-line voter conversions, and legislative leverage on victory.
              </p>
            </div>
          `;
        }

        if (tierInfo.tier < 2) {
          return `
            <div class="v159-fusion-card" style="opacity:0.78">
              <div class="eyebrow">Fusion Voting & Cross-Endorsement Ballot Line</div>
              <b style="font-size:14px">🔒 Unlocks at Ballot-Qualified Minor Status (Tier 2)</b>
              <p style="margin:5px 0 0;font-size:12.5px;color:var(--muted)">
                Reach 2% national presidential vote or secure multi-state ballot lines to cross-endorse major-party nominees in exchange for binding Policy Pledges, ballot retention credit, and voter registration growth.
              </p>
            </div>
          `;
        }

        return `${reverseOffersHtml}
          <div class="v159-fusion-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">
              <div>
                <div class="eyebrow" style="color:#7ee3d4">Fusion Voting & Cross-Endorsement Ballot Line</div>
                <b style="font-size:15px">Offer Your Ballot Line to a Major-Party Nominee</b>
                <p style="margin:4px 0 0;font-size:12.5px;color:var(--muted)">
                  Instead of running a spoiler campaign in ${safe(primaryRace)}, cross-endorse a friendly major-party nominee who signs your Policy Pledge. Earns state ballot retention credit, voter registration conversions, and ideological leverage.
                </p>
              </div>
              ${(totalFusions > 0 || leverage > 0) ? `<span class="turnout-chip">${totalFusions} Fusion Line${totalFusions === 1 ? '' : 's'} · ${leverage} Leg. Leverage</span>` : ''}
            </div>
            <div class="v159-fusion-controls">
              <div>
                <label for="fusion-partner-select">Major-Party Nominee</label>
                <select id="fusion-partner-select">
                  <option value="people" ${defaultPartner === 'people' ? 'selected' : ''}>Democratic Party Nominee</option>
                  <option value="heritage" ${defaultPartner === 'heritage' ? 'selected' : ''}>Republican Party Nominee</option>
                </select>
              </div>
              <div>
                <label for="fusion-pledge-select">Required Policy Pledge</label>
                <select id="fusion-pledge-select">
                  ${pledges.map((pl) => `<option value="${safe(pl.id)}" ${activePledge.id === pl.id ? 'selected' : ''}>${safe(pl.label)}</option>`).join('')}
                </select>
              </div>
              <button type="button" class="button button-small button-gold" id="btn-offer-fusion-endorsement" data-race="${safe(primaryRace)}"
                ${game.phase !== 'organizing' ? 'disabled' : ''}>
                Offer Fusion Line
              </button>
            </div>
            <small style="display:block;margin-top:8px;color:var(--muted);font-size:12px">
              <b>Pledge Terms:</b> ${safe(activePledge.description || '')}
            </small>
          </div>
        `;
      })()}
    </section>`;
}

function availableBillEndorsers() {
  const endorsed = game.pendingBill?.endorsements || [];
  const allies = { organizers: ['workers', 'localists'], workers: ['organizers', 'reformers'], reformers: ['organizers', 'funders'], localists: ['pragmatists', 'organizers'], pragmatists: ['localists', 'funders'], funders: ['pragmatists', 'workers'] };
  const bill = BILLS.find((candidate) => candidate.id === game.pendingBill?.id);
  const allowed = endorsed.length ? new Set(endorsed.flatMap((id) => allies[id] || [])) : new Set(bill?.supporters || []);
  const pse = window.PartySystemsEngine;
  const tripartite = pse && game.pendingBill ? pse.getBillSignoffRequirement(game, game.pendingBill) : { required: false };
  const baseMatches = FACTIONS.filter((faction) => allowed.has(faction.id) && !endorsed.includes(faction.id));
  if (tripartite.required && pse) {
    const allFacs = [...FACTIONS, ...(game.factions || [])];
    const seen = new Set(baseMatches.map((f) => f.id));
    allFacs.forEach((f) => {
      if (!f || seen.has(f.id) || endorsed.includes(f.id)) return;
      if (pse.isLaborFaction(f) || pse.isBusinessFaction(f)) {
        seen.add(f.id);
        baseMatches.push(f);
      }
    });
  }
  return baseMatches;
}

function legislationMarkup() {
  const bill = BILLS.find((candidate) => candidate.id === game.pendingBill?.id);
  const passed = (game.passedBills || []).slice(-5).reverse();
  if (!bill && !passed.length) return `<p class="quiet-note">No state policy bills have been introduced yet. Choose an eligible state in Step 4 to enact state policy legislation.</p>`;
  const billStatus = bill ? `<div class="bill-status"><b>${safe(bill.name)} (${safe(game.pendingBill.stateName || game.pendingBill.stateId)})</b><small>${safe(bill.effect)}</small><div class="bill-chain">${game.pendingBill.endorsements.length ? game.pendingBill.endorsements.map((id) => `<span>${safe(FACTIONS.find((faction) => faction.id === id)?.name || id)}</span>`).join('<i>→</i>') : '<span>Awaiting first endorsement</span>'}</div><small>${game.pendingBill.endorsements.length} faction endorsement(s)</small></div>` : '';
  const history = passed.map((entry) => {
    const item = BILLS.find((candidate) => candidate.id === entry.id);
    const boostVal = Number(entry.boost !== undefined ? entry.boost : 3.5);
    const sign = boostVal >= 0 ? '+' : '';
    return item ? `<div class="passed-bill"><span>${entry.stateId || entry.year}</span><b>${safe(item.name)} (${sign}${boostVal.toFixed(1)} support in ${safe(entry.stateName || entry.stateId || 'state')})</b></div>` : '';
  }).join('');
  return `${billStatus}${history ? `<div class="passed-bills"><small>Recently enacted</small>${history}</div>` : ''}`;
}

function step4WorkMarkup() {
  const currentPp = window.PartyChairEngine?.getPoliticalPower
    ? window.PartyChairEngine.getPoliticalPower(game)
    : Number(game.politicalPower ?? 50);
  const canAffordPp = (cost) => currentPp >= cost;
  const disabled = game.phase === 'complete' ? 'disabled' : '';
  const identity = playerIdentity();
  const activeBill = BILLS.find((bill) => bill.id === game.pendingBill?.id);
  const happiness = game.sittingMemberHappiness ?? 70;
  const requiredEndorsements = happiness >= 75 || (happiness >= 55 && game.seats >= 218) ? 2 : 3;
  const unpassedBills = BILLS;
  const leastExpensiveBill = Math.min(...unpassedBills.map((bill) => bill.cost));
  const endorsers = availableBillEndorsers();

  // REQ-14: State-Targeted Policy Bills (States where player party controls >= 1 legislative chamber)
  const billEligibleStates = STATES.filter((s) => V07 ? V07.canIntroduceBillInState(game, s.id, identity) : true);

  // REQ-168: Tour pool strictly restricted to actively appointed Party Leaders
  const appointedLeaderIds = Object.values(game.leadershipRoles?.player || game.player?.leadershipRoles || {}).filter(Boolean);
  const partyLeaderPool = appointedLeaderIds
    .map((id) => memberById(id))
    .filter((m) => m && (m.party === identity || (identity === 'player' && (!m.party || m.party === 'player'))));

  const smallDonorTier = Math.max(0, Math.min(5, Math.round(Number(window.PartyChairEngine?.getPartyInstitutionalTier?.(game, 'player') ?? getPlayerTierInfo(game).tier ?? 0))));
  const smallDonorYield = Number(window.PartyChairEngine?.TIER_FUNDRAISING_YIELD_MILLIONS?.[smallDonorTier] ?? [0.25, 0.5, 1.0, 2.5, 10.0, 25.0][smallDonorTier] ?? 0.25);
  const smallDonorYieldLabel = smallDonorYield < 1 ? `$${Math.round(smallDonorYield * 1000)}K` : `$${smallDonorYield.toFixed(1)}M`;

  // Active races for recruit shortcut
  const recruitSenateClass = game.activeSenateClass || 3;
  const recruitSenateRoman = recruitSenateClass === 1 ? 'I' : recruitSenateClass === 2 ? 'II' : 'III';
  const activeSenateRacesList2 = game.activeSenateRaces || window.PartyChairData.VERSION_01_SENATE_RACES || [];
  const activeGovStatesList2 = game.activeGubernatorialStates || window.PartyChairData.VERSION_01_GUBERNATORIAL_ELECTIONS || [];
  const recruitRaces = [
    ...activeSenateRacesList2.map((r) => ({ id: `senate:${r.state}`, label: `Senate Class ${recruitSenateRoman} · ${r.state}` })),
    ...activeGovStatesList2.map((st) => ({ id: `governor:${st}`, label: `Governor ${game?.year || 2028} · ${st}` })),
  ];

  return `
    <section class="panel action-panel">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Step 5 of 5 · The Recruitment Phase</div>
          <h2>Execute Party Machine Operations</h2>
        </div>
        <span class="action-count">${currentPp} <small>PP available</small></span>
      </div>
      <div class="v13-action-pool-meter">
        <span class="v13-action-counter-pill">[ ${currentPp} Political Power Available ]</span>
        <p>Spend Political Power (PP) and committee funds on 50-state operations, legislative bills, voter drives, and candidate recruitment before advancing to primaries and the general campaign.</p>
      </div>
      ${activeEraFeedbackBannerMarkup()}

      <div class="action-grid">
        <!-- 1. Statewide Voter Registration & Outreach -->
        ${(() => {
          const regTier = getPlayerTierInfo(game).tier;
          const regSpec = window.PartyChairEngine?.getRegistrationTierSpec
            ? window.PartyChairEngine.getRegistrationTierSpec(regTier)
            : { cost: 0, ppCost: Math.max(1, regTier * 2), yield: [250, 1000, 2500, 5000, 7500, 10000][regTier] ?? 250 };
          const regYield = Math.round(regSpec.yield * (game.registrationRateMultiplier || 1) *
            (window.CoalitionPoliticsSystem?.getEligibilityVoterRegMultiplier?.(game, 'player') ?? 1));
          const regPpCost = Math.max(1, Number.isFinite(Number(regSpec.ppCost)) ? Number(regSpec.ppCost) : Math.max(1, regTier * 2));
          const regStateId = getSelectedActionState('reg-state', mapState);
          const regUsedInState = Math.max(0, Math.round(Number(game.stateOutreachVotersThisCycle?.[regStateId] || 0)));
          const getCap = (sid) => (window.PartyChairEngine?.getMaxStateOutreachVotersPerCycle
            ? window.PartyChairEngine.getMaxStateOutreachVotersPerCycle(game, sid)
            : (Number(game?.federalReforms?.electoralVotesByState?.[sid] ?? (STATES.find((x) => x.id === sid)?.ev || 3)) * 10000));
          const regStateCap = getCap(regStateId);
          const regAtStateCap = regUsedInState >= regStateCap;
          const getNvRec = (sid) => (window.PartyChairEngine?.getStateNonVotingPopulations ? window.PartyChairEngine.getStateNonVotingPopulations(game, sid) : (game.nonVotingPopulations?.[sid] || null));
          const regNvRec = getNvRec(regStateId);
          const regNonVotersAvail = Number(regNvRec?.nonVoters ?? 0);
          const regNonVotersDepleted = regNvRec !== null && regNonVotersAvail <= 0;
          const regDisabled = disabled || !canAffordPp(regPpCost) || regAtStateCap || regNonVotersDepleted;
          const _regCenterMap = window.PartyChairEngine?.buildStateIdeologicalCenterMap
            ? window.PartyChairEngine.buildStateIdeologicalCenterMap(game)
            : null;
          const getRecruitMod = (sid) => (window.PartyChairEngine?.getStateNonVoterRecruitmentModifier
            ? window.PartyChairEngine.getStateNonVoterRecruitmentModifier(game, 'player', sid, _regCenterMap)
            : null);
          const regMod = getRecruitMod(regStateId);
          const regEffYield = regMod ? Math.max(1, Math.round(regYield * regMod.finalMultiplier)) : regYield;
          const regProjectedVoters = regNonVotersDepleted
            ? 0
            : Math.min(regEffYield, regNvRec ? regNonVotersAvail : regEffYield, Math.max(0, regStateCap - regUsedInState));
          const regTurfBadge = regMod ? `<span>Turf Rating: <b>${safe(regMod.effectiveFitLabel || 'Moderate Turf')}</b> (${Math.round((regMod.baseFitMult || 0) * 100)}%)</span>` : '';
          const regBorderBadge = (regMod && regMod.borderSeatCount > 0)
            ? ` · <span style="color:#86efac">+${regMod.borderSeatPct}% Bordering State Leg (${regMod.borderSeatCount} seats)</span>`
            : '';
          const regFitHtml = `<div class="v126-recruit-fit-box" style="font-size:11.5px;margin:4px 0 8px;padding:6px 8px;border-radius:6px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.35);line-height:1.45">
            <div style="color:#e2e8f0">Projected Recruitment: <b>+${regProjectedVoters.toLocaleString()} voters</b></div>
            ${regTurfBadge ? `<div style="color:#cbd5e1;margin-top:2px">${regTurfBadge}${regBorderBadge}</div>` : ''}
          </div>`;
          return `
        <div class="action-card v164-registration-card">
          <div class="action-head"><i>📋</i><b>Statewide Voter Registration &amp; Outreach</b><span>${regPpCost} PP · Free ($0M)</span></div>
          <p>Target demographic communities or unaligned Independents inside a state to permanently expand your party's registered voter base (+${regProjectedVoters.toLocaleString()} voters · ${regUsedInState.toLocaleString()}/${regStateCap.toLocaleString()} cycle state limit).</p>
          ${regNvRec ? `<div style="font-size:11.5px;margin:4px 0 4px;color:${regNonVotersDepleted ? '#f87171' : '#86efac'}">${regNonVotersDepleted ? '⚠ Non-Voters pool depleted (0 remaining) — no new voters can be registered here until annual replenishment.' : `Recruitable Non-Voters in ${safe(regStateId)}: <b>${regNonVotersAvail.toLocaleString()}</b>`}</div>` : ''}
          ${regFitHtml}
          <div class="inline-controls">
            <select id="reg-state">${STATES.map((s) => {
              const sUsed = Math.max(0, Math.round(Number(game.stateOutreachVotersThisCycle?.[s.id] || 0)));
              const sCap = getCap(s.id);
              const sCapK = `${Math.round(sCap / 1000)}k`;
              const sNv = getNvRec(s.id);
              const sMod = getRecruitMod(s.id);
              const sRawYield = sMod ? Math.max(1, Math.round(regYield * sMod.finalMultiplier)) : regYield;
              const sAvail = sNv ? Math.max(0, Number(sNv.nonVoters || 0)) : sRawYield;
              const sProj = Math.min(sRawYield, sAvail, Math.max(0, sCap - sUsed));
              const votersTag = ` · +${sProj.toLocaleString()} voters`;
              const depTag = (sNv && Number(sNv.nonVoters || 0) <= 0) ? ' · Non-Voters Depleted' : '';
              return `<option value="${s.id}" ${s.id === regStateId ? 'selected' : ''}>${s.id} · ${safe(s.name)} (${sUsed.toLocaleString()}/${sCapK}${votersTag}${depTag})</option>`;
            }).join('')}</select>
            <button type="button" class="button button-small button-gold" data-action="voter-registration-drive" ${regDisabled ? 'disabled' : ''}>${regNonVotersDepleted ? 'Non-Voters Depleted (0)' : regAtStateCap ? `${Math.round(regStateCap / 1000)}k Cycle Cap` : `Register (${regPpCost} PP)`}</button>
          </div>
        </div>`;
        })()}

        <!-- 3. Court Politician to Caucus / Defect -->
        <div class="action-card" style="border-color:#1abc9c88;background:linear-gradient(145deg,#102624,#111b26)">
          <div class="action-head"><i style="color:#1abc9c">🤝</i><b>Court Politician to Caucus / Defect</b><span>50 PP · Free ($0M)</span></div>
          <p>Court sitting Senators, Governors, and House members to switch party affiliation. Requires Tier 3 (or Happiness ≤ 10) and 50 PP in Recruitment.</p>
          ${(() => {
            const pTier = (typeof getPartyInstitutionalTier === 'function')
              ? getPartyInstitutionalTier(game, identity)
              : (window.PartyChairEngine?.getPartyInstitutionalTier ? window.PartyChairEngine.getPartyInstitutionalTier(game, identity) : 5);
            const allNonPlayer = (game.sittingMembers || []).filter((m) => m && !m.vacant && m.party !== identity);
            const eligibleTargets = pTier < 3
              ? allNonPlayer.filter((m) => Number(m.happiness ?? 50) <= 10)
              : allNonPlayer.filter((m) => m.party === 'independent' || Number(m.happiness ?? 50) <= 40);

            if (pTier < 3 && eligibleTargets.length === 0) {
              return `<div class="inline-controls" style="flex-direction:column;align-items:stretch;gap:6px">
                <div class="v07-warn-note" style="margin:4px 0;font-size:12px;color:#f87171;line-height:1.4">
                  <b>Tier 3 Required:</b> Courting sitting lawmakers requires Tier 3 (unless lawmaker Happiness ≤ 10).
                </div>
                <button type="button" class="button button-small" style="border-color:#1abc9c;color:#7df2da;opacity:0.4;cursor:not-allowed" disabled>Court Defection (Tier 3 / Happiness ≤ 10)</button>
              </div>`;
            }

            const isMajorParty = V07 ? V07.isMajorParty(game, 'player') : ['people', 'heritage'].includes(identity);
            const initialTarget = eligibleTargets[0] || null;
            const eligibleRoleList = (!isMajorParty && initialTarget && window.PartyChairEngine?.getEligibleCourtingRolesForMember)
              ? window.PartyChairEngine.getEligibleCourtingRolesForMember(game, initialTarget, identity)
              : [];
            const roleOptions = !isMajorParty ? `
              <select id="court-role-select" style="margin-top:6px">
                ${eligibleRoleList.length
                  ? eligibleRoleList.map((r) => `<option value="${r.id}">Appoint: ${safe(r.label || r.title)}</option>`).join('')
                  : '<option value="">No Leadership Promise</option>'}
              </select>
            ` : '';

            const optionsHtml = eligibleTargets.map((m) => {
              const officePrefix = m.office === 'senate' ? 'Sen.' : m.office === 'governor' ? 'Gov.' : 'Rep.';
              const partyLabel = m.party === 'people' ? 'Democratic' : m.party === 'heritage' ? 'Republican' : m.party === 'independent' ? 'Independent' : m.party;
              const loc = m.stateId || m.district || m.state || '';
              return `<option value="${safe(m.id)}">${officePrefix} ${safe(m.name)} (${safe(loc)} · ${safe(partyLabel)})</option>`;
            }).join('');

            return `<div class="inline-controls" style="flex-direction:column;align-items:stretch;gap:6px">
              <select id="ind-caucus-target">
                ${optionsHtml || '<option value="" disabled>[ No Eligible Lawmakers Available ]</option>'}
              </select>
              ${roleOptions}
              <div style="font-size:11.5px;color:#7df2da;margin-bottom:4px">ℹ Costs 50 PP during Recruitment (or use an Off-Cycle action during the Governing Phase with no Bolt discount).</div>
              <button type="button" class="button button-small" style="border-color:#1abc9c;color:#7df2da" data-action="persuade-independent-caucus" ${disabled || !canAffordPp(50) || !eligibleTargets.length ? 'disabled' : ''}>Court Defection (50 PP)</button>
            </div>`;
          })()}
        </div>

        <!-- 4. State-Targeted Policy Bill -->
        ${(() => {
          const billSignoff = (activeBill && window.PartySystemsEngine)
            ? window.PartySystemsEngine.getBillSignoffRequirement(game, game.pendingBill)
            : { required: false, canPass: true, hasLabor: true, hasBusiness: true };
          const signoffNote = billSignoff.required
            ? `<div style="margin:6px 0 8px;font-size:12px;color:${billSignoff.canPass ? '#6ee7b7' : '#fbbf24'}"><b>Tripartite Compact Sign-Off:</b> Labor Bloc ${billSignoff.hasLabor ? '✓ Secured' : '· Required'} &nbsp;|&nbsp; Business Bloc ${billSignoff.hasBusiness ? '✓ Secured' : '· Required'}</div>`
            : '';
          return activeBill
            ? `<div class="action-card v07-card-highlight">
                <div class="action-head"><i>⌁</i><b>Pending Bill: ${safe(activeBill.name)} (${safe(game.pendingBill.stateId)})</b><span>0 PP · Continuation</span></div>
                <p>Enacting in ${safe(game.pendingBill.stateName || game.pendingBill.stateId)} tests local alignment. Policies that resonate with local voters rally enthusiastic support, while measures out of step with state sentiment risk public backlash. Endorsements: ${game.pendingBill.endorsements.length}/${requiredEndorsements}.</p>
                ${signoffNote}
                <div class="inline-controls">
                  <select id="bill-endorser">${endorsers.map((faction) => `<option value="${faction.id}">${safe(faction.name)}</option>`).join('')}</select>
                  <button type="button" class="button button-small" data-action="endorse-bill" ${disabled || !endorsers.length ? 'disabled' : ''}>Win Support</button>
                  <button type="button" class="button button-small button-gold" data-action="pass-bill" ${disabled || game.pendingBill.endorsements.length < requiredEndorsements || (billSignoff.required && !billSignoff.canPass) || game.treasury < 3 ? 'disabled' : ''}>Enact ($3M)</button>
                </div>
              </div>`
            : `<div class="action-card">
                <div class="action-head"><i>§</i><b>State-Targeted Policy Bill</b><span>5 PP · $2–3M</span></div>
                <p>Requires controlling at least 1 chamber in the target state legislature (${billEligibleStates.length} eligible states). Passing signature state legislation tests regional alignment—promising meaningful local momentum if received well, but risking voter backlash if mismatched.</p>
                ${billEligibleStates.length
                  ? `<div class="inline-controls">
                      <select id="bill-state">${billEligibleStates.map((s) => `<option value="${s.id}" ${s.id === getSelectedActionState('bill-state', billEligibleStates[0]?.id) ? 'selected' : ''}>${s.id} · ${safe(s.name)}</option>`).join('')}</select>
                      <select id="bill-choice">${unpassedBills.map((bill) => `<option value="${bill.id}">${safe(bill.name)} · ${money(bill.cost)}</option>`).join('')}</select>
                      <button type="button" class="button button-small" data-action="introduce-bill" ${disabled || !canAffordPp(5) || game.treasury < leastExpensiveBill ? 'disabled' : ''}>Introduce (5 PP)</button>
                    </div>`
                  : `<small class="v07-warn-note">Your party currently controls zero state legislative chambers. Win state legislative races to unlock state policy bills.</small>`}
              </div>`;
        })()}

        <!-- 6. Recruit State Candidate -->
        <div class="action-card">
          <div class="action-head"><i>⚑</i><b>Recruit State Candidate (Avg Qual 5)</b><span>2/5/8 PP in Step 3</span></div>
          <p>Encourages a local candidate (avg 5/10 quality) into a Senate Class III, Governor, or House primary.</p>
          <div class="inline-controls">
            <select id="step4-recruit-race">${recruitRaces.map((r) => `<option value="${r.id}">${safe(r.label)}</option>`).join('')}</select>
            <button type="button" class="button button-small" id="step4-open-recruit">Open in Step 3</button>
          </div>
        </div>

        <!-- 7. Send a Leader on State Tour -->
        <div class="action-card tour-card">
          <div class="action-head"><i>➜</i><b>Send a Leader on State Tour</b><span>4 PP</span></div>
          <p>Deploy an appointed party leader to a specific state (+1–2 state chapters, +3 Fame, +memberships).</p>
          <div class="inline-controls">
            ${partyLeaderPool.length ? `
              <select id="tour-member-6" data-dup-id="tour-member">${partyLeaderPool.map((m) => `<option value="${m.id}">${safe(m.name)}${safe(formatPoliticianRoleTag(m, game))} (${safe(m.stateId || m.region)})</option>`).join('')}</select>
              <select id="tour-state">${STATES.map((s) => `<option value="${s.id}" ${s.id === getSelectedActionState('tour-state', mapState) ? 'selected' : ''}>${s.id} · ${safe(s.name)}</option>`).join('')}</select>
              <button type="button" class="button button-small" data-action="tour" ${disabled || !canAffordPp(4) ? 'disabled' : ''}>Deploy (4 PP)</button>
            ` : `
              <select id="tour-member-7" data-dup-id="tour-member" disabled><option>[ Appoint Party Leaders in Leadership Menu to Deploy Tours ]</option></select>
              <button type="button" class="button button-small" data-action="tour" disabled>Deploy (4 PP)</button>
            `}
          </div>
        </div>

        <!-- 8. Small-Donor Drive -->
        <div class="action-card">
          <div class="action-head"><i>✦</i><b>Run a Small-Donor Drive</b><span>3 PP · +${smallDonorYieldLabel}</span></div>
          <p>State-targeted donor tour. Yield scales with your institutional tier and small-donor grassroots base.</p>
          <div class="inline-controls" style="display:flex;gap:8px;align-items:center">
            <select id="fundraise-state" style="flex:1">
              ${STATES.map((s) => {
                const visits = game.donorDriveVisits?.[s.id] || 0;
                const fatigue = visits === 0 ? '100%' : visits === 1 ? '70%' : visits === 2 ? '45%' : '25%';
                return `<option value="${s.id}" ${getSelectedActionState('fundraise-state', mapState) === s.id ? 'selected' : ''}>${s.name} (${s.id}) · ${visits} prior visit${visits === 1 ? '' : 's'} (${fatigue} yield)</option>`;
              }).join('')}
            </select>
            <button type="button" class="button button-small button-gold" data-action="fundraise" ${disabled || !canAffordPp(3) ? 'disabled' : ''}>Drive (3 PP)</button>
          </div>
        </div>

        <!-- 8b. Convert Treasury into Political Power -->
        ${(() => {
          const ppBought = Math.max(0, Math.round(Number(game.ppPurchasesThisCycle || 0)));
          const nextCostM = ppBought + 1;
          const curPp = window.PartyChairEngine?.getPoliticalPower
            ? window.PartyChairEngine.getPoliticalPower(game, 'player')
            : Math.min(9999, Math.max(0, Math.round(Number(game?.politicalPower ?? 0))));
          const atPpCap = curPp >= 9999;
          const canAffordCash = Number(game.treasury || 0) + 1e-9 >= nextCostM;
          const electionClosed = game.lastElection?.year === game.year;
          return `
        <div class="action-card">
          <div class="action-head"><i>⚡</i><b>Convert Treasury into Political Power</b><span>0 Acts · $${nextCostM}M · +1 PP</span></div>
          <p>Convert party treasury reserves into immediate Political Power without spending an action. Cost escalates +$1M per purchase each cycle (${ppBought} bought this cycle).</p>
          <div class="inline-controls" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span style="font-size:12px;color:var(--muted)">Next cost: <b>$${nextCostM}M</b> · Balance: <b>${curPp.toLocaleString('en-US')}/9,999 PP</b></span>
            <button type="button" class="button button-small button-gold" id="btn-buy-political-power" data-action="buy-political-power" ${electionClosed || atPpCap || !canAffordCash ? 'disabled' : ''}>${atPpCap ? 'At 9,999 PP Cap' : `Buy +1 PP ($${nextCostM}M)`}</button>
          </div>
        </div>`;
        })()}

        <!-- 9. Launch Presidential Ballot Access Petition Drive -->
        ${(() => {
          const allJurisdictions = STATES.some((s) => s.id === 'DC') ? STATES : [...STATES, { id: 'DC', name: 'District of Columbia' }];
          const uncertified = allJurisdictions.filter((s) => {
            const acc = game?.ballotAccess?.[identity];
            return !(acc && (acc.presidential?.[s.id] || acc[s.id]));
          });
          const certifiedCount = allJurisdictions.length - uncertified.length;
          const batchHint = certifiedCount < 35 ? '5–10 remaining states' : '3–5 remaining states';
          return `
          <div class="action-card v07-petition-card">
            <div class="action-head"><i>✍</i><b>Launch Presidential Ballot Access Petition Drive</b><span>5 PP · Statutory Cost · ${certifiedCount}/${allJurisdictions.length} Certified</span></div>
            <p>Circulate multi-state presidential petitions to qualify your ticket across ${batchHint} per drive (expanding until all 50 states + DC are certified). <b>Note: Downballot ballot access (U.S. Senate, House, Governor, and State Legislature) must be obtained separately per contest.</b> Active state chapters trim statutory filing costs, and a deep signature buffer shields the drive against rival audits.</p>
            ${uncertified.length ? `
            <div class="inline-controls" style="flex-direction:column;align-items:stretch;gap:6px">
              <div style="display:flex;gap:6px">
                <select id="petition-buffer" style="flex:1">
                  <option value="minimum">Minimum Buffer</option>
                  <option value="prudent" selected>Prudent Buffer</option>
                  <option value="ironclad">Ironclad Defense</option>
                </select>
                ${(Number(game.year || 2028) % 4) !== 0
                  ? `<button type="button" class="button button-small" style="flex:1.5;opacity:0.55;cursor:not-allowed" disabled title="Presidential ballot access cannot be gained during midterm elections.">Closed in Midterm (${game.year})</button>`
                  : `<button type="button" class="button button-small" style="flex:1.5;border-color:var(--blue);color:var(--blue)" data-action="launch-petition-drive" ${disabled || !canAffordPp(5) || game.treasury < 1.0 ? 'disabled' : ''}>Petition Presidential Ballot Line (5 PP)</button>`}
              </div>
            </div>
            ` : `
            <div style="padding:8px;font-size:13px;color:var(--green);background:var(--panel2);border:1px solid var(--line);border-radius:6px">
              ✓ <b>Full 50-State Presidential Ballot Access Certified:</b> Your party's presidential ticket is qualified across all 50 states + DC. (Downballot candidates must qualify per contest).
            </div>
            `}
          </div>`;
        })()}

        <!-- 11. Candidate Mentorship Bench (Party Protégés) -->
        ${(() => {
          const proteges = Array.isArray(game.partyProteges) ? game.partyProteges : [];
          const findPol = (id) => {
            const all = [
              ...(game.stateLegStandouts?.[identity] || []),
              ...(game.stateLegStandouts?.[game.player?.baseTemplateId] || []),
              ...(game.sittingMembers || []),
              ...(game.politicians || []),
              ...(game.candidates || [])
            ];
            return all.find((p) => p && (p.id === id || p.name === id));
          };
          const activeProteges = proteges.map((pid) => findPol(pid) || { id: pid, name: pid, quality: 6, fame: 35, mentorshipProgress: { cyclesGroomed: 1 } });

          const eligiblePool = [];
          const candidateLists = [
            ...(game.stateLegStandouts?.[identity] || []),
            ...(game.stateLegStandouts?.[game.player?.baseTemplateId] || []),
            ...(game.sittingMembers?.filter((m) => m.party === identity || m.caucus === identity) || []),
            ...(game.politicians?.filter((m) => m.party === identity || m.partyId === identity) || [])
          ];
          const seenIds = new Set(proteges);
          candidateLists.forEach((p) => {
            if (p && !seenIds.has(p.id) && !seenIds.has(p.name) && (p.fame || 30) <= 65) {
              seenIds.add(p.id);
              eligiblePool.push(p);
            }
          });

          return `
          <div class="action-card mentorship-bench-card">
            <div class="action-head">
              <i>🌱</i><b>Candidate Mentorship Pipeline & Farm Team</b>
              <span>10 PP · ${activeProteges.length}/3 Protégés</span>
            </div>
            <p>Designate up to 3 promising breakout state legislators, mayors, or rising leaders as <b>Party Protégés</b>. Over 2–3 cycles of active mentorship, protégés gain +8–12 Fame, +1–2 Quality (capped at 9), the <i>Rising Star</i> trait, and headline future Senate, Gubernatorial, and Presidential tickets with deep party loyalty.</p>
            
            ${activeProteges.length ? `
              <div class="protege-roster-grid">
                ${activeProteges.map((p) => `
                  <div class="protege-badge-card">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <b style="color:#f8fafc; font-size:12.5px;">${safe(p.name)}</b>
                      <span style="font-size:10px; color:#38bdf8; background:rgba(56, 189, 248, 0.15); padding:1px 5px; border-radius:3px;">Qual ${p.quality || 6}/9</span>
                    </div>
                    <div style="font-size:11px; color:#94a3b8; margin-top:2px;">
                      ${safe(p.officeLabel || p.office || 'State Leg')}, ${safe(p.stateId || 'US')} · Fame ${Math.round(p.fame || 30)}
                    </div>
                    <div style="font-size:10.5px; color:#a5b4fc; margin-top:4px;">
                      Groomed: ${p.mentorshipProgress?.cyclesGroomed || 1} cycle(s) · ${p.traits?.includes('Rising Star') ? '★ Rising Star' : 'In Mentorship'}
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="font-size:12px; color:#94a3b8; margin:6px 0; font-style:italic;">No active protégés designated yet. Designate statehouse standouts below to begin multi-cycle grooming.</div>
            `}

            ${activeProteges.length < 3 ? `
              <div class="inline-controls" style="margin-top:6px;">
                <select id="mentor-prospect-select" style="flex:1;">
                  ${eligiblePool.length ? eligiblePool.map((p) => `
                    <option value="${p.id}">${safe(p.name)} · ${safe(p.officeLabel || p.office || 'Leader')}, ${safe(p.stateId || 'US')} (Fame ${Math.round(p.fame || 30)}, Qual ${p.quality || 6})</option>
                  `).join('') : '<option value="">[ No eligible emerging leaders with Fame ≤ 65 ]</option>'}
                </select>
                <button type="button" class="button button-small button-gold" data-action="mentor-prospect" ${disabled || !canAffordPp(10) || !eligiblePool.length ? 'disabled' : ''}>Mentor Prospect (10 PP)</button>
              </div>
            ` : `
              <small class="v07-warn-note" style="color:#34d399;">Maximum protégé roster reached (3/3). Grooming progress will automatically advance during cycle transition.</small>
            `}
          </div>`;
        })()}
        ${/* [v0.18.4 MEDIA-SHOCKS] */ window.MediaShocksSystem ? window.MediaShocksSystem.renderOrganizingCards(game, disabled) : ''}
        ${window.FactionEraStability?.renderRealignmentCharterCard ? window.FactionEraStability.renderRealignmentCharterCard(game, identity, disabled) : ''}
      </div>
    </section>`;
}
const step5StatesMarkup = step4WorkMarkup;

// REQ-87 & REQ-122: 13-Tier Consensus Rating Engine & "Safe" Rebrand
function formatRating(rating) {
  if (!rating) return '';
  return String(rating)
    .replace(/Solid Dem/g, 'Safe Dem')
    .replace(/Solid GOP/g, 'Safe GOP')
    .replace(/Solid Democratic/g, 'Safe Democratic')
    .replace(/Solid Republican/g, 'Safe Republican')
    .replace(/Solid D/g, 'Safe D')
    .replace(/Solid R/g, 'Safe R')
    .replace(/^Solid /g, 'Safe ');
}
const TIER_13_VALUES = window.PartyChairEngine?.TIER_13_VALUES || {
  'Safe Dem': 6, 'Safe D': 6, 'Solid Dem': 6, 'Solid D': 6,
  'Very Likely Dem': 5, 'Very Likely D': 5,
  'Likely Dem': 4, 'Likely D': 4,
  'Favored Dem': 3, 'Favored D': 3,
  'Lean Dem': 2, 'Lean D': 2,
  'Tilt Dem': 1, 'Tilt D': 1,
  'Toss-Up': 0, 'Toss-up': 0, 'Tossup': 0,
  'Tilt GOP': -1, 'Tilt R': -1,
  'Lean GOP': -2, 'Lean R': -2,
  'Favored GOP': -3, 'Favored R': -3,
  'Likely GOP': -4, 'Likely R': -4,
  'Very Likely GOP': -5, 'Very Likely R': -5,
  'Safe GOP': -6, 'Safe R': -6, 'Solid GOP': -6, 'Solid R': -6,
};

const TIER_13_ORDER = window.PartyChairEngine?.TIER_13_ORDER || [
  'Safe Dem',
  'Very Likely Dem',
  'Likely Dem',
  'Favored Dem',
  'Lean Dem',
  'Tilt Dem',
  'Toss-Up',
  'Tilt GOP',
  'Lean GOP',
  'Favored GOP',
  'Likely GOP',
  'Very Likely GOP',
  'Safe GOP',
];

const TIER_13_COLORS = window.PartyChairEngine?.TIER_13_COLORS || {
  'Solid Dem': '#1d4ed8',
  'Very Likely Dem': '#2563eb',
  'Likely Dem': '#3b82f6',
  'Favored Dem': '#60a5fa',
  'Lean Dem': '#93c5fd',
  'Tilt Dem': '#bfdbfe',
  'Toss-Up': '#fbbf24',
  'Tilt GOP': '#fecaca',
  'Lean GOP': '#fca5a5',
  'Favored GOP': '#f87171',
  'Likely GOP': '#ef4444',
  'Very Likely GOP': '#dc2626',
  'Solid GOP': '#b91c1c',
  // Short aliases
  'Solid D': '#1d4ed8',
  'Very Likely D': '#2563eb',
  'Likely D': '#3b82f6',
  'Favored D': '#60a5fa',
  'Lean D': '#93c5fd',
  'Tilt D': '#bfdbfe',
  'Toss-up': '#fbbf24',
  'Tossup': '#fbbf24',
  'Tilt R': '#fecaca',
  'Lean R': '#fca5a5',
  'Favored R': '#f87171',
  'Likely R': '#ef4444',
  'Very Likely R': '#dc2626',
  'Solid R': '#b91c1c',
  // REQ-174: Third-Party Multi-Tier Gradients
  // Libertarian (Amber / Gold)
  'Solid LIB': '#b45309',
  'Likely LIB': '#d97706',
  'Lean LIB': '#f59e0b',
  'Tilt LIB': '#fde68a',
  // Green (Emerald / Forest Green)
  'Solid GRN': '#047857',
  'Likely GRN': '#10b981',
  'Lean GRN': '#34d399',
  'Tilt GRN': '#a7f3d0',
  // Constitution (Purple / Violet)
  'Solid CON': '#581c87',
  'Likely CON': '#7e22ce',
  'Lean CON': '#a855f7',
  'Tilt CON': '#e9d5ff',
  // Socialist (Crimson / Rose)
  'Solid SOC': '#881337',
  'Likely SOC': '#be123c',
  'Lean SOC': '#f43f5e',
  'Tilt SOC': '#fecdd3',
  // Independent (Teal / Cyan)
  'Solid IND': '#0f766e',
  'Likely IND': '#14b8a6',
  'Lean IND': '#2dd4bf',
  'Tilt IND': '#99f6e4',
};

function proceduralCustomColor(rating, baseHex = '#9333ea') {
  const r = String(rating).toLowerCase();
  let hex = baseHex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  const num = parseInt(hex, 16);
  let red = (num >> 16) & 255;
  let green = (num >> 8) & 255;
  let blue = num & 255;

  if (r.includes('solid')) {
    red = Math.round(red * 0.75);
    green = Math.round(green * 0.75);
    blue = Math.round(blue * 0.75);
  } else if (r.includes('likely')) {
    // primary color
  } else if (r.includes('lean')) {
    red = Math.round(red * 0.6 + 255 * 0.4);
    green = Math.round(green * 0.6 + 255 * 0.4);
    blue = Math.round(blue * 0.6 + 255 * 0.4);
  } else if (r.includes('tilt')) {
    red = Math.round(red * 0.25 + 255 * 0.75);
    green = Math.round(green * 0.25 + 255 * 0.75);
    blue = Math.round(blue * 0.25 + 255 * 0.75);
  }
  return `rgb(${red}, ${green}, ${blue})`;
}

function ratingColor(rating) {
  if (!rating) return '#fbbf24';
  if (TIER_13_COLORS[rating]) return TIER_13_COLORS[rating];
  const r = String(rating).toLowerCase().trim();
  if (r.includes('solid dem') || r === 'solid d') return '#1d4ed8';
  if (r.includes('very likely dem') || r.includes('very likely d')) return '#2563eb';
  if (r.includes('likely dem') || r === 'likely d') return '#3b82f6';
  if (r.includes('favored dem') || r.includes('favored d')) return '#60a5fa';
  if (r.includes('lean dem') || r === 'lean d') return '#93c5fd';
  if (r.includes('tilt dem') || r.includes('tilt d')) return '#bfdbfe';
  if (r.includes('toss')) return '#fbbf24';
  if (r.includes('tilt gop') || r.includes('tilt r')) return '#fecaca';
  if (r.includes('lean gop') || r === 'lean r') return '#fca5a5';
  if (r.includes('favored gop') || r.includes('favored r')) return '#f87171';
  if (r.includes('likely gop') || r === 'likely r') return '#ef4444';
  if (r.includes('very likely gop') || r.includes('very likely r')) return '#dc2626';
  if (r.includes('safe gop') || r.includes('solid gop') || r === 'safe r' || r === 'solid r') return '#b91c1c';

  // REQ-174: Third-Party Multi-Tier Gradients
  if (r.includes('solid lib')) return '#b45309';
  if (r.includes('likely lib')) return '#d97706';
  if (r.includes('lean lib')) return '#f59e0b';
  if (r.includes('tilt lib')) return '#fde68a';

  if (r.includes('solid grn')) return '#047857';
  if (r.includes('likely grn')) return '#10b981';
  if (r.includes('lean grn')) return '#34d399';
  if (r.includes('tilt grn')) return '#a7f3d0';

  if (r.includes('solid con')) return '#581c87';
  if (r.includes('likely con')) return '#7e22ce';
  if (r.includes('lean con')) return '#a855f7';
  if (r.includes('tilt con')) return '#e9d5ff';

  if (r.includes('solid soc')) return '#881337';
  if (r.includes('likely soc')) return '#be123c';
  if (r.includes('lean soc')) return '#f43f5e';
  if (r.includes('tilt soc')) return '#fecdd3';

  if (r.includes('solid ind')) return '#0f766e';
  if (r.includes('likely ind')) return '#14b8a6';
  if (r.includes('lean ind')) return '#2dd4bf';
  if (r.includes('tilt ind')) return '#99f6e4';

  if (game?.player?.custom || game?.player?.color) {
    return proceduralCustomColor(r, game?.player?.color || '#9333ea');
  }

  return '#fbbf24';
}

function ratingClass(rating) {
  if (!rating) return 'rating-toss-up';
  const r = String(rating).toLowerCase().trim();
  if (r.includes('solid dem') || r === 'solid d') return 'rating-solid-dem';
  if (r.includes('very likely dem') || r.includes('very likely d')) return 'rating-very-likely-dem';
  if (r.includes('likely dem') || r === 'likely d') return 'rating-likely-dem';
  if (r.includes('favored dem') || r.includes('favored d')) return 'rating-favored-dem';
  if (r.includes('lean dem') || r === 'lean d') return 'rating-lean-dem';
  if (r.includes('tilt dem') || r.includes('tilt d')) return 'rating-tilt-dem';
  if (r.includes('toss')) return 'rating-toss-up';
  if (r.includes('tilt gop') || r.includes('tilt r')) return 'rating-tilt-gop';
  if (r.includes('lean gop') || r === 'lean r') return 'rating-lean-gop';
  if (r.includes('favored gop') || r.includes('favored r')) return 'rating-favored-gop';
  if (r.includes('likely gop') || r === 'likely r') return 'rating-likely-gop';
  if (r.includes('very likely gop') || r.includes('very likely r')) return 'rating-very-likely-gop';
  if (r.includes('safe gop') || r.includes('solid gop') || r === 'safe r' || r === 'solid r') return 'rating-safe-gop';

  // REQ-174: Third-Party Rating Chip Classes
  if (r.includes('solid lib')) return 'rating-solid-lib';
  if (r.includes('likely lib')) return 'rating-likely-lib';
  if (r.includes('lean lib')) return 'rating-lean-lib';
  if (r.includes('tilt lib')) return 'rating-tilt-lib';

  if (r.includes('solid grn')) return 'rating-solid-grn';
  if (r.includes('likely grn')) return 'rating-likely-grn';
  if (r.includes('lean grn')) return 'rating-lean-grn';
  if (r.includes('tilt grn')) return 'rating-tilt-grn';

  if (r.includes('solid con')) return 'rating-solid-con';
  if (r.includes('likely con')) return 'rating-likely-con';
  if (r.includes('lean con')) return 'rating-lean-con';
  if (r.includes('tilt con')) return 'rating-tilt-con';

  if (r.includes('solid soc')) return 'rating-solid-soc';
  if (r.includes('likely soc')) return 'rating-likely-soc';
  if (r.includes('lean soc')) return 'rating-lean-soc';
  if (r.includes('tilt soc')) return 'rating-tilt-soc';

  if (r.includes('solid ind')) return 'rating-solid-ind';
  if (r.includes('likely ind')) return 'rating-likely-ind';
  if (r.includes('lean ind')) return 'rating-lean-ind';
  if (r.includes('tilt ind')) return 'rating-tilt-ind';

  return 'rating-toss-up';
}

function consensusRating(...args) {
  if (window.PartyChairEngine?.consensusRating) {
    return window.PartyChairEngine.consensusRating(...args);
  }
  const list = (Array.isArray(args[0]) ? args[0] : args).filter(Boolean);
  if (!list.length) return 'Toss-Up';
  let sum = 0;
  for (const r of list) {
    sum += TIER_13_VALUES[r] !== undefined ? TIER_13_VALUES[r] : 0;
  }
  const avg = sum / list.length;
  const rounded = Math.max(-6, Math.min(6, Math.round(avg)));
  return TIER_13_ORDER[6 - rounded];
}

function wavePendulumMarkup() {
  const envBaseline = (typeof game.nationalEnvironment === 'number') ? game.nationalEnvironment : 9.0;
  const wave = (game.campaign?.active && typeof game.campaign?.waveMomentum === 'number' && game.campaign.waveMomentum !== 0)
    ? game.campaign.waveMomentum
    : (typeof game.campaign?.waveMomentum === 'number' && game.campaign.waveMomentum !== 0)
      ? game.campaign.waveMomentum
      : (typeof game.waveMomentum === 'number' && game.waveMomentum !== 0)
        ? game.waveMomentum
        : envBaseline;
  const clamped = Math.max(-20, Math.min(20, wave));
  const wavePct = Math.round(((clamped + 20) / 40) * 90 + 5);
  const absWave = Math.abs(wave);
  const magnitudeWord = absWave >= 17 ? 'Landslide' : absWave >= 8 ? 'Wave' : absWave >= 3 ? 'Lean' : 'Dead Heat';
  const waveLabel = wave > 0.5
    ? `Democratic ${magnitudeWord} (+${wave.toFixed(1)} pts)`
    : wave < -0.5
      ? `Republican ${magnitudeWord} (${wave.toFixed(1)} pts)`
      : 'Even National Environment (0.0)';
  const partyColor = wave > 0.5 ? '#3478c8' : wave < -0.5 ? '#c9474e' : 'var(--gold)';

  return `
    <section class="v08-wave-pendulum-panel" aria-label="20-Point National Environment and Momentum Gauge">
      <div class="section-heading">
        <div>
          <div class="eyebrow">20-Point National Environment & Wave Gauge</div>
          <h2 style="margin:2px 0;font-size:20px;font-family:'Spectral',Georgia,serif">National Tug-of-War Momentum (±20 Scale)</h2>
        </div>
        <span class="turnout-chip" style="border-color:${partyColor};color:${partyColor}">${waveLabel}</span>
      </div>
      <div class="v08-pendulum-track-wrapper">
        <div class="v08-pendulum-track" role="progressbar" aria-valuenow="${wave.toFixed(1)}" aria-valuemin="-20" aria-valuemax="20">
          <div class="v08-pendulum-center-mark" title="Even 0.0 National Environment"></div>
          <div class="v08-pendulum-needle" style="left:${wavePct}%" title="National Environment: ${wave >= 0 ? '+' : ''}${wave.toFixed(1)} pts (${magnitudeWord})"></div>
        </div>
      </div>
      <div class="v09-pendulum-ticks">
        <span style="left:6%" class="landslide">◀ GOP Landslide (-20)</span>
        <span style="left:28%" class="wave">GOP Wave (-10)</span>
        <span style="left:50%">Even (0)</span>
        <span style="left:72%" class="wave">Dem Wave (+10)</span>
        <span style="left:94%" class="landslide dem">Dem Landslide (+20) ▶</span>
      </div>
      <p style="margin:10px 0 0;font-size:12.5px;color:var(--muted);line-height:1.4">
        <b>20-Point Environment Gauge:</b> Readings around <b>±10</b> signify a historic Wave; readings near <b>±20</b> represent an across-the-board Landslide. Current standing: <b>${waveLabel}</b>.
      </p>
    </section>`;
}

function forecastersMarkup() {
  if (game && (game._deferredDistricts || !game.forecasters)) {
    if (typeof PartyChairEngine !== 'undefined' && typeof PartyChairEngine.buildForecasters === 'function') {
      game.forecasters = PartyChairEngine.buildForecasters(game);
      delete game._deferredDistricts;
    }
  }
  const outlets = game.forecasters?.outlets || {
    cooked: 'The Cooked Political Report',
    sallow: "Sallow's Magic 8-Ball",
    inside: 'Upside Elections',
  };
  const sallow = game.forecasters?.sallow || game.forecasters?.sabato || {};
  const cooked = game.forecasters?.cooked || game.forecasters?.cook || {};
  const inside = game.forecasters?.inside || {};
  const consensus = game.forecasters?.consensus || {};
  const isPresYear = (game?.year || 2028) % 4 === 0;

  const tallyOutlet7 = (outletMap) => {
    const counts = { 'Solid Dem': 0, 'Likely Dem': 0, 'Lean Dem': 0, 'Toss-Up': 0, 'Lean GOP': 0, 'Likely GOP': 0, 'Solid GOP': 0 };
    let demEv = 0, repEv = 0, tossEv = 0, thirdEv = 0;
    if (isPresYear) {
      STATES.forEach((s) => {
        const r = outletMap[`presidential:${s.id}`] || 'Toss-Up';
        counts[r] = (counts[r] || 0) + 1;
        const ev = s.ev || 3;
        if (r.endsWith('Dem') || r.endsWith(' D')) demEv += ev;
        else if (r.endsWith('GOP') || r.endsWith(' R')) repEv += ev;
        else if (r === 'Toss-Up' || r === 'Toss-up' || r === 'Tossup') tossEv += ev;
        else thirdEv += ev;
      });
    }
    return { counts, demEv, repEv, tossEv, thirdEv };
  };

  const formatCustomChipStyle = (t) => {
    const cls = ratingClass(t);
    if (cls === 'rating-toss-up' && !String(t).toLowerCase().includes('toss')) {
      const col = ratingColor(t);
      return `style="font-size:10px;padding:1px 6px;background:${col};color:#ffffff;border:1px solid rgba(255,255,255,0.28)"`;
    }
    return 'style="font-size:10px;padding:1px 6px"';
  };
  const renderExtraThirdPartyChips = (counts) => Object.keys(counts || {})
    .filter((t) => counts[t] > 0 && !TIER_13_ORDER.includes(t) && t !== 'Solid Dem' && t !== 'Solid GOP')
    .sort((a, b) => Number(counts[b] || 0) - Number(counts[a] || 0) || a.localeCompare(b))
    .map((t) => `<span class="v08-rating-chip ${ratingClass(t)}" ${formatCustomChipStyle(t)}>${safe(formatRating(t))}: ${counts[t]}</span>`)
    .join('');
  const renderCardExtraThirdPartyChips = (counts) => {
    const base7 = new Set(['Solid Dem', 'Likely Dem', 'Lean Dem', 'Toss-Up', 'Lean GOP', 'Likely GOP', 'Solid GOP']);
    return Object.keys(counts || {})
      .filter((t) => counts[t] > 0 && !base7.has(t))
      .sort((a, b) => Number(counts[b] || 0) - Number(counts[a] || 0) || a.localeCompare(b))
      .map((t) => `<span class="v08-rating-chip ${ratingClass(t)}" ${formatCustomChipStyle(t)}>${safe(formatRating(t))}: ${counts[t]}</span>`)
      .join('');
  };

  const tallyConsensus13 = () => {
    const counts = {};
    TIER_13_ORDER.forEach((t) => { counts[t] = 0; });
    let demEv = 0, repEv = 0, tossEv = 0, thirdEv = 0;
    if (isPresYear) {
      STATES.forEach((s) => {
        const k = `presidential:${s.id}`;
        const r = consensus[k] || consensusRating(sallow[k], cooked[k], inside[k]) || 'Toss-Up';
        counts[r] = (counts[r] || 0) + 1;
        const ev = s.ev || 3;
        const isMajorDem = r.endsWith('Dem') || r.endsWith(' D');
        const isMajorRep = r.endsWith('GOP') || r.endsWith(' R');
        const isToss = r === 'Toss-Up' || r === 'Toss-up' || r === 'Tossup';
        if (isMajorDem) demEv += ev;
        else if (isMajorRep) repEv += ev;
        else if (isToss) tossEv += ev;
        else thirdEv += ev;
      });
    }
    return { counts, demEv, repEv, tossEv, thirdEv };
  };

  const sallowTally = tallyOutlet7(sallow);
  const cookedTally = tallyOutlet7(cooked);
  const insideTally = tallyOutlet7(inside);
  const consensusTally = tallyConsensus13();

  const activeSenateClass = game?.activeSenateClass || (window.PartyChairEngine?.getSenateClassForYear ? window.PartyChairEngine.getSenateClassForYear(game?.year || 2028) : 3);
  const activeSenateRoman = activeSenateClass === 1 ? 'I' : activeSenateClass === 2 ? 'II' : 'III';
  const activeSenateList = game?.activeSenateRaces || (window.PartyChairEngine?.getActiveSenateRaces ? window.PartyChairEngine.getActiveSenateRaces(game, game?.year || 2028) : []);
  const senateCompetitiveKeys = (activeSenateList && activeSenateList.length > 0)
    ? activeSenateList.map((r) => {
        const stId = r.stateId || r.state;
        const stObj = STATES.find((s) => s.id === stId);
        return {
          key: `senate:${stId}`,
          office: 'U.S. Senate',
          name: `${stObj?.name || stId} Senate (Class ${activeSenateRoman})`,
        };
      })
    : ['PA', 'GA', 'NV', 'AZ', 'WI', 'OH', 'TX', 'FL', 'NC'].map((st) => ({
        key: `senate:${st}`,
        office: 'U.S. Senate',
        name: `${STATES.find((s) => s.id === st)?.name || st} Senate (Class ${activeSenateRoman})`,
      }));

  const activeGovStates = (Array.isArray(game?.activeGubernatorialStates) && game.activeGubernatorialStates.length)
    ? game.activeGubernatorialStates
    : (window.PartyChairData?.VERSION_01_GUBERNATORIAL_ELECTIONS || ['NH', 'NC', 'IN', 'WA', 'UT', 'DE', 'MO', 'MT', 'ND', 'VT', 'WV']);
  const battlegroundStates = ['PA', 'GA', 'NV', 'NC', 'AZ', 'WI', 'MI', 'NH', 'FL', 'TX', 'OH', 'VA', 'ME'];
  const stateLegBattlegrounds = ['PA', 'MI', 'WI', 'AZ', 'GA', 'NV', 'NH', 'MN', 'VA', 'NC', 'AK', 'ME', 'TX', 'FL', 'OH', 'CO'];
  const allCompetitiveKeys = [
    ...(isPresYear ? battlegroundStates.map((st) => ({ key: `presidential:${st}`, office: 'President', name: `${STATES.find((s) => s.id === st)?.name || st} (${STATES.find((s) => s.id === st)?.ev || 3} EV)` })) : []),
    ...senateCompetitiveKeys,
    ...activeGovStates.map((st) => ({ key: `governor:${st}`, office: 'Governor', name: `${STATES.find((s) => s.id === st)?.name || st} Gubernatorial` })),
    ...['PA-1', 'PA-7', 'PA-8', 'AZ-1', 'AZ-6', 'CA-13', 'CA-22', 'CA-27', 'CA-45', 'NY-4', 'NY-17', 'NY-19', 'MI-7', 'MI-8', 'VA-2', 'VA-7'].map((d) => ({ key: `house:${d}`, office: 'U.S. House', name: `${d} Battleground District` })),
    ...stateLegBattlegrounds.map((st) => ({ key: `stateLeg:${st}`, office: 'State Legislature', name: `${STATES.find((s) => s.id === st)?.name || st} State Legislature` })),
  ];

  const filteredRaces = allCompetitiveKeys.filter((r) => {
    if (forecasterRaceFilter === 'presidential') return r.office === 'President';
    if (forecasterRaceFilter === 'senate') return r.office === 'U.S. Senate';
    if (forecasterRaceFilter === 'governor') return r.office === 'Governor';
    if (forecasterRaceFilter === 'house') return r.office === 'U.S. House';
    if (forecasterRaceFilter === 'stateLeg') return r.office === 'State Legislature';
    return true;
  });

  return `
    <section class="panel section-panel">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Satirical Forecasters · Nick Bronze Forecast Engine</div>
          <h2>Pundit Forecaster Multi-Chamber Projections</h2>
        </div>
      </div>

      <div class="v08-forecasters-grid" style="grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:12px">
        <!-- Nick Bronze Forecast 13-Tier Card -->
        <article class="v08-forecaster-card" style="border-color:var(--gold);background:linear-gradient(135deg, #182838, #131e2b)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <span class="eyebrow" style="color:var(--gold)">Blended Model · 40% Polling</span>
            <button type="button" class="button button-small button-gold" data-jump-forecaster-map="consensus" style="padding:2px 8px;font-size:11px">Inspect Map →</button>
          </div>
          <h3 style="color:var(--gold)">Nick Bronze Forecast</h3>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 8px">“Synthesizing Cooked, Sallow, and Upside Elections into fine-grained continuous tiers.”</p>
          ${isPresYear ? `
            <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:12px;color:var(--gold);margin-bottom:8px">
              <b>Projected EVs:</b> Dem ${consensusTally.demEv} · Toss-Up ${consensusTally.tossEv} · Rep ${consensusTally.repEv}${consensusTally.thirdEv ? ` · 3rd Party ${consensusTally.thirdEv}` : ''}
            </div>
          ` : `<div style="font-size:11.5px;color:var(--muted);margin-bottom:8px"><b>Midterm Cycle:</b> Presidential inactive; Senate & House active.</div>`}
          <div class="v08-gradient-continuous-bar" title="13-Tier Blended Gradient">
            ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${t}: ${consensusTally.counts[t] || 0}"></div>`).join('')}
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px">
            ${TIER_13_ORDER.filter((t) => {
              const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
              return (consensusTally.counts[t] || consensusTally.counts[rawKey] || 0) > 0 || t === 'Toss-Up';
            }).map((t) => {
              const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
              const cnt = consensusTally.counts[t] || consensusTally.counts[rawKey] || 0;
              return `<span class="v08-rating-chip ${ratingClass(t)}" style="font-size:10px;padding:1px 6px">${safe(formatRating(t))}: ${cnt}</span>`;
            }).join('')}
            ${renderExtraThirdPartyChips(consensusTally.counts)}
          </div>
        </article>

        <!-- Cooked Political Report Card -->
        <article class="v08-forecaster-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <span class="eyebrow">Cook Report Parody</span>
            <button type="button" class="button button-small" data-jump-forecaster-map="cooked" style="padding:2px 8px;font-size:11px">Inspect Map →</button>
          </div>
          <h3>${safe(outlets.cooked || 'The Cooked Political Report')}</h3>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 8px">“Serving cautious qualitative ratings straight from the beltway kitchen.”</p>
          ${isPresYear ? `
            <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:12px;color:var(--gold);margin-bottom:8px">
              <b>Projected EVs:</b> Dem ${cookedTally.demEv} · Toss-Up ${cookedTally.tossEv} · Rep ${cookedTally.repEv}${cookedTally.thirdEv ? ` · 3rd Party ${cookedTally.thirdEv}` : ''}
            </div>
          ` : `<div style="font-size:11.5px;color:var(--muted);margin-bottom:8px"><b>Midterm Cycle:</b> Presidential inactive; Senate & House active.</div>`}
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            <span class="v08-rating-chip rating-safe-dem">Safe Dem: ${cookedTally.counts['Solid Dem'] || 0}</span>
            <span class="v08-rating-chip rating-likely-dem">Likely Dem: ${cookedTally.counts['Likely Dem'] || 0}</span>
            <span class="v08-rating-chip rating-lean-dem">Lean Dem: ${cookedTally.counts['Lean Dem'] || 0}</span>
            <span class="v08-rating-chip rating-toss-up">Toss-Up: ${cookedTally.counts['Toss-Up'] || 0}</span>
            <span class="v08-rating-chip rating-lean-gop">Lean GOP: ${cookedTally.counts['Lean GOP'] || 0}</span>
            <span class="v08-rating-chip rating-likely-gop">Likely GOP: ${cookedTally.counts['Likely GOP'] || 0}</span>
            <span class="v08-rating-chip rating-safe-gop">Safe GOP: ${cookedTally.counts['Solid GOP'] || 0}</span>
            ${renderCardExtraThirdPartyChips(cookedTally.counts)}
          </div>
        </article>

        <!-- Sallow's Magic 8-Ball Card -->
        <article class="v08-forecaster-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <span class="eyebrow">Sabato Parody</span>
            <button type="button" class="button button-small" data-jump-forecaster-map="sallow" style="padding:2px 8px;font-size:11px">Inspect Map →</button>
          </div>
          <h3>${safe(outlets.sallow || "Sallow's Magic 8-Ball")}</h3>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 8px">“Consulting the mystic crystal ball to pick winners without false precision.”</p>
          ${isPresYear ? `
            <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:12px;color:var(--gold);margin-bottom:8px">
              <b>Projected EVs:</b> Dem ${sallowTally.demEv} · Toss-Up ${sallowTally.tossEv} · Rep ${sallowTally.repEv}${sallowTally.thirdEv ? ` · 3rd Party ${sallowTally.thirdEv}` : ''}
            </div>
          ` : `<div style="font-size:11.5px;color:var(--muted);margin-bottom:8px"><b>Midterm Cycle:</b> Presidential inactive; Senate & House active.</div>`}
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            <span class="v08-rating-chip rating-safe-dem">Safe Dem: ${sallowTally.counts['Solid Dem'] || 0}</span>
            <span class="v08-rating-chip rating-likely-dem">Likely Dem: ${sallowTally.counts['Likely Dem'] || 0}</span>
            <span class="v08-rating-chip rating-lean-dem">Lean Dem: ${sallowTally.counts['Lean Dem'] || 0}</span>
            <span class="v08-rating-chip rating-toss-up">Toss-Up: ${sallowTally.counts['Toss-Up'] || 0}</span>
            <span class="v08-rating-chip rating-lean-gop">Lean GOP: ${sallowTally.counts['Lean GOP'] || 0}</span>
            <span class="v08-rating-chip rating-likely-gop">Likely GOP: ${sallowTally.counts['Likely GOP'] || 0}</span>
            <span class="v08-rating-chip rating-safe-gop">Safe GOP: ${sallowTally.counts['Solid GOP'] || 0}</span>
            ${renderCardExtraThirdPartyChips(sallowTally.counts)}
          </div>
        </article>

        <!-- Upside Elections Card -->
        <article class="v08-forecaster-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <span class="eyebrow">Inside Elections Parody</span>
            <button type="button" class="button button-small" data-jump-forecaster-map="inside" style="padding:2px 8px;font-size:11px">Inspect Map →</button>
          </div>
          <h3>${safe(outlets.inside || 'Upside Elections')}</h3>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 8px">“Candidate fundamentals and district mechanics tracked without sugar-coating.”</p>
          ${isPresYear ? `
            <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:12px;color:var(--gold);margin-bottom:8px">
              <b>Projected EVs:</b> Dem ${insideTally.demEv} · Toss-Up ${insideTally.tossEv} · Rep ${insideTally.repEv}${insideTally.thirdEv ? ` · 3rd Party ${insideTally.thirdEv}` : ''}
            </div>
          ` : `<div style="font-size:11.5px;color:var(--muted);margin-bottom:8px"><b>Midterm Cycle:</b> Presidential inactive; Senate & House active.</div>`}
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            <span class="v08-rating-chip rating-safe-dem">Safe Dem: ${insideTally.counts['Solid Dem'] || 0}</span>
            <span class="v08-rating-chip rating-likely-dem">Likely Dem: ${insideTally.counts['Likely Dem'] || 0}</span>
            <span class="v08-rating-chip rating-lean-dem">Lean Dem: ${insideTally.counts['Lean Dem'] || 0}</span>
            <span class="v08-rating-chip rating-toss-up">Toss-Up: ${insideTally.counts['Toss-Up'] || 0}</span>
            <span class="v08-rating-chip rating-lean-gop">Lean GOP: ${insideTally.counts['Lean GOP'] || 0}</span>
            <span class="v08-rating-chip rating-likely-gop">Likely GOP: ${insideTally.counts['Likely GOP'] || 0}</span>
            <span class="v08-rating-chip rating-safe-gop">Safe GOP: ${insideTally.counts['Solid GOP'] || 0}</span>
            ${renderCardExtraThirdPartyChips(insideTally.counts)}
          </div>
        </article>
      </div>

      <!-- Interactive Forecast Projections Container -->
      ${(() => {
        const effectiveForecastChamber = (!isPresYear && forecastMapChamber === 'presidential') ? 'senate' : (forecastMapChamber || 'presidential');
        const isStateLegDropdownChamber = effectiveForecastChamber === 'stateHouse' || effectiveForecastChamber === 'stateSenate';
        const forecastMap = isStateLegDropdownChamber
          ? {
              view: window.StatesOfficialsTables?.renderStateLegDistrictInspector
                ? window.StatesOfficialsTables.renderStateLegDistrictInspector(game, effectiveForecastChamber === 'stateSenate' ? 'upper' : 'lower', { activeStateId: mapState })
                : '<p class="quiet-note">State legislative projections unavailable.</p>',
              legend: '',
            }
          : nationalMapSvg(effectiveForecastChamber, { forecaster: true, chamberClass: activeSenateRoman });
        const isPollingSource = forecasterMapSource === 'polling';
        const activeOutletData = forecasterMapSource === 'consensus'
          ? (game.forecasters?.consensus || {})
          : (game.forecasters?.[forecasterMapSource] || {});
        const activeOutletName = isPollingSource
          ? 'Polling Average (Live Simulation)'
          : forecasterMapSource === 'consensus'
            ? 'Nick Bronze Forecast'
            : (outlets[forecasterMapSource] || forecasterMapSource);

        let forecastScoreboard = '';
        if (isPollingSource) {
          const natPoll = nationalPoll(game) || {};
          const parties = partyList(game);
          const pollRows = parties.map((p) => {
            const canonicalId = (p.id === 'player' && !p.custom) ? (p.baseTemplateId || 'people') : p.id;
            const val = Number(natPoll[p.id] ?? natPoll[canonicalId] ?? 0);
            return { id: p.id, canonicalId, name: p.name, color: p.color || '#8b5cf6', share: val };
          }).filter((r) => r.share > 0).sort((a, b) => b.share - a.share);
          const totalShare = pollRows.reduce((s, r) => s + r.share, 0) || 100;

          let chamberHeadline = '';
          let chamberMetric = '';
          if (effectiveForecastChamber === 'presidential') {
            chamberHeadline = isPresYear ? `${game?.year || 2028} Presidential Polling Average` : `Midterm Cycle (${game.year || 2030}) · National Generic Ballot`;
            if (isPresYear) {
              let dEv = 0, rEv = 0, tEv = 0, oEv = 0;
              STATES.forEach((s) => {
                const bd = getStatePollingBreakdown(s);
                const ev = s.ev || 3;
                if (bd.margin < 3.0) tEv += ev;
                else if (bd.leader.canonicalId === 'people') dEv += ev;
                else if (bd.leader.canonicalId === 'heritage') rEv += ev;
                else oEv += ev;
              });
              chamberMetric = `<b>Polling EVs:</b> Dem ${dEv} · Close (<3%) ${tEv} · Rep ${rEv}${oEv ? ` · 3rd Party ${oEv}` : ''}`;
            } else {
              chamberMetric = `<b>Midterm Generic Ballot:</b> ${pollRows.slice(0, 2).map((r) => `${safe(r.name.split(' ')[0])} ${r.share.toFixed(1)}%`).join(' · ')}`;
            }
          } else if (effectiveForecastChamber === 'senate') {
            chamberHeadline = `U.S. Senate Polling Average (Class ${activeSenateRoman} · ${game?.year || 2028})`;
            const senateList = activeSenateList.length ? activeSenateList : STATES.map((s) => ({ stateId: s.id }));
            let dLead = 0, rLead = 0, close = 0, oLead = 0;
            senateList.forEach((r) => {
              const st = STATES.find((s) => s.id === (r.stateId || r.state));
              if (!st) return;
              const bd = getStatePollingBreakdown(st, null, `senate:${st.id}`);
              if (bd.margin < 3.0) close += 1;
              else if (bd.leader.canonicalId === 'people') dLead += 1;
              else if (bd.leader.canonicalId === 'heritage') rLead += 1;
              else oLead += 1;
            });
            chamberMetric = `<b>Class ${activeSenateRoman} Polling:</b> Dem ${dLead} · Close ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
          } else if (effectiveForecastChamber === 'governors') {
            chamberHeadline = `Gubernatorial Polling Average (${activeGovStates.length} Races · ${game?.year || 2028})`;
            let dLead = 0, rLead = 0, close = 0, oLead = 0;
            activeGovStates.forEach((stId) => {
              const st = STATES.find((s) => s.id === stId);
              if (!st) return;
              const bd = getStatePollingBreakdown(st, null, `governor:${stId}`);
              if (bd.margin < 3.0) close += 1;
              else if (bd.leader.canonicalId === 'people') dLead += 1;
              else if (bd.leader.canonicalId === 'heritage') rLead += 1;
              else oLead += 1;
            });
            chamberMetric = `<b>Governors Polling:</b> Dem ${dLead} · Close ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
          } else if (effectiveForecastChamber === 'house') {
            const activeHousePollDists = (game?.currentHouseMap?.modelDistricts?.length
              ? game.currentHouseMap.modelDistricts
              : (game?.currentHouseMap?.districts?.length ? game.currentHouseMap.districts : null))
              || (game?.activeHouseMapKey && (game[game.activeHouseMapKey]?.modelDistricts?.length || game[game.activeHouseMapKey]?.districts?.length)
                ? (game[game.activeHouseMapKey].modelDistricts || game[game.activeHouseMapKey].districts)
                : null)
              || window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS
              || [];
            chamberHeadline = `U.S. House District Polling Average (${activeHousePollDists.length} Districts)`;
            let dLead = 0, rLead = 0, close = 0, oLead = 0;
            activeHousePollDists.forEach((d) => {
              const stId = d.stateId || String(d.id || '').split('-')[0];
              const st = STATES.find((s) => s.id === stId);
              if (!st) return;
              const bd = getStatePollingBreakdown(st, d, `house:${d.id}`);
              if (bd.margin < 3.0) close += 1;
              else if (bd.leader.canonicalId === 'people') dLead += 1;
              else if (bd.leader.canonicalId === 'heritage') rLead += 1;
              else oLead += 1;
            });
            chamberMetric = `<b>House Polling:</b> Dem ${dLead} · Close ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
          } else {
            const legChamberPoll = effectiveForecastChamber === 'stateSenate' ? 'upper' : 'lower';
            chamberHeadline = `50-State Legislature Polling Average (${game?.year || 2028})`;
            let dLead = 0, rLead = 0, close = 0, oLead = 0;
            STATES.forEach((s) => {
              if (s.id === 'NE' || s.id === 'DC') return;
              const bd = getStatePollingBreakdown(s, null, `state-leg:${s.id}:${legChamberPoll}`);
              if (bd.margin < 3.0) close += 1;
              else if (bd.leader.canonicalId === 'people') dLead += 1;
              else if (bd.leader.canonicalId === 'heritage') rLead += 1;
              else oLead += 1;
            });
            chamberMetric = `<b>Statehouses:</b> Dem ${dLead} · Close ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''} · NE Nonpartisan`;
          }

          forecastScoreboard = `
            <div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:8px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <span class="eyebrow" style="font-size:11px;color:#7ee3d4">${safe(activeOutletName)}</span>
                  <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">${safe(chamberHeadline)}</h4>
                </div>
                <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:13px;color:var(--gold)">
                  ${chamberMetric}
                </div>
              </div>
              <div class="v159-polling-bar" role="img" aria-label="National Polling Share Bar">
                ${pollRows.map((r) => `<div class="v159-polling-seg" style="width:${((r.share / totalShare) * 100).toFixed(2)}%;background:${r.color}" title="${safe(r.name)}: ${r.share.toFixed(1)}%"></div>`).join('')}
              </div>
              <div class="v159-polling-pills">
                ${pollRows.map((r) => `<span class="v159-polling-pill"><i style="background:${r.color}"></i>${safe(r.name.replace(' Party', ''))}: <b>${r.share.toFixed(1)}%</b></span>`).join('')}
              </div>
            </div>`;
        } else if (effectiveForecastChamber === 'presidential') {
          if (!isPresYear) {
            forecastScoreboard = `
              <div class="presidential-scoreboard v08-qualitative-scoreboard" style="padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
                <h4 style="margin:0 0 4px;font-size:15px;color:var(--gold)">Midterm Election Cycle (${game.year || 2030})</h4>
                <p style="margin:0;font-size:13px;color:var(--muted)">Presidential elections occur constitutionally every 4 years. The presidential race is inactive this cycle. Inspect U.S. Senate, House, and State Legislature projections below.</p>
              </div>`;
          } else {
            let demEv = 0, repEv = 0, tossEv = 0;
            const counts = {};
            TIER_13_ORDER.forEach((t) => { counts[t] = 0; });
            STATES.forEach((s) => {
              const k = `presidential:${s.id}`;
              const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
              counts[r] = (counts[r] || 0) + 1;
              const ev = s.ev || 3;
              const val = TIER_13_VALUES[r] || 0;
              if (val > 0) demEv += ev;
              else if (val < 0) repEv += ev;
              else tossEv += ev;
            });

            forecastScoreboard = `
              <div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:8px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                  <div>
                    <span class="eyebrow" style="font-size:11px;color:var(--gold)">${safe(activeOutletName)}</span>
                    <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">${game?.year || 2028} Presidential Electoral Projection</h4>
                  </div>
                  <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:13px;color:var(--gold)">
                    <b>Projected EVs:</b> Dem ${demEv} · Toss-Up ${tossEv} · Rep ${repEv}
                  </div>
                </div>
                ${forecasterMapSource === 'consensus' ? `
                  <div class="v08-gradient-continuous-bar">
                    ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${safe(formatRating(t))}: ${counts[t] || 0}"></div>`).join('')}
                  </div>
                ` : ''}
                <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:4px">
                  ${TIER_13_ORDER.filter((t) => {
                    const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                    return (counts[t] || counts[rawKey] || 0) > 0 || (forecasterMapSource !== 'consensus' && !['Very Likely Dem', 'Favored Dem', 'Tilt Dem', 'Tilt GOP', 'Favored GOP', 'Very Likely GOP'].includes(t));
                  }).map((t) => {
                    const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                    return `<span class="v08-rating-chip ${ratingClass(t)}" style="font-size:10px;padding:1px 6px">${safe(formatRating(t))}: ${counts[t] || counts[rawKey] || 0}</span>`;
                  }).join('')}
                  ${renderExtraThirdPartyChips(counts)}
                </div>
              </div>`;
          }
        } else if (effectiveForecastChamber === 'governors') {
          const counts = {};
          TIER_13_ORDER.forEach((t) => { counts[t] = 0; });
          let demGov = 0, repGov = 0, tossGov = 0, thirdGov = 0;
          activeGovStates.forEach((stId) => {
            const k = `governor:${stId}`;
            const rat = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
            counts[rat] = (counts[rat] || 0) + 1;
            const val = TIER_13_VALUES[rat] || 0;
            if (rat.includes('LIB') || rat.includes('GRN') || rat.includes('CON') || rat.includes('SOC') || rat.includes('PFP') || rat.includes('IND')) thirdGov += 1;
            else if (val > 0) demGov += 1;
            else if (val < 0) repGov += 1;
            else if (val === 0 && !String(rat).toLowerCase().includes('toss')) thirdGov += 1;
            else tossGov += 1;
          });

          forecastScoreboard = `
            <div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:8px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <span class="eyebrow" style="font-size:11px;color:var(--gold)">${safe(activeOutletName)}</span>
                  <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">Gubernatorial Projections (${activeGovStates.length} Races · ${game?.year || 2028})</h4>
                </div>
                <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:13px;color:var(--gold)">
                  <b>Projected Governors:</b> Dem ${demGov} · Toss-Up ${tossGov} · Rep ${repGov}${thirdGov ? ` · 3rd Party ${thirdGov}` : ''}
                </div>
              </div>
              ${forecasterMapSource === 'consensus' ? `
                <div class="v08-gradient-continuous-bar">
                  ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${safe(formatRating(t))}: ${counts[t] || 0}"></div>`).join('')}
                </div>
              ` : ''}
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:4px">
                ${TIER_13_ORDER.filter((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return (counts[t] || counts[rawKey] || 0) > 0 || (forecasterMapSource !== 'consensus' && !['Very Likely Dem', 'Favored Dem', 'Tilt Dem', 'Tilt GOP', 'Favored GOP', 'Very Likely GOP'].includes(t));
                }).map((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return `<span class="v08-rating-chip ${ratingClass(t)}" style="font-size:10px;padding:1px 6px">${safe(formatRating(t))}: ${counts[t] || counts[rawKey] || 0}</span>`;
                }).join('')}
                ${renderExtraThirdPartyChips(counts)}
              </div>
            </div>`;
        } else if (effectiveForecastChamber === 'senate') {
          const counts = {};
          TIER_13_ORDER.forEach((t) => { counts[t] = 0; });
          const senateList = activeSenateList.length ? activeSenateList : STATES.map((s) => ({ stateId: s.id }));
          senateList.forEach((r) => {
            const stId = r.stateId || r.state;
            const k = `senate:${stId}`;
            const rat = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
            counts[rat] = (counts[rat] || 0) + 1;
          });

          forecastScoreboard = `
            <div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:8px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <span class="eyebrow" style="font-size:11px;color:var(--gold)">${safe(activeOutletName)}</span>
                  <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">U.S. Senate Projection (Class ${activeSenateRoman} · ${game?.year || 2028})</h4>
                </div>
              </div>
              ${forecasterMapSource === 'consensus' ? `
                <div class="v08-gradient-continuous-bar">
                  ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${safe(formatRating(t))}: ${counts[t] || 0}"></div>`).join('')}
                </div>
              ` : ''}
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:4px">
                ${TIER_13_ORDER.filter((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return (counts[t] || counts[rawKey] || 0) > 0 || (forecasterMapSource !== 'consensus' && !['Very Likely Dem', 'Favored Dem', 'Tilt Dem', 'Tilt GOP', 'Favored GOP', 'Very Likely GOP'].includes(t));
                }).map((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return `<span class="v08-rating-chip ${ratingClass(t)}" style="font-size:10px;padding:1px 6px">${safe(formatRating(t))}: ${counts[t] || counts[rawKey] || 0}</span>`;
                }).join('')}
                ${renderExtraThirdPartyChips(counts)}
              </div>
            </div>`;
        } else if (effectiveForecastChamber === 'house') {
          const counts = {};
          TIER_13_ORDER.forEach((t) => { counts[t] = 0; });
          const activeHouseMap = (game?.currentHouseMap?.districts?.length ? game.currentHouseMap : (game?.activeHouseMapKey && game[game.activeHouseMapKey]?.districts?.length ? game[game.activeHouseMapKey] : null));
          const forecastDistricts = activeHouseMap?.districts || MAPS.districts;
          forecastDistricts.forEach((d) => {
            const k = `house:${d.id}`;
            const kAlt = `house:${d.id.replace(/-(\d)$/, '-0$1')}`;
            const r = activeOutletData[k] || activeOutletData[kAlt] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
            counts[r] = (counts[r] || 0) + 1;
          });

          forecastScoreboard = `
            <div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:8px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <span class="eyebrow" style="font-size:11px;color:var(--gold)">${safe(activeOutletName)}</span>
                  <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">U.S. House District Projections (435 Districts)</h4>
                </div>
              </div>
              ${forecasterMapSource === 'consensus' ? `
                <div class="v08-gradient-continuous-bar">
                  ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${safe(formatRating(t))}: ${counts[t] || 0}"></div>`).join('')}
                </div>
              ` : ''}
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:4px">
                ${TIER_13_ORDER.filter((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return (counts[t] || counts[rawKey] || 0) > 0 || (forecasterMapSource !== 'consensus' && !['Very Likely Dem', 'Favored Dem', 'Tilt Dem', 'Tilt GOP', 'Favored GOP', 'Very Likely GOP'].includes(t));
                }).map((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return `<span class="v08-rating-chip ${ratingClass(t)}" style="font-size:10px;padding:1px 6px">${safe(formatRating(t))}: ${counts[t] || counts[rawKey] || 0}</span>`;
                }).join('')}
                ${renderExtraThirdPartyChips(counts)}
              </div>
            </div>`;
        } else if (effectiveForecastChamber === 'stateLeg') {
          const counts = {};
          TIER_13_ORDER.forEach((t) => { counts[t] = 0; });
          let demLeg = 0, repLeg = 0, tossLeg = 0, thirdLeg = 0;
          STATES.forEach((s) => {
            if (s.id === 'NE') return;
            const k = `stateLeg:${s.id}`;
            const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
            counts[r] = (counts[r] || 0) + 1;
            const val = TIER_13_VALUES[r] || 0;
            if (r.includes('LIB') || r.includes('GRN') || r.includes('CON') || (r.includes('SOC') || r.includes('PFP')) || r.includes('IND')) thirdLeg += 1;
            else if (val > 0) demLeg += 1;
            else if (val < 0) repLeg += 1;
            else tossLeg += 1;
          });

          forecastScoreboard = `
            <div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:8px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div>
                  <span class="eyebrow" style="font-size:11px;color:var(--gold)">${safe(activeOutletName)}</span>
                  <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">State Legislature Control Projections (50 States)</h4>
                </div>
                <div style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:13px;color:var(--gold)">
                  <b>Projected Statehouses:</b> Dem-Led ${demLeg} · Split/Toss-Up ${tossLeg} · GOP-Led ${repLeg}${thirdLeg ? ` · 3rd Party ${thirdLeg}` : ''} · NE Nonpartisan
                </div>
              </div>
              ${forecasterMapSource === 'consensus' ? `
                <div class="v08-gradient-continuous-bar">
                  ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${safe(formatRating(t))}: ${counts[t] || 0}"></div>`).join('')}
                </div>
              ` : ''}
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:4px">
                ${TIER_13_ORDER.filter((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return (counts[t] || counts[rawKey] || 0) > 0 || (forecasterMapSource !== 'consensus' && !['Very Likely Dem', 'Favored Dem', 'Tilt Dem', 'Tilt GOP', 'Favored GOP', 'Very Likely GOP'].includes(t));
                }).map((t) => {
                  const rawKey = t === 'Safe Dem' ? 'Solid Dem' : t === 'Safe GOP' ? 'Solid GOP' : t;
                  return `<span class="v08-rating-chip ${ratingClass(t)}" style="font-size:10px;padding:1px 6px">${safe(formatRating(t))}: ${counts[t] || counts[rawKey] || 0}</span>`;
                }).join('')}
                ${renderExtraThirdPartyChips(counts)}
              </div>
            </div>`;
        }

        return `
          <section id="forecast-projection-map-container" class="panel section-panel version01-map" style="margin-top:18px">
            <div class="section-heading">
              <div>
                <div class="eyebrow">Interactive Forecast Intelligence · ${game?.year || 2028}</div>
                <h2>Election Forecast Projections Map</h2>
              </div>
              <div class="v07-filter-tabs" aria-label="Forecast Chamber Selector">
                <button type="button" data-forecast-map-chamber="presidential" class="${effectiveForecastChamber === 'presidential' ? 'selected' : ''}">Presidential${!isPresYear ? ' (Inactive)' : ''}</button>
                <button type="button" data-forecast-map-chamber="senate" class="${effectiveForecastChamber === 'senate' ? 'selected' : ''}">U.S. Senate (Class ${activeSenateRoman})</button>
                <button type="button" data-forecast-map-chamber="governors" class="${effectiveForecastChamber === 'governors' ? 'selected' : ''}">Governors (${activeGovStates.length})</button>
                <button type="button" data-forecast-map-chamber="house" class="${effectiveForecastChamber === 'house' ? 'selected' : ''}">U.S. House (435 Districts)</button>
                <button type="button" data-forecast-map-chamber="stateLeg" class="${effectiveForecastChamber === 'stateLeg' ? 'selected' : ''}">State Legislatures (50 States)</button>
                <button type="button" data-forecast-map-chamber="stateHouse" class="${effectiveForecastChamber === 'stateHouse' ? 'selected' : ''}">State House Projections</button>
                <button type="button" data-forecast-map-chamber="stateSenate" class="${effectiveForecastChamber === 'stateSenate' ? 'selected' : ''}">State Senate Projections</button>
              </div>
            </div>

            ${isStateLegDropdownChamber ? '' : `<div class="map-subtabs v08-pundit-selector-bar" style="margin-bottom:12px" aria-label="Forecaster Projection Model Switcher">
              <span style="font-size:12px;font-weight:700;color:var(--gold);display:flex;align-items:center;padding:0 6px">Projection Model:</span>
              <button type="button" data-forecaster-source="consensus" class="${forecasterMapSource === 'consensus' ? 'selected' : ''}">
                Nick Bronze Forecast
              </button>
              <button type="button" data-forecaster-source="cooked" class="${forecasterMapSource === 'cooked' ? 'selected' : ''}">
                The Cooked Report
              </button>
              <button type="button" data-forecaster-source="sallow" class="${forecasterMapSource === 'sallow' ? 'selected' : ''}">
                Sallow's Magic 8-Ball
              </button>
              <button type="button" data-forecaster-source="inside" class="${forecasterMapSource === 'inside' ? 'selected' : ''}">
                Upside Elections
              </button>
              <button type="button" data-forecaster-source="polling" class="${forecasterMapSource === 'polling' ? 'selected' : ''}">
                Polling Average <small>(Live Sim)</small>
              </button>
            </div>`}

            ${isStateLegDropdownChamber ? '' : forecastScoreboard}
            ${forecastMap.view}
            ${forecastMap.legend}
          </section>
        `;
      })()}

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:20px 0 10px">
        <div>
          <b style="font-size:16px;font-family:'Spectral',Georgia,serif">Battleground Race Ratings Comparison · U.S. Senate Projection (Class ${activeSenateRoman})</b>
          <span style="display:block;font-size:12px;color:var(--muted)">Individual forecasters provide discrete ratings; Nick Bronze Forecast blends them with ~40% polling average into continuous tiers.</span>
        </div>
        <div class="v07-filter-tabs">
          <button type="button" data-forecaster-filter="all" class="${forecasterRaceFilter === 'all' ? 'selected' : ''}">All</button>
          ${isPresYear ? `<button type="button" data-forecaster-filter="presidential" class="${forecasterRaceFilter === 'presidential' ? 'selected' : ''}">Presidential</button>` : ''}
          <button type="button" data-forecaster-filter="senate" class="${forecasterRaceFilter === 'senate' ? 'selected' : ''}">Senate (Class ${activeSenateRoman})</button>
          <button type="button" data-forecaster-filter="governor" class="${forecasterRaceFilter === 'governor' ? 'selected' : ''}">Governors</button>
          <button type="button" data-forecaster-filter="house" class="${forecasterRaceFilter === 'house' ? 'selected' : ''}">Key House</button>
          <button type="button" data-forecaster-filter="stateLeg" class="${forecasterRaceFilter === 'stateLeg' ? 'selected' : ''}">State Legislatures</button>
        </div>
      </div>

      <div class="v08-triage-table-wrap">
        <table class="v08-triage-table">
          <thead>
            <tr>
              <th>Office & Race</th>
              <th>The Cooked Report</th>
              <th>Sallow's Magic 8-Ball</th>
              <th>Upside Elections</th>
              <th>Nick Bronze Forecast</th>
            </tr>
          </thead>
          <tbody>
            ${filteredRaces.map((r) => {
              const sal = sallow[r.key] || sallow[r.key.replace(/-(\d)$/, '-0$1')] || (r.key.startsWith('house:') ? sallow[`house:${r.key.slice(6).replace(/-(\d)$/, '-0$1')}`] : null) || 'Lean Dem';
              const ck = cooked[r.key] || cooked[r.key.replace(/-(\d)$/, '-0$1')] || (r.key.startsWith('house:') ? cooked[`house:${r.key.slice(6).replace(/-(\d)$/, '-0$1')}`] : null) || 'Toss-Up';
              const ins = inside[r.key] || inside[r.key.replace(/-(\d)$/, '-0$1')] || (r.key.startsWith('house:') ? inside[`house:${r.key.slice(6).replace(/-(\d)$/, '-0$1')}`] : null) || 'Toss-Up';
              const con = consensus[r.key] || consensusRating(sal, ck, ins);
              return `<tr>
                <td><b>${safe(r.name)}</b> <small style="display:block;color:var(--muted)">${safe(r.office)}</small></td>
                <td><span class="v08-rating-chip ${ratingClass(ck)}">${safe(formatRating(ck))}</span></td>
                <td><span class="v08-rating-chip ${ratingClass(sal)}">${safe(formatRating(sal))}</span></td>
                <td><span class="v08-rating-chip ${ratingClass(ins)}">${safe(formatRating(ins))}</span></td>
                <td><span class="v08-rating-chip ${ratingClass(con)}" style="box-shadow:0 0 6px rgba(0,0,0,0.4)">${safe(formatRating(con))}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
}

// [v0.18.9 STAGE 1 FIX #1] Fix 2028+ Historical Maps (use MAPS.states, support byState/senateResults, 3rd-party colors, DC callout)
function renderPriorCycleMapSvg(cycle, mode = 'presidential') {
  const stateRows = (typeof MAPS !== 'undefined' && Array.isArray(MAPS?.states) && MAPS.states.length)
    ? MAPS.states
    : (window.PartyChairData?.VERSION_03_MAPS?.states || window.PartyChairData?.VERSION_03_MAP_DATA?.states || []);
  if (!stateRows.length) return '<div style="margin-top:8px;font-size:12px;color:var(--muted)">Map geometry unavailable.</div>';
  const presStates = cycle?.presidential?.byState || cycle?.presidential?.states || cycle?.presidentialResults || {};
  const senArr = Array.isArray(cycle?.senate) ? cycle.senate : (Array.isArray(cycle?.senateResults) ? cycle.senateResults : []);
  const senByState = Object.fromEntries(senArr.map((r) => [r.stateId || r.state, r.winner]));
  const colorFor = (p) => resolveControlPartyColor(p, game) || '#64748b';
  const labelFor = (p) => resolveControlPartyLabel(p, game);
  const shapes = stateRows.filter((st) => st.id !== 'DC').map((st) => {
    let winner = null;
    let holdoverLabel = null;
    let isHoldoverSplit = false;
    if (mode === 'senate') {
      winner = senByState[st.id] || null;
      if (!winner) {
        const holdovers = (typeof allUniversalSenateSeats === 'function' ? allUniversalSenateSeats() : (game?.sittingMembers || []).filter((m) => m && m.office === 'senate'))
          .filter((s) => (s.stateId || s.state) === st.id);
        if (holdovers.length > 0) {
          const uniq = [...new Set(holdovers.map((s) => s.party || s.partyId || 'people'))];
          if (uniq.length === 1) {
            winner = uniq[0];
            holdoverLabel = `${labelFor(winner)} (Holdover · Not up)`;
          } else {
            isHoldoverSplit = true;
            holdoverLabel = `Split Holdover (${uniq.map((p) => labelFor(p)).join(' / ')})`;
          }
        }
      }
    } else {
      const row = Array.isArray(presStates) ? presStates.find((x) => (x.stateId || x.id) === st.id) : presStates[st.id];
      winner = (typeof row === 'string' ? row : row?.winner) || cycle?.governorships?.[st.id] || null;
    }
    const fill = isHoldoverSplit ? '#8654a4' : (winner ? colorFor(winner) : '#334155');
    const op = holdoverLabel ? '0.48' : '1';
    return `<path d="${st.q.split('!').map(decodePath).join('')}" style="fill:${fill};fill-opacity:${op};stroke:#0f172a;stroke-width:0.8"><title>${safe(st.id)}: ${safe(holdoverLabel || (winner ? labelFor(winner) : 'No race'))}</title></path>`;
  }).join('');
  let dcDot = '';
  if (mode !== 'senate') {
    const dcGeo = stateRows.find((s) => s.id === 'DC');
    const dcRow = Array.isArray(presStates) ? presStates.find((x) => (x.stateId || x.id) === 'DC') : presStates.DC;
    const dcWinner = (typeof dcRow === 'string' ? dcRow : dcRow?.winner) || 'people';
    if (dcGeo) {
      dcDot = `<circle cx="${dcGeo.cx}" cy="${dcGeo.cy}" r="5" style="fill:${colorFor(dcWinner)};stroke:#fff;stroke-width:1"><title>DC (3 EV): ${safe(labelFor(dcWinner))}</title></circle>`;
    }
  }
  const viewBox = (typeof MAPS !== 'undefined' && MAPS?.viewBox) ? MAPS.viewBox : '0 0 960 600';
  return `<div style="margin-top:10px;padding:10px;background:rgba(15,23,42,0.7);border:1px solid var(--line);border-radius:8px"><div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--gold)">${cycle.year} ${mode === 'senate' ? 'U.S. Senate' : 'Presidential / State'} Election Map</div><svg viewBox="${viewBox}" style="width:100%;max-height:320px;display:block">${shapes}${dcDot}</svg></div>`;
}

function lightenHexColor(hex, factor = 0.45) {
  const raw = String(hex || '#64748b').trim().replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return '#94a3b8';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const blend = (ch) => Math.max(0, Math.min(255, Math.round(ch + (255 - ch) * factor)));
  return `rgb(${blend(r)}, ${blend(g)}, ${blend(b)})`;
}

function renderSeatAndControlHistoryPanel() {
  const eng = window.PartyChairEngine;
  if (eng?.initializeSeatAndControlHistory && game) {
    game = eng.initializeSeatAndControlHistory(game);
  }
  const snapshots = Array.isArray(game?.seatHistorySnapshots) && game.seatHistorySnapshots.length
    ? game.seatHistorySnapshots.slice().sort((a, b) => Number(a.year || 0) - Number(b.year || 0))
    : (eng?.computeSeatAndControlSnapshot ? [eng.computeSeatAndControlSnapshot(game, { year: 2026, isBaseline: true })] : []);

  const CATEGORY_DEFS = [
    { id: 'governors', label: 'Governors', stateScoped: false, maxHint: 50 },
    { id: 'senate', label: 'U.S. Senators', stateScoped: false, maxHint: 100 },
    { id: 'house', label: 'House Members', stateScoped: true, maxHint: 435 },
    { id: 'stateHouse', label: 'State House', stateScoped: true, maxHint: 5400 },
    { id: 'stateSenate', label: 'State Senate', stateScoped: true, maxHint: 1973 },
    { id: 'stateLegislatures', label: 'State Legislatures', stateScoped: false, maxHint: 99 },
  ];
  const activeCatDef = CATEGORY_DEFS.find((c) => c.id === seatHistoryCategory) || CATEGORY_DEFS[0];
  if (!activeCatDef.stateScoped && seatHistoryScope !== 'national') {
    seatHistoryScope = 'national';
  }
  const stateChoices = STATES.filter((s) => s.id !== 'DC');
  if (activeCatDef.stateScoped && seatHistoryScope !== 'national' && !stateChoices.some((s) => s.id === seatHistoryScope)) {
    seatHistoryScope = 'national';
  }

  const getMapAndTotalForSnapshot = (snap) => {
    const cat = snap?.seats?.[activeCatDef.id] || {};
    if (activeCatDef.stateScoped && seatHistoryScope !== 'national') {
      const stMap = cat.byState?.[seatHistoryScope] || {};
      const stTotal = Object.values(stMap).reduce((s, n) => s + Number(n || 0), 0);
      return { counts: stMap, total: stTotal };
    }
    return { counts: cat.byParty || {}, total: Number(cat.total || 0) };
  };

  // Discover parties & pick ordered list
  const partyMetaMap = {};
  const maxByParty = {};
  snapshots.forEach((snap) => {
    Object.entries(snap.partyMeta || {}).forEach(([pid, m]) => { partyMetaMap[pid] = m; });
    const { counts } = getMapAndTotalForSnapshot(snap);
    Object.entries(counts).forEach(([pid, n]) => {
      maxByParty[pid] = Math.max(maxByParty[pid] || 0, Number(n || 0));
    });
  });

  const playerPid = (game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people'));
  if (!partyMetaMap[playerPid] && game?.player) {
    partyMetaMap[playerPid] = { id: playerPid, label: game.player.name || 'Custom Party', color: game.player.color || '#8b5cf6' };
  }
  const priorityOrder = ['people', 'heritage', playerPid, 'liberty', 'green', 'constitution', 'socialist', 'independent', 'coalition', 'nonpartisan', 'other'];
  const allParties = Object.keys(partyMetaMap)
    .filter((pid) => seatHistoryShowZeroParties || (maxByParty[pid] || 0) > 0 || pid === 'people' || pid === 'heritage' || pid === playerPid)
    .sort((a, b) => {
      const ia = priorityOrder.indexOf(a);
      const ib = priorityOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return (maxByParty[b] || 0) - (maxByParty[a] || 0) || a.localeCompare(b);
    });

  const visibleParties = allParties.filter((pid) => !seatHistoryHiddenParties.has(pid));

  // Chart dimensions & coordinate mapping (X-axis begins cleanly at 2026)
  const W = 840;
  const H = 265;
  const padL = 52;
  const padR = 26;
  const padT = 20;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const snapYears = snapshots.map((s) => Number(s.year || 2026));
  const minYear = Math.min(2026, ...snapYears);
  const maxSnapYear = Math.max(2026, ...snapYears);
  const axisYears = snapshots.length === 1 ? [2026, 2028, 2030] : snapYears;
  const maxAxisYear = Math.max(maxSnapYear, ...axisYears);
  const yearSpan = Math.max(2, maxAxisYear - minYear);
  const xForYear = (yr) => padL + ((Number(yr) - minYear) / yearSpan) * plotW;

  let maxObservedVal = 0;
  let chamberCap = 0;
  snapshots.forEach((snap) => {
    const { counts, total } = getMapAndTotalForSnapshot(snap);
    if (total > chamberCap) chamberCap = total;
    visibleParties.forEach((pid) => {
      maxObservedVal = Math.max(maxObservedVal, Number(counts[pid] || 0));
    });
  });
  const yMaxRaw = seatHistoryFullScale
    ? Math.max(chamberCap || activeCatDef.maxHint, maxObservedVal, 10)
    : Math.max(maxObservedVal * 1.12, 4);
  const niceStep = (val) => {
    if (val <= 10) return 2;
    if (val <= 30) return 5;
    if (val <= 60) return 10;
    if (val <= 120) return 25;
    if (val <= 500) return 100;
    if (val <= 2000) return 500;
    return 1000;
  };
  const stepY = niceStep(yMaxRaw);
  const yMax = Math.ceil(yMaxRaw / stepY) * stepY || 10;
  const yForVal = (v) => padT + plotH - (Math.max(0, Math.min(yMax, Number(v || 0))) / yMax) * plotH;

  const yTicks = [];
  for (let v = 0; v <= yMax; v += stepY) {
    yTicks.push(v);
  }

  const activeSelYear = snapYears.includes(Number(seatHistorySelectedYear))
    ? Number(seatHistorySelectedYear)
    : snapYears[snapYears.length - 1];
  const selectedSnapshot = snapshots.find((s) => Number(s.year) === activeSelYear) || snapshots[snapshots.length - 1];
  const selectedCountsObj = selectedSnapshot ? getMapAndTotalForSnapshot(selectedSnapshot) : { counts: {}, total: 0 };

  const gridLinesSvg = yTicks.map((v) => {
    const y = yForVal(v);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(148,163,184,0.16)" stroke-dasharray="${v === 0 ? '' : '3 3'}" />
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="11" font-family="Spectral, Georgia, serif">${v}</text>
    `;
  }).join('');

  const xTicksSvg = axisYears.map((yr) => {
    const x = xForYear(yr);
    const hasData = snapYears.includes(yr);
    const isSel = Number(yr) === Number(activeSelYear);
    return `
      <line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="${isSel ? 'rgba(226,189,112,0.45)' : 'rgba(148,163,184,0.14)'}" stroke-dasharray="${hasData ? '2 2' : '4 4'}" />
      <line x1="${x}" y1="${H - padB}" x2="${x}" y2="${H - padB + 6}" stroke="#cbd5e1" stroke-width="1.5" />
      <text x="${x}" y="${H - 10}" text-anchor="middle" fill="${hasData ? (isSel ? '#e2bd70' : '#e2e8f0') : '#64748b'}" font-size="12" font-weight="${isSel ? '700' : '600'}" font-family="Spectral, Georgia, serif">${yr}${yr === 2026 ? ' ★' : ''}</text>
    `;
  }).join('');

  const seriesSvg = visibleParties.map((pid) => {
    const meta = partyMetaMap[pid] || { id: pid, label: pid, color: '#64748b' };
    const pts = snapshots.map((snap) => {
      const { counts } = getMapAndTotalForSnapshot(snap);
      const val = Number(counts[pid] || 0);
      return { year: snap.year, val, x: xForYear(snap.year), y: yForVal(val) };
    });
    const polyline = pts.length > 1
      ? `<polyline fill="none" stroke="${safe(meta.color)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" />`
      : '';
    const dots = pts.map((p) => {
      const isSel = Number(p.year) === Number(activeSelYear);
      return `
        <g style="cursor:pointer" data-seat-history-year="${p.year}">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isSel ? 5.5 : 4.2}" fill="${safe(meta.color)}" stroke="#0b131c" stroke-width="1.6">
            <title>${safe(meta.label)} (${p.year}): ${p.val} seats</title>
          </circle>
        </g>
      `;
    }).join('');
    return `${polyline}${dots}`;
  }).join('');

  const renderControlCell = (ctrlRecord) => {
    if (!ctrlRecord || !Array.isArray(ctrlRecord.shares) || !ctrlRecord.shares.length) {
      return '<div class="v120-ctrl-cell"><div class="v120-ctrl-bar"></div><span class="v120-ctrl-caption">—</span></div>';
    }
    const status = ctrlRecord.status || 'majority';
    const isMinority = status === 'minority';
    const segs = ctrlRecord.shares.map((sh) => {
      const bg = isMinority ? lightenHexColor(sh.color, 0.48) : (sh.color || '#64748b');
      const pct = Math.max(4, Number(sh.sharePct || (100 / ctrlRecord.shares.length)));
      const tip = `${sh.label}: ${sh.seats || 0}${ctrlRecord.totalSeats ? `/${ctrlRecord.totalSeats}` : ''} (${pct.toFixed(0)}%)`;
      return `<div class="v120-ctrl-seg" style="flex:${pct};background:${safe(bg)}" title="${safe(tip)}"></div>`;
    }).join('');
    const badgeTag = status === 'coalition'
      ? 'Coalition'
      : status === 'supply_and_confidence'
        ? 'Supply & Conf.'
        : isMinority
          ? 'Minority'
          : 'Majority';
    return `
      <div class="v120-ctrl-cell" title="${safe(ctrlRecord.label || badgeTag)}">
        <div class="v120-ctrl-bar" data-ctrl-status="${safe(status)}">${segs}</div>
        <span class="v120-ctrl-caption"><b>${safe(badgeTag)}:</b> ${safe(ctrlRecord.label || '')}</span>
      </div>
    `;
  };

  const controlRowsHtml = snapshots.map((snap) => `
    <div class="v120-ctrl-row" data-ctrl-year="${snap.year}">
      <div class="v120-ctrl-year">${snap.year}${snap.year === 2026 ? ' <small style="color:var(--gold);display:block;font-size:10px">Baseline</small>' : ''}</div>
      ${renderControlCell(snap.control?.presidency)}
      ${renderControlCell(snap.control?.house)}
      ${renderControlCell(snap.control?.senate)}
    </div>
  `).join('');

  return `
    <section class="panel section-panel v120-history-tracker-panel" id="seat-control-history-section">
      <div class="section-heading">
        <div>
          <div class="eyebrow">2026+ Longitudinal Chamber &amp; Control Analytics</div>
          <h2>Seat History Graph &amp; Control Tracker (2026+)</h2>
        </div>
        <span class="turnout-chip">${snapshots.length} Cycle Snapshot${snapshots.length === 1 ? '' : 's'} Recorded</span>
      </div>

      <div class="v120-seat-graph-controls">
        <div class="v07-filter-tabs" aria-label="Seat History Category">
          ${CATEGORY_DEFS.map((cat) => `
            <button type="button" data-seat-history-cat="${cat.id}" class="${seatHistoryCategory === cat.id ? 'selected' : ''}">${safe(cat.label)}</button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label style="font-size:12px;color:var(--muted)">Scope:</label>
          <select id="seat-history-scope" ${!activeCatDef.stateScoped ? 'disabled' : ''} style="padding:4px 8px;border-radius:6px;background:#0b131c;color:var(--text);border:1px solid var(--line);font-size:12.5px">
            <option value="national" ${seatHistoryScope === 'national' ? 'selected' : ''}>National (${activeCatDef.stateScoped ? 'All States' : 'Chamber Total'})</option>
            ${activeCatDef.stateScoped ? stateChoices.map((st) => `<option value="${st.id}" ${seatHistoryScope === st.id ? 'selected' : ''}>${safe(st.name)} (${st.id})</option>`).join('') : ''}
          </select>
          <button type="button" class="button button-small ${seatHistoryFullScale ? 'button-gold' : ''}" id="btn-seat-history-scale">${seatHistoryFullScale ? 'Scale: Full Chamber' : 'Scale: Auto'}</button>
          <button type="button" class="button button-small ${seatHistoryShowZeroParties ? 'button-gold' : ''}" id="btn-seat-history-zero-parties">${seatHistoryShowZeroParties ? 'All Parties Shown' : 'Active Parties'}</button>
        </div>
      </div>

      <div class="v120-seat-party-pills" aria-label="Toggle Parties on Seat History Graph">
        ${allParties.map((pid) => {
          const meta = partyMetaMap[pid] || { label: pid, color: '#64748b' };
          const isHidden = seatHistoryHiddenParties.has(pid);
          return `
            <button type="button" class="v120-party-toggle-pill ${isHidden ? 'is-off' : ''}" data-seat-history-party="${safe(pid)}" aria-pressed="${!isHidden}">
              <i class="dot" style="background:${safe(meta.color)}"></i>
              <span>${safe(meta.label)}</span>
              <b>${Number(selectedCountsObj.counts?.[pid] || 0)}</b>
            </button>
          `;
        }).join('')}
      </div>

      <div class="v120-seat-graph-box">
        <svg class="v120-seat-graph-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Seats per party over time starting 2026">
          ${gridLinesSvg}
          ${xTicksSvg}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="rgba(226,232,240,0.45)" stroke-width="1.2" />
          <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="rgba(226,232,240,0.45)" stroke-width="1.2" />
          ${seriesSvg}
        </svg>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px;font-size:12px;color:var(--muted)">
          <span>
            <b style="color:var(--gold)">${activeSelYear} (${safe(activeCatDef.label)}${seatHistoryScope !== 'national' && activeCatDef.stateScoped ? ` · ${seatHistoryScope}` : ' · National'}):</b>
            ${visibleParties.map((pid) => `${safe(partyMetaMap[pid]?.label || pid)}: <b>${Number(selectedCountsObj.counts?.[pid] || 0)}</b>`).join(' · ')}
          </span>
          <span>Click any year tick to inspect · X-axis starts at 2026 baseline</span>
        </div>
      </div>

      <div class="v120-control-history-wrap" id="control-history-tracker">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div class="eyebrow" style="font-size:11px;color:var(--gold)">National Government Control History</div>
            <h3 style="margin:2px 0 0;font-size:17px;font-family:'Spectral',Georgia,serif">Control History Tracker (Presidency · U.S. House · U.S. Senate)</h3>
          </div>
          <div class="v120-ctrl-legend">
            <span class="v120-ctrl-legend-item"><i class="v120-ctrl-swatch" style="background:#3478c8"></i>Majority (Solid)</span>
            <span class="v120-ctrl-legend-item"><i class="v120-ctrl-swatch" style="background:rgb(146,183,226)"></i>Minority (Lighter Shade)</span>
            <span class="v120-ctrl-legend-item"><i class="v120-ctrl-swatch" style="background:linear-gradient(90deg, #3478c8 70%, #eab308 70%)"></i>Coalition / Supply &amp; Conf. (Proportional)</span>
          </div>
        </div>
        <div class="v120-ctrl-grid">
          <div class="v120-ctrl-header">
            <span>Year</span>
            <span>Presidency</span>
            <span>U.S. House</span>
            <span>U.S. Senate</span>
          </div>
          ${controlRowsHtml}
        </div>
      </div>
    </section>
  `;
}

function electionHistoryMarkup() {
  const simulatedCycles = (game.elections || []).slice().reverse();
  const historicalCycles = (window.PartyChairData.HISTORICAL_ELECTIONS || []);

  const totalSimulated = simulatedCycles.length;
  const totalHistorical = historicalCycles.length;

  return `
    <div class="v08-history-timeline" aria-label="Unified Election History Timeline">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <span class="eyebrow">${totalSimulated} Simulated Cycles · ${totalHistorical} Historical Baselines</span>
        <div class="v07-filter-tabs">
          <button type="button" data-history-tab="all" class="${historyViewTab === 'all' ? 'selected' : ''}">All Cycles</button>
          <button type="button" data-history-tab="simulated" class="${historyViewTab === 'simulated' ? 'selected' : ''}">Simulated (2028+)</button>
          <button type="button" data-history-tab="historical" class="${historyViewTab === 'historical' ? 'selected' : ''}">Historical Baselines</button>
        </div>
      </div>

      ${(historyViewTab !== 'historical' && simulatedCycles.length)
        ? simulatedCycles.map((cycle) => {
            const pres = cycle.presidential || {};
            const leg = cycle.legislature || {};
            const seats = cycle.seats || leg.seats || {};
            const demHouse = seats.people || 0;
            const repHouse = seats.heritage || 0;
            const demSen = (cycle.senate || []).filter((r) => r.winner === 'people').length;
            const repSen = (cycle.senate || []).filter((r) => r.winner === 'heritage').length;
            const presWinnerId = cycle.presidentialWinner || (cycle.ev?.people >= 270 ? 'people' : 'heritage');
            const winnerName = presWinnerId === 'people' ? (game.presidentialTicket?.people || 'Jon Ossoff') : (game.presidentialTicket?.heritage || 'J. D. Vance');
            const winnerParty = presWinnerId === 'people' ? 'Democratic' : 'Republican';
            return `
              <article class="v08-history-card">
                <span class="v08-history-badge v08-badge-player">Simulated Cycle · ${cycle.year}</span>
                <h3 style="margin:4px 0 6px;font-size:17px;font-family:'Spectral',Georgia,serif">
                  ${cycle.year} General Election · ${safe(winnerName)} (${winnerParty})
                </h3>
                <div class="v08-history-stats">
                  ${(cycle.type === 'presidential' || cycle.cycleType === 'presidential' || (cycle.year % 4 === 0)) ? `<span>Presidency: ${safe(winnerName)} (${cycle.ev?.people || pres.demEv || 270}–${cycle.ev?.heritage || pres.repEv || 268} EV)</span>` : `<span>Midterm Cycle · White House: ${safe(winnerName)}</span>`}
                  <span>House: D ${demHouse} / R ${repHouse}</span>
                  <span>Senate Class ${cycle.senateClass === 1 ? 'I' : cycle.senateClass === 2 ? 'II' : 'III'}: D ${demSen} / R ${repSen}</span>
                </div>
                <p class="v08-history-summary">
                  Player-generated simulated general election outcome resulting from grand-strategy organizing and the 5-month campaign.
                </p>
                <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="button button-small" data-history-map-year="${cycle.year}" data-history-map-mode="presidential">View ${cycle.year} Pres/State Map</button>
                  <button type="button" class="button button-small" data-history-map-year="${cycle.year}" data-history-map-mode="senate">View ${cycle.year} Senate Map</button>
                </div>
                ${Number(window.__historyMapYear) === Number(cycle.year) ? renderPriorCycleMapSvg(cycle, window.__historyMapMode || 'presidential') : ''}
              </article>`;
          }).join('')
        : ''}

      ${(historyViewTab !== 'simulated' && historicalCycles.length)
        ? historicalCycles.map((entry) => {
            const isBaseline = Boolean(entry.isScenarioBaseline);
            const badgeCls = isBaseline ? 'v08-badge-baseline' : 'v08-badge-historical';
            const badgeLabel = isBaseline ? '2026 Scenario Baseline' : 'Certified Historical Record';
            const cardCls = isBaseline ? 'baseline' : 'historical';
            return `
              <article class="v08-history-card ${cardCls}">
                <span class="v08-history-badge ${badgeCls}">${badgeLabel}</span>
                <h3 style="margin:4px 0 6px;font-size:17px;font-family:'Spectral',Georgia,serif">
                  ${safe(entry.label || `${entry.year} Election`)} · ${safe(entry.winnerName)}
                </h3>
                <div class="v08-history-stats">
                  ${entry.nationalVote ? `<span>Popular Vote: D ${entry.nationalVote.people}% / R ${entry.nationalVote.heritage}%</span>` : ''}
                  ${entry.ev ? `<span>Electoral College: D ${entry.ev.people} / R ${entry.ev.heritage}</span>` : ''}
                  ${entry.houseSeats ? `<span>House: D ${entry.houseSeats.people} / R ${entry.houseSeats.heritage}</span>` : ''}
                  ${entry.senateSeats ? `<span>Senate: D ${entry.senateSeats.people} / R ${entry.senateSeats.heritage}</span>` : ''}
                </div>
                <p class="v08-history-summary">${safe(entry.summary)}</p>
              </article>`;
          }).join('')
        : ''}
      ${window.PartySystemsUI ? window.PartySystemsUI.renderHistoricalEraTimeline(game) : ''}
    </div>`;
}

/* ==========================================================================
   DEVELOPER 4: DONOR CLASS DARK-MONEY BLOCS & ELECTORAL REFORM SANDBOX
   ========================================================================== */

function renderDonorBlocsDossierMarkup(game) {
  const Eng = window.PartyChairEngine;
  const catalog = (Eng?.getDarkMoneyCatalog ? Eng.getDarkMoneyCatalog() : (window.PartyChairData?.DARK_MONEY_BLOCS || []));
  const darkState = game?.darkMoneyBlocs || { activeBlocs: [], donorRevolts: [], blocs: {} };
  const activeIds = new Set(darkState.activeBlocs || []);
  const revolts = darkState.donorRevolts || [];

  return `
    <section class="panel section-panel donor-blocs-dossier" style="background:linear-gradient(135deg,#0e1724,#0a1118);border-left:4px solid var(--gold);margin-top:16px">
      <div class="section-heading">
        <div>
          <div class="eyebrow" style="color:var(--gold)">Mega-Donor Alliances &amp; Outside Spending</div>
          <h2 style="margin:2px 0 4px">Donor Class Dark-Money Blocs</h2>
        </div>
        <span class="v09-pac-pool-pill" style="border-color:var(--gold);color:var(--gold)">
          ${activeIds.size} Active Donor Alliance${activeIds.size === 1 ? '' : 's'}
        </span>
      </div>
      <p style="margin:0 0 12px;color:var(--muted);font-size:13.5px;line-height:1.5">
        Outside dark-money conduits inject massive independent expenditure warchests, volunteer surges, and digital advertising into your campaign—completely independent of statutory committee contribution caps. However, every mega-donor coalition enforces rigid <b>legislative red lines</b>. Crossing a bloc’s red line triggers an instant <b>Donor Class Revolt</b>: freezing outside spending, withdrawing airtime, and backing primary challengers.
      </p>

      ${revolts.length > 0 ? `
        <div class="revolt-alert-box" style="margin-bottom:14px;padding:10px 14px;background:rgba(239,68,68,0.12);border:1px solid #ef4444;border-radius:6px">
          <div style="font-weight:700;color:#f87171;font-size:13px;display:flex;align-items:center;gap:6px">
            ⚠ ACTIVE DONOR REVOLTS DETECTED (${revolts.length})
          </div>
          <div style="margin-top:4px;font-size:12.5px;color:#fca5a5;line-height:1.4">
            ${revolts.map((r) => `
              <div>• <b>${safe(r.blocName)}:</b> Terminated airtime (-$${r.penaltyAirtime}M) after ${safe(r.breachReason || r.breachedRedLine)}. Primary challenges mobilized.</div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="donor-bloc-grid">
        ${catalog.map((bloc) => {
          const bState = darkState.blocs?.[bloc.id] || {};
          const isActive = activeIds.has(bloc.id);
          const isRevolted = Boolean(bState.revolted);
          const statusClass = isRevolted ? 'status-revolted' : isActive ? 'status-active' : 'status-available';
          const statusLabel = isRevolted ? 'REVOLTED & FROZEN' : isActive ? 'ACTIVE ALLIANCE' : 'AVAILABLE';

          return `
            <div class="donor-bloc-card ${isRevolted ? 'revolted' : isActive ? 'active' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px">
                <div>
                  <span class="donor-bloc-sector">${safe(bloc.sector)}</span>
                  <h3 style="margin:2px 0 0;font-size:15px;color:var(--text)">${safe(bloc.name)}</h3>
                </div>
                <span class="donor-bloc-status ${statusClass}">${statusLabel}</span>
              </div>
              <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;line-height:1.4">${safe(bloc.description)}</div>

              <div class="donor-bloc-metrics" style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap">
                <span class="v07-mini-badge" style="background:rgba(16,185,129,0.15);border-color:#10b981;color:#6ee7b7">
                  +$${bloc.infusion}M Warchest
                </span>
                ${bloc.perks?.volunteerSurge ? `
                  <span class="v07-mini-badge" style="background:rgba(59,130,246,0.15);border-color:#3b82f6;color:#93c5fd">
                    +15% Volunteer Surge
                  </span>
                ` : ''}
                ${bloc.perks?.turnoutBoost ? `
                  <span class="v07-mini-badge" style="background:rgba(168,85,247,0.15);border-color:#a855f7;color:#d8b4fe">
                    +1.5% Turnout Boost
                  </span>
                ` : ''}
                ${bloc.perks?.digitalYieldBoost ? `
                  <span class="v07-mini-badge" style="background:rgba(234,179,8,0.15);border-color:#eab308;color:#fde047">
                    +20% Digital Yield
                  </span>
                ` : ''}
              </div>

              <div class="donor-bloc-redline" style="padding:6px 8px;background:rgba(15,23,42,0.6);border-radius:4px;border:1px solid rgba(255,255,255,0.06);font-size:12px;margin-bottom:10px">
                <span style="color:#f87171;font-weight:700">POLICY RED LINE:</span>
                <span style="color:var(--text)"> ${safe(bloc.redLine.description)}</span>
              </div>

              <div style="display:flex;justify-content:flex-end">
                ${isRevolted ? `
                  <span style="font-size:11.5px;color:#f87171;font-style:italic">Mega-donors hostile · Funding frozen</span>
                ` : isActive ? `
                  <span style="font-size:11.5px;color:#6ee7b7;font-weight:600">✓ Outside expenditures deployed</span>
                ` : `
                  <button type="button" class="button button-small button-gold" data-action="partner-dark-bloc" data-bloc-id="${bloc.id}">
                    Form Mega-Donor Alliance
                  </button>
                `}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function renderFinanceTab(game) {
  const Eng = window.PartyChairEngine;
  const fProfile = Eng?.calculatePartyFundraising ? Eng.calculatePartyFundraising(game, 'player') : { amount: 10, tier: 1 };
  const treasury = game?.treasury ?? 25;
  const outsideWarchest = fProfile.totalOutsideWarchest || 0;

  return `
    <div class="panel-stack">
      <section class="panel section-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">National Committee Treasury & Financial Operations</div>
            <h2>Campaign Finance & Mega-Donor Warchests</h2>
          </div>
          <span class="turnout-chip">$${roundTo(treasury, 1)}M Committee Balance</span>
        </div>
        <p style="margin:0 0 12px;color:var(--muted);font-size:13.5px">
          The National Committee balances direct treasury contributions, public matching subsidies, and allied outside dark-money mega-donor coalitions.
        </p>

        <div class="v07-kpi-grid" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:12px;margin-bottom:16px">
          <div class="v07-kpi-card" style="padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
            <div class="eyebrow">Committee Treasury</div>
            <div style="font-size:22px;font-weight:700;color:#10b981">$${roundTo(treasury, 1)}M</div>
            <small style="color:var(--muted)">Liquid campaign funds</small>
          </div>
          <div class="v07-kpi-card" style="padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
            <div class="eyebrow">Quarterly Base</div>
            <div style="font-size:22px;font-weight:700;color:#60a5fa">+$${roundTo(fProfile.amount, 1)}M</div>
            <small style="color:var(--muted)">Media Tier ${fProfile.tier} yield</small>
          </div>
          <div class="v07-kpi-card" style="padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
            <div class="eyebrow">Dark Money Warchest</div>
            <div style="font-size:22px;font-weight:700;color:var(--gold)">$${roundTo(outsideWarchest, 1)}M</div>
            <small style="color:var(--muted)">${fProfile.darkMoneyActiveCount || 0} active donor blocs</small>
          </div>
        </div>
      </section>

      ${renderDonorBlocsDossierMarkup(game)}
    </div>
  `;
}

function renderElectoralSystemsMap(targetGame) {
  const g = targetGame || game || {};
  const Eng = window.PartyChairEngine;
  const TrCore = window.TrifectaReformsCore;
  const VrUi = window.VotingReformsUI;
  const npvicEv = Eng?.getNpvicTotalEV ? Eng.getNpvicTotalEV(g) : (g.npvicTotalEV || 205);
  const evThreshold = Number(g?.federalReforms?.evMajorityThreshold || g?.evMajorityThreshold || 270);
  const isCompactActive = Eng?.isNpvicActive ? Eng.isNpvicActive(g) : npvicEv >= evThreshold;
  const compactStates = new Set(g?.npvicStates || []);

  const pid = g?.player?.custom ? 'player' : (g?.player?.baseTemplateId || g?.player?.id || 'people');
  const presHolder = g?.governingParty || g?.lastElection?.presidentialWinner || null;
  const hasPres = Boolean(presHolder && (presHolder === pid || (pid === 'player' && presHolder === g?.player?.baseTemplateId)));
  const houseTotal = Number(g?.federalReforms?.totalHouseSeats || g?.totalHouseSeats || 435);
  const houseMaj = Math.floor(houseTotal / 2) + 1;
  const pHouse = Number.isFinite(Number(g?.seats))
    ? Number(g.seats)
    : (Array.isArray(g?.sittingMembers) ? g.sittingMembers.filter((m) => m && m.office === 'house' && (m.caucus === pid || m.party === pid || m.partyId === pid)).length : 0);
  const senateTotal = Number(g?.federalReforms?.totalSenateSeats || g?.totalSenateSeats || 100);
  const senateMaj = Math.floor(senateTotal / 2) + 1;
  const pSenate = Array.isArray(g?.sittingMembers)
    ? g.sittingMembers.filter((m) => m && m.office === 'senate' && (m.caucus === pid || m.party === pid || m.partyId === pid)).length
    : Number(g?.senateSeats?.[pid] ?? g?.senateSeatsCount ?? 0);
  const hasTrifectaLive = TrCore?.hasNationwideTrifecta
    ? TrCore.hasNationwideTrifecta(g, pid)
    : (hasPres && pHouse >= houseMaj && (pSenate >= senateMaj || (pSenate === Math.floor(senateTotal / 2) && hasPres)));
  const uiGame = {
    ...g,
    presidentParty: presHolder || 'heritage',
    trifectaStatus: {
      presidency: hasPres,
      house: pHouse >= houseMaj,
      senate: pSenate >= senateMaj || (pSenate === Math.floor(senateTotal / 2) && hasPres),
      hasTrifecta: Boolean(hasTrifectaLive),
    },
  };

  let fptpCount = 0, rcvCount = 0, approvalCount = 0, propCount = 0;
  (STATES || []).forEach((st) => {
    const sys = Eng?.getStateElectoralSystem ? Eng.getStateElectoralSystem(g, st.id, 'house') : { effectiveSystem: 'plurality' };
    if (sys.effectiveSystem === 'rcv') rcvCount++;
    else if (sys.effectiveSystem === 'approval' || sys.effectiveSystem === 'approval_voting') approvalCount++;
    else if (sys.isProportional || ['open_list_proportional', 'proportional', 'stv', 'mmp'].includes(sys.effectiveSystem)) propCount++;
    else fptpCount++;
  });

  const visualMapHtml = VrUi?.renderElectoralSystemsVisualMap
    ? VrUi.renderElectoralSystemsVisualMap(uiGame, votingReformsUiState.lensMode, votingReformsUiState.selectedStateId, safe)
    : '';
  const trifectaPanelHtml = VrUi?.renderTrifectaReformsPanel
    ? VrUi.renderTrifectaReformsPanel(uiGame, safe)
    : '';

  return `
    <div class="panel-stack">
      ${visualMapHtml}
      ${trifectaPanelHtml}
      <details class="panel section-panel">
        <summary style="cursor:pointer;font-weight:700;font-size:15px">50-State Electoral Systems Roster &amp; NPVIC Tracker (${compactStates.size} NPVIC States · ${rcvCount} RCV · ${approvalCount} Approval · ${propCount} PR/STV/MMP)</summary>
        <div class="npvic-tracker-panel" style="background:#0e1724;border:1px solid #1e293b;border-radius:8px;padding:14px;margin:12px 0 16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <div class="eyebrow" style="color:var(--gold)">Constitutional Interstate Compact</div>
              <h3 style="margin:2px 0 0;font-size:17px;color:var(--text)">National Popular Vote Interstate Compact (NPVIC)</h3>
            </div>
            <span class="npvic-status-pill ${isCompactActive ? 'status-active' : 'status-pending'}">
              ${isCompactActive ? `✓ COMPACT ACTIVE (${evThreshold}+ BLOC ALLOCATION IN EFFECT)` : `INACTIVE (${Math.max(0, evThreshold - npvicEv)} EVs NEEDED)`}
            </span>
          </div>
          <div style="margin:10px 0 6px">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:4px">
              <span><b>${npvicEv}</b> of ${evThreshold} EVs Ratified</span>
              <span>${Math.round((npvicEv / Math.max(1, evThreshold)) * 100)}% of Threshold</span>
            </div>
            <div class="npvic-progress-bar" style="height:10px;background:#1e293b;border-radius:5px;overflow:hidden;position:relative">
              <div class="npvic-meter-fill" style="width:${Math.min(100, (npvicEv / Math.max(1, evThreshold)) * 100)}%;height:100%;background:${isCompactActive ? 'linear-gradient(90deg,#10b981,#059669)' : 'linear-gradient(90deg,#3b82f6,#6366f1)'}"></div>
            </div>
          </div>
          <div class="eyebrow" style="margin-top:10px">Signatory States (${compactStates.size}) — Click to Toggle</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
            ${(STATES || []).map((s) => {
              const joined = compactStates.has(s.id);
              const sEv = g?.federalReforms?.electoralVotesByState?.[s.id] ?? s.ev ?? 3;
              return `
                <button type="button" class="npvic-state-chip ${joined ? 'joined' : 'available'}" data-action="toggle-npvic" data-state-id="${s.id}" style="padding:4px 8px;border-radius:4px;font-size:11.5px;cursor:pointer;border:1px solid ${joined ? '#10b981' : '#334155'};background:${joined ? 'rgba(16,185,129,0.18)' : '#0f172a'};color:${joined ? '#6ee7b7' : 'var(--text-muted)'}">
                  ${s.id} (${sEv} EV) ${joined ? '✓' : '+'}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        ${(() => {
          const amSys = g?.constitutionalAmendments?.amendments || {};
          const dcAm = amSys.dc_statehood || null;
          const allTrackedStates = (STATES || []).filter((s) => s.id !== 'DC' && (s.id !== 'PR' || Boolean(g?.prStatehood)));
          const ratifiedSet = new Set(Array.isArray(dcAm?.ratifiedStates) ? dcAm.ratifiedStates : []);
          const reqStates = Number(dcAm?.requiredStates || 38);
          const ratCount = ratifiedSet.size;
          const statusLabel = !dcAm
            ? 'NOT YET PROPOSED (REQUIRES DEM 2/3 SENATE &amp; 2/3 HOUSE)'
            : dcAm.status === 'ratified'
              ? `✓ RATIFIED (${dcAm.ratifiedYear || ''}) — D.C. STATEHOOD ENACTED`
              : `PROPOSED (${dcAm.proposedYear || ''}) · ${Math.max(0, reqStates - ratCount)} STATES NEEDED`;
          const statusCls = dcAm?.status === 'ratified' ? 'status-active' : 'status-pending';
          return `
        <div class="constitutional-amendments-panel" style="background:#0e1724;border:1px solid #1e293b;border-radius:8px;padding:14px;margin:0 0 16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <div class="eyebrow" style="color:var(--gold)">Constitutional Amendments Tracker (Read-Only)</div>
              <h3 style="margin:2px 0 0;font-size:17px;color:var(--text)">D.C. Statehood Amendment</h3>
            </div>
            <span class="npvic-status-pill ${statusCls}">${statusLabel}</span>
          </div>
          <p style="font-size:12px;color:var(--text-muted);margin:6px 0 8px">
            Phase 1: Proposed permanently if Democrats end any cycle with ≥ 2/3 of the U.S. Senate and ≥ 2/3 of the U.S. House.
            Phase 2: Any state where Republicans do not control the State House, State Senate, or Governorship ratifies automatically each cycle (38 states required).
          </p>
          <div style="margin:8px 0 6px">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:4px">
              <span><b>${ratCount}</b> of ${reqStates} States Ratified</span>
              <span>${Math.round((ratCount / Math.max(1, reqStates)) * 100)}% of Threshold</span>
            </div>
            <div class="npvic-progress-bar" style="height:10px;background:#1e293b;border-radius:5px;overflow:hidden;position:relative">
              <div class="npvic-meter-fill" style="width:${Math.min(100, (ratCount / Math.max(1, reqStates)) * 100)}%;height:100%;background:${dcAm?.status === 'ratified' ? 'linear-gradient(90deg,#10b981,#059669)' : 'linear-gradient(90deg,#8b5cf6,#6366f1)'}"></div>
            </div>
          </div>
          ${dcAm ? `
            <div class="eyebrow" style="margin-top:10px">Ratifying States (${ratCount}) — Read-Only</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
              ${allTrackedStates.map((s) => {
                const rat = ratifiedSet.has(s.id);
                return `<span class="amendment-state-chip ${rat ? 'ratified' : 'pending'}" style="padding:4px 8px;border-radius:4px;font-size:11.5px;border:1px solid ${rat ? '#10b981' : '#334155'};background:${rat ? 'rgba(16,185,129,0.18)' : '#0f172a'};color:${rat ? '#6ee7b7' : 'var(--text-muted)'}">${s.id} ${rat ? '✓' : '·'}</span>`;
              }).join('')}
            </div>
          ` : ''}
        </div>`;
        })()}
        <div class="table-wrap" style="max-height:420px;overflow-y:auto;margin-top:8px">
          <table class="data-table" style="width:100%;font-size:12.5px">
            <thead>
              <tr>
                <th>State</th>
                <th>EVs / Seats</th>
                <th>Legislative / General System</th>
                <th>Strategic Defection</th>
                <th>Quick Reform</th>
              </tr>
            </thead>
            <tbody>
              ${(STATES || []).map((s) => {
                const sys = Eng?.getStateElectoralSystem ? Eng.getStateElectoralSystem(g, s.id, 'house') : { effectiveSystem: 'plurality', isAntiSpoiler: false };
                const seats = Eng?.getStateHouseSeatCount ? Eng.getStateHouseSeatCount(g, s.id) : Math.max(1, (s.ev || 3) - 2);
                const sEv = g?.federalReforms?.electoralVotesByState?.[s.id] ?? s.ev ?? 3;
                return `
                  <tr>
                    <td><b>${safe(s.name)}</b> (${s.id})</td>
                    <td>${sEv} EV · ${seats} House seat${seats === 1 ? '' : 's'}</td>
                    <td>
                      <span class="v159-sys-badge ${sys.effectiveSystem === 'approval' || sys.effectiveSystem === 'approval_voting' ? 'sys-approval' : sys.isProportional ? 'sys-prop' : sys.effectiveSystem === 'rcv' ? 'sys-rcv' : 'sys-fptp'}">
                        ${safe(String(sys.effectiveSystem || 'plurality').toUpperCase())}
                      </span>
                    </td>
                    <td>
                      ${sys.isAntiSpoiler
                        ? '<span style="color:#10b981;font-weight:600">Eliminated (0% Spoiler)</span>'
                        : '<span style="color:var(--text-muted)">Active (Duverger Pen.)</span>'}
                    </td>
                    <td>
                      <select class="state-reform-select" data-state-id="${s.id}" style="padding:3px 6px;background:#0f172a;color:var(--text);border:1px solid #334155;border-radius:4px;font-size:11.5px">
                        <option value="fptp" ${sys.effectiveSystem === 'plurality' || sys.effectiveSystem === 'fptp' ? 'selected' : ''}>Plurality (FPTP)</option>
                        <option value="rcv" ${sys.effectiveSystem === 'rcv' ? 'selected' : ''}>Ranked-Choice Voting</option>
                        <option value="approval_voting" ${sys.effectiveSystem === 'approval' || sys.effectiveSystem === 'approval_voting' ? 'selected' : ''}>Approval Voting</option>
                        ${seats >= 2 ? `<option value="open_list_proportional" ${sys.effectiveSystem === 'open_list_proportional' ? 'selected' : ''}>Open-List PR (4.0% Thresh)</option>` : ''}
                        ${seats >= 2 ? `<option value="stv" ${sys.effectiveSystem === 'stv' ? 'selected' : ''}>STV (Multi-Member)</option>` : ''}
                        ${seats >= 2 ? `<option value="mmp" ${sys.effectiveSystem === 'mmp' ? 'selected' : ''}>State MMP</option>` : ''}
                      </select>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  `;
}

function campaignPollingMapMarkup() {
  const isPresYear = (Number(game?.year || 2028) % 4) === 0;
  const activeClass = game?.activeSenateClass || (window.PartyChairEngine?.getSenateClassForYear ? window.PartyChairEngine.getSenateClassForYear(game?.year || 2028) : 3);
  const activeRoman = activeClass === 1 ? 'I' : activeClass === 2 ? 'II' : 'III';

  const prevSource = forecasterMapSource;
  const prevSenateClass = senateMapClass;
  forecasterMapSource = 'polling';
  senateMapClass = activeRoman;

  const effectiveTab = (!campaignPollingTab || (campaignPollingTab === 'presidential' && !isPresYear))
    ? (isPresYear ? 'presidential' : 'senate')
    : campaignPollingTab;
  let mapMode = 'senate';
  if (effectiveTab === 'presidential' && isPresYear) mapMode = 'presidential';
  else if (effectiveTab === 'house') mapMode = 'house';
  else if (effectiveTab === 'governor') mapMode = 'governors';
  else if (effectiveTab === 'stateLeg') mapMode = 'stateLeg';
  else mapMode = 'senate';

  const mapResult = nationalMapSvg(mapMode, { forecaster: true, chamberClass: activeRoman });

  // Live Polling & Projections readout for active chamber tab
  const natPoll = nationalPoll(game) || {};
  const pollParties = partyList(game).map((p) => {
    const canonicalId = (p.id === 'player' && !p.custom) ? (p.baseTemplateId || 'people') : p.id;
    const share = Number(natPoll[p.id] ?? natPoll[canonicalId] ?? 0);
    return { id: p.id, canonicalId, name: p.name, color: p.color || '#8b5cf6', share };
  }).filter((r) => r.share > 0).sort((a, b) => b.share - a.share);

  let projectionSummary = '';
  if (effectiveTab === 'presidential' && isPresYear) {
    let dEv = 0, rEv = 0, tEv = 0, oEv = 0;
    STATES.forEach((s) => {
      const bd = getStatePollingBreakdown(s);
      const ev = game?.federalReforms?.electoralVotesByState?.[s.id] ?? s.ev ?? 3;
      if (bd.margin < 3.0) tEv += ev;
      else if (bd.leader.canonicalId === 'people') dEv += ev;
      else if (bd.leader.canonicalId === 'heritage') rEv += ev;
      else oEv += ev;
    });
    projectionSummary = `<b>Projected EVs:</b> Dem ${dEv} · Close (&lt;3%) ${tEv} · Rep ${rEv}${oEv ? ` · 3rd Party ${oEv}` : ''}`;
  } else if (effectiveTab === 'senate') {
    const activeSenateList = game?.activeSenateRaces || (window.PartyChairEngine?.getActiveSenateRaces ? window.PartyChairEngine.getActiveSenateRaces(game, game?.year || 2028) : []);
    let dLead = 0, rLead = 0, close = 0, oLead = 0;
    activeSenateList.forEach((r) => {
      const st = STATES.find((s) => s.id === (r.stateId || r.state));
      if (!st) return;
      const bd = getStatePollingBreakdown(st, null, `senate:${st.id}`);
      if (bd.margin < 3.0) close += 1;
      else if (bd.leader.canonicalId === 'people') dLead += 1;
      else if (bd.leader.canonicalId === 'heritage') rLead += 1;
      else oLead += 1;
    });
    projectionSummary = `<b>Class ${activeRoman} Senate Projections:</b> Dem ${dLead} · Close (&lt;3%) ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
  } else if (effectiveTab === 'governor') {
    const activeGovs = game?.activeGubernatorialStates || (window.PartyChairEngine?.getActiveGubernatorialStates ? window.PartyChairEngine.getActiveGubernatorialStates(game?.year || 2028) : []);
    let dLead = 0, rLead = 0, close = 0, oLead = 0;
    activeGovs.forEach((stId) => {
      const st = STATES.find((s) => s.id === stId);
      if (!st) return;
      const bd = getStatePollingBreakdown(st, null, `governor:${stId}`);
      if (bd.margin < 3.0) close += 1;
      else if (bd.leader.canonicalId === 'people') dLead += 1;
      else if (bd.leader.canonicalId === 'heritage') rLead += 1;
      else oLead += 1;
    });
    projectionSummary = `<b>Governor Projections (${activeGovs.length} Races):</b> Dem ${dLead} · Close (&lt;3%) ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
  } else if (effectiveTab === 'house') {
    const activeHouseMap = (game?.currentHouseMap?.modelDistricts?.length ? game.currentHouseMap.modelDistricts : (game?.currentHouseMap?.districts?.length ? game.currentHouseMap.districts : null));
    const houseDists = activeHouseMap || window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS || [];
    let dLead = 0, rLead = 0, close = 0, oLead = 0;
    houseDists.forEach((d) => {
      const stId = d.stateId || String(d.id || '').split('-')[0];
      const st = STATES.find((s) => s.id === stId);
      if (!st) return;
      const bd = getStatePollingBreakdown(st, d, `house:${d.id}`);
      if (bd.margin < 3.0) close += 1;
      else if (bd.leader.canonicalId === 'people') dLead += 1;
      else if (bd.leader.canonicalId === 'heritage') rLead += 1;
      else oLead += 1;
    });
    projectionSummary = `<b>U.S. House Projections:</b> Dem ${dLead} · Close (&lt;3%) ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
  } else if (effectiveTab === 'stateLeg') {
    let dLead = 0, rLead = 0, close = 0, oLead = 0;
    STATES.filter((s) => s.id !== 'DC' && s.id !== 'NE').forEach((st) => {
      const bd = getStatePollingBreakdown(st, null, `state-leg:${st.id}:lower`);
      if (bd.margin < 3.0) close += 1;
      else if (bd.leader.canonicalId === 'people') dLead += 1;
      else if (bd.leader.canonicalId === 'heritage') rLead += 1;
      else oLead += 1;
    });
    projectionSummary = `<b>State Legislature Projections:</b> Dem ${dLead} · Close (&lt;3%) ${close} · Rep ${rLead}${oLead ? ` · 3rd Party ${oLead}` : ''}`;
  }

  forecasterMapSource = prevSource;
  senateMapClass = prevSenateClass;

  return `
    <section class="panel section-panel v08-campaign-polling-panel" style="margin-bottom:20px">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Battleground Intelligence & Polling Consensus</div>
          <h2>Live Polling</h2>
          <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">Updates immediately to your actions, although isn't the most reliable source in the world (MoE +/-7)</p>
        </div>
        <div class="v07-filter-tabs">
          ${isPresYear ? `<button type="button" class="tab-btn ${effectiveTab === 'presidential' ? 'selected' : ''}" data-camp-poll-tab="presidential">Presidential</button>` : ''}
          <button type="button" class="tab-btn ${effectiveTab === 'senate' ? 'selected' : ''}" data-camp-poll-tab="senate">Senators</button>
          <button type="button" class="tab-btn ${effectiveTab === 'house' ? 'selected' : ''}" data-camp-poll-tab="house">House</button>
          <button type="button" class="tab-btn ${effectiveTab === 'governor' ? 'selected' : ''}" data-camp-poll-tab="governor">Governor</button>
          <button type="button" class="tab-btn ${effectiveTab === 'stateLeg' ? 'selected' : ''}" data-camp-poll-tab="stateLeg">State Legislature</button>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:10px 14px;margin-bottom:12px;background:#101924;border:1px solid var(--line);border-radius:8px;font-size:12.5px">
        <div style="color:var(--gold);font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${projectionSummary}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          ${pollParties.slice(0, 6).map((r) => `<span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${r.color};margin-right:4px"></i><b>${safe(r.name)}</b> ${r.share.toFixed(1)}%</span>`).join('')}
        </div>
      </div>
      <div class="v08-campaign-map-container" style="min-height:360px">
        ${mapResult.view}
        ${mapResult.legend}
      </div>
      <div class="v08-commissioned-polling-bar" style="display:flex;gap:12px;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--border);flex-wrap:wrap">
        <button type="button" class="btn btn-primary button button-gold" id="btn-commission-poll" data-action="commission-race-poll" ${game.treasury < 1.0 ? 'disabled' : ''}>
          📊 Commission Race Poll ($1.0M)
        </button>
        <button type="button" class="btn btn-secondary button button-secondary" id="btn-view-commissioned-polls" data-action="open-commissioned-polls">
          📋 Commissioned polls (${Array.isArray(game.commissionedPolls) ? game.commissionedPolls.length : (game.commissionedPolls && typeof game.commissionedPolls === 'object' ? Object.keys(game.commissionedPolls).length : 0)})
        </button>
        <span style="font-size:12px;color:var(--muted)">Poll any contested battleground race to uncover internal margin intelligence.</span>
      </div>
    </section>
  `;
}

function commissionPollModalMarkup() {
  const activeClass = game?.activeSenateClass || (window.PartyChairEngine?.getSenateClassForYear ? window.PartyChairEngine.getSenateClassForYear(game?.year || 2028) : 3);
  const senateRaces = game?.activeSenateRaces || (window.PartyChairEngine?.getActiveSenateRaces ? window.PartyChairEngine.getActiveSenateRaces(game, game?.year || 2028) : []);
  const govStates = game?.activeGubernatorialStates || (window.PartyChairEngine?.getActiveGubernatorialStates ? window.PartyChairEngine.getActiveGubernatorialStates(game?.year || 2028) : []);
  const allDistricts = window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS || [];
  const stateLegs = window.PartyChairData?.VERSION_01_STATE_LEGISLATIVE_RACES || [];

  return `
    <div class="v08-modal-overlay" id="commission-poll-modal-overlay">
      <div class="v08-modal-content" style="max-width:680px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px">
          <div>
            <div class="eyebrow">Strategic Polling Operations · Campaign Month ${game?.campaign?.week || 1} of 5</div>
            <h2 style="margin:2px 0;font-family:'Spectral',Georgia,serif;font-size:24px">Commission Battleground Race Poll</h2>
            <p style="margin:4px 0 0;color:var(--muted);font-size:13px">
              Direct field survey operations ($1.0M treasury) to uncover internal likely voter preference with ±3.5% margin of error.
            </p>
          </div>
          <button type="button" class="button button-gold" id="close-commission-poll-modal">Cancel ✕</button>
        </div>

        <div style="background:#131c27;border:1px solid var(--line);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px;margin-bottom:16px">
          <label style="font-size:13px;font-weight:600;color:var(--text)">
            Select Battleground Contest:
          </label>
          <select id="commission-race-select" style="width:100%;padding:8px 10px;background:#101924;border:1px solid var(--line);border-radius:6px;color:var(--text);font-size:13.5px">
            <optgroup label="U.S. Senate (Class ${activeClass === 1 ? 'I' : activeClass === 2 ? 'II' : 'III'})">
              ${senateRaces.map((r) => {
                const st = STATES.find((s) => s.id === r.state);
                return `<option value="senate:${r.state}" data-office="senate" data-state-id="${r.state}">Senate: ${st ? st.name : r.state} (${r.state})</option>`;
              }).join('')}
            </optgroup>
            <optgroup label="Gubernatorial Contests">
              ${govStates.map((stId) => {
                const st = STATES.find((s) => s.id === stId);
                return `<option value="governor:${stId}" data-office="governor" data-state-id="${stId}">Governor: ${st ? st.name : stId} (${stId})</option>`;
              }).join('')}
            </optgroup>
            <optgroup label="Competitive U.S. House Battlegrounds">
              ${allDistricts.slice(0, 30).map((d) => `<option value="house:${d.id}" data-office="house" data-state-id="${d.stateId}">House: ${d.id} (PVI ${d.pvi || d.lean})</option>`).join('')}
            </optgroup>
            <optgroup label="State Legislative Chambers">
              ${stateLegs.slice(0, 20).map((leg) => {
                const st = STATES.find((s) => s.id === leg.stateId);
                const chamber = leg.id.endsWith(':upper') ? 'State Senate' : 'State House';
                return `<option value="stateLeg:${leg.id}" data-office="stateLeg" data-state-id="${leg.stateId}">State Leg: ${st ? st.name : leg.stateId} ${chamber}</option>`;
              }).join('')}
            </optgroup>
          </select>

          <div style="font-size:12px;color:var(--muted);line-height:1.5">
            <b>Survey Specifications:</b> Sample N = 600 likely voters · Random digit dialing & verified voter files · Weighting by race, age, and education · Margin of Error ±3.5% at 95% confidence.
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px">
          <button type="button" class="button button-secondary" id="btn-cancel-commission-poll">Cancel</button>
          <button type="button" class="button button-gold" id="btn-confirm-commission-poll" ${(game?.treasury || 0) < 1.0 ? 'disabled' : ''}>
            Conduct Poll ($1.0M) →
          </button>
        </div>
      </div>
    </div>
  `;
}

function commissionedPollsModalMarkup() {
  const polls = Array.isArray(game?.commissionedPolls)
    ? game.commissionedPolls
    : (game?.commissionedPolls && typeof game.commissionedPolls === 'object' ? Object.values(game.commissionedPolls).filter((v) => v && typeof v === 'object') : []);

  return `
    <div class="v08-modal-overlay" id="commissioned-polls-modal-overlay">
      <div class="v08-modal-content" style="max-width:850px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px">
          <div>
            <div class="eyebrow">Polling Archive · Campaign ${game?.year || 2028}</div>
            <h2 style="margin:2px 0;font-family:'Spectral',Georgia,serif;font-size:24px">Commissioned Internal Surveys Archive</h2>
            <p style="margin:4px 0 0;color:var(--muted);font-size:13px">
              Review historical survey tracking and top-line margins across battleground races polled by your campaign.
            </p>
          </div>
          <button type="button" class="button button-gold" id="close-commissioned-polls-modal">Close ✕</button>
        </div>

        ${polls.length === 0 ? `
          <div style="padding:48px 16px;text-align:center;color:var(--muted)">
            <p style="font-size:16px;margin:0 0 8px">No internal surveys commissioned yet this election cycle.</p>
            <p style="font-size:13px;margin:0">Click <b>"📊 Commission Race Poll ($1.0M)"</b> on the Live Campaign Polling panel to test battleground waters.</p>
          </div>
        ` : `
          <div style="max-height:60vh;overflow-y:auto;border:1px solid var(--line);border-radius:10px;background:#0d141d">
            <table class="v08-triage-table" style="width:100%;margin:0">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Race & Office</th>
                  <th>Your Party</th>
                  <th>Rival Party</th>
                  <th>Undecided</th>
                  <th>Margin</th>
                  <th>MoE</th>
                </tr>
              </thead>
              <tbody>
                ${polls.map((p) => {
                  const lead = p.margin >= 0 ? `+${p.margin}% Lead` : `${p.margin}% Deficit`;
                  const pillColor = p.margin >= 0 ? '#4caf50' : '#f44336';
                  return `
                    <tr>
                      <td><span style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:12px;background:#182534;padding:3px 7px;border-radius:4px">Month ${p.month}</span></td>
                      <td><b>${safe(p.title || p.raceKey)}</b> <small style="display:block;color:var(--muted)">${safe(p.raceKey)}</small></td>
                      <td><b style="color:var(--gold);font-size:14px">${p.playerShare}%</b></td>
                      <td><span style="font-size:14px">${p.rivalShare}%</span></td>
                      <td><span style="color:var(--muted);font-size:13px">${p.undecided}%</span></td>
                      <td><span style="font-weight:700;color:${pillColor}">${lead}</span></td>
                      <td><small style="color:var(--muted)">±${p.moe || 3.5}%</small></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:12px;border-top:1px solid var(--line)">
          <span style="font-size:12px;color:var(--muted)">Total Commissioned: <b>${polls.length}</b> surveys ($${(polls.length * 1.0).toFixed(1)}M spent)</span>
          <button type="button" class="button button-secondary" id="btn-close-commissioned-polls">Close Archive</button>
        </div>
      </div>
    </div>
  `;
}

function getRecommendedCampaignTargets(maxCount = 10) {
  if (!game) return [];
  const year = Number(game.year || 2028);
  const fed = game?.federalReforms || {};
  const isPresOnBallot = (fed.presidentialTermYears === 6 && Number.isFinite(Number(fed.nextPresidentialYear)))
    ? (year === Number(fed.nextPresidentialYear))
    : ((year % 4) === 0);
  const pId = playerIdentity();
  const isCustom = Boolean(game?.player?.custom);
  const eng = window.PartyChairEngine;
  const fundingMap = game.candidateFunding || {};

  const computePlayerBreakdownMargin = (stateObj, districtObj, raceKey) => {
    const bd = getStatePollingBreakdown(stateObj, districtObj, raceKey);
    const rows = Array.isArray(bd?.sorted) ? bd.sorted : (Array.isArray(bd?.rows) ? bd.rows : []);
    const pRow = rows.find((r) => (isCustom ? r.id === 'player' : (r.canonicalId === pId || r.id === pId)));
    if (pRow && rows.length >= 2) {
      const sortedRows = [...rows].sort((a, b) => Number(b.share || 0) - Number(a.share || 0));
      const leader = sortedRows[0];
      const runnerUp = sortedRows[1];
      const signed = leader === pRow
        ? Number((Number(pRow.share || 0) - Number(runnerUp?.share || 0)).toFixed(1))
        : Number((Number(pRow.share || 0) - Number(leader?.share || 0)).toFixed(1));
      return { signedMargin: signed, absMargin: Math.abs(signed), playerShare: Number(pRow.share || 0), leader };
    }
    return { signedMargin: 0, absMargin: 99, playerShare: 0, leader: null };
  };

  const results = [];

  // 1. Presidential (ALWAYS recommended whenever on the ballot)
  if (isPresOnBallot) {
    const natPoll = nationalPoll(game) || {};
    const parties = partyList(game).map((p) => {
      const canonicalId = (p.id === 'player' && !p.custom) ? (p.baseTemplateId || 'people') : p.id;
      return {
        id: p.id,
        canonicalId,
        share: Number(natPoll[p.id] ?? natPoll[canonicalId] ?? 0),
      };
    });
    const pNat = parties.find((p) => (isCustom ? p.id === 'player' : (p.canonicalId === pId || p.id === pId))) || { share: 0 };
    const others = parties.filter((p) => p !== pNat).sort((a, b) => b.share - a.share);
    const topOther = others[0] || { share: 0 };
    const presSigned = Number((pNat.share - topOther.share).toFixed(1));
    const ticketName = game?.presidentialTicket?.[pId] || game?.presidentialTicket?.player || `${game?.player?.name || 'Party'} Presidential Ticket`;
    results.push({
      priority: 1,
      kind: 'Presidential',
      raceKey: 'presidential:US',
      stateId: 'US',
      title: `Presidential Election (${year})`,
      candidateName: ticketName,
      signedMargin: presSigned,
      absMargin: Math.abs(presSigned),
      allocated: null,
      pollingTab: 'presidential',
      alwaysRecommended: true,
    });
  }

  // 2. Senate races <= 5.0%
  const senateRaces = game?.activeSenateRaces || (eng?.getActiveSenateRaces ? eng.getActiveSenateRaces(game, year) : []);
  const senateTargets = [];
  senateRaces.forEach((r) => {
    const stId = r.stateId || r.state;
    const stObj = STATES.find((s) => s.id === stId);
    if (!stObj) return;
    const raceKey = `senate:${stId}`;
    const bm = computePlayerBreakdownMargin(stObj, null, raceKey);
    if (bm.absMargin <= 5.0) {
      senateTargets.push({
        priority: 2,
        kind: 'Senate',
        raceKey,
        stateId: stId,
        title: `${stObj.name} U.S. Senate (${stId})`,
        candidateName: fundingMap[raceKey]?.candidateName || `${stObj.name} Senate Nominee`,
        signedMargin: bm.signedMargin,
        absMargin: bm.absMargin,
        allocated: fundingMap[raceKey]?.allocated ?? null,
        pollingTab: 'senate',
      });
    }
  });
  senateTargets.sort((a, b) => (a.absMargin - b.absMargin) || a.stateId.localeCompare(b.stateId));

  // 3. Governor races <= 5.0%
  const govStates = game?.activeGubernatorialStates || (eng?.getActiveGubernatorialStates ? eng.getActiveGubernatorialStates(year) : []);
  const govTargets = [];
  govStates.forEach((stId) => {
    const stObj = STATES.find((s) => s.id === stId);
    if (!stObj) return;
    const raceKey = `governor:${stId}`;
    const bm = computePlayerBreakdownMargin(stObj, null, raceKey);
    if (bm.absMargin <= 5.0) {
      govTargets.push({
        priority: 3,
        kind: 'Governor',
        raceKey,
        stateId: stId,
        title: `${stObj.name} Governor (${stId})`,
        candidateName: fundingMap[raceKey]?.candidateName || `${stObj.name} Gubernatorial Nominee`,
        signedMargin: bm.signedMargin,
        absMargin: bm.absMargin,
        allocated: fundingMap[raceKey]?.allocated ?? null,
        pollingTab: 'governor',
      });
    }
  });
  govTargets.sort((a, b) => (a.absMargin - b.absMargin) || a.stateId.localeCompare(b.stateId));

  // 4. House races <= 5.0%
  const activeHouseMap = (game?.currentHouseMap?.modelDistricts?.length
    ? game.currentHouseMap.modelDistricts
    : (game?.currentHouseMap?.districts?.length ? game.currentHouseMap.districts : null))
    || (game?.activeHouseMapKey && (game[game.activeHouseMapKey]?.modelDistricts?.length || game[game.activeHouseMapKey]?.districts?.length)
      ? (game[game.activeHouseMapKey].modelDistricts || game[game.activeHouseMapKey].districts)
      : null);
  const houseDists = activeHouseMap || window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS || [];
  const houseTargets = [];
  if (results.length + senateTargets.length + govTargets.length < maxCount) {
    houseDists.forEach((d) => {
      const stId = d.stateId || String(d.id || '').split('-')[0];
      const stObj = STATES.find((s) => s.id === stId);
      if (!stObj) return;
      const raceKey = `house:${d.id}`;
      const bm = computePlayerBreakdownMargin(stObj, d, raceKey);
      if (bm.absMargin <= 5.0) {
        houseTargets.push({
          priority: 4,
          kind: 'House',
          raceKey,
          stateId: stId,
          title: `U.S. House ${d.label || d.id}`,
          candidateName: fundingMap[raceKey]?.candidateName || `${d.label || d.id} Nominee`,
          signedMargin: bm.signedMargin,
          absMargin: bm.absMargin,
          allocated: fundingMap[raceKey]?.allocated ?? null,
          pollingTab: 'house',
        });
      }
    });
    houseTargets.sort((a, b) => (a.absMargin - b.absMargin) || a.raceKey.localeCompare(b.raceKey));
  }

  return [...results, ...senateTargets, ...govTargets, ...houseTargets].slice(0, maxCount);
}

function campaignDashboardMarkup() {
  const c = game.campaign || {};
  const week = c.week || 1;
  const maxWeeks = c.maxWeeks || 5;
  const actionsLeft = c.monthlyActionsLeft ?? c.weeklyActionsLeft ?? 8;
  const wave = c.waveMomentum ?? game.waveMomentum ?? 0;
  const happiness = Math.round(game.sittingMemberHappiness ?? 70);
  const requests = c.weeklyRequests || [];
  const fundingEntries = Object.values(game.candidateFunding || {});
  const currentEvent = c.currentEvent;
  const isOctoberSurpriseWeek = week === 4 || (currentEvent?.isOctoberSurprise && !c.octoberSurpriseResolved);

  // [v0.18.5] Annotate estimated margin so Close Races (<=10 pts) have dedicated sub-menus
  // [v1.2.4] Align Candidate Budget Triage Margin Distance directly to live polling map data (all parties, custom House maps, & State Leg slates)
  const estFn = window.PartyChairEngine?.estimateRaceMarginInternal;
  const pIdTriage = playerIdentity();
  const isCustomTriage = Boolean(game?.player?.custom);
  const pSignTriage = (!isCustomTriage && pIdTriage === 'heritage') ? -1 : 1;
  const triageHouseMap = (game?.currentHouseMap?.modelDistricts?.length
    ? game.currentHouseMap.modelDistricts
    : (game?.currentHouseMap?.districts?.length ? game.currentHouseMap.districts : null))
    || (game?.activeHouseMapKey && (game[game.activeHouseMapKey]?.modelDistricts?.length || game[game.activeHouseMapKey]?.districts?.length)
      ? (game[game.activeHouseMapKey].modelDistricts || game[game.activeHouseMapKey].districts)
      : null)
    || window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS
    || [];
  const triageHouseById = new Map();
  triageHouseMap.forEach((d) => {
    if (!d) return;
    if (d.id) {
      triageHouseById.set(d.id, d);
      triageHouseById.set(String(d.id).replace(/-0(\d)$/, '-$1'), d);
      triageHouseById.set(String(d.id).replace(/-(\d)$/, '-0$1'), d);
    }
    if (d.label) triageHouseById.set(d.label, d);
  });
  const enrichedFunding = fundingEntries.map((entry) => {
    const rk = String(entry?.raceKey || '');
    const parts = rk.split(':');
    const rkKind = parts[0];
    const stId = entry?.stateId || (parts[1] || 'PA').split('-')[0];
    let signedMargin = null;
    if (['house', 'senate', 'governor', 'presidential', 'state-leg', 'stateLeg'].includes(rkKind)) {
      const stObj = STATES.find((s) => s.id === stId);
      const dMeta = rkKind === 'house' ? (triageHouseById.get(parts[1]) || null) : null;
      if (stObj) {
        const lookupRaceKey = (rkKind === 'state-leg' || rkKind === 'stateLeg')
          ? `state-leg:${stId}:${parts[2] || (entry?.chamber === 'upper' ? 'upper' : 'lower')}`
          : rk;
        const bd = getStatePollingBreakdown(stObj, dMeta, lookupRaceKey);
        const rows = Array.isArray(bd?.sorted) ? bd.sorted : (Array.isArray(bd?.rows) ? bd.rows : []);
        const pRow = rows.find((r) => (isCustomTriage ? r.id === 'player' : (r.canonicalId === pIdTriage || r.id === pIdTriage)));
        if (pRow && rows.length >= 2) {
          const sortedRows = [...rows].sort((a, b) => Number(b.share || 0) - Number(a.share || 0));
          const leader = sortedRows[0];
          const runnerUp = sortedRows[1];
          if (leader === pRow) {
            signedMargin = Number(((Number(pRow.share || 0) - Number(runnerUp?.share || 0))).toFixed(1));
          } else {
            signedMargin = Number(((Number(pRow.share || 0) - Number(leader?.share || 0))).toFixed(1));
          }
        }
      }
    }
    if (signedMargin === null) {
      const rawEst = estFn ? Number(estFn(game, (rkKind === 'state-leg' || rkKind === 'stateLeg') ? `stateLeg:${stId}` : rk) || 0) : 0;
      signedMargin = Number((rawEst * pSignTriage).toFixed(1));
    }
    const m = Math.abs(signedMargin);
    return {
      ...entry,
      absMargin: m,
      signedMargin,
      marginStatus: signedMargin >= 0 ? 'Leading' : 'Trailing',
      playerMargin: signedMargin >= 0 ? signedMargin : 0,
      playerDistance: signedMargin < 0 ? m : 0,
      isClose: m <= 10.0,
    };
  });
  const closeHouseEntries = enrichedFunding.filter((f) => f.kind === 'House' && f.isClose);
  const closeSenateEntries = enrichedFunding.filter((f) => f.kind === 'Senate' && f.isClose);
  const closeGovEntries = enrichedFunding.filter((f) => f.kind === 'Governor' && f.isClose);
  const triageWithinRaw = String(campaignTriageWithinPct ?? '').trim();
  const triageWithinNum = triageWithinRaw === '' ? NaN : Number(triageWithinRaw);
  const hasTriageWithinFilter = triageWithinRaw !== '' && Number.isFinite(triageWithinNum) && triageWithinNum >= 0;
  const filteredCandidates = enrichedFunding.filter((entry) => {
    if (campaignTriageFilter === 'close-house' && !(entry.kind === 'House' && entry.isClose)) return false;
    if (campaignTriageFilter === 'close-senate' && !(entry.kind === 'Senate' && entry.isClose)) return false;
    if (campaignTriageFilter === 'close-governor' && !(entry.kind === 'Governor' && entry.isClose)) return false;
    if (campaignTriageFilter === 'senate' && entry.kind !== 'Senate') return false;
    if (campaignTriageFilter === 'governor' && entry.kind !== 'Governor') return false;
    if (campaignTriageFilter === 'house' && entry.kind !== 'House') return false;
    if (hasTriageWithinFilter && Number(entry.absMargin ?? Infinity) > triageWithinNum + 1e-6) return false;
    if (campaignTriageSearch) {
      const q = campaignTriageSearch.toLowerCase();
      if (!entry.candidateName?.toLowerCase().includes(q) && !entry.raceKey?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const campStep = Math.max(1, Math.min(5, Math.round(Number(c.step || 1))));
  const campaignStepDefs = window.CampaignOverhaul?.CAMPAIGN_STEP_DEFS || [
    { step: 1, id: 'targets-polling', label: 'Recommended Targets & Live Polling' },
    { step: 2, id: 'state-funds', label: 'Allocate State Party Funds' },
    { step: 3, id: 'low-happiness-factions', label: 'Low-Happiness Faction Management' },
    { step: 4, id: 'candidate-investment', label: 'Candidate Investment' },
    { step: 5, id: 'reworked-actions', label: 'Campaign Actions' },
  ];
  const losingIncumbents = enrichedFunding
    .filter((entry) => entry.isIncumbent && Number(entry.signedMargin) < 0)
    .sort((a, b) => a.absMargin - b.absMargin);
  const recommendedTargets = campStep === 1 ? getRecommendedCampaignTargets(10) : [];

  const renderTriageSection = () => `
      <section class="panel section-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">Step 4 of 5 · Candidate Budget Triage & Baselines</div>
            <h2>Candidate Budget Triage</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button type="button" class="button button-small ${campaignRequestingMoneyOpen ? 'button-gold' : ''}" id="btn-candidates-requesting-money" title="View all currently losing incumbents">Candidates Requesting Money (${losingIncumbents.length})</button>
            <span class="turnout-chip">Baselines: $1M House / $5M Senate</span>
          </div>
        </div>
        <p style="margin:0 0 10px;color:var(--muted);font-size:13.5px">
          Manage general election funding across congressional, gubernatorial, & state legislative races. Pulling funds from close/trailing races triggers fury and Sitting Member Happiness loss; unendorsed primary winners start unhappy (-1.2% general penalty) until pacified.
        </p>

        ${campaignRequestingMoneyOpen ? `
          <div id="candidates-requesting-money-panel" style="margin:0 0 14px;padding:12px 14px;background:#101926;border:1px solid rgba(226,189,112,0.55);border-radius:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
              <div>
                <b style="color:var(--gold);font-size:14px">Losing Incumbents Requesting Money (${losingIncumbents.length})</b>
                <small style="display:block;color:var(--muted);font-size:12px">All sitting party incumbents currently trailing in live polling.</small>
              </div>
              <button type="button" class="button button-small" id="btn-close-requesting-money">Close</button>
            </div>
            ${losingIncumbents.length ? `
              <div style="max-height:260px;overflow-y:auto;border:1px solid var(--line);border-radius:8px">
                <table class="v08-triage-table" style="width:100%;margin:0">
                  <thead>
                    <tr>
                      <th>Incumbent & Race</th>
                      <th>Deficit</th>
                      <th>Allocated</th>
                      <th>Quick Fund</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${losingIncumbents.map((inc) => {
                      const isHouse = inc.kind === 'House' || inc.raceKey?.startsWith('house:');
                      const unitCost = isHouse ? 1 : 2;
                      return `
                        <tr>
                          <td><b>${safe(inc.candidateName)}</b> <small style="color:var(--muted)">(${safe(inc.kind)} · ${safe(inc.raceKey)})</small></td>
                          <td><span style="color:#f87171;font-weight:700">${Number(inc.signedMargin).toFixed(1)}%</span></td>
                          <td><b style="color:var(--gold)">$${inc.allocated}M</b></td>
                          <td><button type="button" class="button button-small button-gold" data-allocate-funds="${inc.raceKey}" ${game.treasury < unitCost ? 'disabled' : ''}>+$${unitCost}M</button></td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : `<p class="quiet-note" style="margin:4px 0 0">All sitting incumbents are currently leading or tied.</p>`}
          </div>
        ` : ''}

        ${(() => {
          const isStateLegEntry = (f) => String(f?.raceKey || '').startsWith('state-leg:') || f?.kind === 'State House Slate' || f?.kind === 'State Senate Slate';
          const stateLegEntries = enrichedFunding.filter(isStateLegEntry);
          const rawActiveTriageCandidates = campaignTriageFilter === 'state-leg'
            ? filteredCandidates.filter(isStateLegEntry)
            : filteredCandidates;
          const activeTriageCandidates = [...rawActiveTriageCandidates];
          if (campaignTriageSortCol) {
            const mult = campaignTriageSortDir === 'desc' ? -1 : 1;
            activeTriageCandidates.sort((a, b) => {
              if (campaignTriageSortCol === 'candidate') {
                return String(a.candidateName || a.raceKey || '').localeCompare(String(b.candidateName || b.raceKey || '')) * mult;
              }
              if (campaignTriageSortCol === 'baseline') {
                return (Number(a.baseline || 0) - Number(b.baseline || 0)) * mult;
              }
              if (campaignTriageSortCol === 'allocated') {
                return (Number(a.allocated || 0) - Number(b.allocated || 0)) * mult;
              }
              if (campaignTriageSortCol === 'happiness') {
                return (Number(a.happiness ?? 60) - Number(b.happiness ?? 60)) * mult;
              }
              if (campaignTriageSortCol === 'marginDistance') {
                return (Number(a.signedMargin ?? 0) - Number(b.signedMargin ?? 0)) * mult;
              }
              if (campaignTriageSortCol === 'controls') {
                const aCost = (a.kind === 'House' || a.raceKey?.startsWith('house:') || isStateLegEntry(a)) ? 1 : 2;
                const bCost = (b.kind === 'House' || b.raceKey?.startsWith('house:') || isStateLegEntry(b)) ? 1 : 2;
                const costCmp = (aCost - bCost) * mult;
                return costCmp !== 0 ? costCmp : (Number(a.allocated || 0) - Number(b.allocated || 0)) * mult;
              }
              return 0;
            });
          }
          const triageSortArrow = (col) => (campaignTriageSortCol === col ? (campaignTriageSortDir === 'asc' ? ' ▲' : ' ▼') : '');
          return `
        <div class="v08-triage-controls" style="flex-wrap:wrap;gap:8px">
          <div class="v07-filter-tabs" style="flex-wrap:wrap">
            <button type="button" data-triage-filter="close-house" class="${campaignTriageFilter === 'close-house' ? 'selected' : ''}" style="border-color:rgba(226,189,112,0.6)">Close House ≤10pts (${closeHouseEntries.length})</button>
            <button type="button" data-triage-filter="close-senate" class="${campaignTriageFilter === 'close-senate' ? 'selected' : ''}" style="border-color:rgba(226,189,112,0.6)">Close Senate ≤10pts (${closeSenateEntries.length})</button>
            <button type="button" data-triage-filter="close-governor" class="${campaignTriageFilter === 'close-governor' ? 'selected' : ''}" style="border-color:rgba(226,189,112,0.6)">Close Governors ≤10pts (${closeGovEntries.length})</button>
            <button type="button" data-triage-filter="all" class="${campaignTriageFilter === 'all' ? 'selected' : ''}">All Nominees (${fundingEntries.length})</button>
            <button type="button" data-triage-filter="senate" class="${campaignTriageFilter === 'senate' ? 'selected' : ''}">Senate (${fundingEntries.filter((f) => f.kind === 'Senate').length})</button>
            <button type="button" data-triage-filter="governor" class="${campaignTriageFilter === 'governor' ? 'selected' : ''}">Governors (${fundingEntries.filter((f) => f.kind === 'Governor').length})</button>
            <button type="button" data-triage-filter="house" class="${campaignTriageFilter === 'house' ? 'selected' : ''}">House (${fundingEntries.filter((f) => f.kind === 'House').length})</button>
            <button type="button" data-triage-filter="state-leg" class="${campaignTriageFilter === 'state-leg' ? 'selected' : ''}">State Leg Slates (${stateLegEntries.length})</button>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button type="button" class="button button-small button-gold" id="btn-batch-fund-view" data-batch-race-keys="${safe(activeTriageCandidates.map((c) => c.raceKey).join(','))}" ${!activeTriageCandidates.length || game.treasury < 1 ? 'disabled' : ''}>Fund All in View +$1M Each (${activeTriageCandidates.length} races · $${activeTriageCandidates.length}M)</button>
            <label for="triage-within-pct" style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--muted)">
              Within
              <input type="text" inputmode="decimal" id="triage-within-pct" placeholder="X%" value="${safe(campaignTriageWithinPct)}" style="width:54px;padding:5px 6px;background:#101924;border:1px solid var(--line);border-radius:6px;color:var(--text);font-size:12.5px;text-align:right" />
              % Margin
            </label>
            ${String(campaignTriageWithinPct ?? '').trim() !== '' ? `<button type="button" class="button button-small" id="btn-triage-within-clear" style="padding:4px 8px;font-size:11px">Clear</button>` : ''}
            <input type="text" id="triage-search" placeholder="Search candidate or race..." value="${safe(campaignTriageSearch)}" style="padding:6px 12px;background:#101924;border:1px solid var(--line);border-radius:6px;color:var(--text);font-size:13px" />
          </div>
        </div>

        <div class="v08-triage-table-wrap">
          <table class="v08-triage-table">
            <thead>
              <tr>
                <th style="cursor:pointer" data-triage-sort="candidate">Candidate & Race${triageSortArrow('candidate')}</th>
                <th style="cursor:pointer" data-triage-sort="baseline">Baseline${triageSortArrow('baseline')}</th>
                <th style="cursor:pointer" data-triage-sort="allocated">Allocated${triageSortArrow('allocated')}</th>
                <th style="cursor:pointer" data-triage-sort="happiness">Nominee Happiness${triageSortArrow('happiness')}</th>
                <th style="cursor:pointer" data-triage-sort="marginDistance">Margin Distance${triageSortArrow('marginDistance')}</th>
                <th style="cursor:pointer" data-triage-sort="controls">Funding Controls${triageSortArrow('controls')}</th>
              </tr>
            </thead>
            <tbody>
              ${activeTriageCandidates.slice(0, 50).map((cand) => {
                const isHouseOrSlate = cand.kind === 'House' || cand.raceKey?.startsWith('house:') || isStateLegEntry(cand);
                const unitCost = isHouseOrSlate ? 1 : 2;
                const eng = window.PartyChairEngine;
                const raceVoters = eng?.getRaceVoterCount ? eng.getRaceVoterCount(game, cand.raceKey) : 1000000;
                const lift = eng?.computeFundingPollingLift ? eng.computeFundingPollingLift(cand.allocated || 0, raceVoters) : (cand.pollingLift || 0);
                let marginBadge = '<span style="color:var(--muted)">Even (0.0%)</span>';
                if (cand.marginStatus === 'Leading') {
                  marginBadge = `<span style="color:#4ade80;font-weight:700">Leading +${Number(cand.playerMargin || 0).toFixed(1)}%</span>`;
                } else if (cand.marginStatus === 'Trailing') {
                  const dist = Number(cand.playerDistance || 0);
                  const color = dist <= 5 ? '#fbbf24' : (dist <= 10 ? '#f59e0b' : 'var(--muted)');
                  marginBadge = `<span style="color:${color};font-weight:${dist <= 10 ? '700' : '400'}">-${dist.toFixed(1)}% to win</span>`;
                }
                const flagHtml = `
                  <span style="display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap;margin-left:6px;vertical-align:middle">
                    ${cand.unhappy ? `<span class="v08-unhappy-pill">⚠ Unhappy Nominee</span>` : ''}
                    ${cand.pulled ? `<span class="v08-pulled-pill">💸 Funds Pulled</span>` : ''}
                    ${!cand.unhappy && !cand.pulled ? `<small style="color:var(--muted)">Nominee aligned</small>` : ''}
                  </span>`;
                return `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;flex-wrap:wrap;gap:4px">
                      <b>${safe(cand.candidateName)}</b>${flagHtml}
                    </div>
                    <small style="display:block;color:var(--muted)">${safe(cand.kind)} · ${safe(cand.raceKey)}</small>
                  </td>
                  <td>$${cand.baseline}M</td>
                  <td>
                    <b style="color:var(--gold)">$${cand.allocated}M</b>
                    <small style="display:block;color:var(--accent);font-size:11px">(+${lift.toFixed(1)}% in polls)</small>
                  </td>
                  <td>
                    <span style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-size:12px">${cand.happiness ?? 60}/100</span>
                    <div class="meter" style="width:70px;height:4px;margin-top:3px"><i style="width:${cand.happiness ?? 60}%;--meter:${(cand.happiness ?? 60) < 45 ? '#e8887e' : '#75c89a'}"></i></div>
                  </td>
                  <td style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${marginBadge}</td>
                  <td>
                    <div style="display:flex;gap:6px">
                      <button type="button" class="button button-small" data-allocate-funds="${cand.raceKey}" ${game.treasury < unitCost ? 'disabled' : ''}>+${unitCost === 1 ? '$1M' : '$2M'}</button>
                      <button type="button" class="button button-small button-danger" data-pull-funds="${cand.raceKey}" ${cand.allocated <= 0 ? 'disabled' : ''}>Pull</button>
                    </div>
                  </td>
                </tr>
              `;}).join('')}
            </tbody>
          </table>
        </div>
        ${activeTriageCandidates.length > 50 ? `<small style="display:block;margin-top:6px;color:var(--muted)">Showing top 50 of ${activeTriageCandidates.length} nominees matching filter.</small>` : ''}
          `;
        })()}
      </section>`;

  let stepBodyMarkup = '';
  if (campStep === 1) {
    stepBodyMarkup = `
      <section class="panel section-panel" id="campaign-recommended-targets-panel" style="margin-bottom:20px">
        <div class="section-heading">
          <div>
            <div class="eyebrow">Step 1 of 5 · Recommended Battlegrounds (≤ 5.0% Margin)</div>
            <h2>Recommended Targets</h2>
            <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">Up to 10 top priority targets within 5 points. Order: Presidential (always when on ballot) → Senate → Governor → House.</p>
          </div>
          <span class="turnout-chip">${recommendedTargets.length}/10 Priority Targets</span>
        </div>
        ${recommendedTargets.length ? `
          <div class="v08-triage-table-wrap">
            <table class="v08-triage-table" style="width:100%;margin:0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Office</th>
                  <th>Race & Nominee</th>
                  <th>Live Polling Margin</th>
                  <th>Allocated</th>
                  <th>Map</th>
                </tr>
              </thead>
              <tbody>
                ${recommendedTargets.map((t, idx) => {
                  const marginStr = t.signedMargin > 0
                    ? `<span style="color:#4ade80;font-weight:700">+${t.signedMargin.toFixed(1)}% Leading</span>`
                    : t.signedMargin < 0
                      ? `<span style="color:#fbbf24;font-weight:700">${t.signedMargin.toFixed(1)}% Trailing</span>`
                      : '<span style="color:var(--muted)">0.0% Even</span>';
                  return `
                    <tr>
                      <td><b>${idx + 1}</b></td>
                      <td><span class="v07-mini-badge">${safe(t.kind)}</span>${t.alwaysRecommended ? ' <small style="color:var(--gold)">Ballot Anchor</small>' : ''}</td>
                      <td><b>${safe(t.title)}</b><small style="display:block;color:var(--muted)">${safe(t.candidateName)}</small></td>
                      <td style="font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums">${marginStr}</td>
                      <td>${t.allocated !== null ? `<b style="color:var(--gold)">$${t.allocated}M</b>` : '<small style="color:var(--muted)">National</small>'}</td>
                      <td><button type="button" class="button button-small" data-jump-poll-tab="${safe(t.pollingTab)}">Show Map</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `<p class="quiet-note">No Senate, Governor, or House races are currently within 5.0% of the lead. Inspect full chamber maps in Live Polling below.</p>`}
      </section>
      ${campaignPollingMapMarkup()}
    `;
  } else if (campStep === 2) {
    stepBodyMarkup = `
      <section class="panel section-panel" id="campaign-step2-state-funds">
        <div class="section-heading">
          <div>
            <div class="eyebrow">Step 2 of 5 · State Party Financial Operations</div>
            <h2>Allocate State Party Funds</h2>
          </div>
          <span class="turnout-chip">Step 2 of 5</span>
        </div>
        <div style="padding:56px 24px;margin:16px 0;border:2px dashed rgba(226,189,112,0.5);border-radius:12px;background:#0e1722;text-align:center">
          <div style="font-size:48px;font-weight:900;letter-spacing:0.16em;color:var(--gold);line-height:1.1">PLACEHOLDER</div>
          <p style="margin:12px 0 0;color:var(--muted);font-size:14px">State Party Fund allocation is scheduled for a future update. Advance to Step 3: Low-Happiness Faction Management.</p>
        </div>
      </section>
    `;
  } else if (campStep === 3) {
    const flaggedFactions = window.CampaignOverhaul?.getLowHappinessPartyFactions
      ? window.CampaignOverhaul.getLowHappinessPartyFactions(game)
      : [];
    stepBodyMarkup = `
      <section class="panel section-panel" id="campaign-step3-faction-management">
        <div class="section-heading">
          <div>
            <div class="eyebrow">Step 3 of 5 · Coalition Retention &amp; Bolt Prevention</div>
            <h2>Low-Happiness Faction Management</h2>
            <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">
              Factions at &le; 45 Happiness or facing bolt/ultimatum risk are surfaced below. Concessions in a major party trigger zero-sum backlash on ideologically opposing wings; holding firm avoids backlash but accepts cycle-end bolt risk.
            </p>
          </div>
          <span class="turnout-chip">${flaggedFactions.length ? `${flaggedFactions.length} Faction${flaggedFactions.length === 1 ? '' : 's'} Flagged` : 'All Stable'}</span>
        </div>
        ${flaggedFactions.length === 0 ? `
          <div id="campaign-step3-stable-state" style="padding:40px 24px;margin:16px 0;border:1px solid rgba(117,200,154,0.45);border-radius:12px;background:#0e1c17;text-align:center">
            <div style="font-size:22px;font-weight:800;color:#75c89a;margin-bottom:8px">All party factions stable</div>
            <p style="margin:0 0 18px;color:var(--muted);font-size:14px">Every faction in your coalition is above 45 Happiness with no active bolt or ultimatum threat.</p>
            <button type="button" class="button button-gold" id="btn-step3-continue-step4" data-campaign-step="4">Continue to Step 4: Candidate Investment →</button>
          </div>
        ` : `
          <div class="v08-actions-grid" style="margin-top:14px">
            ${flaggedFactions.map((ff) => {
              const boltPct = Math.round((ff.boltProbability || 0) * 100);
              const fundGain = ff.repairPenalized ? 7 : 14;
              const polGain = ff.repairPenalized ? 5 : 10;
              const canFund = Number(game.treasury || 0) >= 3.0;
              const riskLabel = ff.autoBolt
                ? (ff.boltReason === 'hard-bolt-floor' ? '100% AUTO-BOLT (≤20H Floor)' : '100% AUTO-BOLT (2-Cycle Misery Cap)')
                : `${boltPct}% Bolt Risk`;
              return `
                <article class="v08-action-card" data-step3-faction-card="${safe(ff.id)}">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                      <span class="v08-action-cost" style="background:${ff.autoBolt || boltPct >= 50 ? 'rgba(239,68,68,0.22)' : 'rgba(245,158,11,0.2)'};color:${ff.autoBolt || boltPct >= 50 ? '#fca5a5' : '#fcd34d'}">${safe(riskLabel)}</span>
                      <span class="v07-mini-badge">Misery: ${ff.consecutiveLowCycles}/2 cycles</span>
                    </div>
                    <h3 style="margin:8px 0 6px">${safe(ff.name)}</h3>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;margin-bottom:8px">
                      <span>Happiness: <b style="color:${ff.happiness <= 20 ? '#f87171' : ff.happiness < 35 ? '#fb923c' : '#fbbf24'}">${ff.happiness}/100</b></span>
                      <span>Friction: <b style="color:${ff.frictionIndex >= 60 ? '#f87171' : '#fcd34d'}">${ff.frictionIndex}/100</b></span>
                      ${ff.ultimatumActive ? '<span style="color:#f87171;font-weight:700">⚠ Ultimatum Risk</span>' : ''}
                    </div>
                    ${ff.repairPenalized && ff.challenger ? `
                      <div class="v08-unhappy-pill" style="display:inline-block;margin-bottom:8px;padding:4px 8px;font-size:11.5px">
                        ⚠ Tier ${ff.challenger.tier}+ Rival Pull (${safe(ff.challenger.partyName)}): -50% Repair Penalty${ff.hasCloserTier4Rival ? ' · 2x Bolt Risk' : ''}
                      </div>
                    ` : ''}
                    ${ff.isMajorParent ? `<p style="margin:0 0 8px;font-size:12px;color:var(--muted)">Appeasing this wing triggers zero-sum Happiness loss &amp; Friction on ideologically opposing party wings.</p>` : ''}
                  </div>
                  ${ff.handledThisMonth ? `
                    <div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:#13202d;border:1px solid var(--line);font-size:12.5px;color:#84db9f">
                      ✓ Decision recorded this month: <b>${safe(ff.decision?.mode === 'funding-concession' ? 'Funding Concession' : ff.decision?.mode === 'policy-concession' ? 'Policy Concession' : 'Held Firm')}</b>
                      ${ff.decision?.effectiveGain ? ` (+${ff.decision.effectiveGain}H)` : ''}
                    </div>
                  ` : `
                    <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
                      <button type="button" class="button button-small button-gold" data-step3-faction-action="funding-concession" data-faction-id="${safe(ff.id)}" ${!canFund ? 'disabled' : ''}>Funding Concession ($3.0M · +${fundGain}H${ff.repairPenalized ? ' [-50%]' : ''}, -25F)</button>
                      <button type="button" class="button button-small" data-step3-faction-action="policy-concession" data-faction-id="${safe(ff.id)}">Policy Concession (-1.5 Ind. Trust · +${polGain}H${ff.repairPenalized ? ' [-50%]' : ''}, -20F)</button>
                      <button type="button" class="button button-small button-danger" data-step3-faction-action="hold-firm" data-faction-id="${safe(ff.id)}">Hold Firm &amp; Accept Bolt Risk (+5F, no backlash)</button>
                    </div>
                  `}
                </article>
              `;
            }).join('')}
          </div>
        `}
      </section>
    `;
  } else if (campStep === 4) {
    stepBodyMarkup = `
      ${renderTriageSection()}
      ${requests.length ? `
        <section class="panel section-panel" style="margin-top:16px">
          <div class="section-heading">
            <div>
              <div class="eyebrow">Monthly Campaign Funding Requests</div>
              <h2>Emergency Requests (Month ${week})</h2>
            </div>
            <span class="turnout-chip">${requests.filter((r) => r.status === 'pending').length} Pending Decisions</span>
          </div>
          <div class="v08-requests-grid">
            ${requests.map((req) => {
              const isPending = req.status === 'pending';
              const risk = req.riskLevel || 'med';
              const amt = Number(req.amount || 0);
              return `
                <article class="v08-request-card">
                  <div class="v08-request-header">
                    <b>${safe(req.candidateName)}</b>
                    <span class="v08-risk-tag v08-risk-${risk}">${risk.toUpperCase()} UPSET RISK</span>
                  </div>
                  <small style="color:var(--muted)">${safe(req.kind)} · Race: <b>${safe(req.raceKey)}</b></small>
                  <p style="margin:4px 0 8px;font-size:13px;line-height:1.4">${safe(req.label || req.text || '')}</p>
                  <div class="v08-request-actions">
                    ${isPending
                      ? `<button type="button" class="button button-small button-gold" data-approve-funding="${req.id}" ${game.treasury < amt ? 'disabled' : ''}>Approve ($${amt}M)</button>
                         <button type="button" class="button button-small" data-refuse-funding="${req.id}">Refuse</button>`
                      : req.status === 'approved'
                        ? `<span class="v08-badge-approved">Approved ($${amt}M allocated)</span>`
                        : `<span class="v08-badge-refused">Refused (Candidate aggrieved)</span>`}
                  </div>
                </article>`;
            }).join('')}
          </div>
        </section>` : ''}
    `;
  } else {
    const coMod = window.CampaignOverhaul || null;
    const gsTier = Math.max(0, Math.min(5, Math.round(Number(window.PartyChairEngine?.getPartyInstitutionalTier?.(game, 'player') ?? getPlayerTierInfo(game).tier ?? 0))));
    const regionGateLocked = gsTier < 3;
    const gsPlayerPid = game.player?.custom ? 'player' : (game.player?.baseTemplateId || game.player?.id || 'people');
    const gsAllFactions = Array.isArray(game.factions) && game.factions.length ? game.factions : (window.PartyChairData?.FACTIONS || []);
    const gsPartyFactions = gsAllFactions.filter((f) => f && f.partyId === gsPlayerPid);
    const gsSortedFactions = gsPartyFactions.slice().sort((a, b) => (game.factionHappiness?.[a.id] ?? 50) - (game.factionHappiness?.[b.id] ?? 50));
    const defaultF1 = gsSortedFactions[0]?.id || '';
    const defaultF2 = gsSortedFactions[1]?.id || defaultF1;

    const jvYield = Number(window.PartyChairEngine?.TIER_FUNDRAISING_YIELD_MILLIONS?.[gsTier] ?? [0.25, 0.5, 1.0, 2.5, 10.0, 25.0][gsTier] ?? 0.25);
    const jvYieldLabel = jvYield < 1 ? `$${Math.round(jvYield * 1000)}K` : `$${jvYield.toFixed(1)}M`;

    const mandateUses = Math.max(0, Math.round(Number(c.nationalMandateUsesThisMonth || 0)));
    const mandatePpGain = coMod?.getNationalMandateRallyPP
      ? coMod.getNationalMandateRallyPP(game, mandateUses)
      : ((coMod?.NATIONAL_MANDATE_MONTHLY_YIELDS?.[Math.max(1, gsTier)] || [5, 2, 1])[Math.min(2, mandateUses)]);
    const curCampPp = window.PartyChairEngine?.getPoliticalPower
      ? window.PartyChairEngine.getPoliticalPower(game, 'player')
      : Math.min(9999, Math.max(0, Math.round(Number(game?.politicalPower ?? 0))));

    const unityUses = Math.max(0, Math.round(Number(c.unitySummitUsesThisMonth || 0)));
    const unityGain = coMod?.getCoalitionUnitySummitGain ? coMod.getCoalitionUnitySummitGain(game, unityUses) : Math.max(0, 5 - unityUses);
    const unityNextGain = Math.max(0, unityGain - 1);

    const availRegions = coMod?.getAvailableLocalCampaignRegions
      ? coMod.getAvailableLocalCampaignRegions()
      : (window.PartyChairData?.OVERLAPPING_REGION_DEFINITIONS || []).map((d) => ({ id: d.id, name: d.name || d.id, states: d.states || [] }));

    const renderLocalActionCard = ({ actionId, title, badge, description, cashCost, stateSelectId, regionSelectId, btnLabel }) => {
      const scope = regionGateLocked ? 'state' : (campaignLocalScope[actionId] === 'region' ? 'region' : 'state');
      const selState = getSelectedActionState(stateSelectId, STATES[0]?.id || 'PA');
      const selRegion = getSelectedActionState(regionSelectId, availRegions[0]?.id || 'Rust Belt');
      const canAfford = Number(game.treasury || 0) >= cashCost;
      const isRecruitAction = actionId === 'campaign-recruitment-drive';
      const getNv = (sid) => (window.PartyChairEngine?.getStateNonVotingPopulations ? window.PartyChairEngine.getStateNonVotingPopulations(game, sid) : (game.nonVotingPopulations?.[sid] || null));
      let nvAvailTotal = null;
      if (isRecruitAction) {
        if (scope === 'region' && !regionGateLocked) {
          const rObj = availRegions.find((r) => r.id === selRegion);
          nvAvailTotal = (rObj?.states || []).reduce((sum, sid) => sum + Math.max(0, Number(getNv(sid)?.nonVoters || 0)), 0);
        } else {
          nvAvailTotal = Math.max(0, Number(getNv(selState)?.nonVoters || 0));
        }
      }
      const recruitDepleted = isRecruitAction && nvAvailTotal !== null && nvAvailTotal <= 0;
      let campFitHtml = '';
      if (isRecruitAction && window.PartyChairEngine?.getStateNonVoterRecruitmentModifier) {
        const pTierCamp = window.PartyChairEngine?.getPartyInstitutionalTier
          ? window.PartyChairEngine.getPartyInstitutionalTier(game, 'player')
          : 5;
        const tierMultCamp = Math.max(0.25, 0.25 + pTierCamp * 0.15);
        const eligRegMultCamp = window.CoalitionPoliticsSystem?.getEligibilityVoterRegMultiplier
          ? Number(window.CoalitionPoliticsSystem.getEligibilityVoterRegMultiplier(game, 'player') || 1.0)
          : 1.0;
        const normalPerStateCamp = Math.max(300, Math.round(2500 * tierMultCamp * eligRegMultCamp));
        const isRegionMode = scope === 'region' && !regionGateLocked;
        const perStateBaseCamp = Math.round(normalPerStateCamp * (game.registrationRateMultiplier || 1) * (isRegionMode || pTierCamp < 3 ? 1 : 3));
        const targetStateIdsCamp = isRegionMode
          ? (availRegions.find((r) => r.id === selRegion)?.states || [])
          : [selState];
        let projectedTotalVotersCamp = 0;
        targetStateIdsCamp.forEach((sid) => {
          const cMod = window.PartyChairEngine.getStateNonVoterRecruitmentModifier(game, 'player', sid);
          const scaledTarget = Math.max(1, Math.round(perStateBaseCamp * (cMod?.finalMultiplier ?? 1.0)));
          const stNvRec = getNv(sid);
          const availNv = stNvRec ? Math.max(0, Number(stNvRec.nonVoters || 0)) : scaledTarget;
          projectedTotalVotersCamp += Math.min(scaledTarget, availNv);
        });
        campFitHtml = `<div class="v126-recruit-fit-box" style="font-size:11.5px;margin-top:4px;padding:5px 7px;border-radius:6px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.35);line-height:1.4">
          <div style="color:#e2e8f0">Projected Recruitment: <b>+${projectedTotalVotersCamp.toLocaleString()} voters</b></div>
        </div>`;
      }
      return `
        <div class="v08-action-card">
          <div>
            <span class="v08-action-cost">${safe(badge)}</span>
            <h3>${safe(title)}</h3>
            <p>${safe(description)}</p>
            ${isRecruitAction && nvAvailTotal !== null ? `<div style="font-size:11.5px;margin-top:4px;color:${recruitDepleted ? '#f87171' : '#86efac'}">${recruitDepleted ? '⚠ Non-Voters pool depleted (0 remaining) — cannot recruit new voters until annual replenishment.' : `Recruitable Non-Voters available: <b>${nvAvailTotal.toLocaleString()}</b>`}</div>` : ''}
            ${campFitHtml}
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
            <div style="display:flex;gap:6px">
              <button type="button" class="button button-small ${scope === 'state' ? 'button-gold' : ''}" data-local-scope="${actionId}:state" style="flex:1">${regionGateLocked ? 'State (1x Effect)' : 'State (3x Effect)'}</button>
              <button type="button" class="button button-small ${scope === 'region' ? 'button-gold' : ''}" data-local-scope="${actionId}:region" style="flex:1" ${regionGateLocked ? 'disabled title="Requires Tier 3+ to target Regions"' : ''}>${regionGateLocked ? 'Region (Tier 3+ Locked)' : 'Region (1x/State)'}</button>
            </div>
            ${scope === 'region' && !regionGateLocked ? `
              <select id="${regionSelectId}" style="width:100%;padding:6px;background:#101924;color:var(--text);border:1px solid var(--line);border-radius:6px;font-size:12px">
                ${availRegions.map((r) => `<option value="${safe(r.id)}" ${r.id === selRegion ? 'selected' : ''}>${safe(r.name)} (${(r.states || []).length} states)</option>`).join('')}
              </select>
            ` : `
              <select id="${stateSelectId}" style="width:100%;padding:6px;background:#101924;color:var(--text);border:1px solid var(--line);border-radius:6px;font-size:12px">
                ${STATES.filter((s) => s.id !== 'DC').map((s) => {
                  const sNv = isRecruitAction ? getNv(s.id) : null;
                  const depMark = (sNv && Number(sNv.nonVoters || 0) <= 0) ? ' [0 Non-Voters]' : '';
                  return `<option value="${s.id}" ${s.id === selState ? 'selected' : ''}>${safe(s.name)} (${s.id})${depMark}</option>`;
                }).join('')}
              </select>
            `}
            <button type="button" class="button button-small button-gold" data-local-action="${actionId}" data-state-select="${stateSelectId}" data-region-select="${regionSelectId}" ${actionsLeft <= 0 || !canAfford || recruitDepleted ? 'disabled' : ''}>${recruitDepleted ? 'Non-Voters Depleted (0)' : safe(btnLabel)}</button>
          </div>
        </div>
      `;
    };

    stepBodyMarkup = `
      <section class="panel section-panel" id="campaign-reworked-actions-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">Step 5 of 5 · Core National & Local Operations</div>
            <h2>Campaign Actions</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="turnout-chip">Tier ${gsTier} · ${regionGateLocked ? 'State Only (< Tier 3)' : 'State (3x) & Region Unlocked'}</span>
            <span class="turnout-chip">${actionsLeft}/${c.maxMonthlyActions || 8} Actions Remaining</span>
          </div>
        </div>

        <div class="v08-actions-grid">
          <div class="v08-action-card">
            <div>
              <span class="v08-action-cost">COST: $0M · 1 ACTION · +${mandatePpGain} PP (USE #${mandateUses + 1} THIS MO.)</span>
              <h3>National Mandate Rally</h3>
              <p>Energize core supporters nationwide to immediately build +${mandatePpGain} Political Power (Tier ${Math.max(1, gsTier)} · resets monthly).</p>
            </div>
            <button type="button" class="button button-gold" style="margin-top:8px" id="btn-national-mandate-rally" data-v0180-action="campaign-national-mandate-rally" ${actionsLeft <= 0 || curCampPp >= 9999 ? 'disabled' : ''}>Build Political Power (+${mandatePpGain} PP)</button>
          </div>

          <div class="v08-action-card">
            <div>
              <span class="v08-action-cost">COST: $0M · 1 ACTION · +${unityGain} HAPPINESS (NEXT: +${unityNextGain})</span>
              <h3>Coalition Unity Summit</h3>
              <p>Repeatable any number of times per month. Grants +${unityGain} Happiness to 2 chosen factions (-1 per repeat this month, resets monthly; -1 Ind. Trust).</p>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
              <div style="display:flex;gap:6px">
                <select id="v0180-summit-faction-a" style="flex:1;padding:6px;background:#101924;color:var(--text);border:1px solid var(--line);border-radius:6px;font-size:12px">
                  ${gsPartyFactions.map((f) => `<option value="${safe(f.id)}" ${f.id === defaultF1 ? 'selected' : ''}>${safe(f.name)} (${Math.round(game.factionHappiness?.[f.id] ?? 50)})</option>`).join('')}
                </select>
                <select id="v0180-summit-faction-b" style="flex:1;padding:6px;background:#101924;color:var(--text);border:1px solid var(--line);border-radius:6px;font-size:12px">
                  ${gsPartyFactions.map((f) => `<option value="${safe(f.id)}" ${f.id === defaultF2 ? 'selected' : ''}>${safe(f.name)} (${Math.round(game.factionHappiness?.[f.id] ?? 50)})</option>`).join('')}
                </select>
              </div>
              <button type="button" class="button button-small button-gold" data-v0180-action="campaign-coalition-unity-summit" ${actionsLeft <= 0 || !gsPartyFactions.length ? 'disabled' : ''}>Hold Summit (+${unityGain} Happiness)</button>
            </div>
          </div>

          <div class="v08-action-card">
            <div>
              <span class="v08-action-cost">COST: $0M · 1 ACTION · +${jvYieldLabel}</span>
              <h3>Joint Victory Fund</h3>
              <p>Execute a nationwide joint victory fundraiser directly into your campaign treasury with no state binding. Yield: +${jvYieldLabel} (Tier ${gsTier}).</p>
            </div>
            <button type="button" class="button button-gold" style="margin-top:8px" id="btn-joint-victory" ${actionsLeft <= 0 ? 'disabled' : ''}>Fundraise Nationwide (+${jvYieldLabel})</button>
          </div>

          ${renderLocalActionCard({
            actionId: 'campaign-recruitment-drive',
            title: 'Recruitment Drive',
            badge: 'COST: $0M · 1 ACTION · REGISTRATION',
            description: regionGateLocked ? 'Register new party voters in the targeted State (1x effect).' : 'Register new party voters in the targeted State (3x effect) or across an entire Region (1x per state).',
            cashCost: 0,
            stateSelectId: 'local-recruit-state',
            regionSelectId: 'local-recruit-region',
            btnLabel: 'Launch Recruitment Drive',
          })}

          ${renderLocalActionCard({
            actionId: 'campaign-get-out-the-vote',
            title: 'Get Out The Vote',
            badge: 'COST: $0.5M · 1 ACTION · TURNOUT',
            description: regionGateLocked ? 'Mobilize supporters to boost turnout in the targeted State (1x effect).' : 'Mobilize supporters to boost turnout in the targeted State (3x effect) or across an entire Region (1x per state).',
            cashCost: 0.5,
            stateSelectId: 'local-gotv-state',
            regionSelectId: 'local-gotv-region',
            btnLabel: 'Deploy GOTV ($0.5M)',
          })}

          ${renderLocalActionCard({
            actionId: 'campaign-barnstorming',
            title: 'Barnstorming',
            badge: 'COST: $0.5M · 1 ACTION · SWAY UNDECIDEDS',
            description: regionGateLocked ? 'Hit the trail to sway undecided voters toward your party in the targeted State (1x effect). Scales by party tier and turf fit (+25% Close, -25% Moderate, -50% Hostile).' : 'Hit the trail to sway undecided voters toward your party in the targeted State (3x effect) or Region (1x per state). Scales by party tier and turf fit (+25% Close, -25% Moderate, -50% Hostile).',
            cashCost: 0.5,
            stateSelectId: 'local-barnstorm-state',
            regionSelectId: 'local-barnstorm-region',
            btnLabel: 'Begin Barnstorming ($0.5M)',
          })}
        </div>
      </section>
    `;
  }

  const coalitionFactions = partySpecificFactions(playerIdentity());
  const lowCoalitionFactions = coalitionFactions.filter((f) => factionStandingValue(f) < 35);
  const splinters = game.splinterFactions || [];
  const switches = game.partySwitches || [];

  return `
    <div class="v08-campaign-dashboard v07-step-wizard">
      ${lowCoalitionFactions.length || splinters.length || switches.length ? `
        <div class="v09-bolt-alert">
          <div>
            <b>⚠ Coalition Stress & Alignment Watch:</b>
            ${lowCoalitionFactions.length ? ` <span>${lowCoalitionFactions.map((f) => safe(f.name)).join(', ')} below 35 standing (Bolt Risk).</span>` : ''}
            ${splinters.length ? ` <span>Active Splinter Ticket(s): ${splinters.map((sp) => safe(sp.name || sp)).join(', ')}.</span>` : ''}
            ${switches.length ? ` <span>Recent Aisle-Crossings: ${switches.slice(-2).map((sw) => safe(sw.name || sw)).join(', ')}.</span>` : ''}
          </div>
          <button type="button" class="button button-small" data-main-tab="party-info">Inspect Factions →</button>
        </div>` : ''}
      <section class="v08-campaign-header">
        <div>
          <div class="eyebrow">5-Month Campaign Command · Step ${campStep} of 5</div>
          <h2>Campaign Month ${week} of ${maxWeeks}</h2>
          <p style="margin:4px 0 0;color:var(--muted);font-size:14px">
            Complete the 5 monthly steps in order, then finish Step 5 to advance the month.
          </p>
        </div>
        <div class="v08-campaign-kpis">
          <div class="v08-kpi-pill"><small>National Treasury</small><b>$${game.treasury}M</b></div>
          <div class="v08-kpi-pill"><small>Monthly Actions</small><b>${actionsLeft}/${c.maxMonthlyActions || 8}</b></div>
          <div class="v08-kpi-pill"><small>Wave Momentum</small><b style="color:${wave >= 0 ? '#3478c8' : '#c9474e'}">${wave >= 0 ? 'D+' : 'R+'}${Math.abs(wave).toFixed(1)}</b></div>
          <div class="v08-kpi-pill"><small>Sitting Member Happiness</small><b style="color:${happiness < 45 ? '#e8887e' : '#75c89a'}">${happiness}/100</b></div>
        </div>
      </section>

      ${isOctoberSurpriseWeek && !c.octoberSurpriseResolved && !c.eventResolved && currentEvent
        ? `<section class="v08-october-surprise">
            <span class="v08-breaking-tag">🚨 BREAKING NEWS · OCTOBER SURPRISE (MONTH 4)</span>
            <h3 class="v08-surprise-title">${safe(currentEvent.title)}</h3>
            <p class="v08-surprise-text">${safe(currentEvent.body || currentEvent.text || '')}</p>
            <div class="v08-choices-grid">
              ${(currentEvent.choices || []).map((choice, idx) => `
                <div class="v08-choice-card">
                  <div>
                    <h4>${safe(choice.label)}</h4>
                    <p>${safe(choice.effect || choice.label)}</p>
                  </div>
                  <button type="button" class="button button-gold" data-campaign-event-choice="${idx}">Execute Decision →</button>
                </div>
              `).join('')}
            </div>
          </section>`
        : isOctoberSurpriseWeek && c.octoberSurpriseResolved && currentEvent
          ? `<section class="v08-october-surprise" style="border-color:#75c89a;background:linear-gradient(135deg,#13221a,#121a24);animation:none">
              <span class="v08-breaking-tag" style="background:#75c89a;color:#0e1713">OCTOBER SURPRISE RESOLVED</span>
              <h3 style="margin:4px 0 6px;font-size:20px;font-family:'Spectral',Georgia,serif">${safe(currentEvent.title)}</h3>
              <p style="margin:0;font-size:13.5px;color:var(--muted)">Strategic crisis response enacted and recorded in campaign history.</p>
            </section>`
        : currentEvent && !c.eventResolved
          ? `<section class="panel section-panel v08-campaign-event-panel" style="border-left:4px solid var(--gold);background:#131c27">
              <div class="section-heading">
                <div>
                  <div class="eyebrow">Campaign Event · Month ${week} of ${maxWeeks}</div>
                  <h3 style="margin:2px 0 4px;font-size:20px;font-family:'Spectral',Georgia,serif">${safe(currentEvent.title)}</h3>
                </div>
                <span class="turnout-chip warning">Decision Required</span>
              </div>
              <p style="margin:0 0 12px;font-size:14px;color:var(--muted)">${safe(currentEvent.body || currentEvent.text || '')}</p>
              <div class="v08-choices-grid">
                ${(currentEvent.choices || []).map((choice, idx) => `
                  <div class="v08-choice-card">
                    <div>
                      <h4>${safe(choice.label)}</h4>
                      <p>${safe(choice.effect || choice.label)}</p>
                    </div>
                    <button type="button" class="button button-gold" data-campaign-event-choice="${idx}">Execute Decision →</button>
                  </div>
                `).join('')}
              </div>
            </section>`
        : currentEvent && c.eventResolved
          ? `<section class="panel section-panel" style="border-left:4px solid #75c89a;background:#111a22">
              <div class="section-heading">
                <div>
                  <div class="eyebrow">Resolved Campaign Event · Month ${week}</div>
                  <h4 style="margin:2px 0 0;font-size:16px;font-family:'Spectral',Georgia,serif">${safe(currentEvent.title)}</h4>
                </div>
                <span class="turnout-chip" style="background:#1b3829;color:#84db9f">Enacted ✓</span>
              </div>
              <p style="margin:4px 0 0;font-size:13px;color:var(--muted)">${safe(game.lastNote || 'Event decision resolved for this campaign month.')}</p>
            </section>`
          : ''}

      <!-- [v0.18.5 CAMPAIGN-EVENTS] -->
      ${window.CampaignEventsSystem ? window.CampaignEventsSystem.renderCampaignTimelineStrip(game) : ''}
      ${activeEraFeedbackBannerMarkup()}

      <nav class="v07-step-bar" aria-label="Campaign monthly workflow steps">
        ${campaignStepDefs.map((s) => `<button type="button" class="v07-step-pill ${campStep === s.step ? 'active' : campStep > s.step ? 'completed' : ''}" data-campaign-step="${s.step}">
          <small>Step ${s.step} of 5</small>
          <b>${safe(s.label)}</b>
        </button>`).join('')}
      </nav>

      ${stepBodyMarkup}

      <div class="v07-step-nav panel">
        <button type="button" class="button" id="campaign-step-back" ${campStep <= 1 ? 'disabled' : ''}>← Back</button>
        <span class="v07-turn-note">
          ${safe(game.lastNote || `Campaign Month ${week} of ${maxWeeks} · Step ${campStep} of 5.`)}
        </span>
        ${campStep < 5
          ? `<button type="button" class="button button-gold" id="campaign-step-next">Next Step (Step ${campStep + 1} of 5) →</button>`
          : (window.AtlasMultiplayerSystem && window.AtlasMultiplayerSystem.isMultiplayerEnabled(game)
            ? window.AtlasMultiplayerSystem.renderHotseatTurnButton(game)
            : `<button type="button" class="button button-gold advance-week-btn" id="advance-campaign-week">${week < maxWeeks ? `Advance to Campaign Month ${week + 1} of 5 →` : `Proceed to General Election Night ${game?.year || 2028} ★`}</button>`)}
      </div>
    </div>`;
}

function v0180PollingMissBannerMarkup() {
  const rep = game?.lastElection?.pollingMissReport;
  if (!rep) return '';
  const regStr = Object.entries(rep.regionalRealized || {})
    .map(([r, v]) => `${r}: ${v >= 0 ? '+' : ''}${Number(v).toFixed(1)}`)
    .join(' · ');
  return `
    <section class="panel section-panel" style="margin-bottom:12px;border:1px solid rgba(99,179,237,0.4);background:rgba(15,23,42,0.75);">
      <h3 style="margin:0 0 6px;">Final Polling Accuracy &amp; Miss Report (${rep.year})</h3>
      <div style="font-size:13px;font-weight:600;color:#93c5fd;">${safe(rep.summary)}</div>
      <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">Regional Misses: ${safe(regStr)}</div>
      <div style="font-size:12px;margin-top:4px;">
        Dead-On State: <b>${safe(rep.deadOnState?.stateName || rep.deadOnState?.stateId || '—')}</b> (${rep.deadOnState?.error >= 0 ? '+' : ''}${Number(rep.deadOnState?.error || 0).toFixed(1)} pts) ·
        Biggest Miss: <b>${safe(rep.biggestMissState?.stateName || rep.biggestMissState?.stateId || '—')}</b> (${rep.biggestMissState?.error >= 0 ? '+' : ''}${Number(rep.biggestMissState?.error || 0).toFixed(1)} pts)
      </div>
    </section>
  `;
}

function realignmentSummaryMarkup() {
  const r = game.lastRealignment;
  if (!r || !r.parties || !r.parties.length) return '';
  return `
    <section class="panel section-panel">
      <div class="eyebrow">${formatMillions(game?.voterModel?.representedVoters || 155_000_000)} Million Represented Voters · Continuous Electorate</div>
      <h2>Inter-Cycle Electorate Realignment (Between Elections)</h2>
      <p class="section-intro">Parties that won more of the popular vote than expected gained voters, while underperforming parties lost voters (shifting by 1/4th of the difference). Voting blocks adjust between elections and remain maintained into the next cycle.</p>
      <div style="overflow-x:auto;margin-top:12px">
        <table class="table" style="width:100%;font-size:13.5px">
          <thead>
            <tr>
              <th>Party</th>
              <th>Expected Vote %<br><small style="font-weight:normal;color:var(--text-muted)">(Share of Non-Ind. Voters)</small></th>
              <th>Actual Vote %<br><small style="font-weight:normal;color:var(--text-muted)">(Popular Vote)</small></th>
              <th>Performance<br><small style="font-weight:normal;color:var(--text-muted)">(Difference)</small></th>
              <th>Electorate Shift<br><small style="font-weight:normal;color:var(--text-muted)">(1/4th Diff)</small></th>
              <th>Voters Gained / Lost</th>
              <th>New Maintained Base</th>
            </tr>
          </thead>
          <tbody>
            ${r.parties.map((p) => {
              const diffSign = p.diff >= 0 ? '+' : '';
              const shiftSign = p.shareDeltaOfAllVoters >= 0 ? '+' : '';
              const voterSign = p.voterChange >= 0 ? '+' : '';
              const color = p.diff >= 0 ? '#55bf78' : '#e8887e';
              return `
                <tr>
                  <td><b style="color:${p.color}">${safe(p.name)}</b></td>
                  <td><b>${p.expectedShare.toFixed(1)}%</b></td>
                  <td><b>${p.actualShare.toFixed(1)}%</b></td>
                  <td><b style="color:${color}">${diffSign}${p.diff.toFixed(1)} pts</b></td>
                  <td><b style="color:${color}">${shiftSign}${p.shareDeltaOfAllVoters.toFixed(2)}% of all voters</b></td>
                  <td><b style="color:${color}">${voterSign}${formatMillions(p.voterChange)}M</b></td>
                  <td><b>${formatMillions(p.newVoters)}M</b> <small style="color:var(--text-muted)">(${p.newBaseShare.toFixed(1)}%)</small></td>
                </tr>
              `;
            }).join('')}
            <tr style="border-top:1px solid var(--line);background:rgba(255,255,255,0.02)">
              <td><b style="color:#a9b4bf">Independent Voters</b></td>
              <td colspan="4" style="color:var(--text-muted)"><small>Targeted ideological transfers preserve non-partisan independent balance</small></td>
              <td><b style="color:${(r.independentChange || 0) >= 0 ? '#55bf78' : '#e8887e'}">${(r.independentChange || 0) >= 0 ? '+' : ''}${formatMillions(r.independentChange || 0)}M</b></td>
              <td><b>${formatMillions(r.newIndependentVoters || 48_000_000)}M</b></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function autopsyModalMarkup() {
  const election = game.lastElection;
  const autopsy = election?.autopsyReport;
  if (!autopsy) return '';

  const playerWon = autopsy.playerWon;
  const isDispositionChosen = Boolean(game.autopsyDisposition);

  return `
    <div class="v07-autopsy-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="autopsy-modal-title">
      <div class="v07-autopsy-modal-content">
        <div class="autopsy-modal-header">
          <div>
            <div class="eyebrow" style="color:var(--gold)">National Committee Strategic Inquest · Cycle ${autopsy.year}</div>
            <h2 id="autopsy-modal-title" class="autopsy-serif-title">Official Post-Election Committee Inquest</h2>
            <div class="autopsy-subtitle">
              <span>Outcome: <b style="color:${playerWon ? '#55bf78' : '#e8887e'}">${playerWon ? 'Victory & Coalition Majority' : 'Defeat & Governing Minority'}</b></span>
              <span>Represented Shift: <b class="autopsy-mono-stat">${autopsy.netMillionsFormatted} Represented Voters</b></span>
            </div>
          </div>
          <button type="button" class="autopsy-close-btn" id="btn-close-autopsy" title="Close Inquest (Esc)">✕</button>
        </div>

        <div class="autopsy-modal-scroll">
          ${election?.recounts?.length ? `
          <div class="autopsy-section" style="border-left:4px solid #f59e0b;padding-left:14px;background:#17223066;border-radius:6px;padding-top:8px;padding-bottom:8px">
            <h3 class="autopsy-section-title" style="color:#fbbf24">Statutory Close-Margin Recounts</h3>
            <p style="font-size:13px;color:#d1d5db;margin:4px 0 8px">Under state election statutes, races decided by within statutory recount margins (≤ 0.50%) triggered mandatory automatic recounts before final certification.</p>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${election.recounts.map((r) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#111924;border-radius:6px;font-size:13px">
                  <span><b>${r.stateId} (${r.ev} EV)</b>: Initial margin ${r.initialMargin > 0 ? '+' : ''}${r.initialMargin.toFixed(2)}% → Recount adjustment ${r.recountAdjustment > 0 ? '+' : ''}${r.recountAdjustment.toFixed(3)}% (${r.finalMargin > 0 ? '+' : ''}${r.finalMargin.toFixed(2)}%)</span>
                  <span style="font-weight:bold;color:${r.flipped ? '#f87171' : '#34d399'}">${r.flipped ? `FLIPPED to ${r.newWinner === 'people' ? 'Democratic' : r.newWinner === 'heritage' ? 'Republican' : r.newWinner}` : 'Margin Upheld ✓'}</span>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}

          <!-- SECTION 1: 3-PARAGRAPH COALITION MOVEMENT DOSSIER -->
          <div class="autopsy-section">
            <h3 class="autopsy-section-title">The State of the Coalition: Strategic Movement Dossier</h3>
            <div class="autopsy-kpi-row">
              <div class="autopsy-kpi-card">
                <small>College-Educated & Suburban</small>
                <b class="autopsy-mono-stat" style="color:${autopsy.blocDeltas.college >= 0 ? '#55bf78' : '#e8887e'}">${autopsy.blocDeltas.college >= 0 ? '+' : ''}${(autopsy.blocDeltas.college / 1_000_000).toFixed(2)}M</b>
                <span>155M Scale CVAP</span>
              </div>
              <div class="autopsy-kpi-card">
                <small>Industrial & Working-Class</small>
                <b class="autopsy-mono-stat" style="color:${autopsy.blocDeltas.workingClass >= 0 ? '#55bf78' : '#e8887e'}">${autopsy.blocDeltas.workingClass >= 0 ? '+' : ''}${(autopsy.blocDeltas.workingClass / 1_000_000).toFixed(2)}M</b>
                <span>Manufacturing corridors</span>
              </div>
              <div class="autopsy-kpi-card">
                <small>Racial & Cultural Cohorts</small>
                <b class="autopsy-mono-stat" style="color:${autopsy.blocDeltas.racial >= 0 ? '#55bf78' : '#e8887e'}">${autopsy.blocDeltas.racial >= 0 ? '+' : ''}${(autopsy.blocDeltas.racial / 1_000_000).toFixed(2)}M</b>
                <span>Metro & rural minority base</span>
              </div>
              <div class="autopsy-kpi-card">
                <small>Independent Defectors</small>
                <b class="autopsy-mono-stat" style="color:${autopsy.blocDeltas.independent >= 0 ? '#55bf78' : '#e8887e'}">${autopsy.blocDeltas.independent >= 0 ? '+' : ''}${(autopsy.blocDeltas.independent / 1_000_000).toFixed(2)}M</b>
                <span>Protest & minor defection</span>
              </div>
            </div>

            <div class="autopsy-dossier-prose">
              ${autopsy.dossierParagraphs.map((p) => `<p>${safe(p)}</p>`).join('')}
            </div>
          </div>

          <!-- SECTION 2: REGIONAL FAULTLINES -->
          <div class="autopsy-section">
            <h3 class="autopsy-section-title">Regional Alignment & Faultline Shifts</h3>
            <div class="autopsy-faultlines-grid">
              <div class="faultline-card solidified">
                <div class="faultline-header">
                  <span class="faultline-icon">🛡️</span>
                  <b>Solidified Strongholds</b>
                </div>
                <p>States shifting deeper into the party column (≥2.5 pt shift):</p>
                <ul class="faultline-list">
                  ${autopsy.regionalFaultlines.solidified.map((st) => `<li><b>${safe(st.name)} (${st.stateId})</b> <span>+${Math.abs(st.margin).toFixed(1)} margin</span></li>`).join('')}
                </ul>
              </div>

              <div class="faultline-card battlegrounds">
                <div class="faultline-header">
                  <span class="faultline-icon">⚡</span>
                  <b>Emerging Battlegrounds</b>
                </div>
                <p>Formerly safe or uncompetitive states now within 5.0 pts:</p>
                <ul class="faultline-list">
                  ${autopsy.regionalFaultlines.battlegrounds.map((st) => `<li><b>${safe(st.name)} (${st.stateId})</b> <span>${st.margin >= 0 ? '+' : ''}${st.margin.toFixed(1)} margin</span></li>`).join('')}
                </ul>
              </div>

              <div class="faultline-card lost">
                <div class="faultline-header">
                  <span class="faultline-icon">⚠️</span>
                  <b>Lost Bastions & Redoubts</b>
                </div>
                <p>Historical battlegrounds that slipped into the rival column:</p>
                <ul class="faultline-list">
                  ${autopsy.regionalFaultlines.lost.map((st) => `<li><b>${safe(st.name)} (${st.stateId})</b> <span>${st.margin.toFixed(1)} margin</span></li>`).join('')}
                </ul>
              </div>
            </div>
          </div>

          <!-- SECTION 3: FACTION POST-MORTEM & BLAME GAME -->
          <div class="autopsy-section">
            <h3 class="autopsy-section-title">The Caucus Inquest & Faction Blame Game</h3>
            <p class="autopsy-subtitle-quiet">Party ideological factions clash over responsibility for election results and national platform posture:</p>
            <div class="autopsy-blame-grid">
              ${autopsy.blameGame.map((b) => `
                <div class="autopsy-quote-card ${b.alignment}">
                  <div class="quote-header">
                    <span class="v15-politician-faction-badge">${safe(b.factionName || b.faction || b.wing || 'Faction')}</span>
                    <b>${safe(b.speaker)}</b>
                  </div>
                  <blockquote class="quote-body">${safe(b.quote)}</blockquote>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- SECTION 4: STRATEGIC CHAIR DISPOSITIONS -->
          <div class="autopsy-section autopsy-disposition-section">
            <h3 class="autopsy-section-title">Executive Autopsy Disposition</h3>
            <p class="autopsy-subtitle-quiet">The National Chair must establish the official committee posture before advancing into the next cycle:</p>

            ${(window.AutopsySystem?.renderAutopsyOptionsMarkup && Array.isArray(game.pendingAutopsyOptions) && game.pendingAutopsyOptions.length > 0 && !isDispositionChosen) ? `
              ${window.AutopsySystem.renderAutopsyOptionsMarkup(game, safe)}
            ` : `
            <div class="disposition-cards-grid">
              <div class="disposition-card ${game.autopsyDisposition === 'endorse' ? 'selected' : ''}">
                <div class="disp-title">1. Endorse Reform Recommendations</div>
                <div class="disp-subtitle">Empower the Ascendant Movement Wing</div>
                <div class="disp-bullets">
                  <span class="pro">✓ Ascendant Wing: +8.0 Confidence</span>
                  <span class="pro">✓ Base Morale: +4.0 Supporter Trust</span>
                  <span class="con">✕ Establishment: -7.0 Confidence</span>
                  <span class="con">✕ Sitting Member Happiness: -5.0</span>
                </div>
                <button type="button" class="button button-gold" data-autopsy-action="endorse" ${isDispositionChosen ? 'disabled' : ''}>
                  ${game.autopsyDisposition === 'endorse' ? '✓ Adopted Official Stance' : 'Adopt Recommendations'}
                </button>
              </div>

              <div class="disposition-card ${game.autopsyDisposition === 'shelve' ? 'selected' : ''}">
                <div class="disp-title">2. Shelve Report & Reaffirm Unity</div>
                <div class="disp-subtitle">Protect Institutional Establishment</div>
                <div class="disp-bullets">
                  <span class="pro">✓ Sitting Member Happiness: +4.0</span>
                  <span class="pro">✓ Donor Treasury: +$5M next cycle</span>
                  <span class="con">✕ Movement Activists: -5.0 Confidence</span>
                  <span class="con">✕ Grassroots volunteer energy dampens</span>
                </div>
                <button type="button" class="button button-gold" data-autopsy-action="shelve" ${isDispositionChosen ? 'disabled' : ''}>
                  ${game.autopsyDisposition === 'shelve' ? '✓ Adopted Official Stance' : 'Shelve Inquest Report'}
                </button>
              </div>

              <div class="disposition-card ${game.autopsyDisposition === 'regional-review' ? 'selected' : ''}">
                <div class="disp-title">3. Order Decentralization Review</div>
                <div class="disp-subtitle">Defer Autopsy Decisions to the States</div>
                <div class="disp-bullets">
                  <span class="pro">✓ State Party Trust & Autonomy boost</span>
                  <span class="pro">✓ Defuses national faction rebellion</span>
                  <span class="con">✕ Administrative Cost: -$3M Treasury</span>
                  <span class="con">✕ National messaging clarity weakens</span>
                </div>
                <button type="button" class="button button-gold" data-autopsy-action="regional-review" ${isDispositionChosen ? 'disabled' : ''}>
                  ${game.autopsyDisposition === 'regional-review' ? '✓ Adopted Official Stance' : 'Order Regional Review'}
                </button>
              </div>
            </div>
            `}
            ${isDispositionChosen ? `
              <div class="disp-confirmed-notice">
                <span>Official Inquest Disposition Recorded: <b>${safe(game.lastNote || '')}</b></span>
                <button type="button" class="button button-small" id="btn-reopen-autopsy-close">Dismiss Inquest Window</button>
              </div>
            ` : ''}
          </div>

          <!-- SECTION 5: PRIORITIES REPORT (BELOW AUTOPSY OPTIONS) -->
          ${(() => {
            const qOutcomes = election?.questEvaluation?.questOutcomes || election?.questOutcomes || [];
            const mainPrios = Array.isArray(game?.priorities?.main) ? game.priorities.main.filter(Boolean) : [];
            const addlFocuses = Array.isArray(game?.priorities?.additional)
              ? game.priorities.additional.filter((f) => f && f.targetId)
              : [];
            const questCatalog = window.PartyChairData?.MAIN_PRIORITIES || window.PartyChairData?.QUESTS || [];
            const resolveQuestTitle = (qid) => {
              const found = questCatalog.find((x) => x && (x.id === qid || x.questId === qid));
              return found ? (found.name || found.title || qid) : String(qid || '').replace(/-/g, ' ');
            };
            const mainRows = qOutcomes.length > 0
              ? qOutcomes.map((q) => {
                  const ppAmt = Number(q.ppAwarded || 0);
                  const ppBadge = q.completed && ppAmt > 0
                    ? `<span style="font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(226,189,112,0.16);color:#e2bd70">+${ppAmt} PP</span>`
                    : '';
                  return `
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;background:#101a26;border:1px solid ${q.completed ? 'rgba(85,191,120,0.45)' : 'var(--line)'};border-radius:8px">
                    <div>
                      <b style="font-size:13.5px">${safe(q.questName || q.name || resolveQuestTitle(q.questId))}</b>
                      ${q.difficulty && q.difficulty !== 'NONE' ? `<span style="margin-left:6px;font-size:11px;color:var(--muted)">(${safe(q.difficulty)})</span>` : ''}
                      ${q.rewardText ? `<div style="font-size:12px;color:var(--muted);margin-top:2px">${safe(q.rewardText)}</div>` : ''}
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                      ${ppBadge}
                      <span style="font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:${q.completed ? 'rgba(85,191,120,0.16)' : 'rgba(232,136,126,0.16)'};color:${q.completed ? '#55bf78' : '#e8887e'}">
                        ${q.completed ? 'Achieved ✓' : 'Not Achieved ✕'}
                      </span>
                    </div>
                  </div>
                `;
                }).join('')
              : (mainPrios.length > 0
                  ? mainPrios.map((qid) => `
                      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
                        <b style="font-size:13.5px">${safe(resolveQuestTitle(qid))}</b>
                        <span style="font-size:12px;color:var(--muted)">Recorded</span>
                      </div>
                    `).join('')
                  : '<div style="font-size:12.5px;color:var(--muted);padding:6px 2px;">No main cycle priorities were locked in this cycle.</div>');

            const focusHtml = addlFocuses.length > 0 ? `
              <div style="margin-top:10px">
                <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em">Additional Focuses</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px">
                  ${addlFocuses.map((f) => `<span class="v07-mini-badge">${safe(f.type || 'Focus')}: <b>${safe(f.label || f.targetId)}</b></span>`).join('')}
                </div>
              </div>
            ` : '';

            return `
              <div class="autopsy-section" id="autopsy-priorities-report">
                <h3 class="autopsy-section-title">Cycle Priorities Report</h3>
                <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
                  ${mainRows}
                </div>
                ${focusHtml}
              </div>
            `;
          })()}
        </div>
      </div>
    </div>
  `;
}

function actionsTabMarkup() {
  if (game.phase === 'complete') {
    return `
      ${/* [v0.18.4 MAPS-BALLOT] */ (!game.activeAutopsyModal && game.redistrictingWarRoom?.active && window.RedistrictingBallotSystem?.renderRedistrictingWarRoomModal) ? window.RedistrictingBallotSystem.renderRedistrictingWarRoomModal(game) : ''}
      ${game.activeAutopsyModal ? autopsyModalMarkup() : ''}
      ${electionMarkup()}
      ${realignmentSummaryMarkup()}
      ${/* v0.18.8 CAUCUS & DYNAMIC FACTION HOOK */ (typeof FactionCaucusUI !== 'undefined' && FactionCaucusUI.renderLifecycleDigestCards && game.lastLifecycleDigest) ? FactionCaucusUI.renderLifecycleDigestCards(game.lastLifecycleDigest) : ''}
      <section class="panel section-panel">
        <div class="eyebrow">Cycle Complete · Continuous Politics</div>
        <h2>${game?.year || 2028} General Election Resolved</h2>
        <p class="section-intro">Inspect final maps in the <b>Map</b> tab, state results in <b>States</b>, or Electoral College & Forecaster history in <b>Forecast</b>.</p>
        <div class="inline-controls" style="margin-top:14px">
          <button type="button" class="button button-gold" id="btn-view-autopsy-report">View Post-Election Autopsy Report →</button>
          <button type="button" class="button button-gold" id="start-off-cycle-interlude">Proceed to ${(game.year || 2028) + 1} Governing Phase →</button><!-- [OFF-CYCLE] -->
          <button type="button" class="button button-gold" id="btn-show-final-maps">Show Final Maps →</button>
          <button type="button" class="button" data-main-tab="forecast">Review Election Forecast →</button>
        </div>
      </section>`;
  }

  if (game.campaign?.active) {
    return campaignDashboardMarkup();
  }

  const step = currentStep();
  const stepDefs = [
    { step: 1, id: 'leadership-bylaws', label: 'Party Leaders & Rules/Bylaws' },
    { step: 2, id: 'priorities', label: 'Major Priorities & Focus' },
    { step: 3, id: 'endorsements', label: 'Primary Endorsements' },
    { step: 4, id: 'state-leg', label: 'State Legislative Slates' },
    { step: 5, id: 'work', label: 'Recruitment Actions Pool' },
  ];
  const { canConfirm, confirmLabel } = getTurnStepButtonState();

  let bodyMarkup = '';
  if (step === 1) bodyMarkup = step1LeadershipAndBylawsMarkup();
  else if (step === 2) bodyMarkup = step2PrioritiesMarkup();
  else if (step === 3) bodyMarkup = step3PrimariesMarkup();
  else if (step === 4) bodyMarkup = step4StateLegMarkup();
  else bodyMarkup = step4WorkMarkup();

  return `
    <div class="v07-step-wizard">
      <nav class="v07-step-bar" aria-label="Turn workflow steps">
        ${stepDefs.map((s) => `<button type="button" class="v07-step-pill ${step === s.step ? 'active' : step > s.step ? 'completed' : ''}" data-turn-step="${s.step}">
          <small>Step ${s.step} of 5</small>
          <b>${safe(s.label)}</b>
        </button>`).join('')}
      </nav>
      ${bodyMarkup}
      <div class="v07-step-nav panel">
        <button type="button" class="button" id="step-back" ${step <= 1 ? 'disabled' : ''}>← Back</button>
        <span class="v07-turn-note">${safe(game.lastNote || 'Advance through Steps 1–5, then Confirm Turn.')}</span>
        ${step < 5
          ? `<button type="button" class="button button-gold" id="step-next">Next Step (Step ${step + 1} of 5) →</button>`
          : `<button type="button" class="button button-gold" id="advance-year" ${canConfirm ? '' : 'disabled'}>${confirmLabel} →</button>`}
        ${window.AtlasMultiplayerSystem ? window.AtlasMultiplayerSystem.renderHotseatTurnButton(game) : ''}
      </div>
    </div>`;
}

/* ==========================================================================
   TAB 2: MAP — FULLSCREEN NATIONAL MAP & SENATE CLASS I/II/III FIX (BUG-01)
   ========================================================================== */
// [PERF-STRESS-FIX] PERF-03: memoize decoded SVG path strings across renders & map-mode toggles
const _decodePathCache = new Map();
function decodePath(encoded) {
  if (!encoded) return '';
  const cached = _decodePathCache.get(encoded);
  if (cached !== undefined) return cached;
  let x = 0, y = 0, position = 0;
  const number = () => { let result = 0, shift = 0, chunk; do { chunk = encoded.charCodeAt(position++) - 63; result |= (chunk & 0x1f) << shift; shift += 5; } while (chunk >= 0x20); return result & 1 ? ~(result >> 1) : result >> 1; };
  const coordinates = [];
  while (position < encoded.length) { x += number(); y += number(); coordinates.push([x / 10, y / 10]); }
  const out = coordinates.length ? `M${coordinates.map(([px, py]) => `${px},${py}`).join('L')}Z` : '';
  _decodePathCache.set(encoded, out);
  return out;
}
const svgPath = (row, cls, title) => `<path class="${cls}" d="${row.q.split('!').map(decodePath).join('')}" data-map-state="${row.stateId || row.id}" tabindex="0"><title>${safe(title)}</title></path>`;
// [v0.18.8 PLAYTEST-FIX #10] & [v1.2.2] Full 3rd-party & custom-party control color/label resolution
function resolveCanonicalControlPartyId(party, g = game) {
  if (!party) return party;
  if (party === 'player') return g?.player?.custom ? 'player' : (g?.player?.baseTemplateId || 'people');
  if (g?.player?.custom && g.player?.id && party === g.player.id) return 'player';
  return party;
}
function lookupCustomOrSpawnedPartyMeta(party, g = game) {
  const pid = resolveCanonicalControlPartyId(party, g);
  if (pid === 'player' || (g?.player?.custom && pid === g.player?.id)) {
    return { name: g?.player?.name || 'Custom Party', color: g?.player?.color || '#8b5cf6', short: g?.player?.short || g?.player?.shortCode || g?.player?.partyCode || 'PLY' };
  }
  const sources = [
    ...(Array.isArray(g?.rivals) ? g.rivals : []),
    ...(Array.isArray(g?.partySystems?.coalitionSystem?.postBreakupParties) ? g.partySystems.coalitionSystem.postBreakupParties : []),
    ...(Array.isArray(g?.partySystems?.robotSystem?.robotParties) ? g.partySystems.robotSystem.robotParties : []),
    ...(typeof allPartyArchetypes === 'function' ? allPartyArchetypes() : []),
  ];
  return sources.find((p) => p && (p.id === pid || p.id === party || p.baseTemplateId === pid)) || null;
}
function resolveControlPartyColor(party, g = game) {
  const canon = resolveCanonicalControlPartyId(party, g);
  if (!canon || canon === 'pending' || canon === 'unknown') return null;
  if (canon === 'people') return '#3478c8';
  if (canon === 'heritage') return '#c9474e';
  if (canon === 'green') return '#22c55e';
  if (canon === 'liberty') return '#eab308';
  if (canon === 'constitution') return '#a855f7';
  if (canon === 'socialist') return '#f97316';
  if (canon === 'independent' || canon === 'ind-dem' || canon === 'ind-rep') return '#14b8a6';
  if (canon === 'player') return g?.player?.color || '#8b5cf6';
  if (canon === 'split') return '#8654a4';
  if (canon === 'nonpartisan') return '#475569';
  if (canon === 'minority') return '#64748b';
  const meta = lookupCustomOrSpawnedPartyMeta(canon, g);
  if (meta?.color) return meta.color;
  return '#14b8a6';
}
function resolveControlPartyLabel(party, g = game) {
  const canon = resolveCanonicalControlPartyId(party, g);
  if (canon === 'people') return 'Democratic';
  if (canon === 'heritage') return 'Republican';
  if (canon === 'green') return 'Green';
  if (canon === 'liberty') return 'Libertarian';
  if (canon === 'constitution') return 'Constitution';
  if (canon === 'socialist') return 'Socialist / PFP';
  if (canon === 'independent' || canon === 'ind-dem' || canon === 'ind-rep') return 'Independent';
  if (canon === 'player') return g?.player?.name || 'Custom Party';
  if (canon === 'split') return 'Split Control';
  if (canon === 'nonpartisan') return 'Nonpartisan';
  if (canon === 'minority') return 'Minority Government';
  const meta = lookupCustomOrSpawnedPartyMeta(canon, g);
  if (meta?.name) return meta.name;
  return party ? String(party) : 'Unknown';
}
const SENATE_SPLIT_COLOR_BLENDS = Object.freeze({
  'green+people': { color: '#0d9488', label: 'Teal' },
  'green+heritage': { color: '#7c8594', label: 'Gray' },
  'green+liberty': { color: '#a3e635', label: 'Yellowish Green' },
  'liberty+people': { color: '#14532d', label: 'Dark Green' },
  'heritage+liberty': { color: '#f97316', label: 'Orange' },
  'heritage+people': { color: '#8654a4', label: 'Purple' },
});
function resolveCombinedSenateSplitColor(p1, p2, s1 = null, s2 = null, g = game) {
  const canon = (rawP, seat) => {
    const resolved = resolveCanonicalControlPartyId(rawP, g);
    if (seat?.isIndependent && (seat.caucus === 'people' || seat.caucus === 'heritage')) {
      return seat.caucus;
    }
    if (resolved === 'ind-dem') return 'people';
    if (resolved === 'ind-rep') return 'heritage';
    return resolved;
  };
  const c1 = canon(p1 || s1?.party || s1?.caucus, s1);
  const c2 = canon(p2 || s2?.party || s2?.caucus, s2);
  if (c1 === 'people' && c2 === 'people') {
    return { color: '#3478c8', statusLabel: 'Democratic Delegation (Both Dem)', blendName: 'Blue', isSplit: false };
  }
  if (c1 === 'heritage' && c2 === 'heritage') {
    return { color: '#c9474e', statusLabel: 'Republican Delegation (Both GOP)', blendName: 'Red', isSplit: false };
  }
  if (c1 && c1 === c2) {
    const lbl = resolveControlPartyLabel(c1, g);
    return {
      color: resolveControlPartyColor(c1, g) || '#14b8a6',
      statusLabel: `${lbl} Delegation (Both ${lbl})`,
      blendName: lbl,
      isSplit: false,
    };
  }
  const pairKey = [c1 || 'unknown', c2 || 'unknown'].sort().join('+');
  const blend = SENATE_SPLIT_COLOR_BLENDS[pairKey] || { color: '#8654a4', label: 'Purple' };
  const l1 = resolveControlPartyLabel(c1, g);
  const l2 = resolveControlPartyLabel(c2, g);
  return {
    color: blend.color,
    statusLabel: `Split Delegation (${l1} + ${l2} · ${blend.label})`,
    blendName: blend.label,
    isSplit: true,
    pairKey,
  };
}
function computeStateLegLargestParty(stateId, g = game) {
  const rawChambers = g?.stateLegislatures?.[stateId] || MAPS.legislatures[stateId] || [];
  const [lowerRaw, upperRaw] = rawChambers;
  const lower = resolveCanonicalControlPartyId(lowerRaw, g);
  const upper = resolveCanonicalControlPartyId(upperRaw, g);
  if (stateId === 'NE' && (!lower || lower === 'nonpartisan') && (!upper || upper === 'nonpartisan')) {
    return { party: 'nonpartisan', lower: 'nonpartisan', upper: 'nonpartisan', counts: {}, largestParty: 'nonpartisan' };
  }
  const combined = {};
  const skipKeys = new Set(['total', 'chamber', 'unallocated', 'slateShares', 'winner', 'control', 'seatsByParty', 'electoralSystem', 'pending', 'unknown', 'other']);
  [g?.stateHouseSeatCounts?.[stateId], g?.stateSenateSeatCounts?.[stateId]].forEach((row) => {
    if (!row || typeof row !== 'object') return;
    const seatSource = row.seatsByParty && typeof row.seatsByParty === 'object' ? row.seatsByParty : row;
    Object.entries(seatSource).forEach(([k, val]) => {
      if (skipKeys.has(k)) return;
      const n = Number(val || 0);
      if (n <= 0) return;
      const canon = resolveCanonicalControlPartyId(k, g);
      if (!canon || skipKeys.has(canon)) return;
      combined[canon] = (combined[canon] || 0) + n;
    });
  });
  const sorted = Object.entries(combined).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (sorted.length > 0) {
    const [topParty, topSeats] = sorted[0];
    const secondSeats = sorted[1]?.[1] ?? -1;
    if (topSeats > secondSeats) {
      return { party: topParty, lower, upper, counts: combined, largestParty: topParty };
    }
    // Exact tie: fall back to chamber control if unified, else first 3rd-party or split
    if (lower && lower === upper && lower !== 'unknown') {
      return { party: lower, lower, upper, counts: combined, largestParty: lower };
    }
    return { party: ['people', 'heritage'].includes(topParty) && ['people', 'heritage'].includes(sorted[1]?.[0]) ? 'split' : topParty, lower, upper, counts: combined, largestParty: topParty };
  }
  const fallbackParty = [lower, upper].includes('unknown')
    ? 'unknown'
    : (lower && lower === upper)
      ? lower
      : (lower === 'nonpartisan' || upper === 'nonpartisan')
        ? 'nonpartisan'
        : 'split';
  return { party: fallbackParty, lower, upper, counts: combined, largestParty: fallbackParty };
}
function renderMultiPartySeatBar(countsByParty, totalCap, g = game, options = {}) {
  const skip = new Set(['pending', 'unknown', 'unallocated', 'total', ...(options.excludeKeys || [])]);
  const merged = {};
  Object.entries(countsByParty || {}).forEach(([rawKey, val]) => {
    const n = Number(val || 0);
    if (n <= 0 || skip.has(rawKey)) return;
    const key = (rawKey === 'split' || rawKey === 'nonpartisan' || rawKey === 'minority') ? rawKey : resolveCanonicalControlPartyId(rawKey, g);
    if (!key || skip.has(key)) return;
    merged[key] = (merged[key] || 0) + n;
  });
  const keys = Object.keys(merged);
  const thirdKeys = keys.filter((k) => !['people', 'heritage', 'split', 'nonpartisan', 'minority'].includes(k))
    .sort((a, b) => (merged[b] || 0) - (merged[a] || 0));
  const extraKeys = ['split', 'minority', 'nonpartisan'].filter((k) => merged[k] > 0);
  const ordered = [
    ...(merged.people > 0 ? ['people'] : []),
    ...thirdKeys,
    ...extraKeys,
    ...(merged.heritage > 0 ? ['heritage'] : []),
  ];
  const cap = Math.max(1, Number(totalCap || Object.values(merged).reduce((s, n) => s + n, 0) || 1));
  const segsHtml = ordered.map((pid) => {
    const cnt = merged[pid] || 0;
    const widthPct = Math.max(0.5, (cnt / cap) * 100);
    const col = resolveControlPartyColor(pid, g) || '#64748b';
    const lbl = resolveControlPartyLabel(pid, g);
    return `<div class="v122-seat-seg" data-party-bar="${safe(pid)}" style="width:${widthPct.toFixed(2)}%;background:${safe(col)}" title="${safe(lbl)}: ${cnt}/${cap}"></div>`;
  }).join('');
  const majThresh = Number(options.majorityThreshold || 0);
  const majTickHtml = majThresh > 0 && majThresh <= cap
    ? `<div class="v122-seat-majority-tick" style="left:${((majThresh / cap) * 100).toFixed(2)}%" title="${majThresh} for majority"></div>`
    : '';
  const pillsHtml = options.showPills === false ? '' : `
    <div class="v122-seat-pills">
      ${ordered.map((pid) => {
        const col = resolveControlPartyColor(pid, g) || '#64748b';
        const lbl = resolveControlPartyLabel(pid, g);
        return `<span class="v122-seat-pill"><i style="background:${safe(col)}"></i><span>${safe(lbl)}:</span> <b>${merged[pid]}</b></span>`;
      }).join('')}
    </div>`;
  return `
    <div class="v122-seat-bar-wrap">
      <div class="v122-seat-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${cap}">${segsHtml}${majTickHtml}</div>
      ${pillsHtml}
    </div>
  `;
}
const partyClass = (party) => party === 'people' ? 'party-dem' : party === 'heritage' ? 'party-rep' : party === 'split' ? 'party-split' : party === 'ind-dem' ? 'party-ind-dem' : ['ind-rep', 'independent', 'other', 'liberty', 'green', 'constitution', 'socialist', 'player', 'moderate'].includes(party) ? 'party-other' : 'party-pending';

function buildMapAdapterContext(g, rawMode, stateRows, inGameOutcome = null, overrides = {}) {
  const VRM = window.VotingReformMapAdapter;
  const Eng = window.PartyChairEngine;
  if (!VRM) return { adapterMode: null, electionData: {}, visByState: {}, reformDefs: '' };
  const adapterMode = VRM.normalizeMapMode(rawMode);
  const supported = ['presidential', 'house', 'state-legislatures'].includes(adapterMode);
  const houseSize = Number(g?.federalReforms?.totalHouseSeats || g?.totalHouseSeats || g?.currentHouseMap?.totalDistricts || 435);
  const sabatoMendedApplied = Boolean(g?.federalReforms?.mendedElectoralCollege);
  const presSource = overrides.presByState || inGameOutcome?.presidentialResults || inGameOutcome?.presidential?.byState || g?.presidentialResults || {};
  const houseElecSource = overrides.houseByState || g?.lastElection?.house?.byState || g?.lastElection?.legislature?.byState || {};
  const presByState = {};
  const houseByState = {};
  const stateLegislatures = {};

  (stateRows || []).forEach((st) => {
    const sid = st.id || st.stateId;
    if (!sid) return;
    const rawPres = presSource[sid];
    const presObj = (rawPres && typeof rawPres === 'object') ? { ...rawPres } : (typeof rawPres === 'string' ? { winner: rawPres } : {});
    const presSys = Eng?.getStateElectoralSystem ? Eng.getStateElectoralSystem(g, sid, 'presidential') : {};
    const presRule = presObj.presidentialEvRule || presSys.presidentialEvRule || g?.stateElectoralSystems?.[sid]?.presidential || ((sid === 'ME' || sid === 'NE') ? 'district_split' : 'winner_take_all');
    presObj.systemId = presObj.systemId || (presRule !== 'winner_take_all' ? presRule : presSys.effectiveSystem);
    presObj.sabatoBonusEv = Number(g?.federalReforms?.bonusEvByState?.[sid] ?? presObj.sabatoBonusEv ?? 0);
    presObj.sabatoBonusApplied = sabatoMendedApplied;
    if (inGameOutcome?.npvicOverriddenStates?.[sid]) {
      presObj.npvicOverridden = true;
      presObj.npvWinner = presObj.npvWinner || inGameOutcome.npvicWinner;
    }
    presByState[sid] = presObj;

    if (sid !== 'DC') {
      const rawHouse = houseElecSource[sid] || {};
      const hSys = Eng?.getStateElectoralSystem ? Eng.getStateElectoralSystem(g, sid, 'house') : {};
      let seatsByParty = rawHouse.seatsByParty ? { ...rawHouse.seatsByParty } : null;
      if (!seatsByParty && overrides.houseCountsByState?.[sid]) {
        seatsByParty = { ...overrides.houseCountsByState[sid] };
      }
      if (!seatsByParty && Array.isArray(g?.representatives)) {
        const stReps = g.representatives.filter((r) => r && r.stateId === sid);
        if (stReps.length) {
          seatsByParty = {};
          stReps.forEach((r) => {
            const p = (r.partyId === g?.player?.id && !g?.player?.custom) ? (g.player.baseTemplateId || 'people') : (r.partyId || r.party || 'people');
            seatsByParty[p] = (seatsByParty[p] || 0) + 1;
          });
        }
      }
      houseByState[sid] = {
        ...rawHouse,
        systemId: rawHouse.system || rawHouse.systemId || hSys.effectiveSystem || 'plurality',
        seatsByParty: seatsByParty || {},
      };

      const rawLeg = g?.stateHouseSeatCounts?.[sid] || {};
      const legSys = Eng?.getStateElectoralSystem ? Eng.getStateElectoralSystem(g, sid, 'stateLeg') : {};
      stateLegislatures[sid] = {
        ...rawLeg,
        systemId: rawLeg.electoralSystem || legSys.effectiveSystem || 'plurality',
        seatsByParty: rawLeg.seatsByParty || {
          people: Number(rawLeg.people || 0),
          heritage: Number(rawLeg.heritage || 0),
          other: Number(rawLeg.other || 0),
        },
      };
    }
  });

  const electionData = {
    houseSize,
    sabatoMendedApplied,
    npvic: inGameOutcome?.npvic || { overriddenStates: inGameOutcome?.npvicOverriddenStates || {} },
    npvicOverriddenStates: inGameOutcome?.npvicOverriddenStates || {},
    presidential: { byState: presByState },
    presidentialResults: presByState,
    house: { byState: houseByState },
    stateLegislatures,
  };

  const visByState = {};
  const stateBreakdowns = {};
  if (supported) {
    (stateRows || []).forEach((st) => {
      const sid = st.id || st.stateId;
      if (!sid) return;
      const vis = VRM.getStateMapVisualAdaptation(g, sid, adapterMode, electionData);
      visByState[sid] = vis;
      if (vis.isReformed) {
        const src = adapterMode === 'presidential' ? (presByState[sid] || {}) : (adapterMode === 'house' ? (houseByState[sid] || {}) : (stateLegislatures[sid] || {}));
        stateBreakdowns[sid] = {
          stateId: sid,
          mapMode: adapterMode,
          systemId: vis.systemId,
          patternId: vis.patternId,
          npvicOverridden: vis.npvicOverridden,
          npvWinner: src.npvWinner || electionData?.npvic?.winner || 'people',
          localWinner: src.localWinner || src.originalWinner || src.winner || 'heritage',
          evsByParty: src.evsByParty || src.evByParty || null,
          seatsByParty: src.seatsByParty || null,
          stvClusters: src.stvClusters || null,
          localSeatsByParty: src.localSeatsByParty || null,
          listSeatsByParty: src.listSeatsByParty || null,
          expandedHouseOverflow: vis.cssClasses?.includes('expanded-house-prop-fallback'),
        };
      }
    });
  }
  const reformDefs = supported ? (VRM.buildReformPatternDefs(g, stateBreakdowns) || '') : '';
  return { adapterMode, electionData, visByState, reformDefs };
}

function nationalMapSvg(mode, options = {}) {
  const isPres = mode === 'presidential';
  const dml = window.DistrictMapLibrary || null;
  const dcStatehoodActive = Boolean(dml && dml.isDcStatehoodActive(game));
  const prStatehoodActive = Boolean(dml && dml.isPrStatehoodActive(game));
    const prTerritorySvg = (state) => `<path style="fill:#475569;stroke:#64748b" class="map-state-shape is-territory" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="PR" tabindex="0"><title>Puerto Rico (PR) · Territory — No elections until statehood</title></path>`;
  const stateRows = (dml && typeof dml.getMapStates === 'function')
    ? dml.getMapStates(MAPS.states, game, { isPres })
    : (isPres ? MAPS.states : MAPS.states.filter((state) => state.id !== 'DC'));
  const activeHouseMap = (game?.currentHouseMap?.districts?.length ? game.currentHouseMap : (game?.activeHouseMapKey && game[game.activeHouseMapKey]?.districts?.length ? game[game.activeHouseMapKey] : null));
  const sittingHouse = (game.sittingMembers || []).filter((m) => m.office === 'house');
  const liveHouseMap = new Map(sittingHouse.map((m) => [m.districtId || m.district, m.party || m.caucus]));
  const houseById = new Map();
  if (game.representatives?.length) {
    game.representatives.forEach((rep) => {
      const liveParty = liveHouseMap.get(rep.districtId) || (rep.partyId === game.player.id ? playerIdentity() : rep.partyId);
      houseById.set(rep.districtId, {
        id: rep.districtId,
        party: liveParty,
        label: `${rep.name} (${liveParty})`,
      });
    });
  } else {
    MAPS.houseResults.forEach((row) => {
      const liveParty = liveHouseMap.get(row.id);
      houseById.set(row.id, liveParty ? { ...row, party: liveParty } : row);
    });
  }
  const voterDistricts = new Map(VOTER_MODEL.districts.map((row) => [`${row.stateId}-${Number(row.district)}`, row]));
  const voterStates = new Map((game?.voterModel?.states || VOTER_MODEL.states).map((row) => [row.stateId, row]));
  const resolveDistrictVoters = (stateId, districtNo) => {
    const direct = voterDistricts.get(`${stateId}-${districtNo}`);
    if (direct) return direct;
    const stVoters = voterStates.get(stateId);
    if (!stVoters) return null;
    const stSeats = game?.states?.find((s) => s.id === stateId)?.districtCount || activeHouseMap?.seats?.[stateId] || 1;
    const repCount = Math.round((stVoters.representedVoters || 1000000) / Math.max(1, stSeats));
    const aff = stVoters.affiliations || {};
    return {
      representedVoters: repCount,
      affiliations: {
        people: Math.round((aff.people || 0) / Math.max(1, stSeats)),
        heritage: Math.round((aff.heritage || 0) / Math.max(1, stSeats)),
        independent: Math.round((aff.independent || 0) / Math.max(1, stSeats)),
        liberty: Math.round((aff.liberty || 0) / Math.max(1, stSeats)),
        green: Math.round((aff.green || 0) / Math.max(1, stSeats)),
        constitution: Math.round((aff.constitution || 0) / Math.max(1, stSeats)),
        socialist: Math.round((aff.socialist || 0) / Math.max(1, stSeats)),
        other: Math.round((aff.other || 0) / Math.max(1, stSeats)),
      },
    };
  };

  const chamber = computeSenateChamberBreakdown();
  const activeSenateClsNum = game?.activeSenateClass || 3;
  const targetSenateClassNum = options.chamberClass
    ? effectiveSenateClassNum(options.chamberClass)
    : (mode === 'senate-class' ? activeSenateClsNum : effectiveSenateClassNum(senateMapClass));
  const isUniversalSenate = mode === 'senate-combined' || (mode === 'senate' && targetSenateClassNum === 'universal');
  const senateByState = new Map(
    chamber.seats
      .filter((row) => isUniversalSenate || Number(row.classNum) === targetSenateClassNum)
      .map((row) => [row.stateId, row])
  );
  const senatePairByState = new Map();
  chamber.seats.forEach((row) => {
    const arr = senatePairByState.get(row.stateId) || [];
    arr.push(row);
    senatePairByState.set(row.stateId, arr);
  });

  const presForecast = (window.PartyChairEngine.presidentialForecast && game) ? window.PartyChairEngine.presidentialForecast(game) : null;
  let districts = mode === 'house' ? (activeHouseMap?.districts || MAPS.districts) : [];
  if (mode === 'house' && dml) {
    if (activeHouseMap && !activeHouseMap.districtLibraryHydrated && !activeHouseMap._hydratingDistrictLibrary) {
      activeHouseMap._hydratingDistrictLibrary = true;
      dml.hydrateHouseMapAsync(activeHouseMap, game, {
        onHydrated: () => {
          activeHouseMap._hydratingDistrictLibrary = false;
          if (typeof render === 'function') render();
        },
      }).catch(() => { activeHouseMap._hydratingDistrictLibrary = false; });
    } else if (!activeHouseMap && (dcStatehoodActive || prStatehoodActive)) {
      const extraDists = [];
      if (dcStatehoodActive) {
        const dcSeats = Math.max(1, Number(game?.apportionedHouseSeats?.DC || 1));
        const dcSlices = dml.getStateDistrictsSync('DC', dcSeats, 0);
        if (dcSlices) {
          dcSlices.forEach((sl) => extraDists.push({ ...sl, party: 'people', label: sl.id }));
        } else {
          dml.preloadState('DC').then((ok) => { if (ok && typeof render === 'function') render(); });
          extraDists.push({ ...dml.PREBAKED_INSET_STATES.DC, id: 'DC-1', stateId: 'DC', districtNumber: 1, party: 'people', label: 'DC-1' });
        }
      }
      if (prStatehoodActive) {
        const prSeats = Math.max(1, Number(game?.apportionedHouseSeats?.PR || dml.INSET_TRANSFORMS.PR.defaultSeats));
        const prSlices = dml.getStateDistrictsSync('PR', prSeats, 0);
        if (prSlices) {
          prSlices.forEach((sl) => extraDists.push({ ...sl, party: 'pending', label: sl.id }));
        } else {
          dml.preloadState('PR').then((ok) => { if (ok && typeof render === 'function') render(); });
          extraDists.push({ ...dml.PREBAKED_INSET_STATES.PR, id: 'PR-1', stateId: 'PR', districtNumber: 1, party: 'pending', label: 'PR-1' });
        }
      }
      if (extraDists.length) districts = [...districts, ...extraDists];
    }
  }
  const houseCounts = { people: 0, heritage: 0, pending: 0 };
  const houseThirdParties = new Set();
  districts.forEach((district) => {
    const result = houseById.get(district.id);
    const key = !result || result.pending ? 'pending' : resolveCanonicalControlPartyId(result.party, game) || 'pending';
    houseCounts[key] = (houseCounts[key] || 0) + 1;
    if (!['people', 'heritage', 'pending', 'unknown'].includes(key)) houseThirdParties.add(key);
  });
  const presThirdParties = new Set();
  const trifectaThirdParties = new Set();
  let trifectaHasMinority = false;
  const stateLegThirdParties = new Set();
  const govThirdParties = new Set();

  let svgDefs = '';
  const flipStripeDefs = [];
  const flipStripeCache = new Map();
  const registerFlipStripePattern = (baseColor) => {
    const safeColor = baseColor || '#64748b';
    if (flipStripeCache.has(safeColor)) return `url(#${flipStripeCache.get(safeColor)})`;
    const patId = `flip-stripe-${flipStripeCache.size}-${safeColor.replace(/[^a-zA-Z0-9]/g, '')}`;
    flipStripeCache.set(safeColor, patId);
    flipStripeDefs.push(`<pattern id="${patId}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${safeColor}"/><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.62)" stroke-width="1.6"/></pattern>`);
    return `url(#${patId})`;
  };
  const projectedPartyFromRating = (ratingStr) => {
    const s = String(ratingStr || '').toLowerCase();
    if (!s || s.includes('toss')) return null;
    if (s.includes('dem') || s.includes('people') || /\bd$/.test(s)) return 'people';
    if (s.includes('rep') || s.includes('gop') || s.includes('heritage') || /\br$/.test(s)) return 'heritage';
    const customName = String(game?.player?.name || '').toLowerCase();
    const customShort = String(game?.player?.short || game?.player?.shortCode || '').toLowerCase();
    if (customName && s.includes(customName)) return game.player.custom ? 'player' : (game.player.baseTemplateId || 'player');
    if (customShort && s.includes(customShort)) return game.player.custom ? 'player' : (game.player.baseTemplateId || 'player');
    if (s.includes('green') || /\bgrn\b/.test(s)) return 'green';
    if (s.includes('libert') || /\blib\b/.test(s)) return 'liberty';
    if (s.includes('constit') || /\bcon\b/.test(s)) return 'constitution';
    if (s.includes('social') || /\bsoc\b/.test(s) || /\bpfp\b/.test(s)) return 'socialist';
    if (s.includes('independ') || /\bind\b/.test(s)) return 'independent';
    return null;
  };
  const HARRIS_2024_FC_SET = new Set(['CA', 'CO', 'CT', 'DE', 'DC', 'HI', 'IL', 'MD', 'MA', 'MN', 'NH', 'NJ', 'NM', 'NY', 'OR', 'RI', 'VT', 'VA', 'WA', 'ME']);
  if (isUniversalSenate) {
    const swatchPalette = {
      people: '#3478c8',
      heritage: '#c9474e',
      'ind-dem': '#1abc9c',
      'ind-rep': '#d48270',
      other: '#c3924d',
    };
    const keys = Object.keys(swatchPalette);
    const patterns = [];
    for (const k1 of keys) {
      for (const k2 of keys) {
        if (k1 === k2) continue;
        patterns.push(`<pattern id="split-${k1}-${k2}" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)"><rect x="0" y="0" width="6" height="12" fill="${swatchPalette[k1]}"></rect><rect x="6" y="0" width="6" height="12" fill="${swatchPalette[k2]}"></rect></pattern>`);
      }
    }
    svgDefs = `<defs>${patterns.join('')}</defs>`;
  }

  let geometry = '';
  const isComplete = game.phase === 'complete';
  const isPresYear = (game?.year || 2028) % 4 === 0;
  const isForecasterMode = options.forecaster !== undefined
    ? Boolean(options.forecaster)
    : false;
  const showVoteTotals = Boolean(options.showVoteTotals);
  const elecTurnoutRate = ((game?.lastElection?.year || game?.year || 2028) % 4 === 0) ? 0.62 : 0.48;
  const formatSharesForTooltip = (sharesObj, totalVoters = 0, withTotals = false) => {
    if (!sharesObj || typeof sharesObj !== 'object') return '';
    const entries = Object.entries(sharesObj)
      .map(([k, v]) => [k === 'player' && !game?.player?.custom ? (game.player.baseTemplateId || 'people') : k, Number(v || 0)])
      .filter(([, v]) => Number.isFinite(v) && v > 0)
      .sort((a, b) => b[1] - a[1]);
    if (!entries.length) return '';
    const sumPct = entries.reduce((s, [, v]) => s + v, 0) || 100;
    const totalCast = Math.max(0, Math.round(Number(totalVoters || 0) * elecTurnoutRate));
    return entries.map(([pid, pct]) => {
      const lbl = getElectionPartyShort(pid);
      if (withTotals && totalCast > 0) {
        const votes = Math.round(totalCast * (pct / sumPct));
        return `${lbl}: ${votes.toLocaleString()} votes (${pct.toFixed(1)}%)`;
      }
      return `${lbl}: ${pct.toFixed(1)}%`;
    }).join(' · ');
  };
  const lastElecGovMap = new Map((game?.lastElection?.governors || game?.governorResults || []).filter(Boolean).map((r) => [r.stateId, r]));
  const lastElecSenMap = new Map((game?.lastElection?.senate || game?.senateResults || []).filter(Boolean).map((r) => [r.stateId, r]));
  const lastElecDistMap = new Map((game?.lastElection?.legislature?.districts || []).filter(Boolean).map((d) => [d.districtId || d.id, d]));
  const harrisInGameOutcome = (game.lastElection?.year && (game.lastElection?.presidentialResults || game.lastElection?.presidential))
    ? game.lastElection
    : (isComplete && game.presidentialForecast ? { presidentialResults: game.presidentialForecast.byState, year: game.year } : null);
  const houseCountsByState = {};
  districts.forEach((d) => {
    const res = houseById.get(d.id);
    const sid = d.stateId || String(d.id).split('-')[0];
    if (!sid || !res?.party) return;
    houseCountsByState[sid] = houseCountsByState[sid] || {};
    houseCountsByState[sid][res.party] = (houseCountsByState[sid][res.party] || 0) + 1;
  });
  const mapAdapterCtx = !isForecasterMode
    ? buildMapAdapterContext(game, mode, stateRows, harrisInGameOutcome, {
      houseCountsByState,
      presByState: harrisInGameOutcome?.presidentialResults || presForecast?.byState,
    })
    : { adapterMode: null, electionData: {}, visByState: {}, reformDefs: '' };
  if (mapAdapterCtx.reformDefs) {
    svgDefs += mapAdapterCtx.reformDefs;
  }
  const isPollingMode = isForecasterMode && forecasterMapSource === 'polling';
  const forecasterOutlets = game.forecasters?.outlets || {
    cooked: 'The Cooked Political Report',
    sallow: "Sallow's Magic 8-Ball",
    inside: 'Upside Elections',
  };
  const activeOutletData = forecasterMapSource === 'consensus'
    ? (game.forecasters?.consensus || {})
    : (game.forecasters?.[forecasterMapSource] || {});
  const activeOutletName = isPollingMode
    ? 'Polling Average'
    : forecasterMapSource === 'consensus'
      ? 'Nick Bronze Forecast'
      : (forecasterOutlets[forecasterMapSource] || forecasterMapSource);

  if (mode === 'house') {
    if (isForecasterMode) {
      const customDistList = activeHouseMap?.modelDistricts || activeHouseMap?.districts;
      const distMetaMap = new Map((customDistList || window.PartyChairData?.VERSION_01_HOUSE_DISTRICTS || []).map((d) => [d.id, d]));
      const canonPriorParty = (rawParty) => {
        if (!rawParty || rawParty === 'pending' || rawParty === 'unknown') return null;
        if (rawParty === 'player') return game?.player?.custom ? 'player' : (game?.player?.baseTemplateId || 'people');
        return rawParty;
      };
      geometry = districts.map((district) => {
        const districtNo = Number(String(district.id).split('-').at(-1));
        const stateId = String(district.id).split('-')[0];
        const voters = resolveDistrictVoters(stateId, districtNo);
        const priorHouseObj = houseById.get(district.id)
          || houseById.get(district.id.replace(/-0(\d)$/, '-$1'))
          || houseById.get(district.id.replace(/-(\d)$/, '-0$1'));
        const dMetaInc = distMetaMap.get(district.id) || distMetaMap.get(district.id.replace(/-0(\d)$/, '-$1'));
        const priorHouseParty = canonPriorParty(priorHouseObj?.party || dMetaInc?.incumbentParty || dMetaInc?.party || null);
        if (isPollingMode) {
          const stObj = STATES.find((s) => s.id === stateId);
          const dMeta = dMetaInc;
          const bd = getStatePollingBreakdown(stObj, dMeta, `house:${district.id}`);
          const baseFill = pollingMarginColor(bd.leader.canonicalId, bd.margin, bd.leader.color);
          const isProjFlip = Boolean(bd.leader?.canonicalId && priorHouseParty && bd.leader.canonicalId !== priorHouseParty);
          const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
          const title = `${district.id} — ${bd.summaryText}${isProjFlip ? ' · Projected Flip' : ''}${voters ? ` · ${formatMillions(voters.representedVoters)}M modeled voters` : ''}`;
          return `<path style="fill:${fillColor}" class="map-district" d="${district.q.split('!').map(decodePath).join('')}" data-map-state="${district.stateId || district.id}" tabindex="0"><title>${safe(title)}</title></path>`;
        }
        const k = `house:${district.id}`;
        const kAlt = `house:${district.id.replace(/-(\d)$/, '-0$1')}`;
        const r = activeOutletData[k] || activeOutletData[kAlt] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
        const baseFill = ratingColor(r);
        const projParty = projectedPartyFromRating(r);
        const isProjFlip = Boolean(projParty && priorHouseParty && projParty !== priorHouseParty);
        const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
        const title = `${district.id} District · Rating: ${formatRating(r)} [${activeOutletName}]${isProjFlip ? ' · Projected Flip' : ''}${voters ? ` · ${formatMillions(voters.representedVoters)}M modeled voters` : ''}`;
        return `<path style="fill:${fillColor}" class="map-district" d="${district.q.split('!').map(decodePath).join('')}" data-map-state="${district.stateId || district.id}" tabindex="0"><title>${safe(title)}</title></path>`;
      }).join('');
      geometry += stateRows.map((state) => svgPath(state, 'map-state-outline', state.id)).join('');
    } else {
      const bypassedStates = new Set();
      geometry = '';
      stateRows.forEach((state) => {
        const vis = mapAdapterCtx.visByState?.[state.id];
        if (vis && vis.bypassDistrictPolygons) {
          bypassedStates.add(state.id);
          const extraCls = (vis.cssClasses || []).join(' ');
          const title = `${state.name || state.id} (${state.id}) · ${vis.tooltipNote || vis.badge || 'Reformed House'}`;
          geometry += `<path style="fill:${vis.fill}" class="map-state-shape ${extraCls}" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
        }
      });
      geometry += districts.filter((district) => !bypassedStates.has(String(district.stateId || String(district.id).split('-')[0]))).map((district) => {
        const result = houseById.get(district.id);
        const cls = partyClass(result?.party);
        const districtNo = Number(String(district.id).split('-').at(-1));
        const stateId = String(district.id).split('-')[0];
        const voters = resolveDistrictVoters(stateId, districtNo);
        const presMargin = window.PartyChairEngine.presidentialStateMargin ? window.PartyChairEngine.presidentialStateMargin(game, stateId) : 0;
        const coattail = presMargin * 0.34;
        const coattailNote = isComplete
          ? ` · Pres. coattail: ${coattail >= 0 ? 'D+' : 'R+'}${Math.abs(coattail).toFixed(1)}%`
          : ` · Pres. coattail: ${coattail >= 2 ? 'Strong Dem' : coattail >= 0.5 ? 'Lean Dem' : coattail > -0.5 ? 'Neutral' : coattail > -2 ? 'Lean Rep' : 'Strong Rep'}`;
        const mix = voters ? ` · D ${formatMillions(voters.affiliations.people)}M · R ${formatMillions(voters.affiliations.heritage)}M · I ${formatMillions(voters.affiliations.independent)}M · third party ${formatMillions(((voters.affiliations.liberty || 0) + (voters.affiliations.green || 0) + (voters.affiliations.constitution || 0) + (voters.affiliations.socialist || 0) + (voters.affiliations.other || 0)))}M` : '';
        const customFill = (result?.party && !['people', 'heritage', 'pending', 'unknown'].includes(result.party)) ? resolveControlPartyColor(result.party, game) : null;
        const vis = mapAdapterCtx.visByState?.[stateId];
        const mmpNote = vis?.cssClasses?.includes('mmp-double-border') ? ` · ${vis.tooltipNote || 'MMP'}` : '';
        const distRec = lastElecDistMap.get(district.id);
        const distShares = distRec?.allShares || distRec?.shares || null;
        const distVotesText = showVoteTotals && distShares ? ` · ${formatSharesForTooltip(distShares, voters?.representedVoters || 750000, true)}` : '';
        const houseTitle = `${district.id}: ${result?.label || 'Result pending'}${result?.pending ? ' (uncalled)' : ''}${distVotesText}${voters ? ` · ${formatMillions(voters.representedVoters)}M modeled voters` : ''}${coattailNote}${mmpNote}${mix}`;
        return customFill
          ? `<path style="fill:${customFill}" class="map-district ${cls} ${result?.pending ? 'uncalled' : ''}" d="${district.q.split('!').map(decodePath).join('')}" data-map-state="${district.stateId || district.id}" tabindex="0"><title>${safe(houseTitle)}</title></path>`
          : svgPath(district, `map-district ${cls} ${result?.pending ? 'uncalled' : ''}`, houseTitle);
      }).join('');
      geometry += stateRows.map((state) => {
        if (state.id === 'PR' && !prStatehoodActive) {
          return `<path style="fill:#475569;stroke:#64748b" class="map-state-shape is-territory" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="PR" tabindex="0"><title>Puerto Rico (PR) · Territory — No federal elections until statehood</title></path>`;
        }
        const vis = mapAdapterCtx.visByState?.[state.id];
        const outlineCls = vis?.cssClasses?.includes('mmp-double-border')
          ? 'map-state-outline mmp-double-border'
          : 'map-state-outline';
        return svgPath(state, outlineCls, vis?.tooltipNote ? `${state.id} (${vis.tooltipNote})` : state.id);
      }).join('');
    }
  } else if (mode === 'presidential') {
    if (isForecasterMode) {
      if (isPresYear) {
        const priorPresSrc = game.lastElection?.presidentialResults || null;
        geometry = stateRows.map((state) => {
          if (state.id === 'PR' && !prStatehoodActive) {
            return `<path style="fill:#475569;stroke:#64748b" class="map-state-shape is-territory" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="PR" tabindex="0"><title>Puerto Rico (PR) · Territory — No federal elections until statehood</title></path>`;
          }
          const stateVoters = voterStates.get(state.id);
          const rawPriorP = priorPresSrc?.[state.id] ? (typeof priorPresSrc[state.id] === 'string' ? priorPresSrc[state.id] : priorPresSrc[state.id].winner) : null;
          const priorPresParty = rawPriorP || (HARRIS_2024_FC_SET.has(state.id) ? 'people' : 'heritage');
          if (isPollingMode) {
            const bd = getStatePollingBreakdown(state);
            const baseFill = pollingMarginColor(bd.leader.canonicalId, bd.margin, bd.leader.color);
            const isProjFlip = Boolean(bd.leader?.canonicalId && priorPresParty && bd.leader.canonicalId !== priorPresParty);
            const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
            const title = `${state.id} — ${bd.summaryText}${isProjFlip ? ' · Projected Flip' : ''} · ${state.ev || 3} EV · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
            return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
          }
          const k = `presidential:${state.id}`;
          const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
          const baseFill = ratingColor(r);
          const projParty = projectedPartyFromRating(r);
          const isProjFlip = Boolean(projParty && priorPresParty && projParty !== priorPresParty);
          const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
          const title = `${state.name || state.id} (${state.id}) · ${state.ev || 3} EV · Rating: ${formatRating(r)} [${activeOutletName}]${isProjFlip ? ' · Projected Flip' : ''} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
          return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
        }).join('');
        const dcGeo = !dcStatehoodActive ? MAPS.states.find((s) => s.id === 'DC') : null;
        if (dcGeo) {
          const dcR = activeOutletData['presidential:DC'] || 'Solid Dem';
          const dcFill = isPollingMode ? '#1d4ed8' : ratingColor(dcR);
          const dcTitle = isPollingMode ? 'DC — Dem: 90.0% · Rep: 7.5% · 3 EV' : `DC · 3 EV · Rating: ${formatRating(dcR)} [${activeOutletName}]`;
          geometry += `<circle cx="${dcGeo.cx}" cy="${dcGeo.cy}" r="4.5" style="fill:${dcFill}" class="map-dc-callout" tabindex="0"><title>${safe(dcTitle)}</title></circle>`;
        }
      } else {
        geometry = stateRows.map((state) => {
          const title = `${state.name || state.id} (${state.id}) · No Presidential Election in ${game.year || 2030} (Midterm Cycle)`;
          return `<path style="fill:#334155" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
        }).join('');
      }
    } else {
      // REQ-163: Recent Presidential Election Map (2024 certified baseline: Trump 312 Red, Harris 226 Blue; or certified in-game results)
      const harris2024States = new Set(['CA', 'CO', 'CT', 'DE', 'DC', 'HI', 'IL', 'MD', 'MA', 'MN', 'NH', 'NJ', 'NM', 'NY', 'OR', 'RI', 'VT', 'VA', 'WA', 'ME']);
      const inGameOutcome = (game.lastElection?.year && (game.lastElection?.presidentialResults || game.lastElection?.presidential))
        ? game.lastElection
        : (isComplete && game.presidentialForecast ? { presidentialResults: game.presidentialForecast.byState, year: game.year } : null);

      geometry = stateRows.map((state) => {
        let party, winnerName, leadText;
        if (inGameOutcome?.presidentialResults?.[state.id]) {
          const res = inGameOutcome.presidentialResults[state.id];
          party = resolveCanonicalControlPartyId(typeof res === 'string' ? res : (res?.winner || 'pending'), game);
          winnerName = party === 'people'
            ? (game.presidentialTicket?.people || 'Democratic')
            : party === 'heritage'
              ? (game.presidentialTicket?.heritage || 'Republican')
              : (game.presidentialTicket?.[party] || `${resolveControlPartyLabel(party, game)} Nominee`);
          const shortTag = party === 'people' ? 'D' : party === 'heritage' ? 'R' : getElectionPartyShort(party);
          leadText = `Certified ${inGameOutcome.year || game.year}: ${winnerName} (${shortTag})`;
        } else {
          party = harris2024States.has(state.id) ? 'people' : 'heritage';
          winnerName = party === 'people' ? 'Kamala Harris' : 'Donald Trump';
          leadText = `Certified 2024 Baseline: ${winnerName} (${party === 'people' ? 'Dem' : 'GOP'})`;
        }
        if (party && !['people', 'heritage', 'pending', 'unknown'].includes(party)) {
          presThirdParties.add(party);
        }
        const stateVoters = voterStates.get(state.id);
        const vis = mapAdapterCtx.visByState?.[state.id];
        const stateEvCount = game?.federalReforms?.electoralVotesByState?.[state.id] ?? state.ev ?? 3;
        const extraNote = vis?.tooltipNote ? ` · ${vis.tooltipNote}` : '';
        const presResObj = inGameOutcome?.presidentialResults?.[state.id];
        const presVotesText = (showVoteTotals && presResObj && typeof presResObj === 'object' && presResObj.shares)
          ? ` · ${formatSharesForTooltip(presResObj.shares, stateVoters?.representedVoters || 0, true)}`
          : '';
        const title = `${state.name || state.id} (${state.id}) · ${stateEvCount} EV · ${leadText}${presVotesText}${extraNote} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
        const customPresFill = (party && !['people', 'heritage', 'pending', 'unknown'].includes(party)) ? resolveControlPartyColor(party, game) : null;
        if (vis && (vis.patternId || vis.npvicOverridden || vis.cssClasses?.length)) {
          const fillAttr = vis.patternId ? `style="fill:${vis.fill}"` : (customPresFill ? `style="fill:${customPresFill}"` : '');
          return `<path ${fillAttr} class="map-state-shape ${partyClass(party)} ${(vis.cssClasses || []).join(' ')}" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
        }
        if (customPresFill) {
          return `<path style="fill:${customPresFill}" class="map-state-shape ${partyClass(party)}" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
        }
        return svgPath(state, `map-state-shape ${partyClass(party)}`, title);
      }).join('');

      const dcGeo = !dcStatehoodActive ? MAPS.states.find((s) => s.id === 'DC') : null;
      if (dcGeo) {
        const dcRaw = inGameOutcome?.presidentialResults?.['DC'] ? (typeof inGameOutcome.presidentialResults['DC'] === 'string' ? inGameOutcome.presidentialResults['DC'] : inGameOutcome.presidentialResults['DC'].winner) : 'people';
        const dcParty = resolveCanonicalControlPartyId(dcRaw, game);
        if (dcParty && !['people', 'heritage', 'pending', 'unknown'].includes(dcParty)) presThirdParties.add(dcParty);
        const dcName = dcParty === 'people'
          ? (inGameOutcome ? game.presidentialTicket?.people || 'Democratic' : 'Kamala Harris')
          : dcParty === 'heritage'
            ? (inGameOutcome ? game.presidentialTicket?.heritage || 'Republican' : 'Donald Trump')
            : (game.presidentialTicket?.[dcParty] || resolveControlPartyLabel(dcParty, game));
        const dcTag = dcParty === 'people' ? 'Dem' : dcParty === 'heritage' ? 'GOP' : getElectionPartyShort(dcParty);
        const dcTitle = `DC · 3 EV · ${inGameOutcome ? `Certified ${inGameOutcome.year || game.year}` : 'Certified 2024'}: ${dcName} (${dcTag})`;
        const dcCustomFill = (dcParty && !['people', 'heritage'].includes(dcParty)) ? `style="fill:${resolveControlPartyColor(dcParty, game)}"` : '';
        geometry += `<circle cx="${dcGeo.cx}" cy="${dcGeo.cy}" r="4.5" ${dcCustomFill} class="map-dc-callout ${partyClass(dcParty)}" tabindex="0"><title>${safe(dcTitle)}</title></circle>`;
      }
    }
  } else if (mode === 'lean-gradient') {
    geometry = stateRows.map((state) => {
      const fullState = STATES.find((s) => s.id === state.id) || state;
      const baseLean = fullState.leanPercent !== undefined
        ? fullState.leanPercent
        : (fullState.lean !== undefined ? -fullState.lean * 100 : 0);
      const fillColor = baseLean >= 12.0 ? '#1d5fb4'
        : baseLean >= 5.0 ? '#2c70c6'
        : baseLean >= 2.0 ? '#5c94dc'
        : baseLean > -2.0 ? '#7c6fa5'
        : baseLean > -5.0 ? '#d4656c'
        : baseLean > -12.0 ? '#bf3b42'
        : '#9a1d24';
      const qualitativeLean = baseLean >= 12.0 ? 'Safe Democratic'
        : baseLean >= 5.0 ? 'Likely Democratic'
        : baseLean >= 2.0 ? 'Lean Democratic'
        : baseLean > -2.0 ? 'Competitive Toss-Up'
        : baseLean > -5.0 ? 'Lean Republican'
        : baseLean > -12.0 ? 'Likely Republican'
        : 'Safe Republican';
      const leanFormatted = Math.abs(baseLean) < 0.05 ? 'EVEN' : `${baseLean > 0 ? 'D+' : 'R+'}${Math.abs(baseLean).toFixed(1)}%`;
      const stateVoters = voterStates.get(state.id);
      const title = `${state.name || state.id} (${state.id}) · Absolute Partisan Lean: ${leanFormatted} (${qualitativeLean}) · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
      return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
    }).join('');
  } else if (mode === 'trifectas') {
    geometry = stateRows.map((state) => {
      const rawChambers = game.stateLegislatures?.[state.id] || MAPS.legislatures[state.id] || [];
      const lower = resolveCanonicalControlPartyId(rawChambers[0], game);
      const upper = resolveCanonicalControlPartyId(rawChambers[1], game);
      const gov = resolveCanonicalControlPartyId(game.governorships?.[state.id] || MAPS.governors[state.id], game);
      const isMinorityState = Boolean(game?.minorityGovernments?.stateChambers?.[state.id] || lower === 'minority' || upper === 'minority' || gov === 'minority');
      let cls = 'party-mixed-control';
      let label = 'Mixed Control (Divided Government)';
      let customFill = null;
      if (state.id === 'NE' || lower === 'nonpartisan' || upper === 'nonpartisan') {
        cls = 'party-nonpartisan';
        label = 'Nebraska (NE) · Nonpartisan Unicameral Legislature';
      } else if (isMinorityState) {
        cls = 'party-minority-control';
        label = 'Minority Government (No Party Control)';
        trifectaHasMinority = true;
      } else if (lower === 'people' && upper === 'people' && gov === 'people') {
        cls = 'party-dem-trifecta';
        label = 'Democrat Trifecta (Gov + Both Chambers)';
      } else if (lower === 'heritage' && upper === 'heritage' && gov === 'heritage') {
        cls = 'party-rep-trifecta';
        label = 'Republican Trifecta (Gov + Both Chambers)';
      } else if (lower && upper && gov && lower === upper && upper === gov && !['unknown', 'pending', 'split'].includes(lower)) {
        cls = 'party-third-trifecta';
        customFill = resolveControlPartyColor(lower, game);
        const pLabel = resolveControlPartyLabel(lower, game);
        label = `${pLabel} Trifecta (Gov + Both Chambers)`;
        trifectaThirdParties.add(lower);
      }
      const stateVoters = voterStates.get(state.id);
      const title = `${state.name || state.id} (${state.id}) · ${label} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
      if (customFill) {
        return `<path style="fill:${customFill}" class="map-state-shape ${cls}" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
      }
      return svgPath(state, `map-state-shape ${cls}`, title);
    }).join('');
  } else if (mode === 'senate-combined' || isUniversalSenate) {
    if (isForecasterMode) {
      geometry = stateRows.map((state) => {
        const k = `senate:${state.id}`;
        const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
        const fillColor = ratingColor(r);
        const stateVoters = voterStates.get(state.id);
        const title = `${state.name || state.id} (${state.id}) · Universal Senate Projection · Rating: ${r} [${activeOutletName}] · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
        return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
      }).join('');
    } else {
      // REQ-163 & v1.2.4: Combined 50-State Senate Delegation Map with explicit 2-party split color blends
      geometry = stateRows.map((state) => {
        const pair = (senatePairByState.get(state.id) || []).slice().sort((a, b) => a.classNum - b.classNum);
        const stateVoters = voterStates.get(state.id);
        const s1 = pair[0];
        const s2 = pair[1] || pair[0];
        const p1 = s1?.party || s1?.caucus;
        const p2 = s2?.party || s2?.caucus;
        const splitMeta = resolveCombinedSenateSplitColor(p1, p2, s1, s2, game);
        const fillColor = splitMeta.color;
        const statusLabel = splitMeta.statusLabel;
        const delegationText = pair.map((s) => `Class ${V07 ? V07.normalizeSenateClassRoman(s.classNum) : s.classNum}: ${s.incumbent || s.label} [${s.affiliationLabel}]`).join(' · ');
        const title = `${state.name || state.id} (${state.id}) · ${statusLabel} · ${delegationText} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
        return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
      }).join('');
    }
  } else {
    geometry = stateRows.map((state) => {
      let party, title;
      if (mode === 'governors') {
        const activeGovs = game?.activeGubernatorialStates || (window.PartyChairData?.VERSION_01_GUBERNATORIAL_ELECTIONS) || ['NH', 'NC', 'IN', 'WA', 'UT', 'DE', 'MO', 'MT', 'ND', 'VT', 'WV'];
        const stateVoters = voterStates.get(state.id);
        if (isForecasterMode) {
          if (!activeGovs.includes(state.id)) {
            const noGovTitle = `${state.name || state.id} · No Gubernatorial election contested this cycle`;
            return `<path style="fill:#334155" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(noGovTitle)}</title></path>`;
          }
          const priorGovParty = game.governorships?.[state.id] || MAPS.governors?.[state.id] || null;
          if (isPollingMode) {
            const bd = getStatePollingBreakdown(state, null, `governor:${state.id}`);
            const baseFill = pollingMarginColor(bd.leader.canonicalId, bd.margin, bd.leader.color);
            const isProjFlip = Boolean(bd.leader?.canonicalId && priorGovParty && bd.leader.canonicalId !== priorGovParty);
            const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
            const govTitle = `${state.name || state.id} Gubernatorial — ${bd.summaryText}${isProjFlip ? ' · Projected Flip' : ''} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
            return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(govTitle)}</title></path>`;
          }
          const k = `governor:${state.id}`;
          const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
          const baseFill = ratingColor(r);
          const projParty = projectedPartyFromRating(r);
          const isProjFlip = Boolean(projParty && priorGovParty && projParty !== priorGovParty);
          const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
          const govTitle = `${state.name || state.id} Gubernatorial · Rating: ${formatRating(r)} [${activeOutletName}]${isProjFlip ? ' · Projected Flip' : ''} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
          return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(govTitle)}</title></path>`;
        }
        party = resolveCanonicalControlPartyId(game.governorships?.[state.id] || MAPS.governors[state.id], game);
        if (party && !['people', 'heritage', 'pending', 'unknown', 'nonpartisan'].includes(party)) {
          govThirdParties.add(party);
        }
        const govElecRec = lastElecGovMap.get(state.id);
        const govShareStr = govElecRec?.shares
          ? ` · ${formatSharesForTooltip(govElecRec.shares, stateVoters?.representedVoters || 0, showVoteTotals)}`
          : '';
        title = `${state.id}: ${resolveControlPartyLabel(party, game)} governor${govShareStr}${MAPS.pendingGovernors.includes(state.id) ? ' (race pending)' : ''}`;
      } else if (mode === 'senate' || mode === 'senate-class') {
        const seat = senateByState.get(state.id);
        const stateVoters = voterStates.get(state.id);
        const activeClass = targetSenateClassNum;
        const activeRoman = activeClass === 1 ? 'I' : activeClass === 2 ? 'II' : 'III';

        if (isForecasterMode) {
          if (!seat) {
            const noSeatTitle = `${state.name || state.id} · No Class ${activeRoman} Senate seat contested this cycle`;
            return `<path style="fill:#334155" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(noSeatTitle)}</title></path>`;
          }
          const incName = seat?.incumbent || seat?.label || 'Contested Seat';
          const priorSenParty = seat?.party || seat?.visualKey || seat?.caucus || null;
          if (isPollingMode) {
            const bd = getStatePollingBreakdown(state, null, `senate:${state.id}`);
            const baseFill = pollingMarginColor(bd.leader.canonicalId, bd.margin, bd.leader.color);
            const isProjFlip = Boolean(bd.leader?.canonicalId && priorSenParty && bd.leader.canonicalId !== priorSenParty);
            const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
            const seatTitle = `${state.id} Senate (Class ${seat.classNum}: ${incName}) — ${bd.summaryText}${isProjFlip ? ' · Projected Flip' : ''} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
            return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(seatTitle)}</title></path>`;
          }
          const k = `senate:${state.id}`;
          const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
          const baseFill = ratingColor(r);
          const projParty = projectedPartyFromRating(r);
          const isProjFlip = Boolean(projParty && priorSenParty && projParty !== priorSenParty);
          const fillColor = isProjFlip ? registerFlipStripePattern(baseFill) : baseFill;
          const seatTitle = `${state.name || state.id} Senate (Class ${seat.classNum}: ${incName}) · Rating: ${formatRating(r)} [${activeOutletName}]${isProjFlip ? ' · Projected Flip' : ''} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
          return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(seatTitle)}</title></path>`;
        }
        // REQ-163: Non-forecaster mode (Current Senate Class map) shows sitting incumbent party control
        if (!seat) {
          const noSeatTitle = `${state.name || state.id} · No Senate Class ${activeRoman} seat contested this cycle`;
          return `<path style="fill:#334155" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(noSeatTitle)}</title></path>`;
        }
        const incName = seat?.incumbent || seat?.label || 'Class ' + activeRoman + ' seat';
        party = seat.visualKey || seat.party || 'pending';
        const affiliationLabel = seat?.affiliationLabel || 'Sitting Incumbent';
        const senElecRec = lastElecSenMap.get(state.id);
        const senShareStr = senElecRec?.shares
          ? ` · ${formatSharesForTooltip(senElecRec.shares, stateVoters?.representedVoters || 0, showVoteTotals)}`
          : '';
        title = `${state.id}, Senate Class ${activeRoman} · Incumbent: ${incName} · ${affiliationLabel}${senShareStr}`;
      } else if (mode === 'stateLeg' && isForecasterMode) {
        const stateVoters = voterStates.get(state.id);
        if (state.id === 'NE') {
          const neTitle = `Nebraska (NE) · Nonpartisan Unicameral Legislature · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
          return `<path style="fill:#475569" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(neTitle)}</title></path>`;
        }
        if (isPollingMode) {
          const bd = getStatePollingBreakdown(state, null, `state-leg:${state.id}:lower`);
          const fillColor = pollingMarginColor(bd.leader.canonicalId, bd.margin, bd.leader.color);
          const legTitle = `${state.id} State Legislature — ${bd.summaryText} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
          return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(legTitle)}</title></path>`;
        }
        const k = `stateLeg:${state.id}`;
        const r = activeOutletData[k] || consensusRating(game.forecasters?.sallow?.[k], game.forecasters?.cooked?.[k], game.forecasters?.inside?.[k]) || 'Toss-Up';
        const fillColor = ratingColor(r);
        const legTitle = `${state.name || state.id} (${state.id}) State Legislature · Rating: ${formatRating(r)} [${activeOutletName}] · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
        return `<path style="fill:${fillColor}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(legTitle)}</title></path>`;
      } else {
        const legLargest = computeStateLegLargestParty(state.id, game);
        const lower = legLargest.lower;
        const upper = legLargest.upper;
        party = legLargest.party;
        if (party && !['people', 'heritage', 'split', 'nonpartisan', 'unknown', 'pending'].includes(party)) {
          stateLegThirdParties.add(party);
        }
        const legSharesRec = game?.lastElection?.stateLegislatureShares?.[state.id] || null;
        const legVotesStr = (showVoteTotals && legSharesRec)
          ? ` · ${formatSharesForTooltip(legSharesRec, voterStates.get(state.id)?.representedVoters || 0, true)}`
          : '';
        const largestLabel = party && party !== 'split' && party !== 'nonpartisan' && party !== 'unknown'
          ? ` · Largest Party: ${resolveControlPartyLabel(party, game)}`
          : '';
        title = `${state.id}: lower ${lower ? resolveControlPartyLabel(lower, game) : 'unknown'}, upper ${upper ? resolveControlPartyLabel(upper, game) : 'unknown'}${largestLabel}${legVotesStr}`;
      }
      const stateVoters = voterStates.get(state.id);
      const visLeg = mapAdapterCtx.visByState?.[state.id];
      const legExtra = visLeg?.tooltipNote ? ` · ${visLeg.tooltipNote}` : '';
      const fullTitle = `${title}${legExtra} · ${formatMillions(stateVoters?.representedVoters || 0)}M modeled voters`;
      const customFill = (visLeg?.patternId ? visLeg.fill : null) || ((party && !['people', 'heritage', 'split', 'pending', 'unknown', 'nonpartisan'].includes(party)) ? resolveControlPartyColor(party, game) : null);
      const visCls = (visLeg?.cssClasses || []).join(' ');
      return customFill
        ? `<path style="fill:${customFill}" class="map-state-shape ${partyClass(party)} ${visCls}" d="${state.q.split('!').map(decodePath).join('')}" data-map-state="${state.id}" tabindex="0"><title>${safe(fullTitle)}</title></path>`
        : svgPath(state, `map-state-shape ${partyClass(party)} ${visCls}`, fullTitle);
    }).join('');
  }
  const labels = stateRows.map((state) => `<text x="${state.cx}" y="${state.cy}" class="map-label" pointer-events="none">${state.id}</text>`).join('');
  const overlayBadgesSvg = (!isForecasterMode && showVotingSystemsOverlay && window.VotingReformMapAdapter?.renderElectoralSystemBadgesSvg)
    ? window.VotingReformMapAdapter.renderElectoralSystemBadgesSvg(game, stateRows, mapAdapterCtx.adapterMode || mode, true, mapAdapterCtx.electionData)
    : '';
  if (flipStripeDefs.length > 0) {
    svgDefs += `<defs>${flipStripeDefs.join('')}</defs>`;
  }
  const statehoodFramesSvg = (dml && typeof dml.renderStatehoodInsetFrames === 'function') ? dml.renderStatehoodInsetFrames(game) : '';
  const view = `<svg class="us-map-svg" viewBox="${MAPS.viewBox}" role="img" aria-label="United States ${mode} control map">${svgDefs}${statehoodFramesSvg}${geometry}${labels}${overlayBadgesSvg}</svg>`;
  let legend = '';
  if (isForecasterMode) {
    if (isPollingMode) {
      legend = `
        <div class="v08-gradient-legend" style="margin-top:10px">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#7ee3d4;margin-bottom:4px">
            <span>◀ Democratic Margin</span>
            <span>Live Polling Average Margin Gradient</span>
            <span>Republican Margin ▶</span>
          </div>
          <div class="v159-polling-legend-bar"></div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);flex-wrap:wrap;gap:4px">
            <span style="color:#60a5fa;font-weight:700">D+20%+</span>
            <span>D+10%</span>
            <span>D+3%</span>
            <span style="color:#cbd5e1;font-weight:700">Close (&lt;3%)</span>
            <span>R+3%</span>
            <span>R+10%</span>
            <span style="color:#f87171;font-weight:700">R+20%+</span>
          </div>
          ${mode === 'stateLeg' ? '<div class="map-legend" style="margin-top:6px"><span><i style="background:#475569"></i>Nebraska (Nonpartisan)</span></div>' : ''}
          ${(mode === 'senate' || mode === 'senate-class') && !isUniversalSenate ? '<div class="map-legend" style="margin-top:6px"><span><i style="background:#334155"></i>No seat up this cycle</span></div>' : ''}
        </div>`;
    } else if (forecasterMapSource === 'consensus') {
      legend = `
        <div class="v08-gradient-legend" style="margin-top:10px">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:var(--gold);margin-bottom:4px">
            <span>◀ Democratic Advantage</span>
            <span>Nick Bronze Forecast Spectrum</span>
            <span>Republican Advantage ▶</span>
          </div>
          <div class="v08-gradient-continuous-bar">
            ${TIER_13_ORDER.map((t) => `<div style="background:${TIER_13_COLORS[t]}" title="${safe(formatRating(t))}"></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--muted);flex-wrap:wrap;gap:4px">
            <span style="color:#1d4ed8;font-weight:700">Safe Dem</span>
            <span>Very Likely Dem</span>
            <span>Likely Dem</span>
            <span>Favored Dem</span>
            <span>Lean Dem</span>
            <span>Tilt Dem</span>
            <span style="color:#fbbf24;font-weight:700">Toss-Up</span>
            <span>Tilt GOP</span>
            <span>Lean GOP</span>
            <span>Favored GOP</span>
            <span>Likely GOP</span>
            <span>Very Likely GOP</span>
            <span style="color:#b91c1c;font-weight:700">Safe GOP</span>
          </div>
          ${mode === 'stateLeg' ? '<div class="map-legend" style="margin-top:6px"><span><i style="background:#475569"></i>Nebraska (Nonpartisan)</span></div>' : ''}
        </div>`;
    } else {
      legend = `
        <div class="map-legend" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
          <span><i style="background:#1d4ed8"></i>Safe Dem</span>
          <span><i style="background:#3b82f6"></i>Likely Dem</span>
          <span><i style="background:#93c5fd"></i>Lean Dem</span>
          <span><i style="background:#fbbf24"></i>Toss-Up</span>
          <span><i style="background:#fca5a5"></i>Lean GOP</span>
          <span><i style="background:#ef4444"></i>Likely GOP</span>
          <span><i style="background:#b91c1c"></i>Safe GOP</span>
          ${(mode === 'senate' || mode === 'senate-class') && !isUniversalSenate ? '<span><i style="background:#334155"></i>No seat in class</span>' : ''}
          ${mode === 'governors' ? '<span><i style="background:#334155"></i>No race this cycle</span>' : ''}
          ${mode === 'stateLeg' ? '<span><i style="background:#475569"></i>Nebraska (Nonpartisan)</span>' : ''}
        </div>`;
    }
  } else if (mode === 'presidential') {
    const hasInGamePres = (game.lastElection?.year && (game.lastElection?.presidentialResults || game.lastElection?.presidential)) || (isComplete && game.presidentialForecast);
    const demName = hasInGamePres ? (game.presidentialTicket?.people || 'Democratic') : 'Kamala Harris (Democratic · 226 EV)';
    const repName = hasInGamePres ? (game.presidentialTicket?.heritage || 'Republican') : 'Donald Trump (Republican · 312 EV)';
    const thirdPresLegend = Array.from(presThirdParties).map((pid) => {
      const col = resolveControlPartyColor(pid, game) || '#14b8a6';
      const lbl = (hasInGamePres && game.presidentialTicket?.[pid]) ? `${game.presidentialTicket[pid]} (${resolveControlPartyLabel(pid, game)})` : resolveControlPartyLabel(pid, game);
      return `<span><i style="background:${col}"></i>${safe(lbl)}</span>`;
    }).join('');
    legend = `<div class="map-legend"><span><i class="party-dem"></i>${safe(demName)}</span><span><i class="party-rep"></i>${safe(repName)}</span>${thirdPresLegend}</div>`;
  } else if (mode === 'senate-combined') {
    legend = `<div class="map-legend">
      <span><i class="party-dem"></i>Both Democratic</span>
      <span><i class="party-rep"></i>Both Republican</span>
      <span><i class="party-split"></i>Dem + GOP (Purple)</span>
      <span><i style="background:#0d9488"></i>Green + Dem (Teal)</span>
      <span><i style="background:#7c8594"></i>Green + GOP (Gray)</span>
      <span><i style="background:#a3e635"></i>Green + Lib (Yellow-Green)</span>
      <span><i style="background:#14532d"></i>Lib + Dem (Dark Green)</span>
      <span><i style="background:#f97316"></i>GOP + Lib (Orange)</span>
      <span><i class="party-other"></i>Other Same-Party / Ind</span>
    </div>`;
  } else if (mode === 'senate-class' || mode === 'senate') {
    const activeRoman = targetSenateClassNum === 1 ? 'I' : targetSenateClassNum === 2 ? 'II' : 'III';
    legend = `<div class="map-legend"><span><i class="party-dem"></i>Democratic Incumbent</span><span><i class="party-rep"></i>Republican Incumbent</span><span><i class="party-ind-dem"></i>Independent (Caucuses Dem)</span><span><i style="background:#334155"></i>No Class ${activeRoman} seat up</span></div>`;
  } else if (mode === 'house') {
    const thirdHouseLegend = Array.from(houseThirdParties).map((pid) =>
      `<span><i style="background:${resolveControlPartyColor(pid, game) || '#14b8a6'}"></i>${safe(resolveControlPartyLabel(pid, game))}</span>`
    ).join('');
    legend = `<div class="map-legend"><span><i class="party-dem"></i>Democratic Incumbent</span><span><i class="party-rep"></i>Republican Incumbent</span>${thirdHouseLegend || '<span><i class="party-other"></i>Third-Party / Independent</span>'}</div>`;
  } else if (mode === 'lean-gradient') {
    legend = `<div class="v08-gradient-legend">
      <div class="v08-gradient-bar"></div>
      <div class="v08-gradient-labels">
        <span>Safe Democratic</span>
        <span>Lean Democratic</span>
        <span>Competitive Toss-Up</span>
        <span>Lean Republican</span>
        <span>Safe Republican</span>
      </div>
    </div>`;
  } else if (mode === 'trifectas') {
    const thirdTriLegend = Array.from(trifectaThirdParties).map((pid) =>
      `<span><i style="background:${resolveControlPartyColor(pid, game) || '#14b8a6'}"></i>${safe(resolveControlPartyLabel(pid, game))} Trifecta</span>`
    ).join('');
    legend = `<div class="map-legend">
      <span><i class="party-dem-trifecta"></i>Democrat Trifecta</span>
      <span><i class="party-rep-trifecta"></i>Republican Trifecta</span>
      ${thirdTriLegend}
      <span><i class="party-mixed-control"></i>Mixed Control</span>
      ${trifectaHasMinority ? '<span><i class="party-minority-control"></i>Minority Gov (No Majority)</span>' : ''}
      <span><i class="party-nonpartisan"></i>Nonpartisan (NE)</span>
    </div>`;
  } else {
    const thirdMapSet = mode === 'governors' ? govThirdParties : (mode === 'state-legislatures' ? stateLegThirdParties : new Set());
    const dynamicThirdLegend = Array.from(thirdMapSet).map((pid) =>
      `<span><i style="background:${resolveControlPartyColor(pid, game) || '#14b8a6'}"></i>${safe(resolveControlPartyLabel(pid, game))}</span>`
    ).join('');
    legend = `<div class="map-legend"><span><i class="party-dem"></i>Democratic</span><span><i class="party-rep"></i>Republican</span>${mode === 'senate' ? '<span><i class="party-ind-dem"></i>Independent (Caucuses Dem)</span>' : ''}${isUniversalSenate ? '<span><i style="background:repeating-linear-gradient(45deg,#3478c8 0 6px,#c9474e 6px 12px)"></i>Split Delegation (50/50 Diagonal)</span><span><i style="background:repeating-linear-gradient(45deg,#1abc9c 0 6px,#3478c8 6px 12px)"></i>Split (Ind + Dem)</span><span><i style="background:repeating-linear-gradient(45deg,#1abc9c 0 6px,#c9474e 6px 12px)"></i>Split (Ind + GOP)</span>' : ''}${dynamicThirdLegend || '<span><i class="party-other"></i>Other / Independent</span>'}${!isUniversalSenate ? '<span><i class="party-pending"></i>No seat in class / pending</span>' : ''}${mode === 'state-legislatures' ? '<span><i class="party-split"></i>Tied Legislature (Purple)</span>' : ''}</div>`;
  }
  return { view, legend, houseCounts, presForecast, senateByState, chamber };
}

function renderFinalMapsModalMarkup() {
  if (!finalMapsModalOpen || !game) return '';
  const activeSenateClass = game?.activeSenateClass || (window.PartyChairEngine?.getSenateClassForYear ? window.PartyChairEngine.getSenateClassForYear(game?.year || 2028) : 3);
  const activeSenateRoman = activeSenateClass === 1 ? 'I' : activeSenateClass === 2 ? 'II' : 'III';
  const houseTotalMap = Number(game?.federalReforms?.totalHouseSeats || game?.totalHouseSeats || 435);
  const houseMajMap = Number(game?.federalReforms?.houseMajorityThreshold || game?.houseMajorityThreshold || (Math.floor(houseTotalMap / 2) + 1));
  const senateTotalMap = Number(game?.federalReforms?.totalSenateSeats || game?.totalSenateSeats || 100);
  const fmTabs = [
    ['presidential', `Final Presidential (${game?.year || 2028})`],
    ['house', `Final U.S. House (${houseTotalMap.toLocaleString()} Districts)`],
    ['senate-class', `Final Senate Class ${activeSenateRoman}`],
    ['senate-combined', `Combined Senate (${senateTotalMap} Seats)`],
    ['governors', 'Final Governorships'],
    ['state-legislatures', 'Final State Legislatures'],
  ];
  const curMode = fmTabs.some(([id]) => id === finalMapsMode) ? finalMapsMode : 'presidential';
  const map = nationalMapSvg(curMode, { forecaster: false, chamberClass: activeSenateRoman, showVoteTotals: true });
  return `
    <div id="final-maps-modal-overlay" style="position:fixed;inset:0;z-index:9998;background:rgba(6,11,20,0.92);overflow-y:auto;padding:24px;">
      <div class="panel section-panel" style="max-width:1280px;margin:0 auto;border:1px solid rgba(226,189,112,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <div class="eyebrow" style="color:var(--gold)">${safe(String(game?.year || 2028))} Certified Final Election Maps · Per-Party Vote Totals</div>
            <h2 style="margin:2px 0 0;">Final Election Results Maps</h2>
            <p class="section-intro" style="margin:4px 0 0;">Hover over any state or district on these final maps to inspect modeled vote totals and shares for every party in each race.</p>
          </div>
          <button type="button" class="button button-gold" id="btn-close-final-maps">← Back to Election Results</button>
        </div>
        <div class="map-tabs" style="margin-bottom:14px;">
          ${fmTabs.map(([id, label]) => `<button type="button" data-final-map-mode="${id}" class="button ${curMode === id ? 'button-gold' : ''}">${safe(label)}</button>`).join('')}
        </div>
        <div class="final-maps-canvas-wrap">${map.view}${map.legend || ''}</div>
      </div>
    </div>
  `;
}

function mapTabMarkup() {
  const isPresYear = (game?.year || 2028) % 4 === 0;
  const activeSenateClass = game?.activeSenateClass || (window.PartyChairEngine?.getSenateClassForYear ? window.PartyChairEngine.getSenateClassForYear(game?.year || 2028) : 3);
  const activeSenateRoman = activeSenateClass === 1 ? 'I' : activeSenateClass === 2 ? 'II' : 'III';

  let currentMapMode = activeMap;
  if (currentMapMode === 'senate') currentMapMode = 'senate-class';

  const houseTotalMap = Number(game?.federalReforms?.totalHouseSeats || game?.totalHouseSeats || 435);
  const houseMajMap = Number(game?.federalReforms?.houseMajorityThreshold || game?.houseMajorityThreshold || (Math.floor(houseTotalMap / 2) + 1));
  const senateTotalMap = Number(game?.federalReforms?.totalSenateSeats || game?.totalSenateSeats || 100);
  const totalEvMap = Number(game?.federalReforms?.totalEv || game?.totalEv || 538);
  const evMajMap = Number(game?.federalReforms?.evMajorityThreshold || game?.evMajorityThreshold || (Math.floor(totalEvMap / 2) + 1));

  const tabs = [
    ['presidential', 'Recent Presidential (2024 / Certified)'],
    ['house', `Current House Control (${houseTotalMap.toLocaleString()} Districts)`],
    ['senate-class', `Current Senate Class (Class ${activeSenateRoman})`],
    ['senate-combined', `Combined Senate Delegations (${senateTotalMap} Seats)`],
    ['governors', 'Governorships'],
    ['state-legislatures', 'State Legislatures'],
    ['lean-gradient', 'Partisan Lean Gradient'],
    ['trifectas', 'Trifectas & Mixed Control'],
    ['electoral-systems', 'Electoral Systems & NPVIC Sandbox'],
  ];

  if (currentMapMode === 'electoral-systems') {
    return `
      <div class="map-view-wrapper">
        <div class="map-tabs" style="margin-bottom:12px">${tabs.map(([id, label]) => `<button type="button" data-map="${id}" class="button ${currentMapMode === id ? 'button-gold' : ''}">${safe(label)}</button>`).join('')}</div>
        ${renderElectoralSystemsMap(game)}
      </div>
    `;
  }

  const env = game.nationalEnvironment || 0;
  const nationalLabel = env === 0 ? 'Even' : `${env > 0 ? 'D' : 'R'}+${Math.abs(env).toFixed(1)}`;
  const map = nationalMapSvg(currentMapMode, { forecaster: false, chamberClass: activeSenateRoman });
  const chamber = map.chamber || computeSenateChamberBreakdown();

  const senatePairByState = new Map();
  chamber.seats.forEach((row) => {
    const arr = senatePairByState.get(row.stateId) || [];
    arr.push(row);
    senatePairByState.set(row.stateId, arr);
  });

  let detail = '';

  if (currentMapMode === 'presidential') {
    const inGameOutcome = (game.lastElection?.year && (game.lastElection?.presidentialResults || game.lastElection?.presidential))
      ? game.lastElection
      : (game.phase === 'complete' && game.presidentialForecast ? { presidentialResults: game.presidentialForecast.byState, year: game.year } : null);

    const evByPartyMap = {};
    if (inGameOutcome?.presidentialResults) {
      STATES.forEach((s) => {
        const res = inGameOutcome.presidentialResults[s.id];
        const rawW = typeof res === 'string' ? res : res?.winner;
        const w = resolveCanonicalControlPartyId(rawW, game);
        if (!w || w === 'pending' || w === 'unknown') return;
        const ev = game?.federalReforms?.electoralVotesByState?.[s.id] ?? s.ev ?? 3;
        evByPartyMap[w] = (evByPartyMap[w] || 0) + ev;
      });
    } else {
      evByPartyMap.people = 226;
      evByPartyMap.heritage = 312;
    }
    const demEv = evByPartyMap.people || 0;
    const repEv = evByPartyMap.heritage || 0;
    const thirdEvEntries = Object.entries(evByPartyMap)
      .filter(([pid, ev]) => !['people', 'heritage'].includes(pid) && ev > 0)
      .sort((a, b) => b[1] - a[1]);
    const sortedEvEntries = Object.entries(evByPartyMap)
      .filter(([, ev]) => ev > 0)
      .sort((a, b) => b[1] - a[1]);
    const [topPresParty, topPresEv] = sortedEvEntries[0] || ['heritage', repEv];
    const demName = inGameOutcome ? (game.presidentialTicket?.people || 'Democratic Nominee') : 'Kamala Harris';
    const repName = inGameOutcome ? (game.presidentialTicket?.heritage || 'Republican Nominee') : 'Donald Trump';
    const topPresName = topPresParty === 'people'
      ? demName
      : topPresParty === 'heritage'
        ? repName
        : (game.presidentialTicket?.[topPresParty] || `${resolveControlPartyLabel(topPresParty, game)} Nominee`);
    const presYearLabel = inGameOutcome ? inGameOutcome.year || game.year : 2024;
    const winnerTitle = topPresEv >= evMajMap
      ? `${topPresName} won President with ${topPresEv} EV`
      : `${topPresName} led with ${topPresEv} EV (plurality)`;

    const Eng = window.PartyChairEngine;
    const npvicEv = Eng?.getNpvicTotalEV ? Eng.getNpvicTotalEV(game) : (game.npvicTotalEV || 205);
    const isCompactActive = Eng?.isNpvicActive ? Eng.isNpvicActive(game) : npvicEv >= evMajMap;
    const npvicTrackerMarkup = `
      <div class="npvic-tracker-panel" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div class="eyebrow" style="color:var(--gold)">National Popular Vote Interstate Compact (NPVIC)</div>
            <h4 style="margin:2px 0 0;font-size:14px;color:var(--text)">Compacting States: ${npvicEv}/${evMajMap} EV (${isCompactActive ? 'ACTIVE COMPACT' : `${Math.max(0, evMajMap - npvicEv)} EVs Needed`})</h4>
          </div>
          <span class="npvic-status-pill ${isCompactActive ? 'status-active' : 'status-pending'}">
            ${isCompactActive ? `COMPACT ACTIVE · ${evMajMap}+ BLOC ALLOCATION` : `PENDING ${evMajMap} EV THRESHOLD`}
          </span>
        </div>
        <div class="npvic-progress-bar" style="height:8px;background:#182230;border-radius:4px;overflow:hidden;margin:6px 0 6px;position:relative">
          <div class="npvic-meter-fill" style="width:${Math.min(100, (npvicEv / Math.max(1, evMajMap)) * 100)}%;height:100%;background:${isCompactActive ? 'linear-gradient(90deg, #10b981, #059669)' : 'linear-gradient(90deg, #3b82f6, #6366f1)'}"></div>
        </div>
        <div style="font-size:12px;color:var(--muted);line-height:1.4">
          ${isCompactActive
            ? `✓ The compact has activated! All ${evMajMap}+ electoral votes from signatory states will award as an indivisible bloc to the National Popular Vote winner.`
            : `States totaling ${npvicEv} EVs have enacted the compact. Upon reaching ${evMajMap} EVs, the compact activates automatically nationwide.`}
        </div>
      </div>
    `;
    const thirdEcSegsHtml = thirdEvEntries.map(([pid, ev]) => {
      const col = resolveControlPartyColor(pid, game) || '#14b8a6';
      const lbl = resolveControlPartyLabel(pid, game);
      return `<div class="ec-segment ec-segment-third" data-party-bar="${safe(pid)}" style="width:${(ev / Math.max(1, totalEvMap)) * 100}%;background:${safe(col)}" title="${safe(lbl)}: ${ev} EV"></div>`;
    }).join('');
    const thirdEvPillsHtml = thirdEvEntries.length > 0 ? `
      <div class="v122-seat-pills" style="justify-content:center;margin-top:4px">
        ${thirdEvEntries.map(([pid, ev]) => {
          const col = resolveControlPartyColor(pid, game) || '#14b8a6';
          const lbl = resolveControlPartyLabel(pid, game);
          return `<span class="v122-seat-pill"><i style="background:${safe(col)}"></i><span>${safe(lbl)}:</span> <b>${ev} EV</b></span>`;
        }).join('')}
      </div>` : '';

    detail = `
      ${npvicTrackerMarkup}
      <div class="presidential-scoreboard">
        <div class="ec-candidate dem">
          <span class="candidate-party">Democratic</span>
          <b class="candidate-name">${safe(demName)}</b>
          <span class="candidate-ev">${demEv} <small>EV</small></span>
        </div>
        <div class="ec-bar-wrapper">
          <div class="ec-bar" role="progressbar" aria-valuenow="${demEv}" aria-valuemin="0" aria-valuemax="${totalEvMap}">
            <div class="ec-segment dem" style="width:${(demEv / Math.max(1, totalEvMap)) * 100}%"></div>
            ${thirdEcSegsHtml}
            <div class="ec-marker-270" style="left:${(evMajMap / Math.max(1, totalEvMap)) * 100}%" title="${evMajMap} needed to win"><span>${evMajMap} to win</span></div>
            <div class="ec-segment rep" style="width:${(repEv / Math.max(1, totalEvMap)) * 100}%"></div>
          </div>
          <div class="ec-subbar">
            <span>${demEv} Electoral Votes</span>
            <span class="ec-majority-note">${evMajMap} needed to win (${totalEvMap} total)</span>
            <span>${repEv} Electoral Votes</span>
          </div>
          ${thirdEvPillsHtml}
        </div>
        <div class="ec-candidate rep">
          <span class="candidate-party">Republican</span>
          <b class="candidate-name">${safe(repName)}</b>
          <span class="candidate-ev">${repEv} <small>EV</small></span>
        </div>
      </div>
      <p class="map-summary"><b>Certified ${presYearLabel} Presidential Outcome:</b> ${winnerTitle}. Displays historical certified outcome representing current executive branch reality.</p>`;
  } else if (currentMapMode === 'house') {
    const houseSeatBar = renderMultiPartySeatBar(map.houseCounts, houseTotalMap, game, { majorityThreshold: houseMajMap, excludeKeys: ['other'] });
    detail = `<div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:6px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
        <h4 style="margin:0;font-size:15px;color:var(--gold)">Current U.S. House of Representatives (${houseTotalMap.toLocaleString()} Districts)</h4>
        <span style="font-size:12px;color:var(--muted)">Majority: ${houseMajMap} seats · Contested every 2 years</span>
      </div>
      ${houseSeatBar}
    </div>`;
  } else if (currentMapMode === 'senate-class') {
    const clsNum = activeSenateClass;
    const seats = chamber.seats.filter((row) => row.classNum === clsNum);
    const senClassCounts = {};
    seats.forEach((r) => {
      const k = resolveCanonicalControlPartyId(r.party || r.caucus || 'people', game);
      senClassCounts[k] = (senClassCounts[k] || 0) + 1;
    });
    const senClassBar = renderMultiPartySeatBar(senClassCounts, Math.max(1, seats.length), game, {});
    detail = `<div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:6px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
        <h4 style="margin:0;font-size:15px;color:var(--gold)">Current U.S. Senate Class ${activeSenateRoman} (${seats.length} Seats Contested)</h4>
        <span style="font-size:12px;color:var(--muted)">Inactive states (${Math.max(0, 50 - seats.length)} states) shaded slate</span>
      </div>
      ${senClassBar}
    </div>`;
  } else if (currentMapMode === 'senate-combined') {
    const seatTotals = {};
    MAPS.states.filter((s) => s.id !== 'DC').forEach((st) => {
      const pair = (senatePairByState.get(st.id) || []);
      pair.forEach((s) => {
        const key = resolveCanonicalControlPartyId((s && (s.party || s.caucus)) || 'people', game);
        seatTotals[key] = (seatTotals[key] || 0) + 1;
      });
    });
    const senTotalBar = renderMultiPartySeatBar(seatTotals, senateTotalMap, game, { majorityThreshold: Math.floor(senateTotalMap / 2) + 1 });
    detail = `<div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:6px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
        <h4 style="margin:0;font-size:15px;color:var(--gold)">Combined 50-State U.S. Senate Seats (${senateTotalMap} Total)</h4>
        <span style="font-size:12px;color:var(--muted)">Majority: ${Math.floor(senateTotalMap / 2) + 1} seats</span>
      </div>
      ${senTotalBar}
    </div>`;
  } else if (currentMapMode === 'governors') {
    const govCounts = {};
    MAPS.states.filter((s) => s.id !== 'DC').forEach((st) => {
      const gParty = resolveCanonicalControlPartyId(game.governorships?.[st.id] || MAPS.governors[st.id], game);
      if (gParty) govCounts[gParty] = (govCounts[gParty] || 0) + 1;
    });
    const govBar = renderMultiPartySeatBar(govCounts, 50, game, { majorityThreshold: 26 });
    detail = `<div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:6px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
        <h4 style="margin:0;font-size:15px;color:var(--gold)">50-State Governorships Control</h4>
        <span style="font-size:12px;color:var(--muted)">${(game?.activeGubernatorialStates || window.PartyChairData.VERSION_01_GUBERNATORIAL_ELECTIONS || []).length} up in ${game?.year || 2028}</span>
      </div>
      ${govBar}
    </div>`;
  } else if (currentMapMode === 'lean-gradient') {
    detail = `<p class="map-summary"><b>Partisan Lean Gradient:</b> Continuous smooth partisan tilt across all 50 states. Blue indicates Democratic lean; Red indicates Republican lean; Slate/Purple indicates pure Toss-Up territory. Use the gradient legend to evaluate national elasticity.</p>`;
  } else if (currentMapMode === 'trifectas') {
    const trifectaCounts = {};
    MAPS.states.filter((s) => s.id !== 'DC').forEach((st) => {
      const rawCh = game.stateLegislatures?.[st.id] || MAPS.legislatures[st.id] || [];
      const l = resolveCanonicalControlPartyId(rawCh[0], game);
      const u = resolveCanonicalControlPartyId(rawCh[1], game);
      const g = resolveCanonicalControlPartyId(game.governorships?.[st.id] || MAPS.governors[st.id], game);
      if (st.id === 'NE' || l === 'nonpartisan' || u === 'nonpartisan') {
        trifectaCounts.nonpartisan = (trifectaCounts.nonpartisan || 0) + 1;
      } else if (game?.minorityGovernments?.stateChambers?.[st.id] || l === 'minority' || u === 'minority' || g === 'minority') {
        trifectaCounts.minority = (trifectaCounts.minority || 0) + 1;
      } else if (l && u && g && l === u && u === g && !['unknown', 'pending', 'split'].includes(l)) {
        trifectaCounts[l] = (trifectaCounts[l] || 0) + 1;
      } else {
        trifectaCounts.split = (trifectaCounts.split || 0) + 1;
      }
    });
    const trifectaBar = renderMultiPartySeatBar(trifectaCounts, 50, game, {});
    detail = `<div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:6px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
        <h4 style="margin:0;font-size:15px;color:var(--gold)">Trifectas &amp; Divided State Government Control (50 States)</h4>
        <span style="font-size:12px;color:var(--muted)">Governor + Both Chambers · Displays 3rd-party trifectas in party colors</span>
      </div>
      ${trifectaBar}
    </div>`;
  } else {
    const stateLegLargestCounts = {};
    MAPS.states.filter((s) => s.id !== 'DC').forEach((st) => {
      const largest = computeStateLegLargestParty(st.id, game).party || 'split';
      stateLegLargestCounts[largest] = (stateLegLargestCounts[largest] || 0) + 1;
    });
    const stateLegBar = renderMultiPartySeatBar(stateLegLargestCounts, 50, game, {});
    detail = `<div class="presidential-scoreboard v08-qualitative-scoreboard" style="display:flex;flex-direction:column;gap:6px;padding:12px;background:#101a26;border:1px solid var(--line);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
        <h4 style="margin:0;font-size:15px;color:var(--gold)">50-State Legislatures — Largest Party Per State</h4>
        <span style="font-size:12px;color:var(--muted)">States shaded by largest party (including 3rd parties)</span>
      </div>
      ${stateLegBar}
    </div>`;
  }

  // Clicked-state quick inspector below the map
  const cleanStateId = String(mapState || 'PA').split('-')[0];
  const inspectedState = STATES.find((s) => s.id === cleanStateId) || STATES[0];
  const stateSenators = chamber.seats.filter((s) => s.stateId === inspectedState.id).sort((a, b) => a.classNum - b.classNum);
  const stateLeg = game.stateLegislatures?.[inspectedState.id] || ['heritage', 'heritage'];
  const stateGovParty = game.governorships?.[inspectedState.id] || MAPS.governors[inspectedState.id];
  const stateVoters = (game?.voterModel?.states || VOTER_MODEL.states).find((s) => s.stateId === inspectedState.id);
  const statePresMargin = window.PartyChairEngine.presidentialStateMargin ? window.PartyChairEngine.presidentialStateMargin(game, inspectedState.id) : 0;
  const trifectaLabel = (function() {
    const lower = resolveCanonicalControlPartyId(stateLeg[0], game);
    const upper = resolveCanonicalControlPartyId(stateLeg[1], game);
    const govId = resolveCanonicalControlPartyId(stateGovParty, game);
    if (lower === 'nonpartisan') return `Nonpartisan Unicameral (NE) · Gov: ${resolveControlPartyLabel(govId, game)}`;
    if (game?.minorityGovernments?.stateChambers?.[inspectedState.id] || lower === 'minority' || upper === 'minority' || govId === 'minority') return 'Minority Government (No Party Control)';
    if (lower && upper && govId && lower === upper && upper === govId && !['unknown', 'pending', 'split'].includes(lower)) {
      return `${resolveControlPartyLabel(lower, game)} Trifecta`;
    }
    return 'Mixed Control';
  })();

  return `
    <section class="panel section-panel version01-map">
      <div class="section-heading">
        <div><div class="eyebrow">Version 1.2.7 · Fullscreen National Political Map</div><h2>Political Landscape</h2></div>
        <div class="environment-chip">National environment <b>${nationalLabel}</b></div>
      </div>
      <div class="map-tabs">${tabs.map(([id, label]) => `<button type="button" data-map="${id}" class="${(currentMapMode === id || (id === 'senate-class' && activeMap === 'senate')) ? 'selected' : ''}">${label}</button>`).join('')}<button type="button" class="vr-overlay-toggle-btn ${showVotingSystemsOverlay ? 'active' : ''}" data-toggle-voting-overlay aria-pressed="${showVotingSystemsOverlay}">${showVotingSystemsOverlay ? '✓ Show Voting Systems' : '⊞ Show Voting Systems'}</button></div>
      ${detail}
      ${map.view}
      ${map.legend}
      <div class="v07-map-inspector">
        <div>
          <small class="eyebrow">Selected State Dossier · ${safe(inspectedState.id)}</small>
          <h3>${safe(inspectedState.name)} (${inspectedState.ev} EV)</h3>
          <p>${formatMillions(stateVoters?.representedVoters || 0)}M represented voters · Overlapping Regions: <b>${safe(stateOverlappingRegions(inspectedState.id).join(', '))}</b></p>
        </div>
        <div class="v07-map-facts">
          <div><small>Senators</small><b>${stateSenators.map((s) => {
            const partyTag = s.isIndependent
              ? (s.caucus === 'people' ? 'I · Caucuses Dem' : s.caucus === 'heritage' ? 'I · Caucuses GOP' : 'I')
              : (s.party === 'people' ? 'D' : s.party === 'heritage' ? 'R' : 'I');
            return `Class ${V07 ? V07.normalizeSenateClassRoman(s.classNum) : s.classNum}: ${safe(s.incumbent || s.label)} (${partyTag})`;
          }).join(' · ') || '—'}</b></div>
          <div><small>Governor &amp; Legislature</small><b>Gov: ${formatPartyDisplayName(stateGovParty, 'full')} · Lower: ${formatPartyDisplayName(stateLeg[0], 'short')} · Upper: ${formatPartyDisplayName(stateLeg[1], 'short')}</b></div>
          <div><small>Trifecta & Partisan Outlook</small><b>${trifectaLabel} · ${game.phase === 'complete' ? `Margin: ${statePresMargin >= 0 ? 'D+' : 'R+'}${Math.abs(statePresMargin).toFixed(1)}%` : `Outlook: ${statePresMargin >= 10 ? 'Safe D' : statePresMargin >= 5 ? 'Likely D' : statePresMargin >= 1.5 ? 'Lean D' : statePresMargin > -1.5 ? 'Toss-Up' : statePresMargin > -5 ? 'Lean R' : statePresMargin > -10 ? 'Likely R' : 'Safe R'}`}</b></div>
        </div>
        <button type="button" class="button button-small" data-open-state="${inspectedState.id}">Inspect in States Tab →</button>
      </div>
    </section>`;
}

const renderPoliticalLandscape = mapTabMarkup;

/* ==========================================================================
   TAB 3: STATES — FULLSCREEN 50-STATE DIRECTORY & VOTER REGISTRATION
   ========================================================================== */
function getFieldDirectorDispatch(state, game) {
  const identity = playerIdentity();
  const chapters = stateChaptersFor(state.id, identity);
  const presMargin = presidentialStateMargin(game, state.id);
  const region = (state.regions || [state.region])[0] || 'Heartland';
  const visits = game.donorDriveVisits?.[state.id] || 0;
  const pollSnapshot = game.commissionedPolls?.[`senate:${state.id}`] || game.commissionedPolls?.[`governor:${state.id}`];

  const terrainDesc = presMargin >= 5
    ? `Strong partisan winds favor our coalition across major metropolitan hubs, but rural county lines remain fiercely contested.`
    : presMargin <= -5
    ? `Conservative strongholds remain entrenched across outer suburban and rural precincts; expanding our line requires winning disaffected moderates and non-college workers.`
    : `Dead-heat battleground terrain; suburban precinct captains report ticket-splitting sentiments and volatile swing-voter loyalties.`;

  const groundIntel = chapters >= 1
    ? `Local machinery operates with ${chapters} active state chapter${chapters === 1 ? '' : 's'}, generating +$${(chapters * 100).toLocaleString()}K and +${(chapters * 500).toLocaleString()} voters per cycle.`
    : `No state chapters established yet; opening a chapter ($1M) generates +$100K and +500 voters in this state each cycle.`;

  const donorNote = visits > 0
    ? `Surrogate donor tours have visited this state ${visits} time${visits === 1 ? '' : 's'}; repeat appeals will encounter diminishing returns from donor fatigue.`
    : `State donor networks remain fresh and untapped, offering optimal yield for upcoming high-profile surrogate fundraising drives.`;

  const pollNote = pollSnapshot
    ? `Commissioned race polling confirms a ${formatPartyDisplayName(pollSnapshot.leader, 'full')} lead of +${pollSnapshot.margin}%, providing dependable baseline data for tactical volunteer deployment.`
    : `Field staff recommend commissioning a certified race poll to confirm localized polling margins before committing major advertising dollars.`;

  return `“${terrainDesc} ${groundIntel} ${donorNote} ${pollNote} Immediate tactical priority: solidify local union and civic group endorsements while accelerating ballot retention petition drives in key suburban corridors.”`;
}

function renderStateVoterRegistrationTable(game) {
  const vmStates = game?.voterModel?.states || VOTER_MODEL.states || [];
  const stateList = Array.isArray(vmStates) ? vmStates : Object.values(vmStates);
  const isCustomPlayer = Boolean(game?.player?.custom || game?.player?.id === 'custom');
  const catalog = (game?.factions && game.factions.length) ? game.factions : (window.PartyChairData?.FACTIONS_CATALOG || []);

  const rowsData = stateList.map((st) => {
    const totalRep = st.representedVoters || st.sampleVoters || 1;
    const aff = st.affiliations || {};

    const is1to1Reg = (game?.voterModel?.voterScale === '1:1' || Number(game?.voterModel?.sampleVoters || 0) >= 10000000);
    const regMult = is1to1Reg ? 1 : 100;
    const getPartyVoters = (pid, fallbackSample) => {
      if (aff[pid] !== undefined && Number.isFinite(Number(aff[pid]))) {
        return Math.max(0, Math.round(Number(aff[pid]) * regMult));
      }
      return Math.max(0, Math.round(Number(fallbackSample || 0) * regMult));
    };

    const dem = getPartyVoters('people', aff.people);
    const rep = getPartyVoters('heritage', aff.heritage);
    const ind = getPartyVoters('independent', aff.independent);
    const lib = getPartyVoters('liberty', aff.liberty);
    const grn = getPartyVoters('green', aff.green);
    const con = getPartyVoters('constitution', aff.constitution ?? Math.round((aff.other || 0) * 0.45));
    const soc = getPartyVoters('socialist', aff.socialist ?? Math.round((aff.other || 0) * 0.40));
    const rawOther = (aff.other || 0);
    const cust = isCustomPlayer ? getPartyVoters(game?.player?.id, aff[game?.player?.id] ?? Math.round(rawOther * 0.15)) : 0;
    const stateObj = STATES.find((s) => s.id === st.stateId);
    const isLowPop = totalRep < 1000000 || ['VT', 'WY', 'AK', 'DE', 'ND', 'SD'].includes(st.stateId);

    const deltas = game?.voterModel?.stateDeltas?.[st.stateId] || game?.stateVoterDeltas?.[st.stateId] || {};
    const nvRec = st.nonVotingPopulations || (window.PartyChairEngine?.getStateNonVotingPopulations ? window.PartyChairEngine.getStateNonVotingPopulations(game, st.stateId) : game?.nonVotingPopulations?.[st.stateId]) || { minors: 0, nonCitizens: 0, nonVoters: 0 };

    const nonVoters = Math.max(0, Math.round(Number(nvRec.nonVoters || 0)));
    const minors = Math.max(0, Math.round(Number(nvRec.minors || 0)));
    const nonCitizens = Math.max(0, Math.round(Number(nvRec.nonCitizens || 0)));
    const totalPop = totalRep + nonVoters + minors + nonCitizens;

    return {
      stateId: st.stateId,
      name: st.name || stateObj?.name || st.stateId,
      ev: stateObj?.ev || 3,
      totalPop,
      totalRep,
      nonVoters,
      minors,
      nonCitizens,
      dem,
      rep,
      ind,
      lib,
      grn,
      con,
      soc,
      cust,
      isLowPop,
      deltas,
    };
  });

  rowsData.sort((a, b) => {
    let valA = a[regSortCol] ?? a.name;
    let valB = b[regSortCol] ?? b.name;
    if (typeof valA === 'string') {
      return regSortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return regSortDir === 'asc' ? valA - valB : valB - valA;
  });

  const sortArrow = (col) => (regSortCol === col ? (regSortDir === 'asc' ? ' ▲' : ' ▼') : '');

  const formatGainBadge = (val) => {
    const num = Number(val || 0);
    if (!Number.isFinite(num) || Math.round(num) === 0) return '';
    const abs = Math.abs(num);
    const sign = num > 0 ? '+' : '-';
    const mag = abs >= 1000000
      ? `${(abs / 1000000).toFixed(2)}M`
      : abs >= 1000
        ? `${(abs / 1000).toFixed(1)}K`
        : `${Math.round(abs)}`;
    const cls = num > 0 ? 'v15-reg-gain-badge v15-reg-gain-pos' : 'v15-reg-gain-badge v15-reg-gain-neg';
    const negStyle = num < 0
      ? ' style="background:rgba(239,68,68,0.18);color:#f87171;border-color:rgba(239,68,68,0.45);"'
      : '';
    return `<span class="${cls}"${negStyle}>${sign}${mag}</span>`;
  };

  const formatMajorCell = (val, total, isLowPop, deltaVal = 0) => {
    const formatted = isLowPop
      ? `${(val / 1000000).toFixed(3)}M`
      : `${(val / 1000000).toFixed(2)}M`;
    const pct = ((val / total) * 100).toFixed(1);
    const badge = formatGainBadge(deltaVal);
    return `${formatted}${badge} <small style="color:var(--text-muted)">(${pct}%)</small>`;
  };

  const formatMinorCell = (val, total, deltaVal = 0) => {
    const formatted = val < 1000000 ? `${(val / 1000).toFixed(0)}K` : `${(val / 1000000).toFixed(2)}M`;
    const pct = ((val / total) * 100).toFixed(1);
    const badge = formatGainBadge(deltaVal);
    return `${formatted}${badge} <small style="color:var(--text-muted)">(${pct}%)</small>`;
  };

  const natTotals = rowsData.reduce((acc, r) => {
    acc.totalPop += r.totalPop;
    acc.totalRep += r.totalRep;
    acc.nonVoters += r.nonVoters;
    acc.minors += r.minors;
    acc.nonCitizens += r.nonCitizens;
    acc.dem += r.dem;
    acc.rep += r.rep;
    acc.ind += r.ind;
    acc.lib += r.lib;
    acc.grn += r.grn;
    acc.con += r.con;
    acc.soc += r.soc;
    acc.cust += r.cust;
    return acc;
  }, { totalPop: 0, totalRep: 0, nonVoters: 0, minors: 0, nonCitizens: 0, dem: 0, rep: 0, ind: 0, lib: 0, grn: 0, con: 0, soc: 0, cust: 0 });

  const annualConvRate = Number(game?.nonVotingPolicyConfig?.annualNonVoterConversionRate ?? 0.10);
  const natAnnualInflow = Math.round((natTotals.minors + natTotals.nonCitizens) * annualConvRate);
  const depletedStateCount = rowsData.filter((r) => r.nonVoters <= 0).length;

  const formatPopCompact = (val) => (val >= 1000000 ? `${(val / 1000000).toFixed(2)}M` : `${(val / 1000).toFixed(1)}K`);
  const formatPopCell = (val, denom) => {
    const pct = denom > 0 ? ((val / denom) * 100).toFixed(1) : '0.0';
    return `<span title="${val.toLocaleString()}">${formatPopCompact(val)} <small style="color:var(--text-muted)">(${pct}%)</small></span>`;
  };
  const natPct = (val) => (natTotals.totalPop > 0 ? ((val / natTotals.totalPop) * 100).toFixed(1) : '0.0');

  return `
    <div class="v1251-national-pop-summary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:14px;padding:12px 14px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.12);border-radius:8px">
      <div>
        <small style="display:block;color:var(--text-muted);font-size:11px;text-transform:uppercase">Total U.S. Population (50 States + DC)</small>
        <b style="font-size:17px">${natTotals.totalPop.toLocaleString()}</b>
        <span style="display:block;font-size:11px;color:var(--text-muted)">${(natTotals.totalPop / 1000000).toFixed(2)}M total residents</span>
      </div>
      <div>
        <small style="display:block;color:var(--text-muted);font-size:11px;text-transform:uppercase">Registered Voters</small>
        <b style="font-size:17px">${natTotals.totalRep.toLocaleString()}</b>
        <span style="display:block;font-size:11px;color:var(--text-muted)">${natPct(natTotals.totalRep)}% of total pop</span>
      </div>
      <div>
        <small style="display:block;color:${natTotals.nonVoters <= 0 ? '#f87171' : '#86efac'};font-size:11px;text-transform:uppercase">Non-Voters (Recruitable Pool)</small>
        <b style="font-size:17px;color:${natTotals.nonVoters <= 0 ? '#f87171' : '#86efac'}">${natTotals.nonVoters.toLocaleString()}</b>
        <span style="display:block;font-size:11px;color:var(--text-muted)">${natPct(natTotals.nonVoters)}% · +${natAnnualInflow.toLocaleString()}/yr inflow${depletedStateCount ? ` · ${depletedStateCount} state${depletedStateCount === 1 ? '' : 's'} depleted` : ''}</span>
      </div>
      <div>
        <small style="display:block;color:#93c5fd;font-size:11px;text-transform:uppercase">Minors (&lt; 18)</small>
        <b style="font-size:17px;color:#93c5fd">${natTotals.minors.toLocaleString()}</b>
        <span style="display:block;font-size:11px;color:var(--text-muted)">${natPct(natTotals.minors)}% of total pop</span>
      </div>
      <div>
        <small style="display:block;color:#fcd34d;font-size:11px;text-transform:uppercase">Non-Citizens</small>
        <b style="font-size:17px;color:#fcd34d">${natTotals.nonCitizens.toLocaleString()}</b>
        <span style="display:block;font-size:11px;color:var(--text-muted)">${natPct(natTotals.nonCitizens)}% of total pop</span>
      </div>
    </div>
    <div class="state-reg-table-wrap" style="overflow-x:auto;margin-top:12px;border:1px solid rgba(255,255,255,0.12);border-radius:8px">
      <table class="state-reg-table" style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:right">
        <thead>
          <tr style="background:rgba(255,255,255,0.04);border-bottom:2px solid rgba(255,255,255,0.15);color:var(--gold);text-transform:uppercase;font-size:11px">
            <th style="padding:10px 12px;text-align:left;cursor:pointer" data-reg-sort="stateId">State (EV)${sortArrow('stateId')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#e2e8f0" data-reg-sort="totalPop">Total Pop${sortArrow('totalPop')}</th>
            <th style="padding:10px 12px;cursor:pointer" data-reg-sort="totalRep">Registered Voters${sortArrow('totalRep')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#86efac" data-reg-sort="nonVoters">Non-Voters${sortArrow('nonVoters')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#93c5fd" data-reg-sort="minors">Minors${sortArrow('minors')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#fcd34d" data-reg-sort="nonCitizens">Non-Citizens${sortArrow('nonCitizens')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#72bbf6" data-reg-sort="dem">Democratic${sortArrow('dem')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#e77c85" data-reg-sort="rep">Republican${sortArrow('rep')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#a9b4bf" data-reg-sort="ind">Independent${sortArrow('ind')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#e2bd45" data-reg-sort="lib">Libertarian${sortArrow('lib')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#55bf78" data-reg-sort="grn">Green${sortArrow('grn')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#a84214" data-reg-sort="con">Constitution${sortArrow('con')}</th>
            <th style="padding:10px 12px;cursor:pointer;color:#d62828" data-reg-sort="soc">Peace &amp; Freedom${sortArrow('soc')}</th>
            ${isCustomPlayer ? `<th style="padding:10px 12px;cursor:pointer;color:${game.player.color || '#8b5cf6'}" data-reg-sort="cust">${safe(game.player.name)}${sortArrow('cust')}</th>` : ''}
          </tr>
        </thead>
        <tbody>
          ${rowsData.map((row) => {
            const totalDelta = row.deltas.total !== undefined
              ? Number(row.deltas.total || 0)
              : row.deltas.netMigration !== undefined
                ? Number(row.deltas.netMigration || 0)
                : ['people', 'heritage', 'independent', 'liberty', 'green', 'constitution', 'socialist', 'dem', 'rep', 'ind', 'lib', 'grn', 'con', 'soc', 'player', 'custom']
                  .reduce((sum, k) => sum + (Number(row.deltas[k]) || 0), 0);
            const totalFormatted = row.isLowPop ? (row.totalRep / 1000000).toFixed(3) : (row.totalRep / 1000000).toFixed(2);
            return `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.06);background:rgba(0,0,0,0.15)">
              <td style="padding:8px 12px;text-align:left">
                <b>${safe(row.name)}</b> <small style="color:var(--text-muted)">(${safe(row.stateId)} · ${row.ev} EV)</small>
              </td>
              <td style="padding:8px 12px;color:#e2e8f0;font-weight:600" title="${row.totalPop.toLocaleString()}">${formatPopCompact(row.totalPop)}</td>
              <td style="padding:8px 12px;font-weight:600" title="${row.totalRep.toLocaleString()}">${totalFormatted}M${formatGainBadge(totalDelta)}</td>
              <td style="padding:8px 12px;color:${row.nonVoters <= 0 ? '#f87171' : '#86efac'};font-weight:600" title="${row.nonVoters.toLocaleString()}">${row.nonVoters <= 0 ? '0 (Depleted)' : formatPopCell(row.nonVoters, row.totalPop)}</td>
              <td style="padding:8px 12px;color:#93c5fd">${formatPopCell(row.minors, row.totalPop)}</td>
              <td style="padding:8px 12px;color:#fcd34d">${formatPopCell(row.nonCitizens, row.totalPop)}</td>
              <td style="padding:8px 12px;color:#9bc7f2">${formatMajorCell(row.dem, row.totalRep, row.isLowPop, row.deltas.people ?? row.deltas.dem ?? 0)}</td>
              <td style="padding:8px 12px;color:#f0989e">${formatMajorCell(row.rep, row.totalRep, row.isLowPop, row.deltas.heritage ?? row.deltas.rep ?? 0)}</td>
              <td style="padding:8px 12px;color:#c8d1db">${formatMajorCell(row.ind, row.totalRep, row.isLowPop, row.deltas.independent ?? row.deltas.ind ?? 0)}</td>
              <td style="padding:8px 12px;color:#ebd178">${formatMinorCell(row.lib, row.totalRep, row.deltas.liberty ?? row.deltas.lib ?? 0)}</td>
              <td style="padding:8px 12px;color:#8ce4be">${formatMinorCell(row.grn, row.totalRep, row.deltas.green ?? row.deltas.grn ?? 0)}</td>
              <td style="padding:8px 12px;color:#c9714b">${formatMinorCell(row.con, row.totalRep, row.deltas.constitution ?? row.deltas.con ?? 0)}</td>
              <td style="padding:8px 12px;color:#e86464">${formatMinorCell(row.soc, row.totalRep, row.deltas.socialist ?? row.deltas.soc ?? 0)}</td>
              ${isCustomPlayer ? `<td style="padding:8px 12px;color:${game.player.color || '#8b5cf6'}">${formatMinorCell(row.cust, row.totalRep, row.deltas[game.player?.id] ?? row.deltas.player ?? row.deltas.custom ?? row.deltas.cust ?? 0)}</td>` : ''}
            </tr>`;
          }).join('')}
        </tbody>
        <tfoot>
          <tr style="background:rgba(255,255,255,0.06);border-top:2px solid rgba(255,255,255,0.18);font-weight:700">
            <td style="padding:9px 12px;text-align:left;color:var(--gold)">National Total (50 States + DC)</td>
            <td style="padding:9px 12px;color:#e2e8f0" title="${natTotals.totalPop.toLocaleString()}">${formatPopCompact(natTotals.totalPop)}</td>
            <td style="padding:9px 12px" title="${natTotals.totalRep.toLocaleString()}">${formatPopCompact(natTotals.totalRep)}</td>
            <td style="padding:9px 12px;color:${natTotals.nonVoters <= 0 ? '#f87171' : '#86efac'}" title="${natTotals.nonVoters.toLocaleString()}">${formatPopCompact(natTotals.nonVoters)}</td>
            <td style="padding:9px 12px;color:#93c5fd" title="${natTotals.minors.toLocaleString()}">${formatPopCompact(natTotals.minors)}</td>
            <td style="padding:9px 12px;color:#fcd34d" title="${natTotals.nonCitizens.toLocaleString()}">${formatPopCompact(natTotals.nonCitizens)}</td>
            <td style="padding:9px 12px;color:#9bc7f2">${formatMajorCell(natTotals.dem, Math.max(1, natTotals.totalRep), false, 0)}</td>
            <td style="padding:9px 12px;color:#f0989e">${formatMajorCell(natTotals.rep, Math.max(1, natTotals.totalRep), false, 0)}</td>
            <td style="padding:9px 12px;color:#c8d1db">${formatMajorCell(natTotals.ind, Math.max(1, natTotals.totalRep), false, 0)}</td>
            <td style="padding:9px 12px;color:#ebd178">${formatMinorCell(natTotals.lib, Math.max(1, natTotals.totalRep), 0)}</td>
            <td style="padding:9px 12px;color:#8ce4be">${formatMinorCell(natTotals.grn, Math.max(1, natTotals.totalRep), 0)}</td>
            <td style="padding:9px 12px;color:#c9714b">${formatMinorCell(natTotals.con, Math.max(1, natTotals.totalRep), 0)}</td>
            <td style="padding:9px 12px;color:#e86464">${formatMinorCell(natTotals.soc, Math.max(1, natTotals.totalRep), 0)}</td>
            ${isCustomPlayer ? `<td style="padding:9px 12px;color:${game.player.color || '#8b5cf6'}">${formatMinorCell(natTotals.cust, Math.max(1, natTotals.totalRep), 0)}</td>` : ''}
          </tr>
        </tfoot>
      </table>
    </div>
  `;
}

function statesTabMarkup() {
  const identity = playerIdentity();
  const regionNames = V07?.OVERLAPPING_REGION_NAMES || Object.keys(V07?.OVERLAPPING_REGIONS || {});
  const filterRegions = ['All', ...regionNames];
  if (!filterRegions.includes(stateRegionFilter)) stateRegionFilter = 'All';

  const parties = partyList(game);
  const query = stateSearch.trim().toLowerCase();

  const filteredStates = STATES.filter((state) => {
    const regs = stateOverlappingRegions(state.id);
    if (stateRegionFilter !== 'All' && !regs.includes(stateRegionFilter)) return false;
    if (stateBillEligibleOnly && !(V07 ? V07.canIntroduceBillInState(game, state.id, identity) : true)) return false;
    if (query && !state.name.toLowerCase().includes(query) && !state.id.toLowerCase().includes(query)) return false;
    return true;
  });

  if (!filteredStates.some((s) => s.id === mapState) && filteredStates.length) {
    mapState = filteredStates[0].id;
  }
  const activeState = STATES.find((s) => s.id === mapState) || filteredStates[0] || STATES[0];
  const _isTableSubview = stateSubview !== 'directory';
  const activeRegions = _isTableSubview ? [] : stateOverlappingRegions(activeState.id);
  const support = _isTableSubview ? {} : supportByState(game, activeState);
  const presMargin = _isTableSubview ? 0 : presidentialStateMargin(game, activeState.id);
  const stateLeg = game.stateLegislatures?.[activeState.id] || ['heritage', 'heritage'];
  const billEligible = V07 ? V07.canIntroduceBillInState(game, activeState.id, identity) : false;
  const seatBreakdown = game.stateHouseSeatCounts?.[activeState.id] || {};
  const playerChambers = stateLeg.filter((c) => c === identity).length;
  const activeChapters = stateChaptersFor(activeState.id, identity);
  const rivalPartyId = identity === 'people' ? 'heritage' : 'people';
  const rivalChapters = stateChaptersFor(activeState.id, rivalPartyId);
  const localChapterList = (game.localChapters || []).filter((c) => c.stateId === activeState.id && c.active !== false);

  const sittingInState = (game.sittingMembers || []).filter((m) => m.stateId === activeState.id);
  const senatorsInState = sittingInState.filter((m) => m.office === 'senate').sort((a, b) => (a.senateClass || 0) - (b.senateClass || 0));
  const governorInState = sittingInState.filter((m) => m.office === 'governor');
  const houseInState = sittingInState.filter((m) => m.office === 'house').sort((a, b) => (a.district || 0) - (b.district || 0));

  const isHigherOfficeContender = (m) => {
    if (!m) return false;
    if (m.office === 'senate' || m.office === 'governor') return true;
    return (m.fame || 0) >= 40 || (m.quality || 0) >= 6;
  };

  const memberMatchesBenchFilter = (m, filter) => {
    if (!filter || filter === 'all') return true;
    if (filter === 'higher-office') return isHigherOfficeContender(m);
    if (filter === 'rising-stars') {
      return ((m.quality || 0) >= 7 && ((m.age && m.age < 52) || (m.fame || 0) < 55)) || Boolean(m.isRisingStar);
    }
    if (filter === 'party-elders') {
      return (m.age && m.age >= 65) || (m.fame || 0) >= 60 || Boolean(m.isElder);
    }
    return true;
  };

  const filteredSenators = senatorsInState.filter((m) => memberMatchesBenchFilter(m, sittingMembersFilter));
  const filteredGovernor = governorInState.filter((m) => memberMatchesBenchFilter(m, sittingMembersFilter));
  const filteredHouse = houseInState.filter((m) => memberMatchesBenchFilter(m, sittingMembersFilter));

  const stateSenateRace = (game?.activeSenateRaces || window.PartyChairData.VERSION_01_SENATE_RACES || []).find((r) => r.state === activeState.id);
  const stateGovRace = (game?.activeGubernatorialStates || window.PartyChairData.VERSION_01_GUBERNATORIAL_ELECTIONS || []).includes(activeState.id);
  const sampleRaceId = stateSenateRace ? `senate:${activeState.id}` : stateGovRace ? `governor:${activeState.id}` : null;
  const recruitPreview = sampleRaceId ? window.PartyChairData.VERSION_01_STATE_RECRUIT(sampleRaceId, activeState.name, identity, game.seed, game.chairTurn || 0) : null;

  const renderRosterMember = (m) => {
    const isInd = !m.hasSwitchedThisCycle && (
      m.isIndependent === true ||
      m.party === 'independent' ||
      m.rawParty === 'independent' ||
      m.rawParty === 'I' ||
      ['Bernie Sanders', 'Angus King'].includes(m.name)
    );
    const partyLabel = isInd
      ? 'IND'
      : m.party === 'people'
        ? 'Democratic'
        : m.party === 'heritage'
          ? 'Republican'
          : m.party === 'player'
            ? (game.player?.name || 'Custom')
            : (templateForDisplay(m.party) || m.party);
    const tagCls = isInd
      ? 'ind'
      : m.party === 'people'
        ? 'dem'
        : m.party === 'heritage'
          ? 'rep'
          : 'ind';
    const caucus = isInd ? (m.caucus || 'people') : null;
    const caucusCls = caucus === 'people' ? 'dem' : caucus === 'heritage' ? 'rep' : 'ind';
    const caucusText = caucus === 'people' ? 'Caucuses Dem' : caucus === 'heritage' ? 'Caucuses GOP' : 'Unaligned Ind';
    const officeText = m.office === 'senate' ? `Senate Class ${V07 ? V07.normalizeSenateClassRoman(m.senateClass || m.class) : m.senateClass}` : m.office === 'governor' ? 'Governor' : m.districtId || 'House';
    const isHigherOffice = isHigherOfficeContender(m);
    const higherOfficePip = isHigherOffice
      ? `<span class="v13-pip-higher-office" title="Higher Office Contender">▲</span>`
      : '';
    const partyColor = m.party === 'people' ? '#3478c8' : m.party === 'heritage' ? '#c9474e' : m.party === 'player' ? (game.player?.color || '#8b5cf6') : (PARTY_ARCHETYPES.find((p) => p.id === m.party)?.color || '#1abc9c');
    const customStyle = (!['people', 'heritage'].includes(m.party) && !isInd)
      ? `style="background:${partyColor}33;color:${partyColor};border:1px solid ${partyColor}66"`
      : '';
    return `<details class="v07-member-dossier">
      <summary>
        <div>
          <b>${safe(m.name)}</b>${higherOfficePip}
          <span class="v07-party-tag ${tagCls}" ${customStyle}>${safe(partyLabel)}</span>
          ${isInd ? `<span class="v09-caucus-pill ${caucusCls}">${caucusText}</span>` : ''}
          ${m.isIncumbent ? '<span class="v07-incumbent-badge">INCUMBENT</span>' : ''}
        </div>
        <div class="v07-member-meta">
          ${memberMetricsBadgesMarkup(m, `<span class="v07-quality-badge">Q${m.quality || 6}</span>`)}
          <span>${safe(officeText)}</span>
        </div>
      </summary>
      <div class="v07-member-body">
        <small>Faction: ${safe(resolveMemberFactionName(m))} · Personal Happiness: ${Math.round(m.happiness ?? 70)}/100 · Age: ${m.age || (m.birthYear ? (game.year || 2028) - m.birthYear : 'Unknown')}${m.careerLongevity ? ` · Service: ${m.careerLongevity} yrs` : ''}</small>
        ${statBarsMarkup(m.ratings || {}, true)}
        ${(() => {
          const bio = window.PartyChairData?.getPoliticianBio ? window.PartyChairData.getPoliticianBio(m) : null;
          if (!bio) return '';
          return `
            <div class="v18-politician-bio-card">
              <div class="v18-bio-row"><strong>Roots:</strong> <span>${safe(bio.hometown || 'Grassroots Community')}</span> · <strong>Education:</strong> <span>${safe(bio.almaMater || 'State University')}</span></div>
              <div class="v18-bio-row"><strong>Background:</strong> <span>${safe(bio.career || 'Public Service')}</span></div>
              <div class="v18-bio-row"><strong>Career Milestone:</strong> <span>${safe(bio.milestone || 'Distinguished legislative service.')}</span></div>
            </div>`;
        })()}
      </div>
    </details>`;
  };

  return `
    <section class="panel section-panel">
      <div class="section-heading">
        <div><div class="eyebrow">Fullscreen 50-State Directory</div><h2>States, Chapters & Sitting Officials</h2>
${Object.values(game?.chapters || {}).reduce((a, b) => a + (Number(b) || 0), 0) === 0 ? '<div style="font-size:12px;color:#fcd34d;margin:6px 0;">Tip: Establish your first state chapter ($1M) to earn +$100K and +500 voters in that state each cycle when moving to off-cycle elections.</div>' : ''}</div>
        <span class="turnout-chip">${totalPlayerStateChapters().toLocaleString()} Total Player Chapters</span>
      </div>

      <div class="v07-subview-toggle" style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 16px">
        <button type="button" class="button button-small ${stateSubview === 'directory' ? 'button-gold' : ''}" data-state-subview="directory">50-State Directory & Dossiers</button>
        <button type="button" class="button button-small ${stateSubview === 'registration' ? 'button-gold' : ''}" data-state-subview="registration">State Voter Registration Table (Disaggregated)</button>
        <button type="button" class="button button-small ${stateSubview === 'statewide-offices' ? 'button-gold' : ''}" data-state-subview="statewide-offices">Statewide Offices</button>
        <button type="button" class="button button-small ${stateSubview === 'senate-seats' ? 'button-gold' : ''}" data-state-subview="senate-seats">Senate Seats</button>
        <button type="button" class="button button-small ${stateSubview === 'house-seats' ? 'button-gold' : ''}" data-state-subview="house-seats">House Seats</button>
        <button type="button" class="button button-small ${stateSubview === 'state-house-seats' ? 'button-gold' : ''}" data-state-subview="state-house-seats">State House Seats</button>
        <button type="button" class="button button-small ${stateSubview === 'state-senate-seats' ? 'button-gold' : ''}" data-state-subview="state-senate-seats">State Senate Seats</button>
      </div>

      ${stateSubview === 'registration'
        ? renderStateVoterRegistrationTable(game)
        : (['statewide-offices', 'senate-seats', 'house-seats', 'state-house-seats', 'state-senate-seats'].includes(stateSubview) && window.StatesOfficialsTables?.renderSubview)
          ? window.StatesOfficialsTables.renderSubview(stateSubview, game, { activeStateId: activeState.id, senators: stateSubview === 'senate-seats' ? allUniversalSenateSeats() : [] })
          : `
      <div class="v07-filter-tabs">
        ${filterRegions.map((reg) => `<button type="button" data-state-region="${safe(reg)}" class="${stateRegionFilter === reg ? 'selected' : ''}">${safe(reg)}</button>`).join('')}
      </div>

      <div class="v07-state-toolbar">
        <input type="search" id="state-search" placeholder="Search state name or code (e.g. Ohio, AK, PA)..." value="${safe(stateSearch)}">
        <label class="v07-inline-check"><input type="checkbox" id="state-bill-eligible" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${stateBillEligibleOnly ? 'checked' : ''}> Bill-Eligible States Only (Control ≥1 chamber)</label>
      </div>

      <div class="v07-states-layout">
        <div class="v07-states-list">
          ${filteredStates.map((state) => {
            const stSupport = supportByState(game, state);
            const top = parties.slice().sort((a, b) => stSupport[b.id] - stSupport[a.id])[0];
            const chaptersHere = stateChaptersFor(state.id, identity);
            const eligible = V07 ? V07.canIntroduceBillInState(game, state.id, identity) : false;
            const fedProfile = game.stateFederalism?.[state.id] || null;
            const pipClass = fedProfile ? `v12-state-health-pip pip-${fedProfile.healthPip || 'green'}` : 'v12-state-health-pip pip-green';
            const pipTitle = fedProfile?.healthTooltip || `${state.name} State Committee: Healthy & autonomous`;
            const sysBadgesCompact = getStateElectoralBadgesMarkup(state.id, true);
            const btBadgeCompact = getStateBreakthroughBadgeMarkup(state.id, true);
            return `<button type="button" class="v07-state-row-btn ${activeState.id === state.id ? 'selected' : ''}" data-select-state="${state.id}">
              <span class="state-code">${state.id}</span>
              <div>
                <b>${safe(state.name)} <span class="${pipClass}" title="${safe(pipTitle)}"></span></b>
                <small>${chaptersHere} ch. · ${eligible ? 'Bill OK' : 'No leg.'}${fedProfile?.inReceivership ? ' · Receivership' : ''}</small>
                ${(sysBadgesCompact || btBadgeCompact) ? `<div class="v159-state-badges-row" style="margin-top:3px">${sysBadgesCompact}${btBadgeCompact}</div>` : ''}
              </div>
              <span class="v07-state-leader" style="--party:${top.color}"><i></i>${game.phase === 'complete' ? `${Math.round(stSupport[top.id])}%` : (top.id === 'people' ? 'Dem' : 'GOP')}</span>
            </button>`;
          }).join('') || '<p class="quiet-note">No states match this filter.</p>'}
        </div>

        <div class="v07-state-detail">
          ${(() => {
            const activeFed = game.stateFederalism?.[activeState.id] || null;
            if (!activeFed) return '';
            const isCrisis = Boolean(activeFed.crisis);
            const inRec = Boolean(activeFed.inReceivership);
            const isRebel = activeFed.frictionTier === 'rebellion';
            const isMild = activeFed.frictionTier === 'mild';
            return `
              <div class="v12-federalism-banner ${isCrisis ? 'crisis' : (inRec ? 'receivership' : (isRebel ? 'rebellion' : (isMild ? 'friction' : 'healthy')))}">
                <div class="fed-banner-header">
                  <span class="v12-state-health-pip pip-${activeFed.healthPip}"></span>
                  <b>${safe(activeFed.healthTooltip)}</b>
                </div>
                <div class="fed-banner-body">
                  <span>Platform Distance: <b>${activeFed.platformDistance.toFixed(2)} pts</b></span>
                  <span>Fundraising Efficiency: <b>${Math.round((activeFed.fundraisingMultiplier || 1.0) * 100)}%</b></span>
                  ${inRec ? `<span class="v12-badge-rec">Under National Administration ($0.5M/turn payroll · ${activeFed.receivershipTurnsLeft} turns left)</span>` : ''}
                  ${isRebel ? `<span class="v12-badge-rebel">Severe Rebellion: Local chair disavowed national platform (-20% turnout)</span>` : ''}
                </div>
                ${isCrisis && game.phase === 'organizing' ? `
                  <div class="fed-crisis-box">
                    <div class="crisis-title">⚠️ ${safe(activeFed.crisis.title)}</div>
                    <p class="crisis-desc">${safe(activeFed.crisis.description)}</p>
                    <div class="crisis-actions">
                      <button type="button" class="button button-small button-gold" data-crisis-choice="receivership" data-crisis-state="${activeState.id}" ${game.treasury < 5 ? 'disabled' : ''}>Full Federal Receivership ($5M)</button>
                      <button type="button" class="button button-small" data-crisis-choice="grant" data-crisis-state="${activeState.id}" ${game.treasury < 3 ? 'disabled' : ''}>Matching Grant ($3M · 60% success)</button>
                      <button type="button" class="button button-small button-muted" data-crisis-choice="ignore" data-crisis-state="${activeState.id}">Non-Intervention (Preserve Funds)</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          })()}
          <div class="section-heading">
            <div>
              <div class="eyebrow">${safe(activeState.id)} · ${activeState.ev} Electoral Votes</div>
              <h2>${safe(activeState.name)}</h2>
              <div class="v159-state-badges-row">
                ${getStateElectoralBadgesMarkup(activeState.id, false)}
                ${getStateBreakthroughBadgeMarkup(activeState.id, false)}
              </div>
            </div>
            <div class="v07-region-badges">
              ${activeRegions.map((r) => `<span class="v07-region-pill ${(game.regionalPriorities || []).includes(r) ? 'prioritized' : ''}">${safe(r)} ${(game.regionalPriorities || []).includes(r) ? '★' : ''}</span>`).join('')}
            </div>
          </div>

          <div class="v07-state-kpis">
            <div class="v07-kpi-box">
              <small>Party Chapters</small>
              <b>${activeChapters} Player · ${rivalChapters} Rival</b>
              <span>Includes Youth Chapters (active organizational category)</span>
              <button type="button" class="button button-small" data-quick-chapter="${activeState.id}" ${game.phase === 'complete' || game.treasury < 1 ? 'disabled' : ''}>Open State Chapter ($1M)</button>
            </div>
            <div class="v07-kpi-box">
              <small>State Legislature & Bills</small>
              <b>Lower: ${formatPartyDisplayName(stateLeg[0], 'short')} · Upper: ${formatPartyDisplayName(stateLeg[1], 'short')}</b>
              ${(() => {
                const seoList = (game.sittingMembers || []).filter((m) => m.office === 'statewide_executive' && m.stateId === activeState.id);
                if (!seoList.length) return '';
                return `<div style="margin-top:8px;padding-top:6px;border-top:1px solid var(--line);font-size:12px">
                  <div class="eyebrow" style="margin-bottom:4px">Statewide Elected Executive Officers (${seoList.length})</div>
                  ${seoList.map((o) => `<div><b>${safe(o.title || o.subOffice)}:</b> ${safe(o.name)} (${o.party === 'people' ? 'D' : o.party === 'heritage' ? 'R' : '3P'})</div>`).join('')}
                </div>`;
              })()}
              <span>State House seats: D ${seatBreakdown.people || 0} · R ${seatBreakdown.heritage || 0}</span>
              <span class="${billEligible ? 'v07-ok-text' : 'v07-muted-text'}">${billEligible ? `✓ Eligible for State Policy Bill (${playerChambers}/2 chambers)` : '✕ Control at least 1 chamber to introduce bills'}</span>
            </div>
            <div class="v07-kpi-box">
              <small>Presidential & Support Forecast</small>
              <b>${game.phase === 'complete' ? `${presMargin >= 0 ? 'D+' : 'R+'}${Math.abs(presMargin).toFixed(1)}% Pres.` : `${presMargin >= 10 ? 'Safe D' : presMargin >= 5 ? 'Likely D' : presMargin >= 1.5 ? 'Lean D' : presMargin > -1.5 ? 'Toss-Up' : presMargin > -5 ? 'Lean R' : presMargin > -10 ? 'Likely R' : 'Safe R'} (${presMargin >= 0 ? 'Dem' : 'GOP'} Lean)`}</b>
              <span>${game.phase === 'complete' ? parties.map((p) => `${safe(p.name.split(' ')[0])} ${Math.round(support[p.id])}%`).join(' · ') : 'Qualitative Forecaster Outlook (Cook & Sallow)'}</span>
            </div>
          </div>

          ${window.GovernmentUI.dossier(game, activeState.id)}
          <!-- [v1.2.5] State Demographics & Non-Voting Populations Breakdown -->
          ${(() => {
            const vmSt = Array.isArray(game?.voterModel?.states)
              ? game.voterModel.states.find((s) => s && (s.stateId === activeState.id || s.id === activeState.id))
              : null;
            const nv = (window.PartyChairEngine?.getStateNonVotingPopulations ? window.PartyChairEngine.getStateNonVotingPopulations(game, activeState.id) : null)
              || vmSt?.nonVotingPopulations
              || game?.nonVotingPopulations?.[activeState.id]
              || null;
            if (!nv) return '';
            const regVoters = Math.max(0, Math.round(Number(vmSt?.representedVoters || 0)));
            const minors = Math.max(0, Math.round(Number(nv.minors || 0)));
            const nonCitizens = Math.max(0, Math.round(Number(nv.nonCitizens || 0)));
            const nonVoters = Math.max(0, Math.round(Number(nv.nonVoters || 0)));
            const totalPop = regVoters + nonVoters + minors + nonCitizens;
            const annualInflow = Math.round((minors + nonCitizens) * Number(game?.nonVotingPolicyConfig?.annualNonVoterConversionRate ?? 0.10));
            const isDepleted = nonVoters <= 0;
            const policy = game.government?.policy?.[activeState.id];
            return `
          <div class="v125-state-demographics-card" style="margin:14px 0;padding:12px 16px;background:rgba(15,23,42,0.55);border:1px solid ${isDepleted ? 'rgba(248,113,113,0.45)' : 'rgba(134,239,172,0.28)'};border-radius:8px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
              <span style="font-size:11px;font-weight:700;letter-spacing:0.05em;color:#86efac;text-transform:uppercase">State Demographics &amp; Non-Voting Populations</span>
              <span style="font-size:11.5px;color:var(--text-muted)">Est. Total Pop: <b>${totalPop.toLocaleString()}</b> · Annual Non-Voter Inflow: <b>+${annualInflow.toLocaleString()}/yr</b></span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px">
              <div style="background:rgba(255,255,255,0.03);padding:8px 10px;border-radius:6px">
                <small style="display:block;color:var(--text-muted);font-size:11px">Registered Voters</small>
                <b style="font-size:15px">${regVoters.toLocaleString()}</b>
              </div>
              <div style="background:rgba(255,255,255,0.03);padding:8px 10px;border-radius:6px;border:1px solid ${isDepleted ? 'rgba(248,113,113,0.45)' : 'rgba(134,239,172,0.25)'}">
                <small style="display:block;color:${isDepleted ? '#f87171' : '#86efac'};font-size:11px">Non-Voters (Recruitable)</small>
                <b style="font-size:15px;color:${isDepleted ? '#f87171' : '#86efac'}">${isDepleted ? '0 (Depleted)' : nonVoters.toLocaleString()}</b>
              </div>
              <div style="background:rgba(255,255,255,0.03);padding:8px 10px;border-radius:6px">
                <small style="display:block;color:#93c5fd;font-size:11px">Minors (&lt; 18)</small>
                <b style="font-size:15px;color:#93c5fd">${minors.toLocaleString()}</b>
              </div>
              <div style="background:rgba(255,255,255,0.03);padding:8px 10px;border-radius:6px">
                <small style="display:block;color:#fcd34d;font-size:11px">Non-Citizens</small>
                <b style="font-size:15px;color:#fcd34d">${nonCitizens.toLocaleString()}</b>
              </div>
            </div>
            ${policy && (policy.birthRate || policy.turnout) ? `<small>Law effects · Annual growth in minors ${(policy.birthRate * 100).toFixed(1)}% · Turnout ${Number(policy.turnout).toFixed(1)} points</small>` : ''}
            ${isDepleted ? '<div style="margin-top:8px;font-size:12px;color:#f87171">⚠ Recruitable Non-Voters pool is depleted — brand-new voter creation is capped at 0 in this state until the next annual replenishment.</div>' : ''}
          </div>`;
          })()}

          <!-- Field Director Qualitative Dispatch -->
          <div class="vibe-dispatch-card" style="margin:16px 0;padding:12px 16px;background:rgba(255,255,255,0.03);border-left:3px solid var(--gold);border-radius:6px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-size:11px;font-weight:700;letter-spacing:0.05em;color:var(--gold);text-transform:uppercase">Field Director Qualitative Dispatch</span>
              <span style="font-size:11.5px;color:var(--text-muted)">${safe(activeState.name)} State Organization</span>
            </div>
            <p style="font-size:13px;line-height:1.55;margin:0;color:var(--text)">
              ${getFieldDirectorDispatch(activeState, game)}
            </p>
          </div>

          <!-- Proposal 4: 50-State Political Geography & Bellwether Counties -->
          ${(() => {
            const geoProfile = window.PartyChairData?.getStatePoliticalGeography ? window.PartyChairData.getStatePoliticalGeography(activeState.id) : null;
            if (!geoProfile) return '';
            return `
              <div class="v18-political-geography-card">
                <div class="v18-geo-header">
                  <span class="v18-geo-title">State Political Geography & Bellwether Counties</span>
                  <span class="v18-geo-coalitions">${safe(geoProfile.coalitions || '')}</span>
                </div>
                <p class="v18-geo-terrain">${safe(geoProfile.terrain || '')}</p>
                <div class="v18-bellwether-grid">
                  ${(geoProfile.bellwethers || []).map((b) => `
                    <div class="v18-bellwether-item">
                      <div class="v18-bellwether-name"><b>${safe(b.name)}</b> <span class="v18-bellwether-seat">${safe(b.seat ? `(${b.seat})` : '')}</span></div>
                      <div class="v18-bellwether-profile">${safe(b.profile || '')}</div>
                    </div>
                  `).join('')}
                </div>
              </div>`;
          })()}

          <div class="v07-roster-section">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
              <h3 style="margin:0">Sitting U.S. Senators & Governor (${filteredSenators.length + filteredGovernor.length})</h3>
              <div class="v13-bench-filters">
                <button type="button" class="button button-small ${sittingMembersFilter === 'all' ? 'button-gold' : ''}" data-bench-filter="all">All</button>
                <button type="button" class="button button-small ${sittingMembersFilter === 'rising-stars' ? 'button-gold' : ''}" data-bench-filter="rising-stars">Rising Stars</button>
                <button type="button" class="button button-small ${sittingMembersFilter === 'higher-office' ? 'button-gold' : ''}" data-bench-filter="higher-office">Higher Office ▲</button>
                <button type="button" class="button button-small ${sittingMembersFilter === 'party-elders' ? 'button-gold' : ''}" data-bench-filter="party-elders">Party Elders</button>
              </div>
            </div>
            <div class="v07-dossier-list">${[...filteredSenators, ...filteredGovernor].map(renderRosterMember).join('') || '<p class="quiet-note">No statewide records match this filter.</p>'}</div>
          </div>

          <div class="v07-roster-section">
            <h3 style="margin-top:14px">U.S. House Delegation (${filteredHouse.length} District${filteredHouse.length === 1 ? '' : 's'})</h3>
            <div class="v07-dossier-list v07-house-scroll">${filteredHouse.map(renderRosterMember).join('') || '<p class="quiet-note">No district records match this filter.</p>'}</div>
          </div>

          ${recruitPreview ? `<div class="v07-roster-section">
            <h3>${game?.year || 2028} State Recruit Prospect (${safe(sampleRaceId)})</h3>
            <div class="v07-recruit-preview">
              <div><b>${safe(recruitPreview.name)}</b> ${memberMetricsBadgesMarkup(recruitPreview, `<span class="v07-quality-badge">Avg Quality ${recruitPreview.quality}/10</span>`)}</div>
              <button type="button" class="button button-small" data-open-primary="${sampleRaceId}">View in Primary Endorsements →</button>
            </div>
          </div>` : ''}

          ${localChapterList.length ? `<details class="chapter-directory" style="margin-top:12px"><summary>Local Chapters & Youth Chapters in ${safe(activeState.name)} (${localChapterList.length})</summary><div class="v07-local-tags">${localChapterList.map((c) => `<span>${safe(c.name)} (${c.partyId === 'people' ? 'D' : 'R'})</span>`).join('')}</div></details>` : ''}
        </div>
      </div>
      `}
    </section>`;
}

/* ==========================================================================
   TAB 4: PARTY INFORMATION — STANDING, TRUST, NATIONAL ENVIRONMENT & FORECASTERS
   ========================================================================== */
function jointVictoryCompactsMarkup(game) {
  let compacts = [];
  if (Array.isArray(game.jointVictoryCompacts) && game.jointVictoryCompacts.length) {
    compacts = game.jointVictoryCompacts;
  } else if (Array.isArray(game.compacts) && game.compacts.length) {
    compacts = game.compacts;
  } else {
    // Populate baseline default compacts from Donor Class Blocs / Steering Committees
    const darkBlocs = (window.PartyChairEngine?.getDarkMoneyCatalog ? window.PartyChairEngine.getDarkMoneyCatalog() : (window.PartyChairData?.DARK_MONEY_BLOCS || []));
    const activeIds = new Set(game?.darkMoneyBlocs?.activeBlocs || []);
    const fromBlocs = darkBlocs
      .filter((b) => activeIds.has(b.id))
      .map((b) => ({
        id: `compact-${b.id}`,
        pacName: b.name,
        term: `${game?.year || 2028} Cycle · ${b.sector || 'Coalition'} Reserve`,
        reserve: `$${Number(b.infusion || 6.0).toFixed(1)}M`,
        status: 'pending',
      }));
    if (fromBlocs.length) {
      compacts = fromBlocs;
    } else {
      compacts = [
        {
          id: 'compact-workers-first',
          pacName: 'Workers First Action Fund',
          term: '2028 Cycle · Rust Belt Media Reserve',
          reserve: '$6.0M',
          status: 'pending',
        },
        {
          id: 'compact-civic-future',
          pacName: 'Civic Future Steering Committee',
          term: '2028 Cycle · Independent Voter Outreach',
          reserve: '$4.5M',
          status: 'honored',
        },
      ];
      game.jointVictoryCompacts = compacts;
    }
  }

  return `
    <section class="panel section-panel v13-compacts-card">
      <div class="v13-compacts-header">
        <div>
          <div class="eyebrow">Strategic Donor Steering &amp; Reserves</div>
          <h3>Active Joint Victory Compacts</h3>
        </div>
        <span class="turnout-chip">${compacts.length} Active Agreement${compacts.length === 1 ? '' : 's'}</span>
      </div>
      <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 12px;line-height:1.4">
        Formal joint fundraising and issue ad steering pacts negotiated between party leadership and aligned independent expenditure committees. Honoring agreed terms preserves donor goodwill; violating compact terms triggers capital strikes.
      </p>
      <div class="v13-compacts-list">
        ${compacts.map((c) => {
          const statusCls = (c.status || 'pending').toLowerCase();
          const statusLabel = statusCls === 'honored' ? 'Honored' : statusCls === 'violated' ? 'Violated' : 'Pending';
          return `
            <div class="v13-compact-row">
              <div class="v13-compact-info">
                <span class="v13-compact-name">${safe(c.pacName || c.name || 'Joint Steering Partner')}</span>
                <span class="v13-compact-term">${safe(c.term || `${game?.year || 2028} Cycle Agreement`)}</span>
              </div>
              <div class="v13-compact-meta">
                <span class="v13-compact-reserve">${safe(c.reserve || c.reserveAmount || '$0.0M')}</span>
                <span class="v13-compact-status ${statusCls}">${statusLabel}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}


const CABINET_AND_OPPOSITION_ROLES = [
  // Governing Administration Cabinet (4 Roles) - REQ-110
  { id: 'cabinet_state', label: 'Secretary of State', category: 'institutional', requiresPresidency: true, multiplier: 1.5, passiveDesc: '+3.0 Foreign policy authority, international alliance credibility, and national stature.' },
  { id: 'cabinet_treasury', label: 'Secretary of the Treasury', category: 'institutional', requiresPresidency: true, multiplier: 1.5, passiveDesc: '+$6M annual party fundraising yield and +2.0 economic policy credibility.' },
  { id: 'cabinet_ag', label: 'Attorney General', category: 'institutional', requiresPresidency: true, multiplier: 1.5, passiveDesc: '+2.5 Rule-of-law standing, civil rights protection, and anti-corruption deterrence.' },
  { id: 'cabinet_defense', label: 'Secretary of Defense', category: 'institutional', requiresPresidency: true, multiplier: 1.5, passiveDesc: '+3.0 Defense posture confidence and veteran/military community appeal.' },
  // Out-Party Chamber Opposition Leaders (3 Roles) - REQ-110
  { id: 'opposition_house', label: 'House Opposition Leader', category: 'institutional', requiredOffice: 'house', requiresOpposition: true, multiplier: 1.0, passiveDesc: 'High-visibility House counterweight to White House (+2.0 national media spotlight, +1.5% turnout mobilization across House districts).' },
  { id: 'opposition_senate', label: 'Senate Opposition Leader', category: 'institutional', requiredOffice: 'senate', requiresOpposition: true, multiplier: 1.0, passiveDesc: 'High-visibility Senate counterweight to White House (+2.0 national media spotlight, +1.5% turnout mobilization across Senate states).' },
  { id: 'opposition_gov', label: 'Gubernatorial Opposition Leader', category: 'institutional', requiredOffice: 'governor', requiresOpposition: true, multiplier: 1.0, passiveDesc: 'High-visibility Governors counterweight to White House (+2.0 national media spotlight, +1.5% turnout mobilization across gubernatorial battlegrounds).' },
];

// [v0.18.9 STAGE 3 + v0.18.9.1 HOTFIX] Step 1 of Recruitment / Organizing Phase: Party Leaders + Rules & Bylaws Committee
function step1LeadershipAndBylawsMarkup() {
  const identity = playerIdentity();
  const isMajor = window.PartyChairEngine.isMajorParty
    ? window.PartyChairEngine.isMajorParty(game, 'player')
    : (V07 ? V07.isMajorParty(game, 'player') : ['people', 'heritage'].includes(identity));
  const baseRoleDefs = (V07?.LEADERSHIP_ROLES_SCHEMA || window.PartyChairData.LEADERSHIP_ROLES || [])
    .filter((r) => r && r.category !== 'faction');
  const dynamicCaucusFactionRoles = V07?.getDynamicCaucusAndFactionRoles
    ? V07.getDynamicCaucusAndFactionRoles(game, identity)
    : [];
  const allRoleDefs = [...baseRoleDefs, ...dynamicCaucusFactionRoles];
  CABINET_AND_OPPOSITION_ROLES.forEach((ar) => {
    if (!allRoleDefs.some((r) => r.id === ar.id || (ar.label && (r.label === ar.label || r.title === ar.label)))) allRoleDefs.push(ar);
  });

  const governingParty = game?.governingParty || game?.lastElection?.presidentialWinner || 'people';
  const holdsPresidency = governingParty === identity;
  const partySitting = (game.sittingMembers || []).filter((m) => m.party === identity);
  const benchMembers = [...(game.roster || []), ...MEMBERS.filter((m) => m.party === identity).map((m) => m.id)]
    .map((id) => memberById(id))
    .filter((m) => m && (m.party === identity || !m.party));
  const senators = partySitting.filter((m) => m.office === 'senate').sort((a, b) => (b.fame || 0) - (a.fame || 0));
  const reps = partySitting.filter((m) => m.office === 'house').sort((a, b) => (b.fame || 0) - (a.fame || 0));
  const govs = partySitting.filter((m) => m.office === 'governor').sort((a, b) => (b.fame || 0) - (a.fame || 0));
  const standoutLegs = (game.stateLegStandouts?.[identity] || []).map((s) => ({
    ...s,
    displayTitle: `[State Leg · ${s.state || s.stateId}]`,
  }));
  const federalGovernorCount = partySitting.filter((m) => ['senate', 'house', 'governor', 'president'].includes(m.office)).length;
  const stateLegAdditions = (federalGovernorCount < 3) ? standoutLegs : [];
  const dedupedAll = [...partySitting, ...benchMembers, ...stateLegAdditions]
    .filter((v, idx, arr) => v && arr.findIndex((x) => x && x.id === v.id) === idx)
    .sort((a, b) => (b.fame || 0) - (a.fame || 0) || (b.quality || 0) - (a.quality || 0));

  const assignedMap = game.leadershipRoles?.player || game.player?.leadershipRoles || {};
  const accessibleRoles = allRoleDefs.filter((role) => {
    if ((role.category === 'faction' || role.category === 'caucus') && role.partyId && role.partyId !== identity) return false;
    if (role.requiresPresidency) return holdsPresidency;
    if (role.requiresOpposition) {
      if (holdsPresidency) return false;
      const count = partySitting.filter((m) => m.office === role.requiredOffice).length;
      const rivalCount = (game.sittingMembers || []).filter((m) => m.office === role.requiredOffice && m.party !== identity && m.party !== governingParty).length;
      return count > 0 && count >= rivalCount;
    }
    if (V07?.isRoleUnlockedForParty) {
      return V07.isRoleUnlockedForParty(game, identity, role);
    }
    return true;
  });

  const filteredRoles = roleCategoryFilter === 'all'
    ? accessibleRoles
    : accessibleRoles.filter((r) => (roleCategoryFilter === 'institutional' ? r.category === 'institutional' : r.category !== 'institutional'));

  const rolesHtml = filteredRoles.map((role) => {
    const currentId = assignedMap[role.id];
    let holder = currentId ? (dedupedAll.find((m) => m.id === currentId || m.name === currentId) || memberById(currentId)) : null;
    if (!holder && role.category === 'caucus' && role.representativeName) {
      const cleanRep = String(role.representativeName).replace(/^(Rep\.|Sen\.|Gov\.)\s+/i, '').trim().toLowerCase();
      holder = dedupedAll.find((m) => m.name && m.name.toLowerCase() === cleanRep) || null;
    }

    let pool = dedupedAll;
    if (role.requiredOffice === 'senate') pool = senators;
    else if (role.requiredOffice === 'house') pool = reps;
    else if (role.requiredOffice === 'governor') pool = govs;
    else if (role.id === 'stateLegCaucusChair') {
      pool = [...partySitting.filter((m) => m.office === 'stateLeg'), ...(game.stateLegStandouts?.[identity] || [])];
    } else if (role.id === 'president' || role.id === 'vicePresident' || role.id?.startsWith('cabinet_')) {
      pool = [...govs, ...senators, ...dedupedAll];
    } else if (role.category === 'caucus' && Array.isArray(role.memberFactionIds) && role.memberFactionIds.length) {
      const fSet = new Set(role.memberFactionIds);
      const matched = dedupedAll.filter((m) => fSet.has(m.factionId) || fSet.has(m.faction));
      pool = matched.length ? matched : dedupedAll;
    } else if (role.category === 'faction' && (role.factionId || role.factionName)) {
      const fId = role.factionId || role.id.replace(/^faction_/, '');
      const fName = role.factionName || role.label;
      const matched = dedupedAll.filter((m) => m.factionId === fId || m.faction === fId || m.faction === fName || m.wing === fName);
      pool = matched.length ? matched : dedupedAll;
    }

    const roleCategoryLabel = role.category === 'institutional'
      ? 'Category A · Institutional'
      : role.category === 'caucus'
        ? 'Category B · Caucus Leader'
        : role.category === 'faction'
          ? 'Category B · Major Faction (5M+)'
          : 'Category B · Party Leadership';
    const roleDisplayTitle = role.getLabel
      ? role.getLabel(partySitting.filter((m) => m.office === (role.requiredOffice || 'house')).length >= 218 || isMajor)
      : (role.label || role.title);

    return `<article class="v07-role-card ${holder ? 'filled' : 'vacant'}">
      <div class="v07-role-top">
        <div>
          <span class="eyebrow">${roleCategoryLabel}</span>
          <b>${safe(roleDisplayTitle)}</b>
        </div>
        ${(role.multiplier || 1) >= 5 ? `<span class="v07-five-x-badge">5x IMPACT</span>` : role.isLocked ? `<span class="v07-mini-badge" style="background:var(--border);color:var(--gold)">Locked Office</span>` : role.allowOverlap ? `<span class="v07-mini-badge">Overlap Allowed</span>` : `<span class="v07-mini-badge">Officeholder</span>`}
      </div>
      ${role.passiveDesc || role.passiveLabel || role.passiveEffect ? `<p style="font-size:12px;color:var(--muted);margin:4px 0 6px">${safe(role.passiveDesc || role.passiveLabel || role.passiveEffect)}</p>` : ''}
      ${role.id === 'president' || role.id === 'vicePresident' || role.isLocked
        ? `<div class="v07-role-assign" style="padding:4px 0">
            <span class="v07-rating-chip" style="background:rgba(255,255,255,0.06);border:1px solid var(--border);color:var(--text);font-weight:600">${safe(holder ? holder.name : (role.representativeName || 'Elected Office'))}</span>
          </div>`
        : `<div class="v07-role-assign">
            <select data-assign-role="${role.id}" aria-label="Assign ${safe(roleDisplayTitle)}">
              <option value="">— ${role.category === 'caucus' && role.representativeName && !holder ? `${safe(role.representativeName)} (Default Rep)` : 'Vacant'} —</option>
              ${pool.map((c) => `<option value="${c.id}" ${holder && (holder.id === c.id || holder.name === c.name) ? 'selected' : ''}>${safe(c.name)}${safe(formatPoliticianRoleTag(c, game))} · Fame ${Math.round(c.fame || 40)} · Q${c.quality || 6}</option>`).join('')}
            </select>
          </div>`}
    </article>`;
  }).join('');

  return `
    <div class="v07-forecast-layout">
      <section class="panel section-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">Step 1 · Choose Party Leaders</div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <h2 style="margin:0">Party Leadership Hierarchy</h2>
              ${institutionalStatusBadgeMarkup(game)}
              ${partyDoctrineBadgeMarkup(game)}
            </div>
          </div>
          <div class="v07-filter-tabs">
            <button type="button" data-role-filter="all" class="${roleCategoryFilter === 'all' ? 'selected' : ''}">All (${accessibleRoles.length})</button>
            <button type="button" data-role-filter="institutional" class="${roleCategoryFilter === 'institutional' ? 'selected' : ''}">Institutional</button>
            <button type="button" data-role-filter="party" class="${roleCategoryFilter === 'party' ? 'selected' : ''}">Party &amp; Factions</button>
          </div>
        </div>
        <div class="v07-role-grid">${rolesHtml}</div>
      </section>

      <!-- Rules & Bylaws Committee directly below Party Leaders -->
      ${window.CoalitionPoliticsSystem ? window.CoalitionPoliticsSystem.renderPrimaryRulesPanel(game) : '<section class="panel section-panel"><div class="eyebrow">Rules &amp; Bylaws Committee</div><h3>Primary Calendar &amp; Party Rules</h3><p style="font-size:13px;color:var(--muted)">Rules &amp; Bylaws module active when Coalition Politics system is loaded.</p></section>'}

      <!-- Relocated 0-Action Step 1 Operations -->
      ${(() => {
        const step1Disabled = game.phase === 'complete' ? 'disabled' : '';
        const appointedLeaderIds = Object.values(game.leadershipRoles?.player || game.player?.leadershipRoles || {}).filter(Boolean);
        const partyLeaderPool = appointedLeaderIds
          .map((id) => memberById(id))
          .filter((m) => m && (m.party === identity || (identity === 'player' && (!m.party || m.party === 'player'))));
        const stateLegStandoutsPool = [
          ...(game.stateLegStandouts?.[identity] || []),
          ...(identity === 'player' ? (game.stateLegStandouts?.player || []) : []),
          ...(game.sittingMembers || []).filter((m) => m && !m.vacant && (m.party === identity || (identity === 'player' && m.party === 'player')) && ['stateleg', 'state_leg', 'state-leg', 'statehouse', 'statesenate'].includes(String(m.office || '').toLowerCase())),
        ].filter(Boolean);
        const keynoteSeen = new Set();
        const keynotePool = [];
        [...partyLeaderPool, ...stateLegStandoutsPool].forEach((m) => {
          if (!m || !m.id || keynoteSeen.has(m.id)) return;
          keynoteSeen.add(m.id);
          keynotePool.push(m);
        });
        const currentKeynote = game.keynoteSpeakerId
          ? (memberById(game.keynoteSpeakerId) || keynotePool.find((m) => m.id === game.keynoteSpeakerId) || null)
          : null;
        const maxChapters = window.PartyChairEngine?.MAX_STATE_CHAPTERS || 25;
        const firstOpenChapterState = STATES.find((s) => stateChaptersFor(s.id) < maxChapters)?.id || mapState;
        const rawChapterSel = actionStateSelections['chapter-state'];
        const selectedChapterState = rawChapterSel || (stateChaptersFor(mapState) >= maxChapters ? firstOpenChapterState : mapState);
        const stateChapterOptions = STATES.map((s) => `<option value="${s.id}" ${s.id === selectedChapterState ? 'selected' : ''}>${s.id} · ${safe(s.name)} (${stateChaptersFor(s.id)} chapters)</option>`).join('');
        const chCost = 1;
        const costBadge = chCost === 0 ? 'Free ($0M)' : `$${chCost}M`;
        const selChapCount = stateChaptersFor(selectedChapterState);
        const chapterMaxed = selChapCount >= maxChapters;
        const chapDisabledAttr = (step1Disabled || game.treasury < chCost || chapterMaxed) ? 'disabled' : '';
        const chapTitleAttr = chapterMaxed ? `title="Max Chapters Reached (${selChapCount}/${maxChapters})"` : '';
        const bMod = window.BallotAccess;
        const trifectaStates = bMod ? bMod.getEligibleTrifectaStates(game, identity) : [];
        const votingBills = window.PartyChairData?.STATE_VOTING_LAW_BILLS || [
          { id: 'strict-photo-id', name: 'Strict Photo Voter ID & Signature Match Mandate' },
          { id: 'universal-vote-by-mail', name: 'Universal Vote-by-Mail & Automatic Registration' },
          { id: 'early-voting-expansion', name: 'Early Voting Window & Drop-Box Expansion' },
        ];
        return `
      <section class="panel action-panel">
        <div class="action-grid">
          <!-- 1. National Convention Keynote Speaker -->
          <div class="action-card v07-keynote-card">
            <div class="action-head"><i>★</i><b>National Convention Keynote Speaker</b><span>Free · 1x Cycle</span></div>
            <p>${(() => {
              const knTier = Math.max(0, Math.round(Number(window.PartyChairEngine?.getPartyInstitutionalTier ? window.PartyChairEngine.getPartyInstitutionalTier(game, 'player') : (game.partyTiers?.[playerIdentity()] ?? 1))));
              const knFameGain = knTier * knTier;
              const fameBit = knFameGain > 0 ? `+${knFameGain} Fame (Tier ${knTier}²), ` : '';
              return currentKeynote
                ? `Keynote Delivered by <b>${safe(currentKeynote.name)}</b> (${fameBit}+8 faction confidence, +2.0 turnout in ${(game.keynoteRegions || []).join(', ')}).`
                : `Select 1 appointed Party Leader for ${fameBit}+8 faction confidence, and +2.0 turnout across their home overlapping region.`;
            })()}</p>
            <div class="inline-controls">
              ${keynotePool.length ? `
                <select id="keynote-speaker-2" data-dup-id="keynote-speaker">
                  ${keynotePool.map((m) => `<option value="${m.id}" ${game.keynoteSpeakerId === m.id ? 'selected' : ''}>${safe(m.name)}${safe(formatPoliticianRoleTag(m, game))} · Fame ${Math.round(m.fame || 40)} · ${safe(m.stateId || m.state || m.region || 'US')}</option>`).join('')}
                </select>
                <button type="button" class="button button-small button-gold" id="select-keynote-3" data-dup-id="select-keynote" ${game.phase === 'complete' || currentKeynote ? 'disabled' : ''}>${currentKeynote ? 'Selected ✓' : 'Name Keynote'}</button>
              ` : `
                <select id="keynote-speaker-4" data-dup-id="keynote-speaker" disabled>
                  <option>[ Appoint Party Leaders in Leadership Menu to Select Keynote ]</option>
                </select>
                <button type="button" class="button button-small button-gold" id="select-keynote-5" data-dup-id="select-keynote" disabled>Name Keynote</button>
              `}
            </div>
          </div>

          <!-- 2. Sponsor Ballot Initiative -->
          ${window.RedistrictingBallotSystem?.renderBallotInitiativeActionCard ? window.RedistrictingBallotSystem.renderBallotInitiativeActionCard(game, { disabled: game.phase === 'complete', selectedState: getSelectedActionState('ballot-init-state', mapState) }) : ''}

          <!-- 3. Enact State Trifecta Voting Reform -->
          ${(() => {
            const triReformPpCost = window.PartyChairEngine?.RECRUITMENT_PP_COSTS?.enactVotingTrifectaReform ?? 10;
            const canAffordTriReformPp = window.PartyChairEngine?.canAffordPoliticalPower
              ? window.PartyChairEngine.canAffordPoliticalPower(game, triReformPpCost)
              : (Number(game.politicalPower ?? 50) >= triReformPpCost);
            return `
          <div class="action-card v07-trifecta-card">
            <div class="action-head"><i>🏛</i><b>Enact State Trifecta Voting Reform</b><span>${triReformPpCost} PP · $0M</span></div>
            <p>Leverage unified state control (Governor + House + Senate) or a 2/3 supermajority in both chambers (or Nebraska's unicameral legislature) to enact structural voting and election administration laws.</p>
            ${trifectaStates.length ? `
            <div class="inline-controls" style="flex-direction:column;align-items:stretch;gap:6px">
              <div style="display:flex;gap:6px">
                <select id="voting-law-state" style="flex:1">
                  ${trifectaStates.map((s) => {
                    const isTri = bMod?.hasPartyStateTrifecta ? bMod.hasPartyStateTrifecta(game, s.id, identity) : true;
                    return `<option value="${s.id}" ${s.id === getSelectedActionState('voting-law-state', trifectaStates[0]?.id) ? 'selected' : ''}>${s.id} · ${safe(s.name)} (${isTri ? 'Trifecta' : '2/3 Supermajority'})</option>`;
                  }).join('')}
                </select>
                <select id="voting-law-bill" style="flex:1.5">
                  ${votingBills.map((b) => `<option value="${b.id}">${safe(b.name || b.shortName)}</option>`).join('')}
                </select>
              </div>
              <button type="button" class="button button-small" style="border-color:#c084fc;color:#e9d5ff" data-action="enact-state-voting-law" ${step1Disabled || !canAffordTriReformPp ? 'disabled' : ''}>Enact Voting Reform (${triReformPpCost} PP)</button>
            </div>
            ` : `
            <small class="v07-warn-note">Requires a unified state trifecta (Governor + both chambers) or a 2/3 majority in both legislative chambers (or Nebraska's unicameral legislature).</small>
            `}
          </div>`;
          })()}

          <!-- 4. Open a State Chapter (50 States) -->
          <div class="action-card">
            <div class="action-head"><i>✳</i><b>Open a State Chapter (50 States)</b><span>${costBadge}</span></div>
            <p>Costs $1M to set up. Each chapter grants <b>+$100K/cycle</b> treasury and <b>+500 voters/cycle</b> in its state (applied when moving to Off-Cycle Elections).${chapterMaxed ? ` <strong class="neg">Max Chapters Reached (${maxChapters}/${maxChapters})</strong>` : ''}</p>
            <div class="inline-controls">
              <select id="chapter-state">${stateChapterOptions}</select>
              <button type="button" class="button button-small v09-btn-chapter-75" data-action="chapter" ${chapDisabledAttr} ${chapTitleAttr}>${chapterMaxed ? `Max (${maxChapters}/${maxChapters})` : 'Open State Chapter'}</button>
            </div>
          </div>
        </div>
      </section>`;
      })()}
    </div>
  `;
}

function partyInfoTabMarkup() {
  const identity = playerIdentity();
  const isMajor = window.PartyChairEngine.isMajorParty
    ? window.PartyChairEngine.isMajorParty(game, 'player')
    : (V07 ? V07.isMajorParty(game, 'player') : ['people', 'heritage'].includes(identity));

  const baseRoleDefs = V07?.LEADERSHIP_ROLES_SCHEMA || window.PartyChairData.LEADERSHIP_ROLES || [];
  const allRoleDefs = [...baseRoleDefs];
  CABINET_AND_OPPOSITION_ROLES.forEach((ar) => {
    if (!allRoleDefs.some((r) => r.id === ar.id || (ar.label && (r.label === ar.label || r.title === ar.label)))) allRoleDefs.push(ar);
  });

  const governingParty = game?.governingParty || game?.lastElection?.presidentialWinner || 'people';
  const holdsPresidency = governingParty === identity;

  // Build eligible candidate pools per office (REQ-127: No candidate truncation caps, all members included)
  const partySitting = (game.sittingMembers || []).filter((m) => m.party === identity);
  const benchMembers = [...(game.roster || []), ...MEMBERS.filter((m) => m.party === identity).map((m) => m.id)]
    .map((id) => memberById(id))
    .filter((m) => m && (m.party === identity || !m.party));
  const senators = partySitting.filter((m) => m.office === 'senate').sort((a, b) => (b.fame || 0) - (a.fame || 0));
  const reps = partySitting.filter((m) => m.office === 'house').sort((a, b) => (b.fame || 0) - (a.fame || 0));
  const govs = partySitting.filter((m) => m.office === 'governor').sort((a, b) => (b.fame || 0) - (a.fame || 0));
  const standoutLegs = (game.stateLegStandouts?.[identity] || []).map((s) => ({
    ...s,
    displayTitle: `[State Leg · ${s.state || s.stateId}]`
  }));
  const federalGovernorCount = partySitting.filter((m) => ['senate', 'house', 'governor', 'president'].includes(m.office)).length;
  const stateLegAdditions = (federalGovernorCount < 3) ? standoutLegs : [];
  const allPartyMembers = [...partySitting, ...benchMembers, ...stateLegAdditions]
    .filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx)
    .sort((a, b) => (b.fame || 0) - (a.fame || 0) || (b.quality || 0) - (a.quality || 0));

  function isRoleAccessible(role) {
    if (role.category === 'faction' && role.partyId && role.partyId !== identity) return false;
    if (role.requiresPresidency) return holdsPresidency;
    if (role.requiresOpposition) {
      if (holdsPresidency) return false;
      const count = partySitting.filter((m) => m.office === role.requiredOffice).length;
      const rivalCount = (game.sittingMembers || []).filter((m) => m.office === role.requiredOffice && m.party !== identity && m.party !== governingParty).length;
      return count > 0 && count >= rivalCount;
    }
    if (V07?.isRoleUnlockedForParty) {
      return V07.isRoleUnlockedForParty(game, identity, role);
    }
    return true;
  }

  // REQ-109: Inaccessible roles hidden completely from hierarchy view
  const accessibleRoles = allRoleDefs.filter(isRoleAccessible);
  const filteredRoles = roleCategoryFilter === 'all'
    ? accessibleRoles
    : accessibleRoles.filter((r) => r.category === roleCategoryFilter || (roleCategoryFilter === 'party' && r.category === 'faction'));

  const currentRoles = game.leadershipRoles?.player || game.player?.leadershipRoles || {};
  const appointedIds = new Set(Object.values(currentRoles).filter(Boolean));
  const appointedNames = new Set([...appointedIds].map((id) => memberById(id)?.name).filter(Boolean));
  const snubbedHighFame = partySitting.filter((m) => (m.fame || 0) >= 75 && !appointedIds.has(m.id) && !appointedNames.has(m.name));

  const rolesMarkup = filteredRoles.map((role) => {
    const holderId = currentRoles[role.id];
    const holder = holderId ? memberById(holderId) : null;
    let pool = allPartyMembers;
    // REQ-127 & REQ-224: Chamber-Exclusive Scoping & Statehouse Farm Team
    if (role.requiredOffice === 'senate') pool = senators;
    else if (role.requiredOffice === 'house') pool = reps;
    else if (role.requiredOffice === 'governor') pool = govs;
    else if (role.id === 'stateLegCaucusChair') {
      pool = [...partySitting.filter((m) => m.office === 'stateLeg'), ...(game.stateLegStandouts?.[identity] || [])];
    }
    else if (role.id === 'president' || role.id === 'vicePresident' || role.id?.startsWith('cabinet_')) {
      pool = [...govs, ...senators, ...allPartyMembers];
    }

    // REQ-108: Faction Leader Candidate Dropdown Eligibility Filtering
    if (role.category === 'faction' && (role.factionId || role.factionName)) {
      const fId = role.factionId || role.id.replace('faction_', '');
      const fName = role.factionName || role.label;
      pool = pool.filter((m) =>
        m.factionId === fId ||
        m.faction === fId ||
        m.faction === fName ||
        m.wing === fName ||
        m.wing === fId
      );
    }

    return `<article class="v07-role-card ${holder ? 'filled' : 'vacant'}">
      <div class="v07-role-top">
        <div>
          <span class="eyebrow">${role.category === 'institutional' ? 'Category A · Institutional' : 'Category B · Party & Faction'}</span>
          <b>${safe(role.getLabel ? role.getLabel(partySitting.filter((m) => m.office === (role.requiredOffice || 'house')).length >= 218 || isMajor) : (role.label || role.title))}</b>
        </div>
        ${(role.multiplier || 1) >= 5 ? `<span class="v07-five-x-badge">5x IMPACT</span>` : role.isLocked ? `<span class="v07-mini-badge" style="background:var(--border);color:var(--gold)">Locked Office</span>` : role.allowOverlap ? `<span class="v07-mini-badge">Overlap Allowed</span>` : `<span class="v07-mini-badge">Officeholder</span>`}
      </div>
      <p>${safe(role.passiveDesc || role.passiveLabel || role.passiveEffect || '')}</p>
      ${holder ? `<div style="margin:4px 0">${politicianTraitsBadgesMarkup(holder)}</div>` : ''}
      ${role.id === 'president' || role.id === 'vicePresident' || role.isLocked
        ? `<div class="v07-role-assign" style="padding:4px 0">
            <span class="v07-rating-chip" style="background:rgba(255,255,255,0.06);border:1px solid var(--border);color:var(--text);font-weight:600">
              🔒 Locked: ${safe(holder ? holder.name : 'Governing Administration')}
            </span>
          </div>`
        : `<div class="v07-role-assign">
            <select data-assign-role="${role.id}" aria-label="Assign ${safe(role.label || role.title)}">
              <option value="">— Vacant —</option>
              ${holder && !pool.some((p) => p.id === holder.id) && (holder.party === identity || (identity === 'player' && (!holder.party || holder.party === 'player'))) ? `<option value="${holder.id}" selected>${safe(holder.name)} (Fame ${Math.round(holder.fame || 50)})</option>` : ''}
              ${pool.length === 0 ? '<option value="" disabled>— No Eligible Party Members Available —</option>' : ''}
              ${pool.map((c) => {
                const traits = getPoliticianTraits(c);
                const traitsLabel = traits.length ? ` [${traits.slice(0, 2).join(', ')}]` : '';
                return `<option value="${c.id}" ${holder && (holder.id === c.id || holder.name === c.name) ? 'selected' : ''}>${c.displayTitle ? safe(c.displayTitle) + ' ' : ''}${safe(c.name)}${traitsLabel} · Fame ${Math.round(c.fame || 40)} · Q${c.quality || 6}</option>`;
              }).join('')}
            </select>
          </div>`}
    </article>`;
  }).join('');

  // [v1.2.6] Static Party Metric — Legitimacy Panel
  const legData = window.PartyChairEngine?.computePartyLegitimacy
    ? window.PartyChairEngine.computePartyLegitimacy(game, 'player')
    : { legitimacy: Number(game?.legitimacy || 0), heldOfficeCount: 0, totalPeopleRepresented: 0, breakdown: {} };
  const legMap = game?.partyLegitimacy || {};
  const legTotal = Object.values(legMap).reduce((sum, points) => sum + points, 0);
  const legEntries = Object.entries(legMap).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0));
  const legitimacyPanelMarkup = `
    <section class="panel section-panel v126-legitimacy-panel" style="border-color:rgba(226,189,112,0.45)">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Institutional Standing · Static Party Metric</div>
          <h2>Legitimacy Points</h2>
          <b>Legitimacy Share (%) · ${window.GovernmentUI.share(window.PartyChairEngine.getGoverningTier(game).percent)}</b>
          ${game.baseTrustProtectedUntil >= game.year ? `<p>Supporter Trust protected through the ${game.baseTrustProtectedUntil} election.</p>` : ''}
        </div>
        <div style="text-align:right">
          <div style="font-size:26px;font-weight:800;color:var(--gold)">${Number(legData.legitimacy || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <small style="color:var(--text-muted)">1.00 per 100,000 represented (min 0.01 per office)</small>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-top:10px;font-size:12px">
        <div style="padding:8px 10px;border-radius:6px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.08)">
          <small style="display:block;color:var(--text-muted)">Offices &amp; Seats Held</small>
          <b>${Number(legData.heldOfficeCount || 0).toLocaleString()}</b>
        </div>
        <div style="padding:8px 10px;border-radius:6px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.08)">
          <small style="display:block;color:var(--text-muted)">Total Represented</small>
          <b>${Number(legData.totalPeopleRepresented || 0).toLocaleString()}</b>
        </div>
        <div style="padding:8px 10px;border-radius:6px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.08)">
          <small style="display:block;color:var(--text-muted)">Federal (Pres/Sen/House)</small>
          <b>${(((legData.breakdown?.presidency || 0) + (legData.breakdown?.senate || 0) + (legData.breakdown?.house || 0)) / 100000).toFixed(2)}</b>
        </div>
        <div style="padding:8px 10px;border-radius:6px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.08)">
          <small style="display:block;color:var(--text-muted)">State Exec &amp; Legislatures</small>
          <b>${(((legData.breakdown?.governors || 0) + (legData.breakdown?.statewideExec || 0) + (legData.breakdown?.stateHouse || 0) + (legData.breakdown?.stateSenate || 0)) / 100000).toFixed(2)}</b>
        </div>
      </div>
      ${legEntries.length > 1 ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;font-size:11.5px;color:var(--text-muted)">${legEntries.map(([pid, val]) => `<span style="padding:3px 8px;border-radius:999px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1)">${safe(templateForDisplay(pid))}: <b style="color:var(--text)">${Number(val || 0).toFixed(2)} points · ${window.GovernmentUI.share(legTotal ? val * 100 / legTotal : 0)}</b></span>`).join('')}</div>` : ''}
    </section>`;

  // [v0.18.9 STAGE 3] Leadership & Rules/Bylaws now live in Step 1; Party Platform now lives here in Party Information
  return `
    <div class="v07-forecast-layout">
      ${legitimacyPanelMarkup}
      ${step1IssuesMarkup()}
      ${/* [v0.18.4 MEDIA-SHOCKS] */ window.MediaShocksSystem ? window.MediaShocksSystem.renderMediaBalanceBar(game) : ''}
      ${window.CoalitionPoliticsSystem ? window.CoalitionPoliticsSystem.renderPatronageGridPanel(game) : ''}

      ${renderDonorBlocsDossierMarkup(game)}

      ${renderSeatAndControlHistoryPanel()}

      <div class="main-grid">
        <div class="left-column">
          <!-- Election History & Records -->
          <section class="panel section-panel">
            <div class="section-heading">
              <div>
                <div class="eyebrow">Unified Election History Timeline</div>
                <h2>Election History & Records</h2>
              </div>
            </div>
            ${electionHistoryMarkup()}
            <div style="margin-top:14px;border-top:1px solid var(--line);padding-top:10px">
              <details open>
                <summary style="cursor:pointer;color:var(--gold);font-size:13.5px;font-weight:600">Chair Organizing Diary Log</summary>
                <div class="diary-list" style="margin-top:8px">${diaryMarkup()}</div>
              </details>
            </div>
          </section>
        </div>

        <aside class="right-column">
          
          <section class="panel section-panel">
            <div class="eyebrow">Unified Platform Profile</div>
            <h2>Current Platform Summary</h2>
            <div class="platform-list">${platformMarkup()}</div>
          </section>
          <section class="panel section-panel">
            <div class="eyebrow">Legislative Session · ${game.year}</div>
            <h2>State Policy Bills</h2>
            <div class="legislation-list">${legislationMarkup()}</div>
          </section>
        </aside>
      </div>
    </div>`;
}

function factionsTabMarkup() {
  const identity = playerIdentity();
  const catalog = (game?.factions && game.factions.length) ? game.factions : (window.PartyChairData?.FACTIONS_CATALOG || []);
  const stateMatrix = window.PartyChairData?.FACTION_STATE_MATRIX || {};
  const designations = game?.factionDesignations || (window.PartyChairEngine?.evaluateFactionTiers ? window.PartyChairEngine.evaluateFactionTiers(game) : {});
  const happinessMap = game?.factionHappiness || game?.factionStandings || {};
  const confidenceMap = game?.factionConfidence || {};
  const voterTotals = game?.voterModel?.factions || window.PartyChairData?.FACTION_NATIONAL_TOTALS || {};

  // Player party factions & metrics
  const partyFactions = catalog.filter((f) => f.partyId === identity);
  const totalPartyVoters = partyFactions.reduce((sum, f) => sum + Number(voterTotals[f.id] ?? voterTotals[f.name] ?? f.targetVoters ?? 0), 0);
  const avgH = partyFactions.length
    ? partyFactions.reduce((sum, f) => sum + Number(happinessMap[f.id] ?? happinessMap[f.name] ?? 60), 0) / partyFactions.length
    : 60;
  const grassrootsMult = game?.grassrootsMultiplier ?? (window.PartyChairEngine?.computeGrassrootsMultiplier ? window.PartyChairEngine.computeGrassrootsMultiplier(game) : round(0.50 + (avgH / 100) * 0.70, 3));
  const leadingFaction = partyFactions.find((f) => (designations[f.id] || f.status) === 'leading') || partyFactions[0];
  const turnoutDragActive = avgH < 45;

  // Filtered factions list
  let displayedFactions = catalog;
  if (factionCategoryFilter === 'player') {
    displayedFactions = partyFactions;
  } else if (factionCategoryFilter === 'people') {
    displayedFactions = catalog.filter((f) => f.partyId === 'people');
  } else if (factionCategoryFilter === 'heritage') {
    displayedFactions = catalog.filter((f) => f.partyId === 'heritage');
  } else if (factionCategoryFilter === 'independent') {
    displayedFactions = catalog.filter((f) => f.partyId === 'independent' || f.id.startsWith('swg_'));
  } else if (factionCategoryFilter === 'minor') {
    displayedFactions = catalog.filter((f) => !['people', 'heritage', 'independent'].includes(f.partyId) && !f.id.startsWith('swg_'));
  }

  // REQ-284: Nationwide aggregation or active state for 50-State Faction Inspector
  const isNationwide = factionInspectorState === 'nationwide';
  const activeState = isNationwide ? null : (STATES.find((s) => s.id === factionInspectorState) || STATES[0]);
  const stateVmRecord = isNationwide
    ? null
    : (Array.isArray(game?.voterModel?.states)
      ? game.voterModel.states.find((s) => s && (s.stateId === activeState.id || s.id === activeState.id))
      : game?.voterModel?.states?.[activeState.id]);
  const stateFactions = isNationwide
    ? (game?.voterModel?.factions || window.PartyChairData?.FACTION_NATIONAL_TOTALS || {})
    : ((stateVmRecord?.factions && Object.keys(stateVmRecord.factions).length)
      ? stateVmRecord.factions
      : (stateMatrix[activeState.id] || {}));

  const seenStateFacKeys = new Set();
  const totalStateFactionVoters = catalog.reduce((sum, f) => {
    if (!f || seenStateFacKeys.has(f.id)) return sum;
    seenStateFacKeys.add(f.id);
    const val = isNationwide
      ? Number(stateFactions[f.id] ?? stateFactions[f.name] ?? f.targetVoters ?? 0)
      : Number(stateFactions[f.id] ?? stateFactions[f.name] ?? 0);
    return sum + (Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0);
  }, 0);
  const expectedInspectorVoters = isNationwide
    ? Number(game?.voterModel?.representedVoters || totalStateFactionVoters)
    : Number(stateVmRecord?.representedVoters || totalStateFactionVoters);
  const inspectorVariance = Math.abs(Math.round(totalStateFactionVoters - expectedInspectorVoters));
  const inspectorVariancePct = expectedInspectorVoters > 0
    ? ((inspectorVariance / expectedInspectorVoters) * 100).toFixed(3)
    : '0.000';

  // Active Coalition Compacts Widget Helper
  function activeCompactsWidgetMarkup() {
    const pacts = game?.activeCoalitionPacts || [];
    return `
      <section class="panel section-panel v15-compacts-widget" style="margin-top:14px">
        <div class="section-heading">
          <div>
            <div class="eyebrow" style="color:#38bdf8">Multi-Cycle Accords · Filtering Commitments</div>
            <h3>Active Coalition Compacts</h3>
          </div>
          <span class="v15-compacts-count">${pacts.length} Active Pact${pacts.length === 1 ? '' : 's'}</span>
        </div>
        ${pacts.length === 0 ? `<p class="quiet-note">No active multi-cycle coalition pacts.</p>` : `
          <div class="v15-compacts-grid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));gap:10px;margin-top:10px">
            ${pacts.map((pact) => `
              <article class="v15-compact-card panel" style="background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.25);padding:12px;border-radius:6px">
                <div class="v15-compact-head" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                  <b style="font-size:14px;color:#f1f5f9">${safe(pact.factionName)}</b>
                  <span class="v15-badge badge-blue">Cycle ${6 - (pact.cyclesRemaining || 5)} of 5 (${pact.cyclesRemaining || 5} left)</span>
                </div>
                <div class="v15-compact-metrics" style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
                  <span>Primary Candidate Filtering Quota:</span>
                  <b style="color:${pact.filtersAppliedThisCycle >= pact.targetFiltersPerCycle ? '#75c89a' : '#f59e0b'}">${pact.filtersAppliedThisCycle || 0} / ${pact.targetFiltersPerCycle || 1} Filtered</b>
                </div>
                <div class="meter"><i style="width:${Math.min(100, Math.round(((pact.filtersAppliedThisCycle || 0) / (pact.targetFiltersPerCycle || 1)) * 100))}%;--meter:#38bdf8"></i></div>
                <small style="color:var(--text-muted);font-size:11px;display:block;margin-top:6px">${pact.filtersAppliedThisCycle >= pact.targetFiltersPerCycle ? '✔ Cycle Quota Fulfilled' : '⚠ Primary filtering support required to avoid Betrayal Crisis'}</small>
              </article>
            `).join('')}
          </div>
        `}
      </section>
    `;
  }

  // Faction card generator helper
  function factionCardMarkup(f) {
    const tier = designations[f.id] || f.status || 'minor';
    const hVal = Math.round(Number(happinessMap[f.id] ?? happinessMap[f.name] ?? f.startingHappiness ?? 50));
    const cVal = Math.round(Number(confidenceMap[f.id] ?? confidenceMap[f.name] ?? 50));
    const natVoters = Number(voterTotals[f.id] ?? voterTotals[f.name] ?? f.targetVoters ?? 0);
    const partyName = f.partyId === 'people' ? 'Democratic' : f.partyId === 'heritage' ? 'Republican' : f.partyId === 'independent' ? 'Independent / Swing' : f.partyId === 'liberty' ? 'Libertarian' : f.partyId === 'green' ? 'Green' : f.partyId === 'constitution' ? 'Constitution' : f.partyId === 'socialist' ? 'Socialist' : (f.partyId === 'none' ? 'Unaffiliated' : 'Other');

    const tierBadgeClass = tier === 'leading' ? 'badge-gold' : tier === 'major' ? 'badge-blue' : tier === 'minor' ? 'badge-purple' : 'badge-dim';
    const tierLabel = tier === 'leading' ? '👑 Leading Faction' : tier === 'major' ? '★ Major Faction' : tier === 'minor' ? '◆ Minor Faction' : '· Fringe Faction';
    const typeLabel = f.type === 'racial' ? 'Racial Demographic' : 'Ideological Wing';
    const isUnaffiliated = f.partyId === 'none';
    const isIndependentPool = f.partyId === 'none' || f.partyId === 'independent' || f.partyId === 'unaffiliated';
    const isUltimatum = f.ultimatumTurnsRemaining !== null && f.ultimatumTurnsRemaining !== undefined;
    const isInOtherParty = f.partyId !== identity && !isIndependentPool;
    const isPlayerOwnFaction = f.partyId === identity;
    // [v0.18.4 FACTION-ERA-FIXES]
    const isAnchorFaction = window.FactionEraStability?.isEffectiveIroncladAnchor ? window.FactionEraStability.isEffectiveIroncladAnchor(game, f) : (f.id === 'dem_liberal_establishment' || f.id === 'gop_maga' || Boolean(f.isIroncladAnchor));
    const isOrganizing = game?.phase === 'organizing';
    const courtshipGoodwill = Math.round(Number(game?.factionCourtship?.[f.id]?.[identity] || 0));
    const canConveneSummit = isIndependentPool && isOrganizing;
    const canOpenCourtship = isInOtherParty && isOrganizing && hVal < 50;
    const canDriveWedge = isInOtherParty && isOrganizing && hVal < 60;
    const canSubsidizeDissidents = isInOtherParty && isOrganizing && isUltimatum;
    const canExpelFaction = isPlayerOwnFaction && isOrganizing && !isAnchorFaction;

    return `
      <article class="v15-faction-card panel ${tier === 'leading' ? 'is-leading' : ''}">
        <div class="v15-faction-head">
          <div class="v15-faction-title">
            <span class="v15-badge ${tierBadgeClass}">${tierLabel}</span>
            <span class="v15-badge badge-outline">${typeLabel}</span>
            ${window.PartyChairData?.getFactionCohesionLabel ? `<span class="v15-badge badge-outline" style="border-color:rgba(131,168,213,0.4);color:#83a8d5">${safe(window.PartyChairData.getFactionCohesionLabel(f))}</span>` : ''}
            ${isUnaffiliated ? `<span class="v15-badge v15-unaffiliated-badge">★ Unaffiliated</span><span class="v15-badge badge-gold" style="margin-left:4px">⚡ Actively Courting Coalitions</span>` : ''}
            ${(!isPlayerOwnFaction && isUltimatum) ? `<span class="v15-badge v15-ultimatum-badge">⚠️ ULTIMATUM (${f.ultimatumTurnsRemaining} Turn${f.ultimatumTurnsRemaining === 1 ? '' : 's'} Left)</span>` : ''}
            ${/* v0.18.8 CAUCUS & DYNAMIC FACTION HOOK */ (typeof FactionCaucusUI !== 'undefined' && FactionCaucusUI.renderFactionMetaBadges) ? FactionCaucusUI.renderFactionMetaBadges(f, game) : ''}
            <h3>${safe(f.name)}</h3>
            <div class="v15-party-sub"><span class="dot dot-${f.partyId}"></span> ${partyName} · <b>${natVoters.toLocaleString()}</b> voters (${(natVoters / 1_000_000).toFixed(2)}M)</div>
            <div class="v15-friction-tag" style="margin-top:6px;font-size:11.5px;color:${(f.frictionIndex || 0) >= 80 ? '#e8887e' : (f.frictionIndex || 0) >= 50 ? '#e2bd70' : 'var(--text-muted)'}">Friction Index: <b>${f.frictionIndex || 0} / 100</b>${(f.frictionIndex || 0) >= 100 ? ' (Breach Level)' : ''}</div>
            ${(() => {
              const auditRec = game?.factionPowerAudit?.auditRecords?.[f.id];
              const narr = window.PartyChairEngine?.getFactionPowerNarrative ? window.PartyChairEngine.getFactionPowerNarrative(auditRec) : null;
              return narr ? `<div style="margin-top:4px;font-size:11.5px;color:var(--text-muted);font-style:italic">${safe(narr)}</div>` : '';
            })()}
          </div>
        </div>

        <div class="v15-meters-row">
          <div class="v15-meter-group">
            <div class="v15-meter-label">
              <span>Standing / Happiness</span>
              <b style="color:${hVal < 45 ? '#e8887e' : hVal < 60 ? '#e2bd70' : '#75c89a'}">${hVal} <small>/ 100</small></b>
            </div>
            <div class="meter"><i style="width:${hVal}%;--meter:${hVal < 45 ? '#e8887e' : hVal < 60 ? '#e2bd70' : '#75c89a'}"></i></div>
            <small class="v15-meter-caption">${hVal < 45 ? 'Restless (Drag Risk)' : hVal < 60 ? 'Watchful Partner' : 'Firm Coalition Support'}</small>
          </div>
          <div class="v15-meter-group">
            <div class="v15-meter-label">
              <span>Internal Confidence</span>
              <b style="color:#83a8d5">${cVal} <small>/ 100</small></b>
            </div>
            <div class="meter"><i style="width:${cVal}%;--meter:#83a8d5"></i></div>
            <small class="v15-meter-caption">Modified by Elders, Autopsies & Support</small>
          </div>
        </div>

        <div class="v15-sliders-row">
          <span class="v15-slider-chip">Social: <b>${f.sliders?.social ?? 5.0}</b></span>
          <span class="v15-slider-chip">Economic: <b>${f.sliders?.economic ?? 5.0}</b></span>
          <span class="v15-slider-chip">Governance: <b>${f.sliders?.governance ?? 5.0}</b></span>
        </div>

        <div class="v15-issues-row">
          <span class="eyebrow" style="font-size:11px">2 Key Issues:</span>
          ${(f.keyIssues || []).map((issue) => `<span class="v15-issue-tag">${safe(issue)}</span>`).join('')}
        </div>

        ${(() => {
          const extSet = window.PartyChairEngine?.EXTREMIST_FACTION_IDS;
          const isExt = Boolean(f.isExtremist || (extSet instanceof Set ? extSet.has(f.id) : Array.isArray(extSet) ? extSet.includes(f.id) : false));
          return isExt ? '<div style="margin:6px 0 4px"><span class="v15-extremist-badge" title="Extremist: Cannot be a member of any party with more than 5 million members of other factions.">Extremist</span></div>' : '';
        })()}
        <p class="v15-faction-flavor">${safe(f.flavor || '')}</p>

        ${courtshipGoodwill > 0 ? `<div style="margin-top:6px;font-size:11.5px;color:#75c89a">Coalition Goodwill: <b>${courtshipGoodwill} / 100</b></div>` : ''}
        ${(() => {
          const pTier = window.PartyChairEngine?.getPartyInstitutionalTier ? window.PartyChairEngine.getPartyInstitutionalTier(game, 'player') : 5;
          const recruitLocked = pTier < 4;
          if (canConveneSummit) {
            const elig = recruitLocked
              ? { eligible: false, reason: `Faction recruitment unlocks at Tier 4. Your party is currently Tier ${pTier}.` }
              : (window.PartyChairEngine?.checkSummitEligibility ? window.PartyChairEngine.checkSummitEligibility(game, f.id) : { eligible: true });
            return `
            <div style="margin-top:8px;font-size:11.5px;color:${elig.eligible ? '#75c89a' : '#fbbf24'}">
              ${recruitLocked ? `🔒 ${safe(elig.reason)}` : (elig.eligible ? '✔ Ready for Coalition Summit — click below to invite into your party!' : `ℹ ${safe(elig.reason || 'Court this faction first to build Coalition Goodwill (>= 15).')}`)}
            </div>
            <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
              <button type="button" class="v15-summit-btn" data-summit-faction="${f.id}" ${elig.eligible ? '' : 'disabled'} title="${safe(elig.eligible ? 'Open Coalition Summit to sign an accord and bring this faction into your party' : (elig.reason || 'Not yet eligible'))}" style="flex:1;padding:8px 10px;background:rgba(226,189,112,0.15);border:1px solid var(--gold);color:var(--gold);border-radius:4px;font-weight:700;cursor:${elig.eligible ? 'pointer' : 'not-allowed'};opacity:${elig.eligible ? '1' : '0.45'}">
                🏛️ Convene Coalition Summit
              </button>
              <button type="button" class="button button-small" data-faction-op="court-independent-faction" data-faction-id="${f.id}" ${recruitLocked ? 'disabled title="Faction recruitment unlocks at Tier 4."' : ''} style="padding:8px 10px;${recruitLocked ? 'opacity:0.45;cursor:not-allowed' : ''}">
                ${recruitLocked ? '🔒 Court Independent (Tier 4+)' : '🤝 Court Independent ($1.5M · +15 Goodwill)'}
              </button>
            </div>`;
          }
          if (isInOtherParty && isOrganizing) {
            if (recruitLocked) {
              return `
              <div style="margin-top:8px;font-size:11.5px;color:#fbbf24">🔒 Faction recruitment &amp; poaching unlock at Tier 4. Your party is currently Tier ${pTier}.</div>
              <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
                <button type="button" class="v15-summit-btn" disabled title="Faction recruitment unlocks at Tier 4." style="flex:1;padding:8px 10px;opacity:0.45;cursor:not-allowed">
                  🔒 Open Courtship Dialogue (Tier 4+)
                </button>
                <button type="button" class="button button-small" disabled title="Faction recruitment unlocks at Tier 4." style="padding:8px 10px;opacity:0.45;cursor:not-allowed">
                  🔒 Drive Wedge (Tier 4+)
                </button>
              </div>`;
            }
            return `
            <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
              ${canOpenCourtship ? `
                <button type="button" class="v15-summit-btn" data-faction-op="open-courtship-dialogue" data-faction-id="${f.id}" style="flex:1;padding:8px 10px;background:rgba(56,189,248,0.15);border:1px solid #38bdf8;color:#7dd3fc;border-radius:4px;font-weight:700;cursor:pointer">
                  🤝 Open Courtship Dialogue ($1.5M)
                </button>
              ` : `
                <button type="button" class="v15-summit-btn" disabled title="Loyal to parent party (Happiness >= 50). Must be destabilized or alienated first." style="flex:1;padding:8px 10px;opacity:0.45;cursor:not-allowed">
                  🤝 Open Courtship Dialogue ($1.5M)
                </button>
              `}
              ${canDriveWedge ? `
                <button type="button" class="button button-small" data-faction-op="drive-coalition-wedge" data-faction-id="${f.id}" style="padding:8px 10px">
                  🪓 Drive Wedge ($2M)
                </button>
              ` : ''}
              ${canSubsidizeDissidents ? `
                <button type="button" class="button button-small" data-faction-op="subsidize-dissident-caucus" data-faction-id="${f.id}" style="padding:8px 10px;border-color:#e8887e;color:#e8887e">
                  💰 Subsidize Dissidents ($3M)
                </button>
              ` : ''}
            </div>`;
          }
          return '';
        })()}
        ${canExpelFaction && !canConveneSummit && !(isInOtherParty && isOrganizing) ? `
          <button type="button" class="button button-small" data-faction-op="expel-faction" data-faction-id="${f.id}" style="margin-top:10px;width:100%;padding:7px 10px;border-color:rgba(232,136,126,0.5);color:#e8887e">
            🚫 Expel Faction to Independent
          </button>
        ` : ''}
      </article>
    `;
  }

  // State Inspector Table Generator
  function stateGroupTableMarkup(title, partyCode, factionsList) {
    const listWithVoters = factionsList.map((f) => {
      const v = Number(stateFactions[f.id] ?? stateFactions[f.name] ?? 0);
      const pct = totalStateFactionVoters > 0 ? ((v / totalStateFactionVoters) * 100).toFixed(2) : '0.00';
      return { ...f, voters: v, pct };
    }).sort((a, b) => b.voters - a.voters);

    const groupSum = listWithVoters.reduce((s, f) => s + f.voters, 0);
    const groupPct = totalStateFactionVoters > 0 ? ((groupSum / totalStateFactionVoters) * 100).toFixed(1) : '0.0';

    return `
      <div class="v15-state-group-card panel">
        <div class="v15-state-group-head">
          <div>
            <h4>${title}</h4>
            <span class="v15-state-group-sub">${groupSum.toLocaleString()} voters · ${groupPct}% of State</span>
          </div>
        </div>
        <table class="v15-state-table">
          <thead>
            <tr>
              <th>Faction</th>
              <th>Type</th>
              <th style="text-align:right">Voters</th>
              <th style="text-align:right">Share</th>
            </tr>
          </thead>
          <tbody>
            ${listWithVoters.map((f) => `
              <tr>
                <td><b>${safe(f.name)}</b></td>
                <td><small class="v15-mini-tag">${f.type === 'racial' ? 'Racial' : 'Ideology'}</small></td>
                <td style="text-align:right;font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;font-weight:600">${f.voters.toLocaleString()}</td>
                <td style="text-align:right;font-family:'Spectral', Georgia, serif;font-variant-numeric:tabular-nums;color:var(--muted)">${f.pct}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  const demFactions = catalog.filter((f) => f && f.partyId === 'people');
  const gopFactions = catalog.filter((f) => f && f.partyId === 'heritage');
  const swingFactions = catalog.filter((f) => f && (f.partyId === 'independent' || f.partyId === 'unaffiliated' || f.partyId === 'none' || (!f.partyId && String(f.id || '').startsWith('swg_'))));
  const minorFactions = catalog.filter((f) => f && !['people', 'heritage', 'independent', 'unaffiliated', 'none'].includes(f.partyId) && (f.partyId || !String(f.id || '').startsWith('swg_')));

  const _fwMod = window.FactionWeb4D || null;
  const _fwStageHtml = _fwMod?.renderFactionWebStageHtml
    ? _fwMod.renderFactionWebStageHtml({
        game,
        factions: catalog,
        voterTotals,
        designations,
        happinessMap,
        confidenceMap,
        playerIdentity: identity,
        getPartyColor: resolveControlPartyColor,
        getPartyLabel: resolveControlPartyLabel,
        viewState: {
          viewMode: factionWebViewMode,
          partyFilter: factionWebPartyFilter,
          yaw: factionWebYaw,
          pitch: factionWebPitch,
          zoom: factionWebZoom,
          panX: factionWebPanX,
          panY: factionWebPanY,
          selectedFactionId: factionWebSelectedId,
        },
        summary: {
          avgH,
          grassrootsMult,
          leadingName: leadingFaction?.name || 'Core Coalition',
        },
      })
    : '';

  const _pendingDemandsList = (game.coalitionDemands || []).filter((d) => d.status === 'pending');
  const _activeThreatsList = (game.factionBoltThreats || []).filter((t) => t.status !== 'appeased' && t.status !== 'expelled');
  const _hasUrgentBanners = Boolean(_pendingDemandsList.length || _activeThreatsList.length || (game.activeSplinters || []).length || turnoutDragActive);

  return `
    <div class="v15-factions-layout">
      ${/* v0.18.8 CAUCUS & DYNAMIC FACTION HOOK */ (typeof FactionCaucusUI !== 'undefined' && FactionCaucusUI.renderThreePartyChaosBanner) ? FactionCaucusUI.renderThreePartyChaosBanner(game) : ''}
      ${/* v0.18.8 CAUCUS & DYNAMIC FACTION HOOK */ (typeof FactionCaucusUI !== 'undefined' && FactionCaucusUI.renderCaucusOverviewPanel) ? FactionCaucusUI.renderCaucusOverviewPanel(game, identity) : ''}
      ${_hasUrgentBanners ? `
      <section class="panel section-panel" style="padding:12px 16px;margin-bottom:12px">
        ${_pendingDemandsList.map((demand) => `
          <div class="v07-backlash-warning" style="margin-bottom:8px;border:1px solid rgba(245,158,11,0.5);background:rgba(245,158,11,0.08);padding:10px 14px;border-radius:8px;font-size:13px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
              <div>
                <div class="eyebrow" style="color:#f59e0b;font-size:11px">Binding Coalition Demand</div>
                <h4 style="margin:2px 0 4px;font-size:15px">${safe(demand.title)}</h4>
                <span style="display:block;font-size:12px;color:var(--text)">${safe(demand.narrative)}</span>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="button button-small button-gold" data-demand-action="accept" data-demand-id="${safe(demand.id)}">Accept Demand</button>
                ${demand.type === 'rival_quarantine' ? `<button type="button" class="button button-small" data-demand-action="fake_compliance" data-demand-id="${safe(demand.id)}">Public Repudiation Only</button>` : ''}
                <button type="button" class="button button-small" data-demand-action="refuse" data-demand-id="${safe(demand.id)}">Refuse</button>
              </div>
            </div>
          </div>
        `).join('')}

        ${(() => {
          if (!_activeThreatsList.length) return '';
          const canAct = game.campaign?.active ? (game.campaign.weeklyActionsLeft || 0) > 0 : true;
          const actLabel = game.campaign?.active ? ' · 1 Act' : '';
          const platformActLabel = game.campaign?.active ? ' (1 Act)' : '';
          return _activeThreatsList.map((threat) => `
            <div class="v07-backlash-warning" style="margin-bottom:8px;border:1px solid hsl(7 62% 59%);background:hsla(7, 62%, 59%, 0.14);padding:10px 14px;border-radius:8px;color:#ffd0c8;font-size:13px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div>
                  <b>⚠️ BOLT ULTIMATUM — ${safe(threat.factionName || threat.factionId)} (${threat.turnsRemaining ?? 2} Turn${(threat.turnsRemaining ?? 2) === 1 ? '' : 's'} Remaining)</b>
                  <span style="display:block;font-size:12px;margin-top:3px;color:var(--text)">${safe(threat.reason || 'Dissident faction leaders are threatening to break away and launch a rival splinter ticket.')}</span>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" class="button button-small button-gold" data-appease-faction="${safe(threat.factionId)}" data-appease-mode="concession" ${!canAct || (game.treasury || 0) < 3 ? 'disabled' : ''}>Funding Concession ($3M${actLabel})</button>
                  <button type="button" class="button button-small" data-appease-faction="${safe(threat.factionId)}" data-appease-mode="platform" ${!canAct ? 'disabled' : ''}>Platform Compromise${platformActLabel}</button>
                </div>
              </div>
            </div>
          `).join('');
        })()}

        ${(game.activeSplinters || []).length ? `
          <div class="v07-backlash-warning" style="margin-bottom:8px;border:1px solid hsl(32 48% 48%);background:hsla(32, 48%, 48%, 0.12);padding:10px 14px;border-radius:8px;font-size:12.5px">
            <b>⚡ Active Splinter Fourth Party:</b> ${(game.activeSplinters || []).map((sp) => `<b>${safe(sp.name || sp.id)}</b>`).join(', ')} — Actively competing for disaffected base voters across battleground states.
          </div>
        ` : ''}

        ${turnoutDragActive ? `
          <div class="v07-backlash-warning" style="margin-bottom:4px;border:1px solid #e8887e;background:rgba(232,136,126,0.12);padding:10px 14px;border-radius:6px;color:#ff9e94;font-size:13px">
            ⚠ <b>TURNOUT DRAG ACTIVE:</b> Average Faction Happiness for ${safe(game.player.name)} is <b>${avgH.toFixed(1)}/100</b> (below the 45 threshold). A nationwide base turnout penalty of <b>−9.0%</b> is currently applied across all federal and state races.
          </div>
        ` : ''}
      </section>` : ''}

      <!-- Dedicated Full-Screen 4D Political Axis Faction Web -->
      ${_fwStageHtml}

      <div id="factions-directory-anchor"></div>
      <!-- Active Coalition Compacts Widget -->
      ${activeCompactsWidgetMarkup()}

      <!-- [v0.18.8 PLAYTEST-FIX #6] Clear Faction Recruitment Guide -->
      <div class="v15-demographic-disclaimer" style="border-left:3px solid var(--gold);margin-bottom:10px">
        <span class="v15-disclaimer-title" style="color:var(--gold)">🧭 How to Bring New Factions Into Your Party:</span>
        <b>Independent / Unaffiliated factions:</b> Click <i>Court Independent ($1.5M)</i> once to reach <b>15+ Coalition Goodwill</b> (or wait until their Happiness drops ≤ 40), then click <b>Convene Coalition Summit</b> to negotiate and sign a Coalition Accord.
        <b>Rival-party factions:</b> First destabilize them below <b>50 Happiness</b> (via <i>Drive Wedge</i> or platform friction) and fray any protective Caucus below 45 Strength; once they secede to Independent, court and recruit them via Summit.
      </div>
      <!-- Demographic Voting-Bloc Representation Disclaimer -->
      <div class="v15-demographic-disclaimer">
        <span class="v15-disclaimer-title">ℹ Demographic Faction Scope:</span>
        Explicit racial, ethnic, and religious factions (such as <i>Black Voters</i>, <i>Mormons</i>, <i>Cubans</i>, or <i>Traditional Latin Voters</i>) do not encompass all members of those demographic groups. Rather, they represent distinctive, politically organized voting blocs that mobilize and vote with high electoral cohesion within the party system.
      </div>

      <!-- National Factions Catalog Filter & Grid -->
      <section class="panel section-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">National Coalition Directory</div>
            <h2>${catalog.length} National Political Factions</h2>
          </div>
          <div class="v07-filter-tabs">
            <button type="button" data-faction-filter="player" class="${factionCategoryFilter === 'player' ? 'selected' : ''}">${safe(game.player.name)} (${partyFactions.length})</button>
            <button type="button" data-faction-filter="all" class="${factionCategoryFilter === 'all' ? 'selected' : ''}">All Factions (${catalog.length})</button>
            <button type="button" data-faction-filter="people" class="${factionCategoryFilter === 'people' ? 'selected' : ''}">Democratic (${demFactions.length})</button>
            <button type="button" data-faction-filter="heritage" class="${factionCategoryFilter === 'heritage' ? 'selected' : ''}">Republican (${gopFactions.length})</button>
            <button type="button" data-faction-filter="independent" class="${factionCategoryFilter === 'independent' ? 'selected' : ''}">Independent / Swing (${swingFactions.length})</button>
            <button type="button" data-faction-filter="minor" class="${factionCategoryFilter === 'minor' ? 'selected' : ''}">Minor / Unaffiliated (${minorFactions.length})</button>
          </div>
        </div>

        <div class="v15-factions-grid">
          ${displayedFactions.map(factionCardMarkup).join('')}
        </div>
      </section>

      <!-- 51-Jurisdiction State Faction Inspector -->
      <section class="panel section-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">State-Level Micro-Demographics</div>
            <h2>51-Jurisdiction State Faction Inspector</h2>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <label for="faction-state-select" style="font-size:13px;color:var(--muted)">50-State Dropdown:</label>
            <select id="faction-state-select" class="v07-select" style="padding:6px 12px;background:var(--panel2);border:1px solid var(--line);border-radius:6px;color:var(--text);font-weight:600">
              <option value="nationwide" ${isNationwide ? 'selected' : ''}>Nationwide</option>
              ${STATES.map((s) => `<option value="${s.id}" ${!isNationwide && activeState && s.id === activeState.id ? 'selected' : ''}>${safe(s.name)} (${s.id}) · ${s.ev || s.electoralVotes || 3} EV</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="v15-state-summary-strip">
          <div class="v15-state-stat">
            <small>${isNationwide ? 'Inspected Scope' : 'Inspected State'}</small>
            <b>${isNationwide ? 'Nationwide' : `${safe(activeState.name)} (${activeState.id})`}</b>
            <span>${isNationwide ? 'All Regions · 50 States + DC' : `${activeState.ev || activeState.electoralVotes || 3} Electoral Votes · ${activeState.region || 'Nation'} Region`}</span>
          </div>
          <div class="v15-state-stat">
            <small>${isNationwide ? 'Represented Voters Nationwide' : 'Represented Voters in State'}</small>
            <b>${totalStateFactionVoters.toLocaleString()}</b>
            <span>${isNationwide ? 'The full national electorate, allocated to factions' : 'The full state electorate, allocated to factions'}</span>
          </div>
          <div class="v15-state-stat">
            <small>Reconciliation Variance</small>
            <b style="color:${inspectorVariance === 0 ? '#75c89a' : '#e2bd70'}">${inspectorVariance.toLocaleString()} Variance (${inspectorVariancePct}%)</b>
            <span class="v15-cert-badge-small">${inspectorVariance === 0 ? '✔ Strictly Reconciled to Baseline' : '● Live Electorate Synced'}</span>
          </div>
          ${(() => {
            const vmStatesList = Array.isArray(game?.voterModel?.states) ? game.voterModel.states : [];
            const totals = isNationwide
              ? vmStatesList.reduce((acc, s) => {
                  const nv = s?.nonVotingPopulations || game?.nonVotingPopulations?.[s?.stateId] || {};
                  acc.nonVoters += Math.max(0, Math.round(Number(nv.nonVoters || 0)));
                  acc.minors += Math.max(0, Math.round(Number(nv.minors || 0)));
                  acc.nonCitizens += Math.max(0, Math.round(Number(nv.nonCitizens || 0)));
                  return acc;
                }, { nonVoters: 0, minors: 0, nonCitizens: 0 })
              : (() => {
                  const nv = stateVmRecord?.nonVotingPopulations || game?.nonVotingPopulations?.[activeState?.id] || {};
                  return {
                    nonVoters: Math.max(0, Math.round(Number(nv.nonVoters || 0))),
                    minors: Math.max(0, Math.round(Number(nv.minors || 0))),
                    nonCitizens: Math.max(0, Math.round(Number(nv.nonCitizens || 0))),
                  };
                })();
            return `
          <div class="v15-state-stat">
            <small>Non-Voting Populations (${isNationwide ? 'National' : safe(activeState.id)})</small>
            <b style="color:${totals.nonVoters <= 0 ? '#f87171' : '#86efac'}">${totals.nonVoters <= 0 ? '0 Non-Voters (Depleted)' : `${totals.nonVoters.toLocaleString()} Non-Voters`}</b>
            <span>Minors: ${totals.minors.toLocaleString()} · Non-Citizens: ${totals.nonCitizens.toLocaleString()}</span>
          </div>`;
          })()}
        </div>

        <div class="v15-state-grid">
          ${stateGroupTableMarkup('Democratic Party Factions', 'people', demFactions)}
          ${stateGroupTableMarkup('Republican Party Factions', 'heritage', gopFactions)}
          ${stateGroupTableMarkup('Independent / Swing Factions', 'independent', swingFactions)}
          ${stateGroupTableMarkup('Minor & Unaffiliated Factions', 'minor', minorFactions)}
        </div>
      </section>
    </div>
  `;
}

function summitModalMarkup() {
  if (!summitModalOpen || !summitModalFactionId) return '';
  const f = (game?.factions || window.PartyChairData?.FACTIONS_CATALOG || []).find((x) => x.id === summitModalFactionId);
  if (!f) return '';
  const demands = (window.PartyChairEngine?.generateMergerCoalitionDemands || window.PartyChairEngine?.generateCoalitionDemands) ? (window.PartyChairEngine.generateMergerCoalitionDemands || window.PartyChairEngine.generateCoalitionDemands)(game, f.id) : null;
  if (!demands) return '';

  const natVoters = Number(game?.voterModel?.factions?.[f.id] ?? f.targetVoters ?? 1000000);
  const canAfford = true;
  const hasHostile = demands.cohabitationPreview?.some((p) => p.impact === 'hostile');

  return `
    <div class="v08-modal-overlay v15-summit-backdrop" id="summit-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="summit-dialog-title">
      <div class="v08-modal-content v15-summit-dialog" style="max-width:700px;max-height:90vh;overflow-y:auto;background:hsl(226, 21%, 12%);border:1px solid hsl(220, 14%, 26%);border-radius:8px;padding:24px;color:#f1f5f9">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px">
          <div>
            <div class="eyebrow" style="color:var(--gold)">Coalition Summit & Negotiation · Organizing Phase</div>
            <h2 id="summit-dialog-title" style="font-family:'Spectral',Georgia,serif;color:hsl(42, 25%, 92%);font-size:24px;margin:4px 0 6px">${safe(f.name)}</h2>
            <div style="font-size:12.5px;color:var(--text-muted)">${f.type === 'racial' ? 'Racial Demographic' : 'Ideological Wing'} · <b>${natVoters.toLocaleString()}</b> voters (${(natVoters / 1_000_000).toFixed(2)}M) · Tier: <b style="text-transform:uppercase;color:#38bdf8">${demands.tier}</b></div>
          </div>
          <button type="button" class="button button-gold" data-close-summit="true">✕</button>
        </div>

        ${demands.blocked ? `
          <div class="v15-blocked-warning" style="background:rgba(232, 136, 126, 0.15);border:1px solid #e8887e;padding:16px;border-radius:6px;margin:16px 0">
            <h4 style="color:#ff9e94;margin:0 0 6px;font-size:15px">⛔ Summit Blocked: 5.0M-Member Invariant</h4>
            <p style="color:#f87171;font-size:13px;margin:0">${safe(demands.blockedReason)}</p>
          </div>
          <div style="display:flex;justify-content:flex-end">
            <button type="button" class="button button-gold" data-close-summit="true">Dismiss Summit</button>
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(226,189,112,0.08);border:1px solid rgba(226,189,112,0.25);padding:10px 14px;border-radius:6px;margin-bottom:16px;font-size:13px">
            <span>Summit Cost: <b style="color:var(--gold)">$0M · Charter Agreement</b></span>
            <span>Status: <b style="color:#75c89a">Ready to Convene</b></span>
          </div>

          <div style="margin-bottom:18px">
            <h3 style="font-size:14px;color:hsl(42, 25%, 92%);margin:0 0 10px;font-weight:700">📜 Non-Negotiable Charter of Demands (${demands.tier.toUpperCase()} TIER)</h3>
            ${demands.sliderShifts.length === 0 ? `<p style="font-size:12.5px;color:var(--text-muted);margin:0 0 10px">No platform adjustments demanded (existing platform coordinates already align with faction ideals).</p>` : `
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px">
                ${demands.sliderShifts.map((s) => `
                  <div style="background:rgba(26,188,156,0.08);border:1px solid #1abc9c;border-radius:6px;padding:10px 12px">
                    <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px">
                      <span style="color:#5eead4;font-weight:700">Platform Adjustment: ${safe(s.issue)}</span>
                      <span style="color:#5eead4">Faction Ideal: ${s.target} / 10</span>
                    </div>
                    <div style="font-size:12px;color:var(--text)">Shift party stance from <b>${s.from}</b> ➔ <b style="color:#5eead4">${s.to}</b> (${demands.tier === 'major' ? 'Exact Ideal Snap' : '±1 Shift'})</div>
                  </div>
                `).join('')}
              </div>
            `}

            ${demands.filteringPact && demands.filteringPact.targetFiltersPerCycle > 0 ? `
              <div style="background:rgba(56,189,248,0.08);border:1px solid #38bdf8;border-radius:6px;padding:10px 12px;margin-bottom:10px">
                <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px">
                  <span style="color:#38bdf8;font-weight:700">Multi-Cycle Primary Filtering Pact</span>
                  <span style="color:#38bdf8">${demands.filteringPact.cyclesRemaining} Cycles Commitment</span>
                </div>
                <div style="font-size:12px;color:var(--text)">Pledge to deploy Filtering Support to at least <b style="color:#38bdf8">${demands.filteringPact.targetFiltersPerCycle} primary candidate${demands.filteringPact.targetFiltersPerCycle > 1 ? 's' : ''}/cycle</b> from this faction.</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:4px">Fulfilling quota awards +5 Standing & +2 Confidence per cycle. Quota breach triggers Betrayal Crisis (-30 Standing, -10 Confidence, 1-turn ultimatum).</div>
              </div>
            ` : ''}
          </div>

          <div style="margin-bottom:18px">
            <h3 style="font-size:14px;color:hsl(42, 25%, 92%);margin:0 0 10px;font-weight:700">⚖️ Ideological Cohabitation Preview & Morale Impact</h3>
            ${demands.cohabitationPreview.length === 0 ? `<p style="font-size:12.5px;color:var(--text-muted);margin:0">No existing member factions in party.</p>` : `
              <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(200px, 1fr));gap:8px;margin-bottom:8px">
                ${demands.cohabitationPreview.map((p) => `
                  <div style="background:rgba(255,255,255,0.03);border:1px solid ${p.impact === 'compatible' ? 'rgba(117,200,154,0.3)' : p.impact === 'strain' ? 'rgba(226,189,112,0.3)' : 'rgba(232,136,126,0.3)'};padding:8px 10px;border-radius:5px">
                    <b style="font-size:12px;color:#f1f5f9;display:block">${safe(p.factionName)}</b>
                    <small style="font-size:11px;color:${p.impact === 'compatible' ? '#75c89a' : p.impact === 'strain' ? '#e2bd70' : '#e8887e'}">
                      ${p.happinessDelta > 0 ? `+${p.happinessDelta}` : p.happinessDelta} Standing (${p.impact === 'compatible' ? 'Compatible' : p.impact === 'strain' ? 'Strain' : 'Hostile'}, Dist ${p.distance})
                    </small>
                  </div>
                `).join('')}
              </div>
            `}
            ${hasHostile ? `
              <div style="background:rgba(232,136,126,0.15);border:1px solid #e8887e;border-radius:6px;padding:10px 12px;margin-top:8px;font-size:12px;color:#ff9e94">
                ⚠️ <b>Hostile Cohabitation Warning:</b> Severe ideological distance (> 4.0) with existing factions will trigger activist volunteer backlash, imposing an immediate temporary <b>-3.0% turnout drag</b> for this cycle!
              </div>
            ` : ''}
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px">
            <button type="button" class="button" data-close-summit="true" style="padding:8px 16px">Cancel</button>
            <button type="button" class="button button-gold" data-sign-accord="${f.id}" ${canAfford ? '' : 'disabled style="opacity:0.5;cursor:not-allowed"'} style="padding:8px 18px;font-weight:800">
              📜 Sign Coalition Accord
            </button>
          </div>
        `}
      </div>
    </div>
  `;
}

function forecastTabMarkup() {
  const identity = playerIdentity();
  const isMajor = window.PartyChairEngine.isMajorParty
    ? window.PartyChairEngine.isMajorParty(game, 'player')
    : (V07 ? V07.isMajorParty(game, 'player') : ['people', 'heritage'].includes(identity));
  const trust = V07 ? V07.normalizeTrust(game.trust || game.player?.trust) : { supporters: 65, independents: 50, opponents: 25 };
  const trustFx = V07 ? V07.calculateTrustEffects(trust) : { turnoutMultiplier: 1.0, independentMarginLift: 0, transferAppealWeight: 0.24 };
  const happiness = Math.round(game.sittingMemberHappiness ?? 70);

  return `
    <div class="v07-forecast-layout">
      <!-- Public & Coalition Trust Panel -->
      <section class="panel section-panel">
        <div class="section-heading">
          <div><div class="eyebrow">Tri-Partisan Electorate Trust System</div><h2>Public & Coalition Trust</h2></div>
          <span class="turnout-chip">${isMajor ? 'Major Party (≥20% Last Pres. Vote)' : 'Minor / Emerging Party (<20% Threshold)'}</span>
        </div>
        <div class="v07-trust-grid">
          <div class="v07-trust-card">
            <small>Base Party Supporters</small>
            <b>${trust.supporters.toFixed(1)} <small>/ 100</small></b>
            <div class="meter"><i style="width:${trust.supporters}%;--meter:#3478c8"></i></div>
            <span>Turnout Multiplier: <b>${trustFx.turnoutMultiplier.toFixed(2)}x</b> across all states</span>
          </div>
          <div class="v07-trust-card">
            <small>Independents</small>
            <b>${trust.independents.toFixed(1)} <small>/ 100</small></b>
            <div class="meter"><i style="width:${trust.independents}%;--meter:hsl(174 36% 56%)"></i></div>
            <span>Swing Persuasion Lift: <b>${trustFx.independentMarginLift >= 0 ? '+' : ''}${trustFx.independentMarginLift.toFixed(2)} pts</b></span>
          </div>
          <div class="v07-trust-card">
            <small>Opponent Party Members</small>
            <b>${trust.opponents.toFixed(1)} <small>/ 100</small></b>
            <div class="meter"><i style="width:${trust.opponents}%;--meter:hsl(32 48% 48%)"></i></div>
            <span>RCV / 3-Party Transfer Weight: <b>${(trustFx.transferAppealWeight * (1 + (game.transferAppealBonus || 0)) * 100).toFixed(1)}%</b></span>
          </div>
          <div class="v07-trust-card">
            <small>Sitting Member Happiness</small>
            <b>${happiness} <small>/ 100</small></b>
            <div class="meter"><i style="width:${happiness}%;--meter:${happiness < 45 ? '#e8887e' : '#75c89a'}"></i></div>
            <span>Modifies legislative passage, fundraising, and incumbent turnout</span>
          </div>
        </div>
      </section>

      <!-- Unified Party Approval Tracker -->
      <section class="panel section-panel">
        <div class="section-heading">
          <div>
            <div class="eyebrow">National Standing Across All Parties</div>
            <h2>Unified Party Approval Tracker</h2>
          </div>
          <span class="turnout-chip">All Active Political Organizations</span>
        </div>
        <div class="v09-approval-grid">
          ${unifiedPartyApprovalEntries().map((entry) => `
            <article class="v09-approval-card">
              <div class="v09-approval-head">
                <b style="color:${entry.color}">${safe(entry.name)}</b>
                <span>${entry.approval.toFixed(1)}%</span>
              </div>
              <div class="meter"><i style="width:${Math.min(100, entry.approval)}%;--meter:${entry.color}"></i></div>
              <small style="color:var(--muted);font-size:12px">${safe(entry.statusLabel)}</small>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- Active Joint Victory Compacts Widget -->
      ${jointVictoryCompactsMarkup(game)}

      <!-- 20-Point National Environment & Satirical Forecasters -->
      <div class="main-grid">
        <div class="left-column">
          ${wavePendulumMarkup()}
          ${forecastersMarkup()}
        </div>

        <aside class="right-column">
          <!-- Electorate Affiliation Model -->
          <section class="panel section-panel">
            <div class="eyebrow">155.00 Million Represented Voters</div>
            <h2>Electorate Affiliation Model</h2>
            <div class="cohort-list">${memberCohortsMarkup()}</div>
            <p class="poll-foot">Every modeled voter metric scales to 155.00 million represented U.S. voters across states and congressional districts.</p>
          </section>
        </aside>
      </div>
    </div>`;
}

function diaryMarkup() {
  const entries = [...(game.yearLog || []).map((entry) => ({ year: entry.year, line: entry.action })), ...(game.retirements || []).map((entry) => ({ year: entry.year, line: `${entry.name} retired from the leadership roster.` }))]
    .slice(-8)
    .reverse();
  if (!entries.length) return `<p class="quiet-note">Your organizing record will appear here as you make decisions.</p>`;
  return entries.map((entry) => `<div class="diary-entry"><span>${entry.turn ? `T${entry.turn}` : `T${(game.chairTurn || 0) + 1}`}</span><p>${safe(entry.line)}</p></div>`).join('');
}

/* ==========================================================================
   VERSION 0.15.9 DECISION MODALS (REFORM, KINGMAKER, CONTINGENT, DOCTRINE, DEBATE)
   ========================================================================== */

// Temporary playtest prototype pending TBD-02 State Ballot Initiative / Legislative Reform mechanics
function chamberReformChoiceModalMarkup() {
  const ch = game?.pendingChamberReformChoice;
  if (!ch) return '';
  const cur = String(ch.currentSystem || 'plurality').toLowerCase();
  const chOptions = [
    { id: 'plurality', label: 'First-Past-the-Post (FPTP)' },
    { id: 'district_split', label: 'Local District-Based Districting (ME/NE Split + Local Districts)' },
    { id: 'rcv', label: 'Ranked-Choice Voting (RCV)' },
    { id: 'approval', label: 'Approval Voting' },
    { id: 'mmp', label: 'Mixed-Member Proportional (MMP)' },
    { id: 'stv', label: 'Single Transferable Vote (STV)' },
    { id: 'open_list_proportional', label: 'Open-List Proportional' },
    { id: 'proportional', label: 'Proportional Representation' },
  ];
  const options = chOptions;
  const curLabel = options.find((o) => o.id === cur)?.label || cur.toUpperCase();
  return `
    <div class="v08-modal-overlay" id="chamber-reform-choice-modal-overlay">
      <div class="v159-modal-dialog v159-modal-compact" role="dialog" aria-modal="true" aria-labelledby="chamber-reform-title">
        <div class="eyebrow" style="color:var(--gold)">Priority Reward · Win First State Legislative Chamber</div>
        <h2 id="chamber-reform-title">Electoral System Reform · ${safe(ch.stateName || ch.stateId)}</h2>
        <p style="font-size:13px;color:var(--muted);margin:6px 0 12px">
          Current system in <b>${safe(ch.stateName || ch.stateId)}</b>: <b>${safe(curLabel)}</b>. Select a new electoral system or keep the current system.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(210px, 1fr));gap:8px;margin-bottom:14px">
          ${options.map((opt) => {
            const isCurrent = opt.id === cur;
            return `<button type="button" class="button ${isCurrent ? '' : 'button-gold'}" data-chamber-reform-choice="${safe(opt.id)}" data-chamber-reform-state="${safe(ch.stateId)}" ${isCurrent ? 'disabled' : ''}>
              ${safe(opt.label)}${isCurrent ? ' (Current)' : ''}
            </button>`;
          }).join('')}
        </div>
        <div class="v159-modal-footer">
          <button type="button" class="button" data-chamber-reform-choice="keep" data-chamber-reform-state="${safe(ch.stateId)}">Keep Current System (${safe(curLabel)})</button>
        </div>
      </div>
    </div>
  `;
}

function electoralReformModalMarkup() {
  const evt = game?.pendingElectoralReformEvent;
  if (!evt) return '';
  const stateList = (evt.stateNames && evt.stateNames.length) ? evt.stateNames : (evt.states || []);
  return `
    <div class="v08-modal-overlay" id="electoral-reform-modal-overlay">
      <div class="v159-modal-dialog v159-modal-compact" role="dialog" aria-modal="true" aria-labelledby="reform-modal-title">
        <div class="eyebrow" style="color:#7ee3d4">Inter-Cycle Electoral Reform Dispatch · ${evt.year || game.year}</div>
        <h2 id="reform-modal-title">${safe(evt.title || 'State Electoral Reform Enacted')}</h2>
        <p style="font-size:13.5px;line-height:1.55;color:var(--text);margin:8px 0 12px">
          ${safe(evt.summary || 'Voters enacted new electoral rules ahead of the upcoming cycle.')}
        </p>
        <div class="v159-modal-summary-strip">
          <span class="v159-sys-badge ${evt.reformType === 'approval' ? 'sys-approval' : evt.reformType === 'proportional' ? 'sys-prop' : 'sys-rcv'}">${safe(evt.reformLabel || 'Electoral Reform')}</span>
          ${stateList.map((st) => `<span class="v159-tally-chip">${safe(st)}</span>`).join('')}
        </div>
        <div class="v159-modal-footer">
          <button type="button" class="button button-gold" id="btn-dismiss-electoral-reform">Continue</button>
        </div>
      </div>
    </div>
  `;
}

function kingmakerModalMarkup() {
  const list = game?.pendingKingmakerNegotiations;
  if (!Array.isArray(list) || !list.length) return '';
  const neg = list[0];
  const playerKey = game.player?.custom ? 'player' : (game.player?.baseTemplateId || 'people');
  const demSeats = Number(neg.seats?.people || 0);
  const repSeats = Number(neg.seats?.heritage || 0);
  const playerSeats = Number(neg.playerSeats || neg.seats?.[playerKey] || 0);
  const isFederal = neg.chamber === 'house' || neg.chamber === 'senate';

  // Ensure selected partner is valid for this negotiation
  if (!kingmakerSelectedPartner
    || (kingmakerSelectedPartner === 'people' && !neg.canKingmakeDem)
    || (kingmakerSelectedPartner === 'heritage' && !neg.canKingmakeRep)) {
    kingmakerSelectedPartner = neg.canKingmakeDem ? 'people' : neg.canKingmakeRep ? 'heritage' : 'independent';
  }
  const activePartner = kingmakerSelectedPartner;
  const activeConcession = kingmakerSelectedConcession || 'gavels';

  const distantMajor = ['green', 'socialist'].includes(playerKey)
    ? 'heritage'
    : ['liberty', 'constitution'].includes(playerKey)
      ? 'people'
      : null;

  const propEligibleStates = STATES.filter((s) => (s.ev || 3) >= 7);
  const multiSeatEligibleStates = STATES.filter((s) => (window.PartyChairEngine?.getStateHouseSeatCount ? window.PartyChairEngine.getStateHouseSeatCount(game, s.id) : Math.max(1, (s.ev || 3) - 2)) >= 2);
  const reformStateOptions = kingmakerReformType === 'proportional'
    ? propEligibleStates
    : ['mmp', 'stv', 'open_list_proportional'].includes(kingmakerReformType)
      ? multiSeatEligibleStates
      : STATES;
  const st1 = neg.stateId || (reformStateOptions.some((s) => s.id === kingmakerTargetState1) ? kingmakerTargetState1 : (reformStateOptions[0]?.id || 'PA'));
  const st2 = reformStateOptions.some((s) => s.id === kingmakerTargetState2 && s.id !== st1) ? kingmakerTargetState2 : (reformStateOptions.find((s) => s.id !== st1)?.id || 'CO');

  const isPluralityLeader = neg.role === 'plurality_leader_offer' || Boolean(neg.canOfferMajorityDeal);
  const isThirdPlurality = Boolean(neg.isThirdPartyPlurality && Array.isArray(neg.demands));
  if (isThirdPlurality) {
    const partnerId = neg.negotiatingPartnerId || 'people';
    const partnerColor = resolveControlPartyColor(partnerId, game) || '#3b82f6';
    const partnerName = neg.negotiatingPartnerName || resolveControlPartyLabel(partnerId, game);
    const demands = neg.demands || [];
    const activeDemands = demands.filter((d) => !d.knockedOff);
    const knockOffUsed = Boolean(neg.negotiatedKnockOffUsed);
    return `
      <div class="v08-modal-overlay" id="kingmaker-modal-overlay">
        <div class="v159-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="kingmaker-modal-title">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div class="eyebrow" style="color:var(--gold)">3rd-Party Plurality · Closest Major Party Support Demands</div>
            ${list.length > 1 ? `<span class="turnout-chip">Chamber 1 of ${list.length} Pending</span>` : ''}
          </div>
          <h2 id="kingmaker-modal-title">Plurality Negotiation: ${safe(neg.chamberLabel)}</h2>
          <p style="font-size:13.5px;line-height:1.5;color:var(--muted);margin:6px 0 0">
            <b style="color:${game.player?.color || 'var(--gold)'}">${safe(game.player?.name || 'Your Party')}</b> won the most seats (<b>${playerSeats}</b>) in the ${safe(neg.chamberLabel)}, short of an outright <b>${neg.majorityNeeded}-seat</b> majority.
            The ideologically closest major party — <b style="color:${partnerColor}">${safe(partnerName)}</b> — has presented ${demands.length} governing support conditions:
          </p>

          <div class="v159-modal-summary-strip">
            <span class="v159-tally-chip" style="border-color:#3478c8;color:#7fb4f2">Democrats: ${demSeats}</span>
            <span class="v159-tally-chip" style="border-color:#c9474e;color:#f49499">Republicans: ${repSeats}</span>
            <span class="v159-tally-chip" style="border-color:${game.player?.color || 'var(--gold)'};color:var(--gold)">${safe(game.player?.name)}: ${playerSeats} (Plurality)</span>
            <span class="v159-tally-chip">Majority Needed: ${neg.majorityNeeded}</span>
          </div>

          <div class="eyebrow" style="margin-top:10px">Coalition Support Conditions (${activeDemands.length}/${demands.length} Active)</div>
          <div class="v122-demands-list">
            ${demands.map((dem, idx) => `
              <div class="v122-demand-card ${dem.knockedOff ? 'is-removed' : ''}" data-demand-id="${safe(dem.id)}">
                <div>
                  <div style="font-weight:700;font-size:13px">${idx + 1}. ${safe(dem.title)}</div>
                  <div style="font-size:12px;color:var(--muted)">${safe(dem.label)}</div>
                </div>
                ${dem.knockedOff
                  ? '<span class="turnout-chip" style="border-color:#ef4444;color:#fca5a5">Knocked Off</span>'
                  : `<button type="button" class="button button-small" data-knock-off-demand="${safe(dem.id)}" data-chamber="${safe(neg.chamber)}" data-state="${safe(neg.stateId || '')}" ${knockOffUsed ? 'disabled' : ''}>${knockOffUsed ? 'Negotiated' : 'Knock Off Condition'}</button>`}
              </div>
            `).join('')}
          </div>

          <div class="v159-modal-actions" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:14px">
            <button type="button" class="button" id="btn-plurality-decline"
              data-chamber="${safe(neg.chamber)}"
              data-state="${safe(neg.stateId || '')}">
              Decline &amp; Form Minority Government
            </button>
            <button type="button" class="button" id="btn-plurality-negotiate"
              data-chamber="${safe(neg.chamber)}"
              data-state="${safe(neg.stateId || '')}"
              ${knockOffUsed || activeDemands.length === 0 ? 'disabled' : ''}>
              ${knockOffUsed ? 'Negotiate Used (1/1 Knocked Off)' : 'Negotiate (Knock Off 1 Condition)'}
            </button>
            <button type="button" class="button button-gold" id="btn-plurality-accept"
              data-chamber="${safe(neg.chamber)}"
              data-state="${safe(neg.stateId || '')}"
              data-partner="${safe(partnerId)}">
              Accept (${activeDemands.length} Active Condition${activeDemands.length === 1 ? '' : 's'})
            </button>
          </div>
        </div>
      </div>
    `;
  }
  const hasLegitTax = Boolean(neg.minorPartyLegitimizationTax);
  const reqConcessions = Number(neg.requiredConcessions || 1);
  const taxMult = Number(neg.concessionCostMultiplier || 1.0);

  return `
    <div class="v08-modal-overlay" id="kingmaker-modal-overlay">
      <div class="v159-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="kingmaker-modal-title">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="eyebrow" style="color:var(--gold)">${isPluralityLeader ? 'Hung Chamber · Plurality Leader Majority Bargaining' : 'Hung Chamber · Balance of Power Bargaining'}</div>
          ${list.length > 1 ? `<span class="turnout-chip">Chamber 1 of ${list.length} Pending</span>` : ''}
        </div>
        <h2 id="kingmaker-modal-title">${isPluralityLeader ? 'Plurality Leader Offer' : 'Kingmaker Caucus'}: ${safe(neg.chamberLabel)}</h2>
        <p style="font-size:13.5px;line-height:1.5;color:var(--muted);margin:6px 0 0">
          ${isPluralityLeader
            ? `Your ${playerSeats}-seat caucus finished as the largest party in the ${safe(neg.chamberLabel)}, short of the ${neg.majorityNeeded}-seat majority. Offer a Confidence-and-Supply deal to assemble a governing majority.`
            : `Neither major party cleared the ${neg.majorityNeeded}-seat majority threshold. Your ${playerSeats}-seat caucus holds the decisive votes to organize the chamber under a Confidence-and-Supply agreement.`}
        </p>
        ${hasLegitTax ? `
          <div class="v159-warning-callout" style="margin-top:8px">
            ⚠ <b>Minor-Party Legitimization Tax (${taxMult.toFixed(2)}× Cost · ${reqConcessions} Concessions Required):</b> As a Tier 1–3 party leading a hung chamber, the major parties are reluctant to legitimize your leadership and will demand far steeper concessions than a major party would pay.
          </div>
        ` : ''}

        <div class="v159-modal-summary-strip">
          <span class="v159-tally-chip" style="border-color:#3478c8;color:#7fb4f2">Democrats: ${demSeats}</span>
          <span class="v159-tally-chip" style="border-color:#c9474e;color:#f49499">Republicans: ${repSeats}</span>
          <span class="v159-tally-chip" style="border-color:${game.player.color};color:var(--gold)">${safe(game.player.name)}: ${playerSeats}</span>
          <span class="v159-tally-chip">Majority Needed: ${neg.majorityNeeded}</span>
        </div>

        <div class="eyebrow" style="margin-top:10px">1. Choose Coalition Partner</div>
        <div class="v159-option-grid">
          <button type="button" class="v159-option-card ${activePartner === 'people' ? 'selected' : ''}" data-kingmaker-partner="people" ${neg.canKingmakeDem ? '' : 'disabled'}>
            <b>${isPluralityLeader ? 'Offer Majority Deal to Democrats' : 'Back Democratic Leadership'}</b>
            <small>${neg.canKingmakeDem ? `Combined ${demSeats + playerSeats} seats (${neg.majorityNeeded} needed).` : 'Insufficient combined seats for majority.'}${distantMajor === 'people' && neg.canKingmakeDem ? ' ⚠ Expect fierce backlash from purist base factions.' : ''}</small>
          </button>
          <button type="button" class="v159-option-card ${activePartner === 'heritage' ? 'selected' : ''}" data-kingmaker-partner="heritage" ${neg.canKingmakeRep ? '' : 'disabled'}>
            <b>${isPluralityLeader ? 'Offer Majority Deal to Republicans' : 'Back Republican Leadership'}</b>
            <small>${neg.canKingmakeRep ? `Combined ${repSeats + playerSeats} seats (${neg.majorityNeeded} needed).` : 'Insufficient combined seats for majority.'}${distantMajor === 'heritage' && neg.canKingmakeRep ? ' ⚠ Expect fierce backlash from purist base factions.' : ''}</small>
          </button>
          <button type="button" class="v159-option-card ${activePartner === 'independent' ? 'selected' : ''}" data-kingmaker-partner="independent">
            <b>Remain Independent</b>
            <small>Refuse to prop up either major party. Energizes loyal grassroots activists without extracting legislative concessions.</small>
          </button>
        </div>

        ${activePartner !== 'independent' ? `
          ${activePartner === distantMajor ? `
            <div class="v159-warning-callout">
              ⚠ <b>Coalition Backlash Warning:</b> Crossing the aisle to back an ideologically distant major party will trigger sharp outrage among your founding purist wing.
            </div>
          ` : ''}

          <div class="eyebrow" style="margin-top:10px">${isPluralityLeader ? (hasLegitTax ? `2. Offer Confidence-and-Supply Concession Package (${reqConcessions}× Minor-Party Cost)` : '2. Offer Confidence-and-Supply Concession') : '2. Demand Confidence-and-Supply Concession'}</div>
          <div class="v159-option-grid">
            <button type="button" class="v159-option-card ${activeConcession === 'gavels' ? 'selected' : ''}" data-kingmaker-concession="gavels">
              <b>Committee Gavels</b>
              <small>Elevate caucus lawmakers to committee chairmanships — boosting personal stature, faction confidence, and Independent credibility.</small>
            </button>
            <button type="button" class="v159-option-card ${activeConcession === 'electoral_reform' ? 'selected' : ''}" data-kingmaker-concession="electoral_reform">
              <b>Electoral Reform & Ballot Access</b>
              <small>Enact voting system rules (FPTP, Local District-Based, RCV, Approval, STV, MMP, or Proportional) and automatic ballot access in ${isFederal ? '2 target states' : safe(neg.stateName || 'this state')}.</small>
            </button>
            <button type="button" class="v159-option-card ${activeConcession === 'stronghold_funding' ? 'selected' : ''}" data-kingmaker-concession="stronghold_funding">
              <b>Stronghold State Funding</b>
              <small>Direct organizational grants (+$${isFederal ? '8.0' : '3.0'}M treasury) and voter registration drives into core stronghold states.</small>
            </button>
          </div>

          ${activeConcession === 'electoral_reform' ? `
            <div class="v159-inline-select-row">
              <div style="flex:1;min-width:160px">
                <label for="kingmaker-reform-type">Reform System</label>
                <select id="kingmaker-reform-type">
                  <option value="plurality" ${kingmakerReformType === 'plurality' ? 'selected' : ''}>First-Past-the-Post (FPTP)</option>
                  <option value="district_split" ${kingmakerReformType === 'district_split' ? 'selected' : ''}>Local District-Based Districting (ME/NE Split + Local Districts)</option>
                  <option value="rcv" ${kingmakerReformType === 'rcv' ? 'selected' : ''}>Ranked-Choice Voting (RCV)</option>
                  <option value="approval" ${kingmakerReformType === 'approval' ? 'selected' : ''}>Approval Voting</option>
                  <option value="mmp" ${kingmakerReformType === 'mmp' ? 'selected' : ''}>Mixed-Member Proportional (MMP)</option>
                  <option value="stv" ${kingmakerReformType === 'stv' ? 'selected' : ''}>Single Transferable Vote (STV · Multi-Member)</option>
                  <option value="open_list_proportional" ${kingmakerReformType === 'open_list_proportional' ? 'selected' : ''}>Open-List Proportional Representation</option>
                  <option value="proportional" ${kingmakerReformType === 'proportional' ? 'selected' : ''}>Proportional House & State Leg (5+ Seat States)</option>
                </select>
              </div>
              ${isFederal ? `
                <div style="flex:1;min-width:150px">
                  <label for="kingmaker-state-1">Target State 1</label>
                  <select id="kingmaker-state-1">
                    ${reformStateOptions.map((s) => `<option value="${s.id}" ${s.id === st1 ? 'selected' : ''}>${safe(s.name)} (${s.id})</option>`).join('')}
                  </select>
                </div>
                <div style="flex:1;min-width:150px">
                  <label for="kingmaker-state-2">Target State 2</label>
                  <select id="kingmaker-state-2">
                    ${reformStateOptions.map((s) => `<option value="${s.id}" ${s.id === st2 ? 'selected' : ''}>${safe(s.name)} (${s.id})</option>`).join('')}
                  </select>
                </div>
              ` : `
                <div style="flex:1;min-width:150px">
                  <label>Target State</label>
                  <div style="padding:7px 10px;background:hsl(226 21% 14%);border-radius:6px;font-size:12.5px;color:var(--gold);font-weight:700">${safe(neg.stateName || neg.stateId)}</div>
                </div>
              `}
            </div>
          ` : ''}
        ` : ''}

        <div class="v159-modal-footer">
          <button type="button" class="button button-gold" id="btn-confirm-kingmaker"
            data-chamber="${safe(neg.chamber)}"
            data-state="${safe(neg.stateId || '')}">
            ${activePartner === 'independent' ? 'Confirm Independent Stance' : 'Sign Confidence-and-Supply Accord'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function contingentElectionModalMarkup() {
  const pend = game?.pendingContingentElection;
  if (!pend || pend.resolved) return '';
  const evByParty = pend.evByParty || {};
  const delTotals = pend.houseDelegationTally?.totals || {};
  const playerKey = game.player?.custom ? 'player' : (game.player?.baseTemplateId || 'people');
  const labelFor = (pid) => pid === 'people' ? 'Democratic'
    : pid === 'heritage' ? 'Republican'
    : pid === playerKey ? (game.player?.name || 'Your Party')
    : (PARTY_ARCHETYPES.find((p) => p.id === pid)?.name || pid);

  const topThree = (pend.topThreeParties && pend.topThreeParties.length)
    ? pend.topThreeParties
    : Object.entries(evByParty).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([partyId, ev]) => ({ partyId, ev }));

  const endorseChoices = ['people', 'heritage'];
  if (!endorseChoices.includes(playerKey) && topThree.some((t) => t.partyId === playerKey)) {
    endorseChoices.push(playerKey);
  }
  if (!endorseChoices.includes(contingentEndorseParty)) {
    contingentEndorseParty = 'people';
  }

  return `
    <div class="v08-modal-overlay" id="contingent-election-modal-overlay">
      <div class="v159-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="contingent-modal-title">
        <div class="eyebrow" style="color:hsl(7 62% 66%)">Constitutional Crisis · 12th Amendment Contingent Election (${pend.year || game.year})</div>
        <h2 id="contingent-modal-title">Electoral College Deadlock — House Delegation Brokering</h2>
        <p style="font-size:13.5px;line-height:1.5;color:var(--muted);margin:6px 0 0">
          No presidential ticket secured the constitutional majority of 270 electoral votes. Under the 12th Amendment, the newly elected U.S. House of Representatives votes by <b>state delegation</b> (1 vote per state; <b>26 state delegations</b> required to elect the President).
        </p>

        <div class="v159-modal-summary-strip" style="flex-direction:column;gap:8px">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <span style="font-size:11.5px;font-weight:700;color:var(--gold);text-transform:uppercase;min-width:130px">Electoral College:</span>
            ${topThree.map((t) => `<span class="v159-tally-chip">${safe(labelFor(t.partyId))}: ${t.ev} EV</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <span style="font-size:11.5px;font-weight:700;color:#7ee3d4;text-transform:uppercase;min-width:130px">House Delegations:</span>
            <span class="v159-tally-chip" style="border-color:#3478c8;color:#7fb4f2">Dem: ${delTotals.people || 0}</span>
            <span class="v159-tally-chip" style="border-color:#c9474e;color:#f49499">Rep: ${delTotals.heritage || 0}</span>
            ${!['people', 'heritage'].includes(playerKey) ? `<span class="v159-tally-chip" style="border-color:${game.player.color};color:var(--gold)">${safe(game.player.name)}: ${delTotals[playerKey] || 0}</span>` : ''}
            <span class="v159-tally-chip">Tied / Split: ${delTotals.tied || 0}</span>
          </div>
        </div>

        <div class="eyebrow" style="margin-top:10px">1. Broker Presidential Endorsement in House Delegations</div>
        <div class="v159-option-grid">
          ${endorseChoices.map((pid) => `
            <button type="button" class="v159-option-card ${contingentEndorseParty === pid ? 'selected' : ''}" data-contingent-endorse="${safe(pid)}">
              <b>Back ${safe(labelFor(pid))} Ticket</b>
              <small>${evByParty[pid] || 0} Electoral Votes · ${delTotals[pid] || 0} House State Delegations</small>
            </button>
          `).join('')}
        </div>

        <div class="eyebrow" style="margin-top:10px">2. Extract Constitutional Concession</div>
        <div class="v159-option-grid">
          <button type="button" class="v159-option-card ${contingentConcession === 'cabinet' ? 'selected' : ''}" data-contingent-concession="cabinet">
            <b>Federal Cabinet Appointment</b>
            <small>Secure a premier Cabinet seat for your party's leadership inside the incoming administration.</small>
          </button>
          <button type="button" class="v159-option-card ${contingentConcession === 'platform' ? 'selected' : ''}" data-contingent-concession="platform">
            <b>Binding Platform Planks</b>
            <small>Bind the incoming White House to adopt 3 core policy planks from your coalition manifesto.</small>
          </button>
          <button type="button" class="v159-option-card ${contingentConcession === 'electoral_reform' ? 'selected' : ''}" data-contingent-concession="electoral_reform">
            <b>Multi-State Electoral Reform</b>
            <small>Enact FPTP, Local District-Based, RCV, Approval, STV, MMP, or Proportional voting reforms across 4 battleground states.</small>
          </button>
        </div>

        ${contingentConcession === 'cabinet' ? `
          <div class="v159-inline-select-row">
            <div style="flex:1">
              <label for="contingent-cabinet-select">Designated Cabinet Portfolio</label>
              <select id="contingent-cabinet-select" style="width:100%">
                <option value="cabinet_state" ${contingentCabinetRole === 'cabinet_state' ? 'selected' : ''}>Secretary of State (Foreign Policy & Stature)</option>
                <option value="cabinet_treasury" ${contingentCabinetRole === 'cabinet_treasury' ? 'selected' : ''}>Secretary of the Treasury (Fundraising & Economic Authority)</option>
                <option value="cabinet_defense" ${contingentCabinetRole === 'cabinet_defense' ? 'selected' : ''}>Secretary of Defense (National Security & Defense Posture)</option>
                <option value="cabinet_ag" ${contingentCabinetRole === 'cabinet_ag' ? 'selected' : ''}>Attorney General (Rule of Law & Anti-Corruption)</option>
              </select>
            </div>
          </div>
        ` : contingentConcession === 'electoral_reform' ? `
          <div class="v159-inline-select-row">
            <div style="flex:1">
              <label for="contingent-reform-select">Constitutional Reform Package (4 States)</label>
              <select id="contingent-reform-select" style="width:100%">
                <option value="plurality" ${contingentReformType === 'plurality' ? 'selected' : ''}>First-Past-the-Post (FPTP) across 4 States</option>
                <option value="district_split" ${contingentReformType === 'district_split' ? 'selected' : ''}>Local District-Based Districting (ME/NE Split + Local Districts) across 4 States</option>
                <option value="rcv" ${contingentReformType === 'rcv' ? 'selected' : ''}>Ranked-Choice Voting across 4 States</option>
                <option value="approval" ${contingentReformType === 'approval' ? 'selected' : ''}>Approval Voting across 4 States</option>
                <option value="mmp" ${contingentReformType === 'mmp' ? 'selected' : ''}>Mixed-Member Proportional (MMP) across 4 States</option>
                <option value="stv" ${contingentReformType === 'stv' ? 'selected' : ''}>Single Transferable Vote (STV) across 4 States</option>
                <option value="open_list_proportional" ${contingentReformType === 'open_list_proportional' ? 'selected' : ''}>Open-List Proportional across 4 States</option>
                <option value="proportional" ${contingentReformType === 'proportional' ? 'selected' : ''}>Proportional House & State Legislatures across 4 Eligible States</option>
              </select>
            </div>
          </div>
        ` : ''}

        <div class="v159-modal-footer">
          <button type="button" class="button button-gold" id="btn-confirm-contingent-election">Cast Decisive Delegation Vote & Certify President</button>
        </div>
      </div>
    </div>
  `;
}

function identityCrisisModalMarkup() {
  const ic = game?.identityCrisis;
  if (!ic || !ic.triggered || ic.resolved) return '';
  const nonFoundPct = Math.round((ic.nonFoundingShare || 0) * 100);
  const votersM = ((ic.totalPartyVoters || 0) / 1_000_000).toFixed(2);
  return `
    <div class="v08-modal-overlay" id="identity-crisis-modal-overlay">
      <div class="v159-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="doctrine-modal-title">
        <div class="eyebrow" style="color:var(--gold)">Historic Turning Point · Big-Tent Inflection Point</div>
        <h2 id="doctrine-modal-title">The Ideological Crossroads of ${safe(game.player.name)}</h2>
        <p style="font-size:13.5px;line-height:1.55;color:var(--muted);margin:6px 0 0">
          Your movement has outgrown its original ideological cradle${votersM > 0 ? ` (${votersM}M affiliated voters${nonFoundPct > 0 ? `, with ${nonFoundPct}% drawn from newly recruited swing wings` : ''})` : ''}. Founding activists and pragmatic newcomers are pulling the party in opposite directions. As Party Chair, you must establish your party's permanent governing doctrine.
        </p>

        <div class="v159-doctrine-grid">
          <div class="v159-doctrine-card path-big-tent">
            <div>
              <div class="eyebrow" style="color:#7ee3d4">Path A · Institutional Governing Coalition</div>
              <h3>Moderate & Professionalize</h3>
              <ul class="v159-doctrine-list">
                <li>Unlocks national institutional donor networks and fundraising scale.</li>
                <li>Sharply reduces internal coalition cohabitation drag across diverse wings.</li>
                <li>Substantially boosts Independent persuasion and suburban credibility.</li>
              </ul>
              <div class="v159-warning-callout">
                ⚠ <b>"Sellout" Backlash Risk:</b> Founding purist vanguard activists will suffer an immediate morale shock and issue a 2-turn ultimatum before bolting to form a rival Splinter Fourth Party.
              </div>
            </div>
            <button type="button" class="button button-gold" style="width:100%" data-resolve-doctrine="big_tent">
              🏛️ Adopt Big-Tent Moderation
            </button>
          </div>

          <div class="v159-doctrine-card path-vanguard">
            <div>
              <div class="eyebrow" style="color:#f4a498">Path B · Movement Purity & Grassroots Power</div>
              <h3>Stay Pure / Populist Vanguard</h3>
              <ul class="v159-doctrine-list">
                <li>Delivers a permanent surge in Base Supporter trust and election-day turnout.</li>
                <li>Amplifies grassroots organizing energy and volunteer intensity.</li>
                <li>Keeps founding ideological activists firmly united behind leadership.</li>
              </ul>
              <div class="v159-warning-callout" style="border-color:hsl(32 48% 48%);background:hsla(32, 48%, 48%, 0.12);color:#f3d08b">
                ⚖ <b>Electoral Trade-off:</b> Imposes a lasting ceiling on suburban centrist appeal and keeps institutional megadonors at arm's length.
              </div>
            </div>
            <button type="button" class="button" style="width:100%;border-color:hsl(7 62% 59%);color:#f4a498" data-resolve-doctrine="vanguard">
              🔥 Commit to Populist Vanguard
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function ascensionGauntletModalMarkup() {
  const modal = game?.pendingAscensionGauntletModal;
  if (!modal) return '';
  return `
    <div class="v07-modal-overlay" role="dialog" aria-modal="true" aria-label="${safe(modal.title || 'Crossing into the Fringe')}">
      <div class="v07-modal-card v164-gauntlet-modal">
        <div class="eyebrow">Institutional Breakthrough</div>
        <h2>${safe(modal.title || 'Crossing into the Fringe')}</h2>
        <p class="v164-gauntlet-headline"><b>${safe(modal.headline || 'Movement Breaks Through Political Isolation')}</b></p>
        <p>${safe(modal.body || 'Your movement has broken out of total public isolation and shed its pariah stigma, earning recognition as an active fringe party.')}</p>
        <div class="v07-modal-actions">
          <button type="button" class="button button-gold" data-dismiss-gauntlet-modal>Continue to Dashboard</button>
        </div>
      </div>
    </div>`;
}

function debateStageModalMarkup() {
  const evt = game?.pendingDebateStageEvent;
  if (!evt) return '';
  return `
    <div class="v08-modal-overlay" id="debate-stage-modal-overlay">
      <div class="v159-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="debate-modal-title">
        <div class="eyebrow" style="color:var(--gold)">National Media Blackout Shattered · Contender Milestone</div>
        <h2 id="debate-modal-title">${safe(evt.title || 'The National Debate Stage')}</h2>
        <p style="font-size:14px;line-height:1.55;color:var(--text);margin:8px 0 14px">
          ${safe(evt.body || 'Crossing 15% in national polling forces a third podium onto the prime-time debate stage. Choose your prime-time strategy:')}
        </p>
        <div class="v159-option-grid">
          ${(evt.choices || []).map((c, idx) => `
            <button type="button" class="v159-option-card" data-resolve-debate-choice="${idx}">
              <b>${safe(c.label)}</b>
              <small>${safe(c.effect || '')}</small>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   Version 0.16.1: Cluster A Presidential Primaries & Convention UI Functions
   ========================================================================== */

function renderPresidentialDelegateTrackerMarkup(game) {
  if (!game || !game.presidentialPrimaries || !game.presidentialPrimaries.active) return '';
  const pp = game.presidentialPrimaries;
  const playerParty = playerIdentity();
  const field = pp.primaryFieldByParty?.[playerParty] || [];
  if (field.length === 0) return '';

  const totalDel = 3979;
  const clinchTarget = 2000;
  const waveLabel = pp.wave === 1
    ? 'Wave 1: Early States'
    : pp.wave === 2
      ? 'Wave 2: Super Tuesday'
      : pp.stage === 'convention'
        ? 'Nominating Convention'
        : 'Wave 3: Late Battlegrounds';

  const segmentsHtml = field.map((c, idx) => {
    const del = c.delegates || 0;
    const pct = ((del / totalDel) * 100).toFixed(2);
    const colors = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa'];
    const segColor = colors[idx % colors.length];
    if (del <= 0) return '';
    return `<div class="delegate-progress-segment" style="width: ${pct}%; background: ${segColor};" title="${safe(c.name)}: ${del.toLocaleString()} delegates (${pct}%)">
      ${del > 120 ? safe(c.name.split(' ').slice(-1)[0]) : ''}
    </div>`;
  }).join('');

  const candidateCardsHtml = field.map((c) => {
    const del = c.delegates || 0;
    const isClinched = del >= clinchTarget;
    const gap = Math.max(0, clinchTarget - del);
    const statusLabel = isClinched
      ? 'Clinched Majority'
      : c.status === 'withdrawn'
        ? 'Suspended Campaign'
        : c.id === pp.backedCandidateId
          ? 'Backed by Chair'
          : 'Active Contender';

    return `
      <div class="delegate-candidate-card ${isClinched ? 'presumptive-nominee' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <b class="delegate-cand-name">${safe(c.name)}</b>
          <span style="font-size:10px; color:${c.status === 'withdrawn' ? '#94a3b8' : isClinched ? '#facc15' : '#38bdf8'}; font-weight:700;">${statusLabel}</span>
        </div>
        <div class="delegate-cand-meta">
          <span>${safe((c.office || 'Governor').toUpperCase())} · ${safe(c.stateId || 'US')}</span>
          ${c.momentum ? `<span style="color:${c.momentum > 0 ? '#34d399' : '#f87171'}; font-weight:600;">${c.momentum > 0 ? '+' : ''}${c.momentum.toFixed(1)} Momentum</span>` : ''}
        </div>
        <div class="delegate-cand-count">${del.toLocaleString()} <span style="font-size:11px; font-weight:500; color:#94a3b8;">pledged delegates</span></div>
        <div class="delegate-cand-clinch-gap">${isClinched ? '<b style="color:#facc15;">★ Nomination Majority Reached</b>' : `${gap.toLocaleString()} delegates to clinch`}</div>
      </div>`;
  }).join('');

  return `
    <section class="presidential-delegate-tracker">
      <div class="delegate-tracker-header">
        <div class="delegate-tracker-title">
          <span>${game.year || 2032} Presidential Nominating Primaries · ${waveLabel}</span>
        </div>
        <span class="delegate-tracker-clinch-badge">Majority Line: 2,000 Pledged Delegates</span>
      </div>
      <div class="delegate-progress-bar-container">
        <div class="delegate-majority-marker"></div>
        <div class="delegate-majority-marker-label">2,000 Line</div>
        ${segmentsHtml}
      </div>
      <div class="delegate-candidate-cards">
        ${candidateCardsHtml}
      </div>
    </section>`;
}

function presidentialPrimaryGauntletMarkup(game) {
  if (!game || !game.presidentialPrimaries || !game.presidentialPrimaries.active) return '';
  const pp = game.presidentialPrimaries;
  const playerParty = playerIdentity();
  const field = pp.primaryFieldByParty?.[playerParty] || [];
  const activeCandidates = field.filter((c) => c.status === 'active');
  const wave = pp.wave || 1;
  const waveTitle = wave === 1
    ? 'Wave 1: Early Momentum States (IA, NH, NV, SC — 186 Delegates)'
    : wave === 2
      ? 'Wave 2: Super Tuesday Sweep (15 States — 1,645 Delegates)'
      : 'Wave 3: Late Consolidation Battlegrounds (32 States — 2,148 Delegates)';

  const nextBtnLabel = wave === 1
    ? 'Advance to Super Tuesday →'
    : wave === 2
      ? 'Advance to Late Battleground States →'
      : 'Enter National Nominating Convention →';

  return `
    <section class="panel section-panel presidential-gauntlet-panel">
      <div class="section-heading">
        <div>
          <div class="eyebrow">Presidential Nominating Primary Gauntlet · Wave ${wave} of 3</div>
          <h2>${waveTitle}</h2>
        </div>
        <span class="gauntlet-wave-badge">Primary Phase</span>
      </div>
      <p class="section-intro">
        Pledged delegates are awarded proportionally among candidates crossing the 15.0% viability threshold in each state. Manage lane consolidation, committee resources, and early momentum before the National Nominating Convention.
      </p>

      <div style="margin-top: 14px; background: #070d18; border: 1px solid #1e2d42; border-radius: 8px; padding: 14px;">
        <h4 style="margin: 0 0 8px 0; font-size: 13px; color: #cbd5e1; text-transform: uppercase; letter-spacing: 0.5px;">Chair Primary Strategy Actions</h4>
        ${(() => {
          const priPpCost = window.PartyChairEngine?.RECRUITMENT_PP_COSTS?.primaryInfluence ?? 5;
          const canAffordPriPp = window.PartyChairEngine?.canAffordPoliticalPower
            ? window.PartyChairEngine.canAffordPoliticalPower(game, priPpCost)
            : (Number(game.politicalPower ?? 50) >= priPpCost);
          return pp.chairStrategyUsed
          ? `<p style="font-size: 12px; color: #94a3b8; margin: 0;"><i>Chair leadership intervention deployed for this wave. Further strategic interventions unlock in the next wave or at the convention.</i></p>`
          : `<div class="gauntlet-strategy-actions">
              <button type="button" class="button" data-pres-strategy="neutrality">
                <b>Institutional Neutrality</b> · <small>0 PP · +6 Faction Harmony</small>
              </button>
              ${activeCandidates[0] ? `
              <button type="button" class="button" data-pres-strategy="back_candidate" data-candidate-id="${activeCandidates[0].id}" ${!canAffordPriPp || (game.treasury || 0) < 3.0 ? 'disabled' : ''}>
                <b>Deploy Committee Warchest</b> · <small>${priPpCost} PP · $3.0M for +5.0% Wave Lift to Frontrunner</small>
              </button>` : ''}
              ${activeCandidates.length > 2 && activeCandidates[activeCandidates.length - 1] ? `
              <button type="button" class="button" data-pres-strategy="broker_lane" data-candidate-id="${activeCandidates[activeCandidates.length - 1].id}" ${!canAffordPriPp ? 'disabled' : ''}>
                <b>Broker Lane Consolidation</b> · <small>${priPpCost} PP · Rival Drops Out & Endorses</small>
              </button>` : ''}
            </div>`;
        })()}
      </div>

      <div style="margin-top: 16px; display: flex; justify-content: flex-end;">
        <button type="button" class="button button-gold" id="btn-advance-pres-wave">
          ${nextBtnLabel}
        </button>
      </div>
    </section>`;
}

function stepAsideDilemmaModalMarkup(game) {
  if (!game?.presidentialPrimaries?.incumbentVulnerable || game.presidentialPrimaries.incumbentSteppedAside || game.presidentialPrimaries.incumbentContestChosen || (game.presidentialApproval ?? 44) >= 40) {
    return '';
  }
  const stepAsidePpCost = window.PartyChairEngine?.RECRUITMENT_PP_COSTS?.primaryInfluence ?? 5;
  const canAffordStepAside = window.PartyChairEngine?.canAffordPoliticalPower
    ? window.PartyChairEngine.canAffordPoliticalPower(game, stepAsidePpCost)
    : (Number(game.politicalPower ?? 50) >= stepAsidePpCost);

  return `
    <div class="v08-modal-overlay">
      <div class="v08-modal-content era-realignment-modal" style="max-width: 720px;">
        <div class="eyebrow">Urgent Leadership Dilemma · Incumbent Renomination Crisis</div>
        <h2>The Incumbent Renomination Crisis</h2>
        <p style="margin: 12px 0 16px 0; line-height: 1.5; color: #cbd5e1;">
          With the President's approval ratings severely depressed (${Math.round(game.presidentialApproval ?? 38)}%) and factional unrest boiling over across key party bases, leadership must determine whether to defend the incumbent or orchestrate a graceful step-aside before primary ballot filing closes.
        </p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px;">
          <div style="background: #1e293b; border: 1px solid #3b82f6; border-radius: 8px; padding: 16px;">
            <h3 style="color: #60a5fa; margin: 0 0 8px 0; font-size: 15px;">Option A: Pressure Incumbent to Step Aside</h3>
            <p style="font-size: 12px; color: #94a3b8; line-height: 1.45; margin: 0 0 14px 0;">
              The President gracefully declines re-election. Avoids an agonizing primary civil war, reduces governing fatigue drag by 60%, and opens the nomination to a dynamic open-seat field.
            </p>
            <button type="button" class="button button-gold" id="btn-step-aside-confirm" ${canAffordStepAside ? '' : 'disabled'}>Orchestrate Graceful Step-Aside (${stepAsidePpCost} PP) →</button>
          </div>
          <div style="background: #1e293b; border: 1px solid #ef4444; border-radius: 8px; padding: 16px;">
            <h3 style="color: #f87171; margin: 0 0 8px 0; font-size: 15px;">Option B: Stand by the Incumbent</h3>
            <p style="font-size: 12px; color: #94a3b8; line-height: 1.45; margin: 0 0 14px 0;">
              The President enters the arena to battle challengers. Risks a bruised general election candidacy and burns defensive committee spending.
            </p>
            <button type="button" class="button" id="btn-stand-by-confirm">Stand by the Incumbent →</button>
          </div>
        </div>
      </div>
    </div>`;
}

function nominatingConventionModalMarkup(game) {
  if (game?.presidentialPrimaries?.stage !== 'convention') return '';
  const pp = game.presidentialPrimaries;
  const conv = pp.conventionData || {};
  const amendments = conv.platformAmendments || [];
  const vpRoster = conv.vpRoster || [];
  const keynotes = conv.keynoteSpeakers || [];
  const selectedVp = conv.selectedVp;
  const isBrokered = Boolean(pp.brokeredConvention);
  const isBrokeredResolved = Boolean(conv.brokeredResolved);

  return `
    <div class="v08-modal-overlay">
      <div class="convention-modal-dialog">
        <div class="eyebrow">National Nominating Convention · Hall of Delegates</div>
        <h2 style="margin: 4px 0 8px 0; color: #facc15;">${game.year || 2032} National Convention Floor</h2>
        <p style="margin: 0 0 16px 0; font-size: 13px; color: #cbd5e1; line-height: 1.5;">
          Floor delegates have convened to finalize the party's governing platform, ratify the national ticket, and unify the coalition heading into the general election.
        </p>

        <!-- Section 1: Platform Floor Votes -->
        <div class="convention-section">
          <h3 style="font-size: 15px; color: #f8fafc; margin: 0 0 6px 0;">1. Factional Platform Floor Votes</h3>
          <p style="font-size: 12px; color: #94a3b8; margin: 0 0 10px 0;">
            Cast the tie-breaking committee vote on contested platform amendments. Adopting an amendment shifts national party doctrine and impacts wing happiness.
          </p>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${amendments.map((a) => `
              <div style="background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 12px;">
                <b style="font-size: 13px; color: #f1f5f9;">${safe(a.title)}</b>
                ${a.resolved
                  ? `<div style="margin-top: 6px; font-size: 12px; color: #34d399;"><b>✓ Ratified Plank:</b> ${safe(a.adopted)}</div>`
                  : `<div style="display: flex; gap: 10px; margin-top: 8px;">
                      <button type="button" class="button" data-vote-plank="A" data-amendment-id="${a.id}">
                        <b>Plank A:</b> ${safe(a.sideA.name)} <small>(+7 ${safe(a.sideA.factionName)})</small>
                      </button>
                      <button type="button" class="button" data-vote-plank="B" data-amendment-id="${a.id}">
                        <b>Plank B:</b> ${safe(a.sideB.name)} <small>(+7 ${safe(a.sideB.factionName)})</small>
                      </button>
                    </div>`}
              </div>`).join('')}
          </div>
        </div>

        <!-- Section 2: Vice Presidential Running Mate Selection -->
        <div class="convention-section">
          <h3 style="font-size: 15px; color: #f8fafc; margin: 0 0 6px 0;">2. Vice Presidential & Running-Mate Selection War Room</h3>
          <p style="font-size: 12px; color: #94a3b8; margin: 0 0 10px 0;">
            Review qualitative vetting dossiers and balance the national ticket. Unvetted running mates carry elevated risk of an October scandal detonation.
          </p>
          <div class="convention-item-grid vp-war-room-grid">
            ${vpRoster.map((v) => {
              const isSelected = selectedVp?.id === v.id || game.selectedVpId === v.id || game.selectedVp?.id === v.id;
              const angleBadgeClass = v.strategicAngle ? `vp-angle-${v.strategicAngle.replace(/_/g, '-')}` : 'vp-angle-default';
              const angleLabel = v.angleTitle || (v.strategicAngle ? v.strategicAngle.replace(/_/g, ' ') : 'Strategic Anchor');
              const tierBadgeClass = v.isVetted
                ? `tier-${(v.vulnerabilityTier || 'clean-record').toLowerCase().replace(/\s+/g, '-')}`
                : 'tier-unvetted';
              const tierLabel = v.isVetted
                ? (v.vulnerabilityTier || 'Clean Record')
                : 'Unvetted Prospect · High Scandal Exposure';

              return `
              <div class="convention-item-card vp-war-room-card ${isSelected ? 'highlight' : ''}">
                <div class="vp-war-room-body">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                    <div>
                      <b style="font-size: 14px; color: #f8fafc;">${safe(v.name)}</b>
                      <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">
                        ${safe(v.stateId || 'US')} · ${safe(v.officeLabel || v.office || 'Leader')} · Fame ${Math.round(v.fame || 50)}
                      </div>
                    </div>
                    <span class="vp-angle-badge ${angleBadgeClass}">${safe(angleLabel)}</span>
                  </div>

                  <div class="vp-dossier-text" style="font-size: 12px; color: #38bdf8; margin: 8px 0 6px 0; font-style: italic;">
                    ${safe(v.dossier || (v.isRunnerUp ? 'Primary Runner-Up · Faction Healing Accord' : 'Regional & Executive Anchor'))}
                  </div>

                  <div class="vp-vetting-status" style="margin-top: 6px; padding: 6px 8px; background: rgba(15, 23, 42, 0.6); border-radius: 4px; border: 1px solid rgba(255, 255, 255, 0.06);">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
                      <span class="vp-vetting-badge ${tierBadgeClass}" style="font-size: 10.5px; font-weight: 600;">
                        ${safe(tierLabel)}
                      </span>
                      ${!v.isVetted ? `
                        <button type="button" class="button button-small" data-action="audit-vp" data-candidate="${v.id}" style="font-size: 10.5px; padding: 2px 8px; border-color: #38bdf8; color: #38bdf8;">
                          Full Background Audit ($3M)
                        </button>
                      ` : ''}
                    </div>
                    ${v.isVetted && v.vettingReport ? `
                      <div style="font-size: 11px; color: #94a3b8; margin-top: 4px; line-height: 1.3;">
                        ${safe(v.vettingReport)}
                      </div>
                    ` : ''}
                  </div>
                </div>

                <div style="margin-top: 10px;">
                  <button type="button" class="button ${isSelected ? 'button-gold' : ''}" style="width: 100%;" data-select-vp="${v.id}">
                    ${isSelected ? 'Selected Running Mate ✓' : 'Select Running Mate'}
                  </button>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <!-- Section 3: Prime-Time Keynote Address -->
        <div class="convention-section">
          <h3 style="font-size: 15px; color: #f8fafc; margin: 0 0 6px 0;">3. Prime-Time Convention Keynote Address</h3>
          <p style="font-size: 12px; color: #94a3b8; margin: 0 0 10px 0;">
            Appoint a prominent leader to deliver the prime-time convention speech (+5 Fame, +2.0% national general election enthusiasm).
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            ${keynotes.map((s) => `
              <button type="button" class="button ${conv.keynoteSpeakerSelectedId === s.id ? 'button-gold' : ''}" data-keynote-speaker="${s.id}">
                ${conv.keynoteSpeakerSelectedId === s.id ? '★ Speaker Appointed: ' : ''}${safe(s.name)}
              </button>`).join('')}
          </div>
        </div>

        <!-- Section 4: Brokered Multi-Ballot Showdown -->
        ${isBrokered && !isBrokeredResolved ? `
        <div class="convention-section" style="border: 1px solid #eab308; background: #162032; border-radius: 8px; padding: 14px; margin-top: 14px;">
          <h3 style="font-size: 15px; color: #facc15; margin: 0 0 6px 0;">Contested Convention Floor: Ballot ${pp.ballotCount || 1} Deadlock</h3>
          <p style="font-size: 12.5px; color: #cbd5e1; margin: 0 0 12px 0;">
            No candidate crossed the 2,000 delegate threshold. Pledged delegates are now unbound. Broker an accord with kingmaker delegates on Ballot 2 to crown the nominee.
          </p>
          <div style="display: flex; gap: 10px;">
            <button type="button" class="button button-gold" data-brokered-deal="vp">
              Offer Vice Presidency to Kingmaker (Secures 100% of Delegates)
            </button>
            <button type="button" class="button" data-brokered-deal="cabinet_platform">
              Cabinet & Platform Accords (Secures 80% of Delegates)
            </button>
          </div>
        </div>` : ''}

        <!-- Finalize Button -->
        <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
          <button type="button" class="button button-gold" id="btn-finalize-convention" ${isBrokered && !isBrokeredResolved ? 'disabled' : ''}>
            Adjourn Convention & Crown Official Presidential Ticket →
          </button>
        </div>
      </div>
    </div>`;
}

function renderPresidentialModals(game) {
  if (!game) return '';
  return `${stepAsideDilemmaModalMarkup(game)}${nominatingConventionModalMarkup(game)}`;
}

function renderBallotCrisisModalMarkup(game) {
  const crisis = game?.pendingBallotCrisis;
  if (!crisis) return '';

  const stateName = (STATES.find((s) => s.id === crisis.stateId)?.name) || crisis.stateId;
  const challengePartyLabel = crisis.challengerParty === 'heritage' ? 'Republican' : crisis.challengerParty === 'people' ? 'Democratic' : 'Major party';

  return `
    <div class="modal-backdrop">
      <div class="modal panel v07-crisis-modal" style="max-width:580px;border-color:#f8717188;background:linear-gradient(155deg,#201416,#141e2a)">
        <div class="section-heading">
          <div>
            <div class="eyebrow" style="color:#f87171">Statutory Ballot Access Challenge</div>
            <h2 style="margin:4px 0">Formal Petition Challenge: ${safe(stateName)} (${safe(crisis.stateId)})</h2>
          </div>
        </div>
        <div style="margin:12px 0;font-size:14px;color:#d8e2ec;line-height:1.5">
          <p>Operatives and election attorneys affiliated with the <b>${safe(challengePartyLabel)} Party</b> have filed a formal legal challenge against your petition affidavits before the ${safe(crisis.stateId)} State Board of Elections.</p>
          <p>Following a signature audit, the state board has flagged defective affidavits. With a signature buffer of <b>${crisis.bufferPct}%</b>, your ballot line is set to be invalidated unless emergency legal action or an affidavit cure blitz is launched immediately.</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">
          <button type="button" class="button button-gold" data-action="resolve-ballot-crisis" data-crisis-option="law_firm" style="justify-content:space-between;text-align:left;padding:12px">
            <div>
              <b>Retain Elite Election Law Firm</b>
              <small style="display:block;color:#fef08a">Retain top constitutional counsel to file an emergency appeal before the state supreme court.</small>
            </div>
            <span style="font-size:12px;white-space:nowrap;padding:4px 8px;border-radius:6px;background:#0004">$2.5M · 70% Overturn</span>
          </button>
          <button type="button" class="button" data-action="resolve-ballot-crisis" data-crisis-option="cure_blitz" style="justify-content:space-between;text-align:left;padding:12px;border-color:#38bdf888">
            <div>
              <b>Emergency Signature Cure Blitz</b>
              <small style="display:block;color:#bae6fd">Mobilize grassroots volunteers to contact signers and cure defective affidavits before certification.</small>
            </div>
            <span style="font-size:12px;white-space:nowrap;padding:4px 8px;border-radius:6px;background:#0004">${game?.campaign?.active ? '1 Action · ' : ''}$1.5M · 60% Overturn</span>
          </button>
          <button type="button" class="button" data-action="resolve-ballot-crisis" data-crisis-option="concede" style="justify-content:space-between;text-align:left;padding:12px;border-color:#64748b66;opacity:0.85">
            <div>
              <b>Concede the State Ballot Line</b>
              <small style="display:block;color:#94a3b8">Forfeit the state ballot line to preserve campaign warchest. Local chapter morale will suffer.</small>
            </div>
            <span style="font-size:12px;white-space:nowrap;padding:4px 8px;border-radius:6px;background:#0004">Free ($0) · -15 Chapter Morale</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderScandalCrisisModalMarkup(game) {
  const crisis = game?.pendingScandalCrisis;
  if (!crisis) return '';

  return `
    <div class="modal-backdrop">
      <div class="modal panel v07-scandal-modal" style="max-width:620px;border-color:hsl(7 62% 59% / 0.8);background:linear-gradient(155deg,#231416,#141926);box-shadow:0 24px 50px rgba(0,0,0,0.8);">
        <div class="section-heading">
          <div>
            <div class="eyebrow" style="color:hsl(7 62% 66%)">Campaign Crisis Dilemma · Media Spotlight Inquest</div>
            <h2 style="margin:4px 0 6px 0;color:#fecaca">${safe(crisis.headline || crisis.title)}</h2>
          </div>
        </div>
        <div style="margin:12px 0;font-size:14px;color:#e2e8f0;line-height:1.55">
          <p>${safe(crisis.narrative)}</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;margin-top:18px">
          <button type="button" class="button button-gold" data-action="resolve-scandal-crisis" data-crisis-option="stand_by" style="justify-content:space-between;text-align:left;padding:14px;border:1px solid hsl(32 48% 48%);background:rgba(217, 119, 6, 0.12);">
            <div>
              <b style="font-size:14px;color:#fef08a">Stand By Nominee</b>
              <small style="display:block;color:#fef9c3;margin-top:4px">Deploy emergency legal counsel, buy defensive airtime, and absorb the immediate press fallout.</small>
              <div style="margin-top:6px;font-size:12px;color:#cbd5e1">
                • Nominee suffers -4.0% individual polling drag (-2 Quality, -10 Popularity)<br>
                • National committee suburban approval absorbs -1.5% ding<br>
                • Candidate's aligned faction appreciates committee loyalty (+4 Happiness)<br>
                • Seat remains contested on the general election ballot
              </div>
            </div>
            <span style="font-size:12px;white-space:nowrap;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,0.4);color:#facc15;align-self:flex-start">$3.5M Treasury</span>
          </button>
          <button type="button" class="button" data-action="resolve-scandal-crisis" data-crisis-option="abandon" style="justify-content:space-between;text-align:left;padding:14px;border:1px solid hsl(7 62% 59% / 0.5);background:rgba(239, 68, 68, 0.1);">
            <div>
              <b style="font-size:14px;color:#fca5a5">Abandon and Disavow Nominee</b>
              <small style="display:block;color:#fecaca;margin-top:4px">Cut off committee funding, withdraw endorsement, and protect the national party brand.</small>
              <div style="margin-top:6px;font-size:12px;color:#cbd5e1">
                • Protects national party brand (+2 Independent Trust)<br>
                • Nominee suffers catastrophic -18.0% collapse (effectively conceding seat)<br>
                • Candidate's aligned faction is furious (-14 Happiness & Faction Bolt Warning)
              </div>
            </div>
            <span style="font-size:12px;white-space:nowrap;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,0.4);color:#94a3b8;align-self:flex-start">No Treasury Cost</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function activeV159DecisionModalMarkup() {
  if (game?.pendingContingentElection && !game.pendingContingentElection.resolved) return contingentElectionModalMarkup();
  if (Array.isArray(game?.pendingKingmakerNegotiations) && game.pendingKingmakerNegotiations.length > 0) return kingmakerModalMarkup();
  if (game?.identityCrisis?.triggered && !game.identityCrisis.resolved) return identityCrisisModalMarkup();
  if (game?.pendingAscensionGauntletModal) return ascensionGauntletModalMarkup();
  if (game?.pendingDebateStageEvent) return debateStageModalMarkup();
  if (game?.pendingChamberReformChoice) return chamberReformChoiceModalMarkup();
  if (game?.pendingElectoralReformEvent) return electoralReformModalMarkup();
  return '';
}

function renderSuccessionCrisisModalMarkup(game) {
  if (!game?.founderLegacy?.active || !game.founderLegacy.successionTriggered || game.founderLegacy.successionResolved) {
    return '';
  }
  const founderName = game.founderLegacy.founderName || game?.player?.leaderName || game?.customLeader?.name || 'The Founding Chair';
  const reason = game.founderLegacy.successionTriggerReason;
  const reasonText = reason === 'retirement'
    ? `${safe(founderName)} has stepped down from active leadership, stepping aside after defining an era.`
    : reason === 'major_defeat'
      ? `A devastating electoral cycle has shaken ${safe(founderName)}'s grip on the national movement.`
      : `The initial charismatic momentum surrounding ${safe(founderName)}'s founding banner has crested.`;

  // REQ-256: Interpolate founderName and active archetype traits into succession option descriptions
  const activeTraitPhrases = [];
  if (Array.isArray(game?.founderLegacy?.activeTraits)) {
    activeTraitPhrases.push(...game.founderLegacy.activeTraits);
  }
  if (Array.isArray(game?.founderLegacy?.archetypeTraits)) {
    activeTraitPhrases.push(...game.founderLegacy.archetypeTraits);
  }
  if (Array.isArray(game?.archetypeTraits)) {
    activeTraitPhrases.push(...game.archetypeTraits);
  }

  // Origin archetype
  const originId = game?.customParty?.originStoryId || game?.player?.customOrigin || game?.customOrigin || game?.founderLegacy?.originStoryId;
  const allOrigins = window.PartyChairData?.CUSTOM_PARTY_ORIGINS || [];
  const originObj = allOrigins.find((o) => o.id === originId);
  if (originObj?.name && !activeTraitPhrases.includes(originObj.name)) {
    activeTraitPhrases.push(originObj.name);
  }

  // Leader archetype
  const archId = game?.founderLegacy?.founderArchetypeId || game?.customLeaderArchetype || game?.player?.leaderArchetype || game?.player?.archetype;
  const allArchs = window.PartyChairData?.CUSTOM_LEADER_ARCHETYPES || window.PartyChairData?.STARTING_LEADER_ARCHETYPES || [];
  const archObj = allArchs.find((a) => a.id === archId);
  if (archObj && !activeTraitPhrases.includes(archObj.name || archObj.label)) {
    activeTraitPhrases.push(archObj.name || archObj.label);
  }

  // Charter traits
  const charterTraitIds = game?.customParty?.charterTraitIds || game?.player?.customCharterTraits || game?.customCharterTraits || [];
  const allCharterTraits = window.PartyChairData?.CUSTOM_CHARTER_TRAITS || [];
  if (Array.isArray(charterTraitIds)) {
    charterTraitIds.forEach((tId) => {
      const tr = allCharterTraits.find((t) => t.id === tId);
      if (tr?.name && !activeTraitPhrases.includes(tr.name)) {
        activeTraitPhrases.push(tr.name);
      }
    });
  }

  const traitAtmosphere = activeTraitPhrases.length > 0
    ? activeTraitPhrases.join(' and ')
    : 'founding ethos';

  return `
    <div class="succession-modal-overlay">
      <div class="succession-modal-panel">
        <div class="eyebrow" style="color:var(--gold)">Historical Transition · Party Succession</div>
        <h2 style="margin:6px 0 12px;font-size:22px;color:var(--text)">Survive the Founder: The First Succession Crisis</h2>
        <p style="font-size:14px;color:var(--text);line-height:1.5;margin-bottom:12px">
          ${safe(reasonText)} Every political movement forged in the image of a singular founder faces an existential crossroads: does the party dissolve into nostalgia, tear itself apart in factional strife, or institutionalize into a lasting national force?
        </p>
        <p style="font-size:13px;color:var(--text-muted);font-style:italic;margin-bottom:16px">
          Choose how the national committee navigates this historic leadership mantle:
        </p>
        <div class="succession-paths-grid">
          <div class="succession-card">
            <div>
              <h4>Institutionalize the Machine</h4>
              <p>Fade ${safe(founderName)}'s personal branding into the permanent party infrastructure. Guided by the movement's foundational ${safe(traitAtmosphere)}, the party institutionalizes into a durable national organization rather than a personality cult.</p>
              <div class="succession-effect">
                <b>Institutional Fortification:</b> Grassroots organizers and machine factions rally behind stable governance; short-term fundraising dips as casual donors recalibrate.
              </div>
            </div>
            <button type="button" class="button button-gold" data-action="resolve-succession-crisis" data-path="institutionalize">
              Institutionalize Party Apparatus
            </button>
          </div>
          <div class="succession-card">
            <div>
              <h4>Anoint a Handpicked Heir</h4>
              <p>${safe(founderName)} formally endorses a trusted protégé to inherit the mantle. Rooted in ${safe(founderName)}'s heritage of ${safe(traitAtmosphere)}, charismatic continuity endures, though ambitious rivals within the leadership bench may quietly grumble.</p>
              <div class="succession-effect">
                <b>Enduring Charisma:</b> Carries forward substantial donor enthusiasm and grassroots loyalty; non-endorsed factions show mild wariness.
              </div>
            </div>
            <button type="button" class="button button-gold" data-action="resolve-succession-crisis" data-path="anoint_heir">
              Anoint Designated Heir
            </button>
          </div>
          <div class="succession-card">
            <div>
              <h4>Open Factional Power Struggle</h4>
              <p>Refuse to crown a designated successor to ${safe(founderName)} from above and let the factions contest party supremacy in an open brawl. High drama tested against ${safe(founderName)}'s charter of ${safe(traitAtmosphere)} will either forge a battle-tested new vanguard or expose internal fractures.</p>
              <div class="succession-effect">
                <b>Unvarnished Mandate:</b> Emergent leadership is determined purely by internal faction strength; tests the raw loyalty of your coalition base.
              </div>
            </div>
            <button type="button" class="button button-gold" data-action="resolve-succession-crisis" data-path="power_struggle">
              Open the Floor to Contest
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

if (typeof window !== 'undefined') {
  window.renderSuccessionCrisisModalMarkup = renderSuccessionCrisisModalMarkup;
  if (window.PartyChairApp) {
    window.PartyChairApp.renderSuccessionCrisisModalMarkup = renderSuccessionCrisisModalMarkup;
  }
}

function renderInternalAnchorCrisisModalMarkup(game) {
  if (!game?.activeAnchorCrisis || game.activeAnchorCrisis.resolved) {
    return '';
  }
  const fId = game.activeAnchorCrisis.factionId;
  const f = (game.factions || []).find((x) => x.id === fId);
  const fName = f?.name || (fId === 'dem_liberal_establishment' ? 'The Liberal Establishment' : 'Nationalist Populists (MAGA)');
  const partyName = fId === 'dem_liberal_establishment' ? 'Democratic' : 'Republican';

  return `
    <div class="anchor-crisis-overlay">
      <div class="anchor-crisis-panel">
        <div class="eyebrow" style="color:#ef4444">Emergency Factional Alarm · High-Stakes Revolt</div>
        <h2 style="margin:6px 0 12px;font-size:22px;color:#fff">Internal Anchor Crisis: ${safe(fName)} in Open Rebellion</h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.5;margin-bottom:12px">
          As an ironclad cornerstone of the ${safe(partyName)} coalition, <b>${safe(fName)}</b> cannot bolt the party or defect to rivals. However, their profound dissatisfaction has boiled over into an unmitigated party crisis.
        </p>
        <div style="background:rgba(239,68,68,0.12);border:1px solid #ef4444;border-radius:6px;padding:12px 14px;margin-bottom:16px">
          <b style="color:#fca5a5;font-size:13px;display:block;margin-bottom:4px">Atmospheric Impact of Factional Paralysis:</b>
          <ul style="margin:0;padding-left:18px;color:#e2e8f0;font-size:12.5px;line-height:1.4">
            <li><b>Turnout Resistance:</b> Grassroots field operations face demobilization and sluggish door-knocking across base jurisdictions.</li>
            <li><b>Capital Strike:</b> Major institutional financiers and bundlers withhold checks until leadership restores ideological order.</li>
            <li><b>Primary Threat:</b> Rebellious primary challengers prepare to contest vulnerable incumbents across state battlegrounds.</li>
          </ul>
        </div>
        <p style="font-size:13px;color:var(--text-muted);font-style:italic;margin-bottom:18px">
          The national committee must convene emergency negotiations to address core platform grievances and restore internal confidence before Election Night.
        </p>
        <button type="button" class="button button-gold" data-action="resolve-anchor-crisis" style="width:100%;padding:12px;font-size:14px;font-weight:700">
          Acknowledge Crisis & Dispatch Envoys to Convene Talks
        </button>
      </div>
    </div>
  `;
}

function campaignMarkup() {
  const player = game.player;
  const identity = playerIdentity();
  const currentPp = window.PartyChairEngine?.getPoliticalPower
    ? window.PartyChairEngine.getPoliticalPower(game, 'player')
    : Math.min(9999, Math.max(0, Math.round(Number(game?.politicalPower ?? game?.parties?.[identity]?.politicalPower ?? game?.parties?.player?.politicalPower ?? 0))));
  const customEmblemSvg = player.custom && player.customEmblem ? renderCustomEmblemSvg(player.customEmblem) : '';
  const stateControlCount = Object.values(game.stateLegislatures || {}).filter((chambers) => chambers?.[0] === identity).length;
  const stateSeatTotal = window.PartyChairData.VERSION_05_STATE_HOUSE_SEATS.totalSeats;
  const stateSenateControlCount = Object.entries(game.stateLegislatures || {}).filter(([st, chambers]) => st !== 'NE' && chambers?.[1] === identity).length;
  const stateSenateSeatTotal = window.PartyChairData?.STATE_SENATE_TOTAL_SEATS || 1924;
  const tab = currentTab();
  const tabs = [
    { id: 'actions', label: 'Actions', eyebrow: 'The Recruitment Phase' },
    { id: 'map', label: 'Map', eyebrow: 'National Landscape' },
    { id: 'states', label: 'States', eyebrow: '50-State Directory' },
    { id: 'governing', label: 'Governing', eyebrow: 'Conditions & Statutes' },
    { id: 'forecast', label: 'Forecast', eyebrow: 'Election Projections & Forecasts' },
    { id: 'party-info', label: 'Party Information', eyebrow: 'Party Standing & Metrics' },
    { id: 'politicians', label: 'Politicians', eyebrow: 'Party Rosters & Officeholders' },
    { id: 'finance', label: 'Finance & PACs', eyebrow: 'Outside Spending & Donor Blocs' },
    { id: 'factions', label: 'Factions', eyebrow: `${(game?.factions || []).length || 37} National Factions & State Allocations` },
  ];
  // [v0.18.4 COALITION-POLITICS] Strict era-gated Diplomacy Hub tab
  if (window.CoalitionPoliticsSystem?.isDiplomacyHubUnlocked?.(game)) {
    tabs.push({ id: 'diplomacy-hub', label: 'Diplomacy Hub', eyebrow: 'Coalition & Splinter Diplomacy' });
  }

  let viewportContent = '';
  if (tab === 'map') viewportContent = mapTabMarkup();
  else if (tab === 'states') viewportContent = statesTabMarkup();
  else if (tab === 'governing') viewportContent = window.GovernmentUI.render(game);
  else if (tab === 'forecast') viewportContent = forecastTabMarkup();
  else if (tab === 'party-info') viewportContent = partyInfoTabMarkup();
  else if (tab === 'politicians') viewportContent = window.PoliticiansDirectoryUI ? window.PoliticiansDirectoryUI.renderPoliticiansDirectoryTab(game) : '';
  else if (tab === 'finance') viewportContent = renderFinanceTab(game);
  else if (tab === 'factions') viewportContent = factionsTabMarkup();
  else if (tab === 'diplomacy-hub' && window.CoalitionPoliticsSystem?.isDiplomacyHubUnlocked?.(game)) viewportContent = window.CoalitionPoliticsSystem.renderDiplomacyHubTab(game);
  else viewportContent = actionsTabMarkup();

  const currentPpHud = window.PartyChairEngine?.getPoliticalPower
    ? window.PartyChairEngine.getPoliticalPower(game)
    : Math.min(9999, Math.max(0, Math.round(Number(game.politicalPower ?? 50))));
  const currentPpDisplay = Number(currentPp || 0).toLocaleString('en-US');
  const currentPpHudDisplay = Number(currentPpHud || 0).toLocaleString('en-US');

  return `
    <header class="topbar">
      <div class="brand"><img class="brand-icon" src="assets/coalition-builder-icon.svg" alt=""> COALITION BUILDER: <i>PARTY CHAIR</i></div>
      <div class="top-status">
        <span style="--party:${player.color}" class="status-party">${safe(player.name)}</span>
        <span class="status-divider"></span>
        <span>${game.phase === 'organizing' ? `${game?.year || 2028} · THE RECRUITMENT PHASE (${currentPpHudDisplay} PP Available)` : game.campaign?.active ? `${game?.year || 2028} · CAMPAIGN MONTH ${game.campaign.week}/5` : `${game?.year || 2028} · ELECTION COMPLETE`}</span>
        ${window.PartySystemsUI ? window.PartySystemsUI.renderTopBarEraBadge(game) : ''}
        ${/* [v0.18.4 MEDIA-SHOCKS] */ window.MediaShocksSystem ? window.MediaShocksSystem.renderTopHudPill(game) : ''}
        ${window.AtlasMultiplayerSystem ? window.AtlasMultiplayerSystem.renderHeaderControls(game) : ''}
        <button type="button" class="text-button" id="open-primary-archive-8" data-dup-id="open-primary-archive">Primary Archive</button>
        <button type="button" class="text-button" id="open-save-slots-9" data-dup-id="open-save-slots">Saves (5 Slots)</button>
        <button type="button" class="text-button" id="new-game">New party</button>
      </div>
    </header>

    <main class="screen campaign-screen ${robotPartyThemeClass()}">
      <section class="dashboard-head">
        <div style="display:flex;align-items:center;gap:16px">
          ${customEmblemSvg ? `<div class="dashboard-custom-emblem" style="width:48px;height:48px;color:${player.color || 'var(--gold)'}">${customEmblemSvg}</div>` : ''}
          <div>
            <div class="eyebrow">Coalition Builder: Party Chair · Version 1.2.7</div>
            <h1>${safe(player.name)}</h1>
            ${player.custom && player.customMotto ? `<div class="custom-party-motto" style="font-style:italic;color:var(--gold);font-size:13.5px;margin:2px 0 6px">“${safe(player.customMotto)}”</div>` : ''}
            <p>${game?.year || 2028} cycle · ${safe(templateForDisplay(player.baseTemplateId))} · ${game.phase === 'organizing' ? `${currentPpHudDisplay} Political Power available before primaries & Campaign Phase` : game.campaign?.active ? `Campaign Month ${game.campaign.week} of 5 · ${5 - game.campaign.week} months to Election Night` : `${game?.year || 2028} general election complete`}</p>
          </div>
        </div>
        <div class="v07-header-badges">
          ${institutionalStatusBadgeMarkup(game)}
          ${partyDoctrineBadgeMarkup(game)}
          ${game?.minorityGovernments?.active ? '<span class="v07-happiness-pill" style="border-color:#94a3b8;color:#cbd5e1">Minority Gov · No Party Control</span>' : ''}
          ${window.PartySystemsUI?.renderCoalitionStabilityHud ? window.PartySystemsUI.renderCoalitionStabilityHud(game) : ''}
          <span class="v07-happiness-pill" data-hud-pill="political-power">Political Power: <b>${currentPpDisplay}/9,999 PP</b></span>
            <span class="v07-happiness-pill" data-hud-pill="legitimacy" title="1 point per 100,000 represented. Your share of all points determines governing access.">${window.GovernmentUI.standing(window.PartyChairEngine.getGoverningTier(game))}</span>
          <span class="v07-happiness-pill">Sitting Member Happiness: <b>${Math.round(game.sittingMemberHappiness ?? 70)}/100</b></span>
          ${game.campaign?.active
            ? `<span class="v07-happiness-pill">Campaign Actions: <b>${game.campaign.monthlyActionsLeft ?? game.campaign.weeklyActionsLeft ?? 8}/${game.campaign.maxMonthlyActions || 8}</b></span>
               <span class="v07-happiness-pill">Wave Momentum: <b>${game.campaign.waveMomentum >= 0 ? 'D' : 'R'}+${Math.abs(game.campaign.waveMomentum || 0).toFixed(1)}</b></span>`
            : `<span class="v07-happiness-pill">Political Power: <b>${currentPpHudDisplay} PP</b></span>`}
        </div>
      </section>

      ${renderPresidentialDelegateTrackerMarkup(game)}

      <section class="resource-strip panel">
        <div class="resource-main"><small>National Committee Budget</small><b>${money(game.treasury)}</b>${institutionalStatusBadgeMarkup(game, true)}</div>
        <div class="resource-main" data-hud-resource="political-power"><small>Political Power</small><b>${currentPpDisplay} PP</b><span>Max 9,999 · Rolls over</span></div>
        <div class="resource-main"><small>Represented Voters</small><b>${formatMillions(modeledVotersForParty(identity))}M</b><span>of ${formatMillions(totalModeledElectorate())}M represented voters${game?.partySystems?.robotCitizenship?.active ? ' (Human + Synthetic)' : ''}</span></div>
        <div class="resource-main"><small>50-State Chapters</small><b>${totalPlayerStateChapters().toLocaleString()}</b><span>Incl. Youth Chapters</span></div>
        <div class="resource-main"><small>State Houses Controlled</small><b>${stateControlCount}</b><span>${playerStateHouseSeats().toLocaleString()} of ${stateSeatTotal.toLocaleString()} seats</span></div>
        <div class="resource-main"><small>State Senates Controlled</small><b>${stateSenateControlCount}</b><span>${playerStateSenateSeats().toLocaleString()} of ${stateSenateSeatTotal.toLocaleString()} seats</span></div>
        <div class="resource-main"><small>Minor Statewide Offices Controlled</small><b>${playerMinorStatewideOfficesCount()}</b><span>of ${totalMinorStatewideOfficesCount()} statewide offices</span></div>
        <div class="resource-main"><small>Governorships Controlled</small><b>${playerGovernorshipsCount()}</b><span>of 50 state executives</span></div>
        <div class="resource-main"><small>U.S. Senate Seats</small><b>${playerSenateSeats()}</b><span>of ${Number(game?.federalReforms?.totalSenateSeats || game?.totalSenateSeats || 100)} Senate seats</span></div>
        <div class="resource-main"><small>U.S. House Seats</small><b>${playerHouseSeats()}</b><span>of ${Number(game?.federalReforms?.totalHouseSeats || game?.totalHouseSeats || 435).toLocaleString()} House seats</span></div>
      </section>

      <nav class="v07-tabbar" role="tablist" aria-label="Main Game Views">
        ${tabs.map((t) => `<button type="button" role="tab" aria-selected="${tab === t.id}" data-main-tab="${t.id}" class="v07-tab-btn ${tab === t.id ? 'selected' : ''}">
          <small>${safe(t.eyebrow)}</small>
          <b>${safe(t.label)}${t.id === 'governing' ? window.GovernmentUI.badge(game) : ''}</b>
        </button>`).join('')}
      </nav>

      <div class="v07-tab-viewport">
        ${viewportContent}
      </div>

      ${questModalOpen ? questSelectionModalMarkup() : ''}
      ${commissionPollModalOpen ? commissionPollModalMarkup() : ''}
      ${commissionedPollsModalOpen ? commissionedPollsModalMarkup() : ''}
      ${summitModalOpen ? summitModalMarkup() : ''}
      ${activeV159DecisionModalMarkup()}
      ${renderPresidentialModals(game)}
      ${renderBallotCrisisModalMarkup(game)}
      ${renderScandalCrisisModalMarkup(game)}
      ${renderSuccessionCrisisModalMarkup(game)}
      ${renderInternalAnchorCrisisModalMarkup(game)}
      ${game?.pendingTierUpModal ? `
        <div class="modal-backdrop" id="tier-up-modal-overlay" style="position:fixed;inset:0;background:rgba(5,10,18,0.82);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px">
          <div class="panel" style="max-width:520px;width:100%;border:2px solid var(--gold);padding:22px;background:#0e1726">
            <div class="eyebrow" style="color:var(--gold)">★ Institutional Tier Promotion · ${game.pendingTierUpModal.year || game.year}</div>
            <h2 style="margin:6px 0 8px">Congratulations! Reached Tier ${game.pendingTierUpModal.newTier}: ${safe(game.pendingTierUpModal.tierName)}</h2>
            <p style="font-size:13px;color:var(--muted);margin:0 0 12px">Your party has ascended from Tier ${game.pendingTierUpModal.prevTier} to Tier ${game.pendingTierUpModal.newTier} (${game.pendingTierUpModal.focusSlots} Party Focus Slots unlocked). Here's what changed:</p>
            <ul style="margin:0 0 16px;padding-left:18px;font-size:13px;line-height:1.55">
              ${(game.pendingTierUpModal.perks || []).map((p) => `<li>${safe(p)}</li>`).join('')}
            </ul>
            <button type="button" class="button button-gold" id="btn-dismiss-tier-up-modal" style="width:100%;font-weight:700">Continue →</button>
          </div>
        </div>
      ` : ''}
      ${game?.pendingTier3RealignmentModal ? `
        <div class="modal-backdrop" id="tier3-realignment-modal-overlay" style="position:fixed;inset:0;background:rgba(5,10,18,0.82);z-index:9998;display:flex;align-items:center;justify-content:center;padding:20px">
          <div class="panel" style="max-width:560px;width:100%;border:2px solid var(--gold);padding:22px;background:#0e1726">
            <div class="eyebrow" style="color:var(--gold)">${safe(game.pendingTier3RealignmentModal.eyebrow || '★ Tier 3 Ideological Realignment')}</div>
            <h2 style="margin:6px 0 10px">${safe(game.pendingTier3RealignmentModal.headline || 'Major Faction Realignment')}</h2>
            <p style="font-size:13.5px;color:var(--text);line-height:1.6;margin:0 0 16px">${safe(game.pendingTier3RealignmentModal.body || '')}</p>
            <button type="button" class="button button-gold" id="btn-dismiss-tier3-realignment-modal" style="width:100%;font-weight:700">Acknowledge Realignment →</button>
          </div>
        </div>
      ` : ''}
      ${/* [v0.18.4 LEADING-FACTION] */ (window.LeadingFactionSystem && game?.pendingLeadingFactionChallenge ? window.LeadingFactionSystem.renderLeadingFactionChallengeModal(game, safe) : '')}
      ${window.PartySystemsUI ? (window.PartySystemsUI.renderActivePartySystemsModal ? window.PartySystemsUI.renderActivePartySystemsModal(game) : window.PartySystemsUI.renderRealignmentModal(game)) : ''}
      ${eraDossierModalOpen && window.PartySystemsUI ? window.PartySystemsUI.renderEraDossierModal(game) : ''}

      <footer class="footer"><span>COALITION BUILDER: PARTY CHAIR · V1.2.7</span><span>${formatMillions(totalModeledElectorate())}M Represented Voters Model · Local Autosave</span></footer>
    </main>`;
}

function renderPendingFactionUltimatumModalMarkup(g) {
  const pending = Array.isArray(g?.pendingFactionUltimatums) ? g.pendingFactionUltimatums.filter(Boolean) : [];
  if (!pending.length) return '';
  const ult = pending[0];
  return `
    <div class="modal-backdrop" id="faction-ultimatum-modal-overlay" style="position:fixed;inset:0;background:rgba(5,10,18,0.85);z-index:10025;display:flex;align-items:center;justify-content:center;padding:20px">
      <div class="panel" style="max-width:560px;width:100%;border:2px solid #ef4444;padding:24px;background:#0e1726">
        <div class="eyebrow" style="color:#f87171">Coalition Ultimatum · Immediate Decision Required</div>
        <h2 style="margin:6px 0 8px">${safe(ult.factionName || 'Coalition Faction')} Demands Resolution</h2>
        <p style="font-size:13.5px;color:#cbd5e1;line-height:1.5;margin:0 0 12px">${safe(ult.reason || 'A restive faction in your coalition is threatening to walk out unless leadership responds now.')}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;font-size:12.5px">
          <div style="padding:10px;border-radius:8px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.35)">
            <b style="color:#6ee7b7">Accept Ultimatum</b>
            <p style="margin:4px 0 0;color:var(--muted)">${safe(ult.acceptSummary || 'Accommodate faction demands (+18 Happiness, -50 Friction).')}</p>
          </div>
          <div style="padding:10px;border-radius:8px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.35)">
            <b style="color:#fca5a5">Reject Ultimatum</b>
            <p style="margin:4px 0 0;color:var(--muted)">${safe(ult.rejectSummary || 'Faction immediately becomes an unaffiliated free agent.')}</p>
          </div>
        </div>
        <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">
          <button type="button" class="button" data-resolve-faction-ultimatum="reject" data-ultimatum-id="${safe(ult.id || ult.factionId)}" style="border-color:#ef4444;color:#fca5a5">Reject (Bolt to Unaffiliated)</button>
          <button type="button" class="button button-gold" data-resolve-faction-ultimatum="accept" data-ultimatum-id="${safe(ult.id || ult.factionId)}">Accept Ultimatum</button>
        </div>
      </div>
    </div>
  `;
}

function renderPpMilestoneModalMarkup(g) {
  const popups = Array.isArray(g?.pendingMilestonePopups) ? g.pendingMilestonePopups.filter(Boolean) : [];
  if (!popups.length) return '';
  const totalBonus = popups.reduce((s, m) => s + Number(m.pp || 0), 0);
  return `
    <div class="modal-backdrop" id="pp-milestone-modal-overlay" style="position:fixed;inset:0;background:rgba(5,10,18,0.82);z-index:10010;display:flex;align-items:center;justify-content:center;padding:20px">
      <div class="panel" style="max-width:540px;width:100%;border:2px solid var(--gold);padding:22px;background:#0e1726">
        <div class="eyebrow" style="color:var(--gold)">★ Historic Party Milestone · +${totalBonus.toLocaleString('en-US')} Political Power</div>
        <h2 style="margin:6px 0 8px">Movement Breakthrough${popups.length > 1 ? 's' : ''} Achieved!</h2>
        <p style="font-size:13px;color:var(--muted);margin:0 0 14px">Your party reached historic institutional and electoral benchmarks and earned bonus Political Power:</p>
        <ul style="margin:0 0 18px;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:8px">
          ${popups.map((m) => `
            <li style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;background:#101a26;border:1px solid rgba(226,189,112,0.35);border-radius:8px">
              <div>
                <b style="font-size:13.5px">${safe(m.title)}</b>
                ${m.description ? `<div style="font-size:12px;color:var(--muted);margin-top:2px">${safe(m.description)}</div>` : ''}
              </div>
              <span style="font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(226,189,112,0.18);color:var(--gold);white-space:nowrap">+${Number(m.pp || 0).toLocaleString('en-US')} PP</span>
            </li>
          `).join('')}
        </ul>
        <button type="button" class="button button-gold" id="btn-dismiss-pp-milestones" style="width:100%;font-weight:700">Claim &amp; Continue →</button>
      </div>
    </div>
  `;
}

function syncGameSessionState() {
  if (!game) return;
  if (game.phase === 'organizing') {
    game.organizingActionsRemaining = 0;
    game.actionsLeft = 0;
  }

  // Bug 2 Fix: Pre-initialize game.priorities and game.priorities.additional so listeners & DOM match reliably
  const maxFocusSlots = getPlayerMaxFocusSlots(game);
  if (!game.priorities) {
    game.priorities = {
      main: game.activeOverallQuest ? [game.activeOverallQuest] : [],
      additional: [],
      offeredQuestIds: [],
      lockedMainPriorities: [],
      redrawCount: 0,
      handLocked: false,
    };
  }
  if (!Array.isArray(game.priorities.additional)) {
    game.priorities.additional = [];
  }
  if (game.priorities.additional.length > maxFocusSlots) {
    game.priorities.additional = game.priorities.additional.slice(0, maxFocusSlots);
  }
  while (game.priorities.additional.length < maxFocusSlots) {
    const idx = game.priorities.additional.length;
    if (idx === 0) game.priorities.additional.push({ type: 'issue', targetId: (game.issuePriorities && game.issuePriorities[0]) || '' });
    else if (idx === 1) game.priorities.additional.push({ type: 'issue', targetId: (game.issuePriorities && game.issuePriorities[1]) || '' });
    else if (idx === 2) game.priorities.additional.push({ type: 'issue', targetId: (game.issuePriorities && game.issuePriorities[2]) || '' });
    else if (idx === 3) game.priorities.additional.push({ type: 'region', targetId: (game.regionalPriorities && game.regionalPriorities[0]) || '' });
    else game.priorities.additional.push({ type: 'issue', targetId: '' });
  }
}

// ============================================================================
// REQ-220 - REQ-223: DECISION DESK BROADCAST SCREEN & PLAYBACK
// ============================================================================

let electionNightInterval = null;
let primaryAutoPlayInterval = null;

function stopPrimaryAutoPlayback() {
  if (primaryAutoPlayInterval) {
    clearInterval(primaryAutoPlayInterval);
    primaryAutoPlayInterval = null;
  }
}

function ensurePrimaryAutoPlayback() {
  const p = game?.activePresidentialPrimary;
  if (!game || game.phase !== 'presidential-primary' || !p || p.stage === 'complete' || p.paused || p.autoPlay === false) {
    stopPrimaryAutoPlayback();
    return;
  }
  const speed = [1, 2, 4].includes(Number(p.speed)) ? Number(p.speed) : 1;
  const stepMs = Math.max(1200, Math.round((Number(p.intervalMs) || 8000) / speed));
  if (primaryAutoPlayInterval && primaryAutoPlayInterval._stepMs === stepMs) return;
  stopPrimaryAutoPlayback();
  const handle = setInterval(() => {
    const curP = game?.activePresidentialPrimary;
    if (!game || game.phase !== 'presidential-primary' || !curP || curP.stage === 'complete' || curP.paused || curP.autoPlay === false) {
      stopPrimaryAutoPlayback();
      return;
    }
    game = window.PartyChairEngine.takeAction(game, 'advance-primary-day', {});
    if (typeof saveGame === 'function') saveGame(game);
    if (typeof render === 'function') render();
    if (!game?.activePresidentialPrimary || game.activePresidentialPrimary.stage === 'complete') {
      stopPrimaryAutoPlayback();
    }
  }, stepMs);
  handle._stepMs = stepMs;
  primaryAutoPlayInterval = handle;
}

function buildElectionHoverTooltipHtml(race, snapEval) {
  if (!race) return '';
  const pct = snapEval ? Math.round(snapEval.pct) : (race.isCalled ? 100 : 0);
  const isNotOpenYet = Boolean(snapEval && snapEval.isOpen === false && !snapEval.isCalled && pct === 0);
  if (isNotOpenYet) {
    return `<div style="font-weight:700;font-size:12.5px;margin-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.14);padding-bottom:3px;">${safe(race.name || race.stateId || race.code || 'Race')} <span style="opacity:0.75;font-weight:500;">· Polls Open</span></div><div style="font-size:12px;opacity:0.85;">Polls not closed yet — awaiting returns.</div>`;
  }
  const shares = snapEval?.currentShares || snapEval?.liveShares || race.finalShares || race.shares || null;
  let rowsHtml = '';
  if (shares && typeof shares === 'object' && Object.keys(shares).length > 0) {
    const sorted = Object.entries(shares)
      .filter(([, v]) => Number(v) > 0.05)
      .sort((a, b) => Number(b[1]) - Number(a[1]))
      .slice(0, 5);
    rowsHtml = sorted.map(([pid, val]) => {
      const col = getElectionPartyColor(pid);
      const label = getElectionPartyShort(pid);
      return `<div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;margin-top:2px;"><span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${col};margin-right:6px;"></span>${safe(label)}</span><b>${Number(val).toFixed(1)}%</b></div>`;
    }).join('');
  } else {
    const lead = Math.abs(Number(snapEval?.liveLead ?? race.finalWinningMargin ?? 0));
    const winP = snapEval?.liveLeader || race.finalWinner || 'people';
    const oppP = winP === 'people' ? 'heritage' : 'people';
    const wPct = Math.min(99, Math.max(50, 50 + lead / 2));
    const oPct = Math.max(1, 100 - wPct);
    rowsHtml = `
      <div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;margin-top:2px;"><span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${getElectionPartyColor(winP)};margin-right:6px;"></span>${safe(getElectionPartyShort(winP))}</span><b>${wPct.toFixed(1)}%</b></div>
      <div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;margin-top:2px;"><span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${getElectionPartyColor(oppP)};margin-right:6px;"></span>${safe(getElectionPartyShort(oppP))}</span><b>${oPct.toFixed(1)}%</b></div>
    `;
  }
  const statusTxt = (snapEval?.isCalled || race.isCalled) ? 'CALLED' : `${pct}% Reporting`;
  return `<div style="font-weight:700;font-size:12.5px;margin-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.14);padding-bottom:3px;">${safe(race.name || race.stateId || race.code || 'Race')} <span style="opacity:0.75;font-weight:500;">· ${safe(statusTxt)}</span></div>${rowsHtml}`;
}

function ensureElectionHoverTooltipBound() {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function' || !document.body || window.__enHoverBound) return;
  window.__enHoverBound = true;
  let tip = document.getElementById('en-hover-tooltip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'en-hover-tooltip';
    tip.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;display:none;background:rgba(12,18,32,0.96);color:#f1f5f9;border:1px solid rgba(148,163,184,0.35);border-radius:8px;padding:8px 11px;min-width:175px;box-shadow:0 8px 24px rgba(0,0,0,0.45);font-family:inherit;';
    document.body.appendChild(tip);
  }
  document.addEventListener('pointerover', (e) => {
    if (!game?.electionNight?.active) return;
    const stateEl = e.target?.closest?.('[data-desk-state]');
    const rowEl = e.target?.closest?.('.the-count-row[data-race-id]');
    if (!stateEl && !rowEl) return;
    const enEngine = window.ElectionNightEngine;
    if (!enEngine?.evaluateElectionNightAt || !game.electionNight?.timeline) return;
    const snap = enEngine.evaluateElectionNightAt(game.electionNight.timeline, game.electionNight.elapsedMinutes || 0);
    const activeTab = game.electionNight.activeTab || 'president';
    const allRaces = game.electionNight.timeline.races || [];
    let race = null;
    let snapEval = null;
    if (rowEl) {
      const rid = rowEl.getAttribute('data-race-id');
      snapEval = (snap.theCountRaces || []).find((r) => r.id === rid) || (snap.raceEvaluations || []).find((r) => r.id === rid) || null;
      race = allRaces.find((r) => r.id === rid) || snapEval;
    } else if (stateEl) {
      const stId = stateEl.getAttribute('data-desk-state');
      race = allRaces.find((r) => r.stateId === stId && r.raceKind === activeTab)
        || allRaces.find((r) => r.stateId === stId);
      if (race) snapEval = (snap.theCountRaces || []).find((r) => r.id === race.id) || (snap.raceEvaluations || []).find((r) => r.id === race.id) || null;
    }
    if (!race) return;
    tip.innerHTML = buildElectionHoverTooltipHtml(race, snapEval);
    tip.style.display = 'block';
  });
  document.addEventListener('pointermove', (e) => {
    if (tip.style.display !== 'block') return;
    tip.style.left = `${Math.min(window.innerWidth - 220, e.clientX + 14)}px`;
    tip.style.top = `${Math.min(window.innerHeight - 140, e.clientY + 14)}px`;
  });
  document.addEventListener('pointerout', (e) => {
    if (e.target?.closest?.('[data-desk-state], .the-count-row[data-race-id]')) {
      tip.style.display = 'none';
    }
  });
}

// v0.18.2 (QA Fix #1): In-place DOM patching during Election Night playback — zero innerHTML wipes or flicker
function patchElectionNightLiveDOM() {
  if (typeof document === 'undefined' || !game?.electionNight?.active) return;
  const enEngine = window.ElectionNightEngine;
  if (!enEngine?.evaluateElectionNightAt || !game.electionNight?.timeline) return;
  const snap = enEngine.evaluateElectionNightAt(game.electionNight.timeline, game.electionNight.elapsedMinutes || 0);
  const activeTab = game.electionNight.activeTab || 'president';
  const mapMode = game.electionNight.mapMode || 'called';
  const allRaces = game.electionNight.timeline.races || [];

  // 1 (#4): Patch clock text directly from snap.clockLabel
  const clockEl = document.querySelector('.desk-clock, [data-en-clock]');
  if (clockEl && snap.clockLabel) {
    clockEl.textContent = snap.clockLabel;
  }

  // 1b (#2): Patch EV / Senate / House scoreboard, Sallow Forecast, and Call Ticker from snap.scoreboard / snap.forecast / snap.calls
  const sb = snap.scoreboard || {};
  const evDem = document.querySelector('[data-en-ev="people"]');
  const evRep = document.querySelector('[data-en-ev="heritage"]');
  if (evDem && sb.president) evDem.textContent = String(sb.president.people || 0);
  if (evRep && sb.president) evRep.textContent = String(sb.president.heritage || 0);
  const senDem = document.querySelector('[data-en-senate="people"]');
  const senRep = document.querySelector('[data-en-senate="heritage"]');
  if (senDem && sb.senate) senDem.textContent = String(sb.senate.people || 0);
  if (senRep && sb.senate) senRep.textContent = String(sb.senate.heritage || 0);
  const hseDem = document.querySelector('[data-en-house="people"]');
  const hseRep = document.querySelector('[data-en-house="heritage"]');
  if (hseDem && sb.house) hseDem.textContent = String(sb.house.people || 0);
  if (hseRep && sb.house) hseRep.textContent = String(sb.house.heritage || 0);
  const enBarEl = document.querySelector('[data-en-scoreboard-bar]');
  if (enBarEl && sb[activeTab]) {
    const capAttr = Number(enBarEl.getAttribute('data-en-scoreboard-cap') || 100);
    const built = buildElectionNightScoreboardSegmentsHtml(sb[activeTab], capAttr);
    enBarEl.innerHTML = built.segsHtml;
    const chipsHost = document.querySelector('[data-en-third-chips]');
    if (chipsHost) {
      chipsHost.innerHTML = built.thirdEntries.map(([p, cnt]) => {
        const pCol = getElectionPartyColor(p);
        const pLbl = resolveControlPartyLabel(p, game) || getElectionPartyShort(p);
        return `<span class="score-chip" style="color:${pCol};border-color:${pCol}44;">${safe(pLbl)}: ${cnt}</span>`;
      }).join('');
    }
  }
  const presOddsEl = document.querySelector('[data-en-sallow-forecast="president"]');
  if (presOddsEl && snap.forecast?.presidentialWinOdds) {
    const o = snap.forecast.presidentialWinOdds;
    const dEl = presOddsEl.querySelector('[data-en-odds-dem]');
    const rEl = presOddsEl.querySelector('[data-en-odds-rep]');
    if (dEl) dEl.textContent = `Democrat: ${o.people || 0}%`;
    if (rEl) rEl.textContent = `Republican: ${o.heritage || 0}%`;
  } else {
    const forecastEl = document.querySelector('[data-en-sallow-forecast]');
    if (forecastEl && snap.forecast?.medianSeatsDem !== undefined) {
      forecastEl.textContent = `${snap.forecast.medianSeatsDem} seats`;
    }
  }
  const tickerEl = document.querySelector('[data-en-call-ticker]');
  if (tickerEl && Array.isArray(snap.calls) && snap.calls.length > 0) {
    const latest = snap.calls[0];
    tickerEl.textContent = `${latest.name}: Called for ${getElectionPartyShort(latest.winnerPartyId)} (${latest.timestampLabel || ''})`;
  }

  // 2 (#3): Patch SVG state fills & opacities in-place using Array.find on raceEvaluations
  document.querySelectorAll('[data-desk-state]').forEach((pathEl) => {
    const stId = pathEl.getAttribute('data-desk-state');
    const race = allRaces.find((r) => r.stateId === stId && r.raceKind === activeTab);
    if (!race) return;
    const stEval = (snap.theCountRaces || []).find((r) => r.id === race.id) || (snap.raceEvaluations || []).find((r) => r.id === race.id);
    const isOpen = (game.electionNight.elapsedMinutes || 0) >= (race.closeMinutes || 0);
    const pct = stEval ? stEval.pct : 0;
    const isCalled = stEval ? stEval.isCalled : false;
    const leader = stEval ? stEval.liveLeader : race.finalWinner;
    const lead = stEval ? stEval.liveLead : Math.abs(race.finalWinningMargin || 0);
    if (!isOpen) {
      pathEl.style.fill = '#22304F';
      pathEl.style.fillOpacity = '0.45';
    } else if (isCalled) {
      pathEl.style.fill = getElectionPartyColor(race.finalWinner);
      pathEl.style.fillOpacity = '1';
    } else {
      pathEl.style.fill = getElectionPartyColor(leader);
      pathEl.style.fillOpacity = mapMode === 'margin'
        ? String(Math.round((0.35 + 0.65 * Math.min(1, lead / 15)) * 100) / 100)
        : String(Math.round((0.40 + 0.60 * (pct / 100)) * 100) / 100);
    }
  });

  // 3 (#35): Patch existing "The Count" race rows AND append newly opened states in-place without wiping scroll
  const countContainer = document.querySelector('.the-count-list');
  (snap.theCountRaces || []).filter((r) => r.raceKind === activeTab).forEach((r) => {
    let row = document.querySelector(`.the-count-row[data-race-id="${r.id}"]`);
    const col = getElectionPartyColor(r.liveLeader);
    if (!row && countContainer) {
      const div = document.createElement('div');
      div.className = 'the-count-row';
      div.setAttribute('data-race-id', r.id);
      div.innerHTML = `<span class="count-code">${safe(r.code)}</span><span class="count-name">${safe(r.name)}</span><span class="count-lead" style="color:${col}">${safe(getElectionPartyShort(r.liveLeader))} +${Math.abs(r.liveLead).toFixed(1)}</span><span class="count-progress"><span class="count-progress-fill" style="width:${Math.round(r.pct)}%;background:${col}"></span></span><span class="count-status ${r.isCalled ? 'called' : 'pct'}">${r.isCalled ? 'CALLED' : `${Math.round(r.pct)}%`}</span>`;
      countContainer.appendChild(div);
      return;
    }
    if (!row) return;
    const leadEl = row.querySelector('.count-lead');
    const fillEl = row.querySelector('.count-progress-fill');
    const statEl = row.querySelector('.count-status');
    if (leadEl) { leadEl.textContent = `${getElectionPartyShort(r.liveLeader)} +${Math.abs(r.liveLead).toFixed(1)}`; leadEl.style.color = col; }
    if (fillEl) { fillEl.style.width = `${Math.round(r.pct)}%`; fillEl.style.background = col; }
    if (statEl) { statEl.textContent = r.isCalled ? 'CALLED' : `${Math.round(r.pct)}%`; statEl.className = `count-status ${r.isCalled ? 'called' : 'pct'}`; }
  });

  // 4 (#34): Prepend newly called races into the "Just Called" feed in-place
  const calledFeed = document.querySelector('.just-called-list, .just-called-feed');
  if (calledFeed && Array.isArray(snap.calls)) {
    snap.calls.slice(0, 20).reverse().forEach((c) => {
      if (calledFeed.querySelector(`.just-called-item[data-call-id="${c.id}"]`)) return;
      const qn = calledFeed.querySelector('.quiet-note');
      if (qn) qn.remove();
      const item = document.createElement('div');
      item.className = 'just-called-item';
      item.setAttribute('data-call-id', c.id);
      const pCol = getElectionPartyColor(c.winnerPartyId);
      const pSh = getElectionPartyShort(c.winnerPartyId);
      item.innerHTML = `<div class="just-called-row"><div class="just-called-left"><span class="just-called-badge">${safe(String(c.raceKind || '').toUpperCase().slice(0, 4))}</span><span class="just-called-name">${safe(c.name)}</span></div><div class="just-called-right"><span class="just-called-party-pill" style="background:${pCol}">${safe(pSh)}${c.electoralVotes ? ` · ${c.electoralVotes} EV` : ''}</span><span class="just-called-time">${safe(c.timestampLabel || '')}</span></div></div>`;
      calledFeed.prepend(item);
    });
  }

  // 5 (#36): Update Breaking Call banner in-place when a clinch occurs mid-broadcast
  const breakHost = document.querySelector('[data-en-breaking-host]');
  if (breakHost && snap.breakingCall && !game.electionNight.breakingBannerDismissed) {
    if (breakHost.getAttribute('data-breaking-key') !== snap.breakingCall.headline) {
      breakHost.setAttribute('data-breaking-key', snap.breakingCall.headline);
      breakHost.innerHTML = `<div class="breaking-call-banner" style="margin:8px 0;padding:10px 14px;border-radius:8px;background:rgba(226,189,112,0.16);border:1px solid #e2bd70;font-weight:700;">★ ${safe(snap.breakingCall.stamp || 'BREAKING')}: ${safe(snap.breakingCall.headline)}</div>`;
    }
  }
}

function ensureElectionNightPlayback() {
  ensureElectionHoverTooltipBound();
  if (electionNightInterval) return;
  if (!game || !game.electionNight || !game.electionNight.active) return;
  if (game.electionNight.paused || game.electionNight.completed) return;
  if (typeof setInterval !== 'function') return;

  electionNightInterval = setInterval(() => {
    if (!game || !game.electionNight || !game.electionNight.active || game.electionNight.paused || game.electionNight.completed) {
      stopElectionNightPlayback();
      return;
    }
    const speed = game.electionNight.speed || 1;
    const delta = 0.75 * speed;
    const nextMin = Math.min(540, (game.electionNight.elapsedMinutes || 0) + delta);
    game.electionNight.elapsedMinutes = nextMin;
    if (nextMin >= 540) {
      game.electionNight.completed = true;
      stopElectionNightPlayback();
      render();
      return;
    }
    try {
      patchElectionNightLiveDOM();
    } catch (err) {
      console.error('[PartyChair] Election Night live playback error:', err);
      stopElectionNightPlayback();
    }
  }, 250);
}

function stopElectionNightPlayback() {
  if (electionNightInterval) {
    if (typeof clearInterval === 'function') clearInterval(electionNightInterval);
    electionNightInterval = null;
  }
}

function getElectionPartyColor(partyId) {
  return resolveControlPartyColor(partyId, game) || '#64748b';
}

function getElectionPartyShort(partyId) {
  const canon = resolveCanonicalControlPartyId(partyId, game);
  if (canon === 'people') return 'DEM';
  if (canon === 'heritage') return 'GOP';
  if (canon === 'liberty') return 'LIB';
  if (canon === 'green') return 'GRN';
  if (canon === 'constitution') return 'CON';
  if (canon === 'socialist') return 'PFP';
  if (canon === 'independent') return 'IND';
  if (canon === 'split') return 'SPLIT';
  if (canon === 'player') return (game?.player?.short || game?.player?.shortCode || game?.player?.partyCode || 'PLY');
  const meta = lookupCustomOrSpawnedPartyMeta(canon, game);
  if (meta?.short) return meta.short;
  return String(canon || '').slice(0, 3).toUpperCase();
}

function buildElectionNightScoreboardSegmentsHtml(tabScore, totalCap) {
  const cap = Math.max(1, Number(totalCap || 1));
  const byParty = { ...(tabScore?.byParty || {}) };
  if (tabScore?.people && byParty.people === undefined) byParty.people = tabScore.people;
  if (tabScore?.heritage && byParty.heritage === undefined) byParty.heritage = tabScore.heritage;
  const thirdEntries = Object.entries(byParty)
    .filter(([p, cnt]) => p !== 'people' && p !== 'heritage' && Number(cnt) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  const segs = [];
  if (Number(byParty.people || 0) > 0) {
    const pct = Math.min(100, (Number(byParty.people) / cap) * 100);
    segs.push(`<div class="stacked-segment" data-en-seg="people" style="width:${pct.toFixed(2)}%;background:${getElectionPartyColor('people')}" title="Democratic: ${byParty.people}"></div>`);
  }
  thirdEntries.forEach(([pid, cnt]) => {
    const pct = Math.min(100, (Number(cnt) / cap) * 100);
    const col = getElectionPartyColor(pid);
    const lbl = resolveControlPartyLabel(pid, game);
    segs.push(`<div class="stacked-segment" data-en-seg="${safe(pid)}" style="width:${pct.toFixed(2)}%;background:${safe(col)}" title="${safe(lbl)}: ${cnt}"></div>`);
  });
  if (Number(byParty.heritage || 0) > 0) {
    const pct = Math.min(100, (Number(byParty.heritage) / cap) * 100);
    segs.push(`<div class="stacked-segment" data-en-seg="heritage" style="width:${pct.toFixed(2)}%;background:${getElectionPartyColor('heritage')}" title="Republican: ${byParty.heritage}"></div>`);
  }
  return { segsHtml: segs.join(''), thirdEntries };
}

function renderElectionNightScreen() {
  const enEngine = (typeof window !== 'undefined' && window.ElectionNightEngine) || (typeof global !== 'undefined' && global.ElectionNightEngine);
  if (!enEngine) return '<main class="screen election-night-screen"><p>Loading Decision Desk...</p></main>';

  let timeline = game.electionNight.timeline;
  if (!timeline && game.lastElection) {
    timeline = enEngine.buildElectionNightTimeline(game, game.lastElection);
    game.electionNight.timeline = timeline;
  }
  if (!timeline) return '<main class="screen election-night-screen"><p>No election returns available.</p></main>';

  const elapsed = game.electionNight.elapsedMinutes || 0;
  const snapshot = enEngine.evaluateElectionNightAt(timeline, elapsed);
  let activeTab = game.electionNight.activeTab || (timeline.isPresidential ? 'president' : 'senate');
  const mapMode = game.electionNight.mapMode || 'winner';
  const speed = game.electionNight.speed || 1;
  const paused = Boolean(game.electionNight.paused);

  // 1. Header
  const statusPill = snapshot.isFinished
    ? '<span class="desk-status-pill called">★ CALLED</span>'
    : '<span class="desk-status-pill live"><span class="pulse-dot"></span> LIVE</span>';

  const phaseLabels = timeline.isPresidential ? [
    '1. Polls close',
    '2. Early returns',
    '3. Decisive states',
    '4. Presidency called'
  ] : [
    '1. Polls close',
    '2. Early returns',
    '3. Battleground counts',
    '4. All races called'
  ];

  const phaseMarkup = phaseLabels.map((label, idx) => {
    const isAct = (idx + 1) <= snapshot.phaseIndex;
    return `<span class="desk-phase-pip ${isAct ? 'active' : ''}">${safe(label)}</span>`;
  }).join('');

  const speeds = [1, 2, 4, 8];
  const speedPillsMarkup = speeds.map((s) => `
    <button type="button" class="desk-ctrl-btn ${speed === s ? 'active' : ''}" data-desk-action="speed" data-speed="${s}">${s}×</button>
  `).join('');

  // 2. Breaking Banner
  const breakingMarkup = (snapshot.breakingCall && !game.electionNight.breakingBannerDismissed) ? `
    <div class="breaking-banner">
      <span class="breaking-stamp">${safe(snapshot.breakingCall.stamp)}</span>
      <span class="breaking-headline">${safe(snapshot.breakingCall.headline)}</span>
      <button type="button" class="breaking-dismiss" id="desk-btn-dismiss-banner" title="Dismiss">✕</button>
    </div>
  ` : '';

  // [v0.19.5.3] Helper to darken a hex color for flipped seats/states on Election Night
  const darkenHexColor = (hex, factor = 0.62) => {
    if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return hex;
    let h = hex.slice(1);
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6) return hex;
    const r = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(0, 2), 16) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(2, 4), 16) * factor)));
    const b = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(4, 6), 16) * factor)));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  // 3. Race Tabs & Filter ([v0.19.5.3] Statewide Exec tracker removed in favor of Close Race & Flip Tracker)
  const availableTabs = [
    ...(timeline.isPresidential ? [{ id: 'president', label: 'President' }] : []),
    { id: 'senate', label: 'Senate' },
    { id: 'house', label: 'House' },
    { id: 'governors', label: 'Governors' },
    { id: 'state_leg', label: 'State Legislatures' },
  ];
  if (activeTab === 'statewide_executive' || activeTab === 'statewide') {
    activeTab = timeline.isPresidential ? 'president' : 'senate';
    game.electionNight.activeTab = activeTab;
  }

  const tabsMarkup = availableTabs.map((t) => `
    <button type="button" class="desk-tab-pill ${activeTab === t.id ? 'active' : ''}" data-desk-action="tab" data-tab="${t.id}">${safe(t.label)}</button>
  `).join('');

  // 4. Map Rendering for Active Tab
  const _enDml = window.DistrictMapLibrary || null;
  const _enDcStatehood = Boolean(_enDml && _enDml.isDcStatehoodActive(game));
  const stateRows = (_enDml && typeof _enDml.getMapStates === 'function')
    ? _enDml.getMapStates(MAPS.states, game, { isPres: false })
    : MAPS.states.filter((s) => s.id !== 'DC');
  const enHouseByState = {};
  timeline.races.filter((r) => r.raceKind === 'house' && r.stateId).forEach((hr) => {
    enHouseByState[hr.stateId] = enHouseByState[hr.stateId] || {};
    enHouseByState[hr.stateId][hr.finalWinner || 'people'] = (enHouseByState[hr.stateId][hr.finalWinner || 'people'] || 0) + 1;
  });
  const enAdapterCtx = buildMapAdapterContext(
    game,
    activeTab === 'state_leg' ? 'state-legislatures' : (activeTab === 'president' ? 'presidential' : activeTab),
    stateRows,
    game.lastElection,
    { houseCountsByState: enHouseByState, presByState: game.lastElection?.presidentialResults || game.presidentialResults }
  );

  const mapGeometry = stateRows.map((state) => {
    const _enStName = state.name || window.PartyChairData?.STATES?.find((s) => s.id === state.id)?.name || state.id;
    let fillColor = '#22304F';
    let fillOpacity = 0.5;
    let title = `${_enStName} (${state.id})`;
    const enVis = enAdapterCtx.visByState?.[state.id];
    const enExtraCls = (enVis?.cssClasses || []).join(' ');

    // [v0.18.9 STAGE 1 FIX #4] For House tab, aggregate ALL districts in the state (majority party color, purple if no majority)
    if (activeTab === 'house') {
      const stateHouseRaces = timeline.races.filter((r) => r.raceKind === 'house' && r.stateId === state.id);
      if (stateHouseRaces.length > 0) {
        const evalMap = new Map(snapshot.raceEvaluations.map((re) => [re.id, re]));
        const tallies = {};
        let openCount = 0;
        let calledCount = 0;
        let pctSum = 0;
        stateHouseRaces.forEach((hr) => {
          const ev = evalMap.get(hr.id);
          const isOpen = ev ? ev.isOpen : (elapsed >= hr.closeMinutes);
          const isCalled = ev ? ev.isCalled : false;
          if (isOpen) openCount += 1;
          if (isCalled) calledCount += 1;
          pctSum += ev ? (ev.pct || 0) : 0;
          if (isOpen) {
            const p = isCalled ? hr.finalWinner : (ev?.liveLeader || hr.finalWinner);
            if (p) tallies[p] = (tallies[p] || 0) + 1;
          }
        });
        if (openCount === 0) {
          fillColor = '#22304F';
          fillOpacity = 0.45;
          title = `${_enStName} (${state.id}) · ${stateHouseRaces.length} House Seats · Polls close at ${enEngine.formatSimTime(stateHouseRaces[0].closeMinutes)}`;
        } else {
          const avgPct = pctSum / stateHouseRaces.length;
          fillOpacity = calledCount === stateHouseRaces.length ? 1.0 : Math.round((0.45 + 0.55 * (avgPct / 100)) * 100) / 100;
          const sortedTally = Object.entries(tallies).sort((a, b) => b[1] - a[1]);
          const topParty = sortedTally[0]?.[0];
          const topSeats = sortedTally[0]?.[1] || 0;
          const hasMajority = topSeats > (stateHouseRaces.length / 2);
          const anyHouseFlip = stateHouseRaces.some((hr) => evalMap.get(hr.id)?.isCalled && hr.flipped);
          fillColor = (enVis?.bypassDistrictPolygons && enVis?.patternId)
            ? enVis.fill
            : (hasMajority ? (anyHouseFlip ? darkenHexColor(getElectionPartyColor(topParty), 0.65) : getElectionPartyColor(topParty)) : '#8654a4');
          const breakdown = sortedTally.map(([p, cnt]) => `${cnt} ${getElectionPartyShort(p)}`).join(' · ');
          const reformNote = enVis?.tooltipNote ? ` · ${enVis.tooltipNote}` : '';
          title = `${_enStName} (${state.id}) · U.S. House Delegation (${calledCount}/${stateHouseRaces.length} called): ${breakdown}${hasMajority ? '' : ' (No Majority — Split)'}${reformNote}`;
        }
      } else {
        fillColor = '#1a2432';
        fillOpacity = 0.35;
        title = `${_enStName} (${state.id}) · No House districts`;
      }
      return `<path style="fill:${fillColor};fill-opacity:${fillOpacity}" class="map-state-shape ${enExtraCls}" d="${state.q.split('!').map(decodePath).join('')}" data-desk-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
    }

    const race = timeline.races.find((r) => r.raceKind === activeTab && r.stateId === state.id);

    if (race) {
      const stateEval = snapshot.raceEvaluations.find((re) => re.id === race.id);
      const isOpen = stateEval ? stateEval.isOpen : (elapsed >= race.closeMinutes);
      const isCalled = stateEval ? stateEval.isCalled : false;
      const pct = stateEval ? stateEval.pct : 0;
      const leader = stateEval ? stateEval.liveLeader : race.finalWinner;
      const lead = Number(stateEval ? stateEval.liveLead : Math.abs(Number(race.finalWinningMargin || 0))) || 0;

      if (!isOpen) {
        fillColor = '#22304F';
        fillOpacity = 0.45;
        title = `${_enStName} (${state.id}) · Polls close at ${enEngine.formatSimTime(race.closeMinutes)} · Too early to call`;
      } else {
        fillOpacity = Math.round((0.40 + 0.60 * (pct / 100)) * 100) / 100;
        const presPatternReady = activeTab === 'president' && isCalled && enVis?.patternId;
        const stateLegPatternReady = activeTab === 'state_leg' && isCalled && enVis?.patternId;
        if (isCalled) {
          const basePartyColor = getElectionPartyColor(race.finalWinner);
          fillColor = (presPatternReady || stateLegPatternReady) ? enVis.fill : (race.flipped ? darkenHexColor(basePartyColor, 0.62) : basePartyColor);
          fillOpacity = 1.0;
          const reformNote = enVis?.tooltipNote ? ` · ${enVis.tooltipNote}` : '';
          const flipNote = race.flipped ? ' · FLIP' : '';
          const enShareSummary = (race.finalShares && (activeTab === 'governors' || activeTab === 'senate' || activeTab === 'president'))
            ? ' · ' + Object.entries(race.finalShares).filter(([, v]) => Number(v) >= 0.1).sort((a, b) => Number(b[1]) - Number(a[1])).map(([pk, pv]) => `${getElectionPartyShort(pk)}: ${Number(pv).toFixed(1)}%`).join(' · ')
            : '';
          title = `${_enStName} (${state.id}) · ${race.ev ? `${race.ev} EV · ` : ''}CALLED for ${getElectionPartyShort(race.finalWinner)}${flipNote}${enShareSummary} · 100% counted${reformNote}`;
        } else {
          if (mapMode === 'margin') {
            const intensity = Math.min(1, lead / 15);
            fillColor = getElectionPartyColor(leader);
            fillOpacity = Math.round((0.35 + 0.65 * intensity) * 100) / 100;
          } else {
            fillColor = getElectionPartyColor(leader);
          }
          title = `${_enStName} (${state.id}) · ${race.ev ? `${race.ev} EV · ` : ''}Leading: ${getElectionPartyShort(leader)} +${lead.toFixed(1)}% · ${Math.round(pct)}% counted`;
        }
      }
    } else {
      fillColor = '#1a2432';
      fillOpacity = 0.35;
      title = activeTab === 'senate'
        ? `${_enStName} (${state.id}) · No Senate contest this cycle`
        : `${_enStName} (${state.id}) · No contest in this chamber`;
    }

    return `<path style="fill:${fillColor};fill-opacity:${fillOpacity}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}" data-desk-state="${state.id}" tabindex="0"><title>${safe(title)}</title></path>`;
  }).join('');

  // [v0.18.9 STAGE 1 FIX #6] Render DC (3 EV) callout circle on Election Night Presidential map
  let dcCalloutSvg = '';
  if (activeTab === 'president' && !_enDcStatehood) {
    const dcGeo = MAPS.states.find((s) => s.id === 'DC');
    const dcRace = timeline.races.find((r) => r.raceKind === 'president' && r.stateId === 'DC');
    if (dcGeo && dcRace) {
      const dcEval = snapshot.raceEvaluations.find((re) => re.id === dcRace.id);
      const dcOpen = dcEval ? dcEval.isOpen : (elapsed >= dcRace.closeMinutes);
      const dcCalled = dcEval ? dcEval.isCalled : false;
      const dcLeader = dcCalled ? dcRace.finalWinner : (dcEval?.liveLeader || dcRace.finalWinner);
      const dcBaseFill = dcOpen ? getElectionPartyColor(dcLeader) : '#22304F';
      const dcFill = (dcCalled && dcRace.flipped) ? darkenHexColor(dcBaseFill, 0.62) : dcBaseFill;
      const dcTitle = dcOpen
        ? `District of Columbia (DC) · 3 EV · ${dcCalled ? `CALLED for ${getElectionPartyShort(dcRace.finalWinner)}` : `Leading: ${getElectionPartyShort(dcLeader)}`}`
        : `District of Columbia (DC) · 3 EV · Polls close at ${enEngine.formatSimTime(dcRace.closeMinutes)}`;
      dcCalloutSvg = `<circle cx="${dcGeo.cx}" cy="${dcGeo.cy}" r="5.5" style="fill:${dcFill};stroke:#fff;stroke-width:1.2" data-desk-state="DC" tabindex="0"><title>${safe(dcTitle)}</title></circle>`;
    }
  }
  const mapLabels = stateRows.map((state) => `<text x="${state.cx}" y="${state.cy}" class="map-label" pointer-events="none">${state.id}</text>`).join('');
  const enBadgesSvg = (showVotingSystemsOverlay && window.VotingReformMapAdapter?.renderElectoralSystemBadgesSvg)
    ? window.VotingReformMapAdapter.renderElectoralSystemBadgesSvg(game, stateRows, enAdapterCtx.adapterMode || activeTab, true, enAdapterCtx.electionData)
    : '';
  const _enInsetFrames = (_enDml && typeof _enDml.renderStatehoodInsetFrames === 'function') ? _enDml.renderStatehoodInsetFrames(game) : '';
  const mapSvg = `<svg class="desk-map-svg" viewBox="${MAPS.viewBox}" role="img" aria-label="Election Night Live Results Map">${enAdapterCtx.reformDefs || ''}${_enInsetFrames}${mapGeometry}${dcCalloutSvg}${mapLabels}${enBadgesSvg}</svg>`;

  // 5. "The Count" Live Closest-First Table for Active Tab
  const seoNightResults = (activeTab === 'statewide' || activeTab === 'statewide_executive')
    ? (game.statewideOfficesHistory?.[game.year] || (window.ElectionNightEngine?.resolveStatewideOffices ? window.ElectionNightEngine.resolveStatewideOffices(game, game.year).results : []))
    : [];
  const activeTabRaces = snapshot.theCountRaces.filter((r) => r.raceKind === activeTab);
  const visibleTabRaces = activeTabRaces.length > 60 ? activeTabRaces.slice(0, 60) : activeTabRaces;
  const theCountMarkup = visibleTabRaces.length > 0 ? visibleTabRaces.map((r) => {
    const isCalled = r.isCalled;
    const leaderColor = getElectionPartyColor(r.liveLeader);
    const leaderShort = getElectionPartyShort(r.liveLeader);
    const leadText = `${leaderShort} +${Math.abs(r.liveLead).toFixed(1)}`;
    const pct = Math.round(r.pct);

    return `
      <div class="the-count-row" data-race-id="${safe(r.id)}">
        <span class="count-code">${safe(r.code)}</span>
        <span class="count-name" title="${safe(r.name)}">${safe(r.name)}</span>
        <span class="count-lead" style="color:${leaderColor}">${safe(leadText)}</span>
        <div class="count-progress-bar">
          <div class="count-progress-fill" style="width:${pct}%;background:${leaderColor}"></div>
        </div>
        <span class="count-status ${isCalled ? 'called' : 'pct'}">${isCalled ? 'CALLED' : `${pct}%`}</span>
      </div>
    `;
  }).join('') : (activeTab === 'statewide' && seoNightResults.length > 0
      ? seoNightResults.slice().sort((a, b) => Math.abs(a.margin) - Math.abs(b.margin)).map((r) => {
          const leaderColor = getElectionPartyColor(r.winner);
          const leaderShort = getElectionPartyShort(r.winner);
          const leadText = `${leaderShort} +${Math.abs(r.margin).toFixed(1)}`;
          return `
            <div class="the-count-row" data-race-id="statewide:${safe(r.officeId)}">
              <span class="count-code">${safe(r.stateId)}</span>
              <span class="count-name" title="${safe(r.title)}">${safe(r.title)} · ${safe(r.incumbentName || '')}</span>
              <span class="count-lead" style="color:${leaderColor}">${safe(leadText)}</span>
              <div class="count-progress-bar">
                <div class="count-progress-fill" style="width:100%;background:${leaderColor}"></div>
              </div>
              <span class="count-status called">${r.flipped ? 'FLIP' : 'HOLD'}</span>
            </div>
          `;
        }).join('')
      : '<div class="quiet-note" style="padding:12px;text-align:center;">Polls have not closed yet for this category.</div>');

  // 6. Scoreboard for Active Tab
  const tabScore = snapshot.scoreboard[activeTab] || { people: 0, heritage: 0, third: 0, totalCalled: 0 };
  const enTotalEv = Number(snapshot.scoreboard?.president?.totalEv || game?.federalReforms?.totalEv || 538);
  const enEvMaj = Number(snapshot.scoreboard?.president?.majorityThreshold || game?.federalReforms?.evMajorityThreshold || (Math.floor(enTotalEv / 2) + 1));
  const enTotalSen = Number(snapshot.scoreboard?.senate?.totalSeats || game?.federalReforms?.totalSenateSeats || 100);
  const enSenMaj = Number(snapshot.scoreboard?.senate?.majorityThreshold || (Math.floor(enTotalSen / 2) + 1));
  const enTotalHouse = Number(snapshot.scoreboard?.house?.totalSeats || game?.federalReforms?.totalHouseSeats || 435);
  const enHouseMaj = Number(snapshot.scoreboard?.house?.majorityThreshold || (Math.floor(enTotalHouse / 2) + 1));
  let thresholdLabel = `${enEvMaj} to win`;
  let totalCap = enTotalEv;
  let tabTitle = 'The Presidency';
  if (activeTab === 'senate') { thresholdLabel = `${enSenMaj} to win`; totalCap = enTotalSen; tabTitle = 'The U.S. Senate'; }
  else if (activeTab === 'house') { thresholdLabel = `${enHouseMaj} to win`; totalCap = enTotalHouse; tabTitle = 'The U.S. House'; }
  else if (activeTab === 'governors') { thresholdLabel = 'Governor Control'; totalCap = 50; tabTitle = 'The Governorships'; }
  else if (activeTab === 'statewide' || activeTab === 'statewide_executive') {
    const seoDem = seoNightResults.filter((r) => r.winner === 'people').length;
    const seoRep = seoNightResults.filter((r) => r.winner === 'heritage').length;
    tabScore.people = seoDem;
    tabScore.heritage = seoRep;
    tabScore.third = Math.max(0, seoNightResults.length - seoDem - seoRep);
    thresholdLabel = `${(game.cycleFlips?.statewide || []).length} Flips`;
    totalCap = Math.max(1, seoNightResults.length);
    tabTitle = 'Statewide Elected Executives';
  }
  else if (activeTab === 'state_leg') { thresholdLabel = 'State Chambers'; totalCap = 99; tabTitle = 'State Legislatures'; }

  const demPct = Math.min(100, (tabScore.people / totalCap) * 100);
  const repPct = Math.min(100, (tabScore.heritage / totalCap) * 100);
  const thirdPct = Math.min(100, (tabScore.third / totalCap) * 100);

  // 7. Sallow Live Forecast Card
  let forecastCardMarkup = '';
  if (activeTab === 'president' && snapshot.forecast.presidentialWinOdds) {
    const odds = snapshot.forecast.presidentialWinOdds;
    const demOdd = odds.people || 0;
    const repOdd = odds.heritage || 0;
    forecastCardMarkup = `
      <div class="desk-card">
        <div class="forecast-card-header">
          <span class="forecast-card-title">SALLOW LIVE DESK FORECAST</span>
          <span>Projections, not calls</span>
        </div>
        <div class="forecast-grid">
          <div class="forecast-odds-row" data-en-sallow-forecast="president">
            <span style="color:#3b82f6;font-weight:700" data-en-odds-dem>Democrat: ${demOdd}%</span>
            <span style="color:#ef4444;font-weight:700" data-en-odds-rep>Republican: ${repOdd}%</span>
          </div>
          <div class="forecast-bar">
            <div class="forecast-fill" style="width:${demOdd}%;background:#3b82f6"></div>
          </div>
          <div class="en-pres-candidate-pcts" data-en-pres-candidate-pcts style="display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.18);font-size:12px;">
            ${(snapshot.presidentialPopularPct && snapshot.presidentialPopularPct.length > 0)
              ? snapshot.presidentialPopularPct.map((row) => {
                  const candName = game?.presidentialTicket?.[row.partyId]
                    || (row.partyId === 'people' ? 'Democratic Nominee' : row.partyId === 'heritage' ? 'Republican Nominee' : getElectionPartyShort(row.partyId));
                  const pColor = getElectionPartyColor(row.partyId);
                  return `<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:8px;height:8px;border-radius:50%;background:${pColor};display:inline-block;"></span><span style="color:var(--muted)">${safe(candName)}:</span> <b style="color:${pColor}">${row.pct.toFixed(1)}%</b></span>`;
                }).join('')
              : '<span style="color:var(--dim);font-size:11px;">Candidate vote shares will appear as polls close.</span>'}
          </div>
        </div>
      </div>
    `;
  } else if ((activeTab === 'senate' || activeTab === 'house') && snapshot.forecast[activeTab]) {
    const fc = snapshot.forecast[activeTab];
    const odds = fc.majorityOdds || {};
    forecastCardMarkup = `
      <div class="desk-card">
        <div class="forecast-card-header">
          <span class="forecast-card-title">SALLOW LIVE CONTROL FORECAST</span>
          <span>Projections, not calls</span>
        </div>
        <div class="forecast-grid">
          <div class="forecast-odds-row">
            <span style="color:#3b82f6;font-weight:700">Dem Majority: ${odds.people || 0}%</span>
            <span style="color:#ef4444;font-weight:700">GOP Majority: ${odds.heritage || 0}%</span>
            <span style="color:var(--gold);font-weight:700">Hung: ${odds.hung || 0}%</span>
          </div>
          <div style="font-size:12px;color:var(--muted);margin-top:4px;">
            Median Democratic projection: <b style="color:#f1f5f9" data-en-sallow-forecast>${fc.medianSeatsDem ?? 0} seats</b> (80% confidence: ${fc.range80Dem?.[0] ?? 0}–${fc.range80Dem?.[1] ?? 0})
          </div>
        </div>
      </div>
    `;
  }

  // 8. "Just Called" Feed
  const recentCalls = snapshot.calls.slice(0, 20);
  const callsMarkup = recentCalls.length > 0 ? recentCalls.map((c) => {
    const pColor = getElectionPartyColor(c.winnerPartyId);
    const pShort = getElectionPartyShort(c.winnerPartyId);
    const kindBadge = String(c.raceKind || 'RACE').toUpperCase().slice(0, 4);
    const evText = c.electoralVotes ? ` · ${c.electoralVotes} EV` : '';
    const noteText = c.isRecountPending
      ? `${safe(c.name)}: Razor-thin margin triggered an automatic statutory recount.`
      : `${safe(c.name)}: Called for ${safe(pShort)} based on certified reporting thresholds.`;

    return `
      <div class="just-called-item" data-call-id="${safe(c.id)}">
        <div class="just-called-row">
          <div class="just-called-left">
            <span class="just-called-badge">${safe(kindBadge)}</span>
            <span class="just-called-name">${safe(c.name)}</span>
          </div>
          <div class="just-called-right">
            <span class="just-called-party-pill" style="background:${pColor}">${safe(pShort)}${evText}</span>
            <span class="just-called-time">${safe(c.timestampLabel)}</span>
          </div>
        </div>
        <div class="just-called-note">${safe(noteText)}</div>
      </div>
    `;
  }).join('') : '<div class="quiet-note" style="padding:10px;text-align:center;">No races called yet. Waiting for polls to close.</div>';

  // 9. Completion Card / Footer
  const completionMarkup = snapshot.isFinished ? `
    <div class="final-decision-card">
      <div class="final-eyebrow">ALL RETURNS COUNTED</div>
      <div class="final-headline">${timeline.isPresidential ? (() => {
        const demEv = snapshot.scoreboard?.president?.people || 0;
        const repEv = snapshot.scoreboard?.president?.heritage || 0;
        const thirdEv = snapshot.scoreboard?.president?.third || 0;
        if (demEv >= enEvMaj) return 'Democrats Win the White House';
        if (repEv >= enEvMaj) return 'Republicans Win the White House';
        if (thirdEv >= enEvMaj) return `${safe(game?.player?.name || 'Third Party')} Wins the White House`;
        return 'Electoral College Deadlock — 12th Amendment Contingent Election';
      })() : 'Midterm Election Resolution Complete'}</div>
      <div class="final-summary">
        ${timeline.isPresidential
          ? `Final Electoral College: ${snapshot.scoreboard.president.people} Dem · ${snapshot.scoreboard.president.heritage} GOP${snapshot.scoreboard.president.third > 0 ? ` · ${Object.entries(snapshot.scoreboard.president.byParty || {}).filter(([p, n]) => !['people', 'heritage'].includes(p) && n > 0).map(([p, n]) => `${n} ${getElectionPartyShort(p)}`).join(' · ')}` : ''}`
          : `Senate: ${snapshot.scoreboard.senate.people} Dem · ${snapshot.scoreboard.senate.heritage} GOP | House: ${snapshot.scoreboard.house.people} Dem · ${snapshot.scoreboard.house.heritage} GOP`}
      </div>
${(game?.electionNight?.completed || snapshot.isFinished) ? v0180PollingMissBannerMarkup() : ''}
      <button type="button" class="button button-gold desk-complete-btn" id="desk-btn-complete">See the full results →</button>
    </div>
  ` : `
    <div style="font-size:11px;color:var(--dim);text-align:center;line-height:1.4;padding:8px 0;">
      States report at their own pace: two hours in the smallest, six in the largest. The desk calls a race once the margin is safe at the share counted.
    </div>
  `;

  return `
    <main class="screen election-night-screen">
      <!-- TOP DECISION DESK HEADER -->
      <header class="decision-desk-header">
        <div class="desk-header-left">
          ${statusPill}
          <span class="desk-clock" data-en-clock>${snapshot.clockLabel}</span>
          <span class="desk-title">DECISION DESK · NOV 7, ${game?.year || 2028}</span>
          <span class="badge" style="font-size:11px;margin-left:8px;background:rgba(15,23,42,0.7);padding:3px 8px;border-radius:6px;">
            ${timeline.isPresidential ? `EV: <b data-en-ev="people">${snapshot.scoreboard.president.people}</b>–<b data-en-ev="heritage">${snapshot.scoreboard.president.heritage}</b>${snapshot.scoreboard.president.third > 0 ? `–<b data-en-ev="third" style="color:var(--gold)">${snapshot.scoreboard.president.third}</b>` : ''} · ` : ''}
            Sen: <b data-en-senate="people">${snapshot.scoreboard.senate.people}</b>–<b data-en-senate="heritage">${snapshot.scoreboard.senate.heritage}</b>${snapshot.scoreboard.senate.third > 0 ? `–<b data-en-senate="third" style="color:var(--gold)">${snapshot.scoreboard.senate.third}</b>` : ''} ·
            House: <b data-en-house="people">${snapshot.scoreboard.house.people}</b>–<b data-en-house="heritage">${snapshot.scoreboard.house.heritage}</b>${snapshot.scoreboard.house.third > 0 ? `–<b data-en-house="third" style="color:var(--gold)">${snapshot.scoreboard.house.third}</b>` : ''}
          </span>
          <span data-en-call-ticker style="font-size:11px;margin-left:8px;opacity:0.85;">${snapshot.calls[0] ? safe(`${snapshot.calls[0].name}: ${getElectionPartyShort(snapshot.calls[0].winnerPartyId)}`) : 'Awaiting first calls'}</span>
        </div>
        <div class="desk-phases">
          ${phaseMarkup}
        </div>
        <div class="desk-header-right">
          <div class="desk-controls">
            <button type="button" class="desk-ctrl-btn" id="desk-btn-restart" title="Restart Election Night">↺ Restart</button>
            <button type="button" class="desk-ctrl-btn" id="desk-btn-playpause">${paused ? '▶ Play' : '⏸ Pause'}</button>
            ${speedPillsMarkup}
            <button type="button" class="desk-ctrl-btn desk-skip-btn" id="desk-btn-skip">Skip to the end ⏭</button>
          </div>
        </div>
      </header>
      <div data-en-breaking-host></div>

      ${breakingMarkup}
      ${/* [v0.18.4 MAPS-BALLOT] */ window.RedistrictingBallotSystem?.renderBallotMeasuresStrip ? window.RedistrictingBallotSystem.renderBallotMeasuresStrip(game) : ''}

      <!-- 2-COLUMN BROADCAST GRID -->
      <div class="decision-desk-grid">
        <!-- LEFT COLUMN: MAP & THE COUNT TABLE -->
        <div class="desk-left-col">
          <div class="desk-card">
            <div class="desk-tabs-bar">
              <div class="desk-tabs-pills">
                ${tabsMarkup}
              </div>
              <div class="desk-map-mode-toggle">
                <button type="button" class="desk-mode-btn ${mapMode === 'winner' ? 'active' : ''}" data-desk-action="map-mode" data-mode="winner">Winner</button>
                <button type="button" class="desk-mode-btn ${mapMode === 'margin' ? 'active' : ''}" data-desk-action="map-mode" data-mode="margin">Margin</button>
                <button type="button" class="desk-mode-btn ${showVotingSystemsOverlay ? 'active' : ''}" data-toggle-voting-overlay aria-pressed="${showVotingSystemsOverlay}">⊞ Voting Systems</button>
              </div>
            </div>

            ${mapSvg}

            <div class="desk-map-footer">
              <span><b>${tabScore.people}</b> Dem · <b>${tabScore.heritage}</b> GOP${(() => {
                const thirdStr = Object.entries(tabScore.byParty || {})
                  .filter(([p, cnt]) => !['people', 'heritage'].includes(p) && Number(cnt) > 0)
                  .sort((a, b) => Number(b[1]) - Number(a[1]))
                  .map(([p, cnt]) => ` · <b style="color:${getElectionPartyColor(p)}">${cnt}</b> ${safe(getElectionPartyShort(p))}`)
                  .join('');
                return thirdStr || (tabScore.third > 0 ? ` · <b>${tabScore.third}</b> Other` : '');
              })()} called</span>
              <span>Map brightness shows vote counted</span>
            </div>
          </div>

          <div class="desk-card">
            <div class="desk-the-count-header">
              <span>THE COUNT</span>
              <span>CLOSEST FIRST</span>
            </div>
            <div class="the-count-list">
              ${theCountMarkup}
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: CLOSE RACE TRACKER, SCOREBOARD, SALLOW FORECAST & JUST CALLED FEED -->
        <div class="desk-right-col">
          ${(() => {
            const fl = snapshot.flips || { total: 0, president: 0, senate: 0, house: 0, governors: 0 };
            const officesUp = Number(snapshot.totalOfficesUp || timeline.totalOfficesUp || 0);
            const closePool = (snapshot.theCountRaces || [])
              .filter((r) => ['president', 'senate', 'house', 'governors'].includes(r.raceKind))
              .slice(0, 5);
            const closeRowsHtml = closePool.length > 0
              ? closePool.map((r) => {
                  const pCol = getElectionPartyColor(r.liveLeader);
                  const pSh = getElectionPartyShort(r.liveLeader);
                  const badge = r.isCalled ? (r.flipped ? 'FLIP' : 'CALLED') : `${Math.round(r.pct)}%`;
                  return `
                    <div class="the-count-row" style="padding:3px 0;font-size:11px;" data-close-race-id="${safe(r.id)}">
                      <span class="count-code">${safe(r.code)}</span>
                      <span class="count-name" title="${safe(r.name)}">${safe(r.name)}</span>
                      <span class="count-lead" style="color:${pCol}">${safe(pSh)} +${Math.abs(r.liveLead).toFixed(1)}</span>
                      <span class="count-status ${r.isCalled ? 'called' : 'pct'}" style="${r.isCalled && r.flipped ? 'background:#d97706;color:#fff;' : ''}">${badge}</span>
                    </div>
                  `;
                }).join('')
              : '<div class="quiet-note" style="padding:6px 0;text-align:center;font-size:11px;">Waiting for close races to report.</div>';
            return `
              <div class="desk-card" id="desk-close-race-tracker">
                <div class="scoreboard-title-row" style="margin-bottom:4px;">
                  <span class="scoreboard-title" style="font-size:13px;">Close Race Tracker</span>
                  <span style="display:inline-flex;align-items:center;gap:8px;font-size:11px;">
                    <span style="background:rgba(217,119,6,0.2);color:#fbbf24;border:1px solid rgba(251,191,36,0.35);padding:2px 7px;border-radius:999px;font-weight:700;">Flips: <b data-en-flip-total>${fl.total}</b></span>
                    <span style="color:var(--muted);">Offices Up: <b data-en-offices-up style="color:#f1f5f9;">${officesUp}</b></span>
                  </span>
                </div>
                <div style="font-size:10px;color:var(--dim);margin-bottom:6px;display:flex;gap:10px;flex-wrap:wrap;">
                  <span>House Flips: <b data-en-flip-house style="color:var(--muted);">${fl.house}</b></span>
                  <span>Senate Flips: <b data-en-flip-senate style="color:var(--muted);">${fl.senate}</b></span>
                  <span>Gov Flips: <b data-en-flip-gov style="color:var(--muted);">${fl.governors}</b></span>
                </div>
                <div class="close-race-list">
                  ${closeRowsHtml}
                </div>
              </div>
            `;
          })()}

          <div class="desk-card">
            <div class="scoreboard-title-row">
              <span class="scoreboard-title">${safe(tabTitle)}</span>
              <span style="font-size:12px;color:var(--muted)">${snapshot.isFinished ? '100% Counted' : 'Live Returns'}</span>
            </div>
            <div class="scoreboard-numbers">
              <div class="score-box-left">
                <div class="score-party-label" style="color:#3b82f6">Democrats</div>
                <div class="score-num" style="color:#3b82f6">${tabScore.people}</div>
              </div>
              <div>
                <span class="score-threshold-pill">${safe(thresholdLabel)}</span>
              </div>
              <div class="score-box-right">
                <div class="score-party-label" style="color:#ef4444">Republicans</div>
                <div class="score-num" style="color:#ef4444">${tabScore.heritage}</div>
              </div>
            </div>

            <div class="scoreboard-stacked-bar" data-en-scoreboard-bar data-en-scoreboard-cap="${totalCap}">
              ${buildElectionNightScoreboardSegmentsHtml(tabScore, totalCap).segsHtml}
            </div>

            ${(() => {
              const thirdEntries = Object.entries(tabScore.byParty || {})
                .filter(([p, cnt]) => p !== 'people' && p !== 'heritage' && Number(cnt) > 0)
                .sort((a, b) => b[1] - a[1]);
              if (thirdEntries.length > 0) {
                return `<div class="scoreboard-chips" data-en-third-chips>${thirdEntries.map(([p, cnt]) => {
                  const pCol = getElectionPartyColor(p);
                  const pLbl = resolveControlPartyLabel(p, game) || getElectionPartyShort(p);
                  return `<span class="score-chip" style="color:${pCol};border-color:${pCol}44;">${safe(pLbl)}: ${cnt}</span>`;
                }).join('')}</div>`;
              }
              return `<div class="scoreboard-chips" data-en-third-chips></div>`;
            })()}
          </div>

          ${forecastCardMarkup}

          <div class="desk-card">
            <div class="just-called-header">
              JUST CALLED
            </div>
            <div class="just-called-list">
              ${callsMarkup}
            </div>
          </div>

          ${completionMarkup}
        </div>
      </div>
    </main>
  `;
}

function bindElectionNightControls() {
  document.querySelector('#desk-btn-restart')?.addEventListener('click', () => {
    if (!game || !game.electionNight) return;
    game.electionNight.elapsedMinutes = 0;
    game.electionNight.completed = false;
    game.electionNight.paused = false;
    game.electionNight.breakingBannerDismissed = false;
    render();
  });

  document.querySelector('#desk-btn-playpause')?.addEventListener('click', () => {
    if (!game || !game.electionNight) return;
    game.electionNight.paused = !game.electionNight.paused;
    render();
  });

  document.querySelectorAll('[data-desk-action="speed"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = Number(btn.dataset.speed) || 1;
      if (!game || !game.electionNight) return;
      game.electionNight.speed = s;
      game.electionNight.paused = false;
      render();
    });
  });

  document.querySelector('#desk-btn-skip')?.addEventListener('click', () => {
    if (!game || !game.electionNight) return;
    game.electionNight.elapsedMinutes = 540;
    game.electionNight.completed = true;
    stopElectionNightPlayback();
    render();
  });

  document.querySelectorAll('[data-desk-action="tab"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      if (!game || !game.electionNight) return;
      game.electionNight.activeTab = tab;
      render();
    });
  });

  document.querySelectorAll('[data-desk-action="map-mode"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (!game || !game.electionNight) return;
      game.electionNight.mapMode = mode;
      render();
    });
  });

  document.querySelector('#desk-btn-dismiss-banner')?.addEventListener('click', () => {
    if (!game || !game.electionNight) return;
    game.electionNight.breakingBannerDismissed = true;
    render();
  });

  document.querySelectorAll('[data-toggle-voting-overlay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showVotingSystemsOverlay = !showVotingSystemsOverlay;
      render();
    });
  });

  document.querySelector('#desk-btn-complete')?.addEventListener('click', () => {
    stopElectionNightPlayback();
    dispatchAction('election-night-complete');
    render();
  });
}



function renderPrimarySvgMap(stateResults = {}) {
  const stateRows = (MAPS?.states || []).filter((s) => s.id !== 'DC');
  const paths = stateRows.map((state) => {
    const res = stateResults[state.id];
    const fill = res?.winnerColor || '#22304F';
    const opacity = res ? 0.95 : 0.38;
    const _primStName = state.name || window.PartyChairData?.STATES?.find((s) => s.id === state.id)?.name || state.id;
    const title = res
      ? `${_primStName} (${state.id}) · Winner: ${res.winnerName} (${res.shares?.[res.winnerId] || 0}% · ${res.totalDelegates || 0} del)`
      : `${_primStName} (${state.id}) · Upcoming Primary`;
    return `<path style="fill:${fill};fill-opacity:${opacity}" class="map-state-shape" d="${state.q.split('!').map(decodePath).join('')}"><title>${safe(title)}</title></path>`;
  }).join('');
  const labels = stateRows.map((s) => `<text x="${s.cx}" y="${s.cy}" class="map-label" pointer-events="none">${s.id}</text>`).join('');
  const insetIds = [ ['DC', 'District of Columbia'], ['TERR', 'Territories / Abroad'] ];
  const insets = insetIds.map(([id, name]) => {
    const res = stateResults[id];
    const col = res?.winnerColor || 'var(--line)';
    return `<button type="button" data-primary-state="${safe(id)}" style="cursor:pointer;color:inherit;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:6px;background:var(--panel2);border:1px solid ${col};font-size:12px">
      <span style="width:10px;height:10px;border-radius:50%;background:${col}"></span>
      <b>${name}:</b> ${res ? `${safe(res.winnerName)} (${res.shares?.[res.winnerId] || 0}% · ${res.totalDelegates || 0} del)` : 'Upcoming'}
    </button>`;
  }).join('');
  return `<svg class="desk-map-svg" viewBox="${MAPS?.viewBox || '0 0 960 600'}" role="img" aria-label="Presidential Primary Map">${paths}${labels}</svg><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${insets}</div>`;
}

function renderPresidentialPrimaryScreen() {
  const p = game?.activePresidentialPrimary;
  if (!p) return '';
  const _autoBar = p.stage !== 'complete' ? `
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 14px;margin-bottom:12px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid rgba(226,189,112,0.4);">
      <div style="font-size:12.5px;">
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.paused ? '#f59e0b' : '#22c55e'};margin-right:6px;"></span>
        <b>${p.paused ? 'PRIMARY BROADCAST PAUSED' : 'AUTO-PLAYING PRESIDENTIAL PRIMARY'}</b>
        <span style="opacity:0.8;margin-left:8px;">Sit back and watch the primaries unfold (~2–3 min at 1×), or pause anytime.</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="button button-secondary" style="font-size:11.5px;padding:4px 10px;" data-v0182-primary="primary-toggle-pause">${p.paused ? '▶ Resume' : '⏸ Pause'}</button>
        <button type="button" class="button ${(p.speed || 1) === 1 ? 'button-gold' : 'button-secondary'}" style="font-size:11.5px;padding:4px 8px;" data-v0182-primary="primary-set-speed" data-speed="1">1×</button>
        <button type="button" class="button ${p.speed === 2 ? 'button-gold' : 'button-secondary'}" style="font-size:11.5px;padding:4px 8px;" data-v0182-primary="primary-set-speed" data-speed="2">2×</button>
        <button type="button" class="button ${p.speed === 4 ? 'button-gold' : 'button-secondary'}" style="font-size:11.5px;padding:4px 8px;" data-v0182-primary="primary-set-speed" data-speed="4">4×</button>
        <button type="button" class="button button-secondary" style="font-size:11.5px;padding:4px 10px;" data-v0182-primary="primary-skip-to-end">Skip to Nominee ⏭</button>
      </div>
    </div>
  ` : '';
  const activeCands = (p.candidates || []).slice().sort((a, b) => Number(b.delegates || 0) - Number(a.delegates || 0) || Number(b.nationalPoll || 0) - Number(a.nationalPoll || 0));
  const curDay = p.schedule?.[p.scheduleIndex] || null;
  const statesToday = curDay?.states || [];
  if (p.stage === 'voting' && statesToday.length && !statesToday.includes(primaryFilterStatePick)) {
    primaryFilterStatePick = statesToday[0];
  }

  const delegateBars = activeCands.map((c) => {
    const pct = Math.min(100, Math.round((Number(c.delegates || 0) / Math.max(1, p.clinchTarget)) * 100));
    return `
      <div style="margin-bottom:8px;opacity:${c.droppedOut ? '0.45' : '1'}">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin-bottom:3px">
          <span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.color};margin-right:6px"></span><b>${safe(c.name)}</b> <small style="color:var(--muted)">(${safe(c.factionName)}${c.isGenerated ? ' · Newcomer' : ''}${c.droppedOut ? ' · Dropped Out' : ''})</small></span>
          <span><b>${c.delegates || 0}</b> / ${p.clinchTarget} del · ${Number(c.nationalPoll || 0).toFixed(1)}%</span>
        </div>
        <div style="height:8px;background:var(--panel2);border-radius:999px;overflow:hidden;border:1px solid var(--line)">
          <div style="height:100%;width:${pct}%;background:${c.color}"></div>
        </div>
        ${(p.superdelegatePool > 0 && p.stage !== 'complete' && !c.droppedOut) ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;font-size:11px;color:var(--muted)">
            <span>Superdelegates assigned: <b style="color:var(--gold)">${Number(c.superdelegates || 0)}</b></span>
            <span style="display:inline-flex;gap:4px">
              <button type="button" class="button button-small" style="padding:1px 6px;font-size:11px" data-assign-superdelegates="${safe(c.id)}" data-super-amt="10" ${(p.superdelegatesRemaining || 0) <= 0 ? 'disabled' : ''}>+10</button>
              <button type="button" class="button button-small" style="padding:1px 6px;font-size:11px" data-assign-superdelegates="${safe(c.id)}" data-super-amt="50" ${(p.superdelegatesRemaining || 0) <= 0 ? 'disabled' : ''}>+50</button>
              <button type="button" class="button button-small button-gold" style="padding:1px 6px;font-size:11px" data-assign-superdelegates="${safe(c.id)}" data-super-amt="${p.superdelegatesRemaining || 0}" ${(p.superdelegatesRemaining || 0) <= 0 ? 'disabled' : ''}>Assign All (${p.superdelegatesRemaining || 0})</button>
            </span>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  let stagePanel = '';
  if (p.stage === 'order') {
    stagePanel = `
      <div class="v14-slate-card" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <div class="eyebrow">Step 1 · Primary Calendar Order</div>
            <h3 style="margin:2px 0">Customize Your ${p.year} Primary Schedule</h3>
          </div>
          <button type="button" class="button button-gold" data-pri-action="advance">Lock Order &amp; Begin 5 Debate Days</button>
        </div>
        <p class="map-summary" style="margin-bottom:10px">Promote states earlier (+2 State Standing, +1 Base Trust) or relegate states later (-2 State Standing, -1 Base Trust). Your custom order persists into future presidential cycles.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">
          ${(p.schedule || []).map((day, dIdx) => `
            <div class="v165-chamber-card">
              <div style="font-weight:700;margin-bottom:6px">${safe(day.date)} · ${safe(day.label)}</div>
              <div style="display:flex;flex-wrap:wrap;gap:4px">
                ${(day.states || []).map((st) => `
                  <span style="display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border-radius:6px;background:var(--panel2);border:1px solid var(--line);font-size:12px">
                    <b>${safe(st)}</b>
                    ${dIdx > 0 ? `<button type="button" class="button button-small" style="padding:0 4px" data-pri-reorder="${safe(st)}" data-pri-dir="earlier" title="Promote earlier">↑</button>` : ''}
                    ${dIdx < p.schedule.length - 1 ? `<button type="button" class="button button-small" style="padding:0 4px" data-pri-reorder="${safe(st)}" data-pri-dir="later" title="Relegate later">↓</button>` : ''}
                  </span>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (p.stage === 'debates') {
    stagePanel = `
      <div class="v14-slate-card" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <div class="eyebrow">Step 2 · Nationally Televised Debates</div>
            <h3 style="margin:2px 0">Debate Day ${p.debateDay} of ${p.maxDebateDays}</h3>
          </div>
          <button type="button" class="button button-gold" data-pri-action="advance">Stay Neutral (Skip Debate)</button>
        </div>
        <p class="map-summary" style="margin-bottom:10px">Deploying party resources behind a primary contender alters debate performance and public stature, but stirs resentment among rival caucuses and draws on leadership standing. Remaining entirely neutral across all primary contests fosters deep party-wide harmony.</p>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px;padding:8px 12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:6px">
          <span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted)">Deployable Intervention Assets:</span>
          <label style="font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px">
            <input type="checkbox" data-pri-asset="politicalCapital" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${primaryFilterAssets.politicalCapital ? 'checked' : ''}>
            <span>Political Capital <span style="color:var(--muted)">(Debate &amp; Polling Stature)</span></span>
          </label>
          <label style="font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px">
            <input type="checkbox" data-pri-asset="staffSupport" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${primaryFilterAssets.staffSupport ? 'checked' : ''}>
            <span>Field Staff <span style="color:var(--muted)">(Early State Operations)</span></span>
          </label>
          <label style="font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px">
            <input type="checkbox" data-pri-asset="donorConduits" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${primaryFilterAssets.donorConduits ? 'checked' : ''}>
            <span>Donor Conduits <span style="color:var(--muted)">(Fundraising Coffers)</span></span>
          </label>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px">
          ${activeCands.filter((c) => !c.droppedOut).map((c) => {
            const priPpCost = window.PartyChairEngine?.RECRUITMENT_PP_COSTS?.primaryInfluence ?? 5;
            const canAffordPri = window.PartyChairEngine?.canAffordPoliticalPower
              ? window.PartyChairEngine.canAffordPoliticalPower(game, priPpCost)
              : (Number(game.politicalPower ?? 50) >= priPpCost);
            return `
            <div class="v165-chamber-card">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
                <span style="width:12px;height:12px;border-radius:50%;background:${c.color}"></span>
                <b>${safe(c.name)}</b>
              </div>
              <div style="font-size:12px;color:var(--muted);margin-bottom:8px">${safe(c.factionName)} · Q ${Number(c.quality).toFixed(1)} · Fame ${Math.round(c.fame)}</div>
              <button type="button" class="button button-small" data-pri-filter-cand="${safe(c.id)}" ${canAffordPri ? '' : 'disabled'}>Deploy Primary Support (${priPpCost} PP)</button>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  } else if (p.stage === 'voting') {
    stagePanel = `
      <div class="v14-slate-card" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <div class="eyebrow">Step 3 · Primary Election Day (${p.scheduleIndex + 1} / ${p.schedule.length})</div>
            <h3 style="margin:2px 0">${safe(curDay?.date || '')} · ${safe(curDay?.label || 'Primary Day')} (${statesToday.length} contest${statesToday.length === 1 ? '' : 's'})</h3>
          </div>
          <button type="button" class="button button-gold" data-pri-action="advance">Run Primary Neutral (No Intervention)</button>
        </div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px;padding:8px 12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:6px">
          <span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted)">Deployable Intervention Assets:</span>
          <label style="font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px">
            <input type="checkbox" data-pri-asset="politicalCapital" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${primaryFilterAssets.politicalCapital ? 'checked' : ''}>
            <span>Political Capital</span>
          </label>
          <label style="font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px">
            <input type="checkbox" data-pri-asset="staffSupport" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${primaryFilterAssets.staffSupport ? 'checked' : ''}>
            <span>Field Staff</span>
          </label>
          <label style="font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px">
            <input type="checkbox" data-pri-asset="donorConduits" style="width:18px;height:18px;min-width:18px;min-height:18px;accent-color:var(--gold)" ${primaryFilterAssets.donorConduits ? 'checked' : ''}>
            <span>Donor Conduits</span>
          </label>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">
          <label style="font-size:13px"><b>Focus Early-State Ground Operations:</b></label>
          <select id="pri-filter-state">
            ${statesToday.map((st) => `<option value="${safe(st)}" ${primaryFilterStatePick === st ? 'selected' : ''}>${safe(st)}</option>`).join('')}
          </select>
          ${activeCands.filter((c) => !c.droppedOut).slice(0, 6).map((c) => {
            const priPpCost = window.PartyChairEngine?.RECRUITMENT_PP_COSTS?.primaryInfluence ?? 5;
            const canAffordPri = window.PartyChairEngine?.canAffordPoliticalPower
              ? window.PartyChairEngine.canAffordPoliticalPower(game, priPpCost)
              : (Number(game.politicalPower ?? 50) >= priPpCost);
            return `<button type="button" class="button button-small" data-pri-filter-cand="${safe(c.id)}" style="border-color:${c.color}" ${canAffordPri ? '' : 'disabled'}>Support ${safe(c.name)} (${priPpCost} PP)</button>`;
          }).join('')}
        </div>
      </div>
    `;
  } else {
    stagePanel = `
      <div class="v14-slate-card" style="margin-bottom:14px">
        <div class="eyebrow">Nomination Clinched · ${p.year}</div>
        <h2 style="margin:4px 0">${safe(p.nomineeName)} Wins the Presidential Nomination!</h2>
        <p class="map-summary" style="margin-bottom:12px">
          ${p.neutralityBonusAwarded ? '<b>Full Neutrality Reward:</b> Every faction in your party rallied around the chair\'s principled neutrality, lifting coalition morale! ' : ''}
          Losing major factions received -2 Confidence. Full results and rival primary maps are archived in the Primary Archive.
        </p>
        <button type="button" class="button button-gold" data-pri-action="finish">Proceed to General Campaign</button>
      </div>
    `;
  }

  // [LAYOUT-GEO-FIX] GEO-03: Use non-sticky primary-topbar so Presidential Primary header never overlaps scrolled primary controls
  return `
    <header class="topbar primary-topbar">
      <div class="brand"><img class="brand-icon" src="assets/coalition-builder-icon.svg" alt=""> COALITION BUILDER: <i>PARTY CHAIR</i></div>
      <div class="topbar-actions">
        <span style="--party:${game.player.color}" class="status-party">${safe(game.player.name)}</span>
        <span>${p.year} · PRESIDENTIAL PRIMARY (${p.interventionsCount === 0 ? 'Neutral' : `${p.interventionsCount} Interventions`})</span>
        <button type="button" class="text-button" id="open-primary-archive-10" data-dup-id="open-primary-archive">Primary Archive</button>
        <button type="button" class="text-button" id="open-save-slots-11" data-dup-id="open-save-slots">Saves (5 Slots)</button>
      </div>
    </header>
    <main class="screen campaign-screen">${_autoBar}
      ${stagePanel}
      <div style="display:grid;grid-template-columns:1.35fr 1fr;gap:14px;align-items:start">
        <section class="panel section-panel">
          <div class="eyebrow">Interactive Primary Map (${Object.keys(p.stateResults || {}).length} States Reported)</div>
          ${renderPrimarySvgMap(p.stateResults || {})}
        </section>
        <section class="panel section-panel">
          <div class="eyebrow">Live Delegate Race (${p.clinchTarget} to Clinch)</div>
          <div style="margin-top:10px">${delegateBars}</div>
        </section>
      </div>
    </main>
  `;
}

function renderPrimaryArchiveModalMarkup() {
  if (!primaryArchiveOpen || !game) return '';
  const years = Object.keys(game.simulatedPrimaries || {}).sort((a, b) => Number(b) - Number(a));
  if (years.length && (!primaryArchiveYear || !years.includes(String(primaryArchiveYear)))) {
    primaryArchiveYear = years[0];
  }
  const latestYr = primaryArchiveYear || years[0];
  const byParty = latestYr ? (game.simulatedPrimaries[latestYr] || {}) : {};
  const partyIds = Array.from(new Set([...Object.keys(byParty || {}), ...Object.keys(game.presidentialTicket || {})].filter((pid) => byParty?.[pid])));
  if (partyIds.length && !byParty[primaryArchiveParty]) primaryArchiveParty = partyIds[0];
  const rec = byParty[primaryArchiveParty] || null;
  // [LAYOUT-GEO-FIX] GEO-01: Bounded scrollable modal height within viewport (100vh - 32px)
  return `
    <div class="v167-save-slots-modal" id="primary-archive-backdrop">
      <div class="v167-save-slots-card" style="width:min(860px,96vw);max-height:calc(100vh - 32px);overflow-y:auto;margin:auto;box-sizing:border-box" role="dialog" aria-label="Simulated Primaries Archive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <div class="eyebrow">Simulated Primaries Archive${latestYr ? ` · ${latestYr}` : ''}</div>
            <h2 style="margin:2px 0 0">Cross-Party Primary Returns &amp; Maps</h2>
          </div>
          <button type="button" class="button button-small" id="close-primary-archive">Close</button>
        </div>
        ${!partyIds.length ? '<p class="map-summary">No presidential primaries have been simulated yet.</p>' : `
          ${years.length > 1 ? `<div class="v07-race-pills" style="margin-bottom:8px">
            ${years.map((yr) => `<button type="button" class="v07-race-pill ${String(latestYr) === String(yr) ? 'selected' : ''}" data-archive-year="${safe(yr)}">${safe(yr)} Cycle</button>`).join('')}
          </div>` : ''}
          <div class="v07-filter-tabs" style="margin-bottom:10px">
            ${partyIds.map((pid) => `<button type="button" data-archive-party="${safe(pid)}" class="${primaryArchiveParty === pid ? 'selected' : ''}">${safe(formatPartyDisplayName(pid, 'short'))}</button>`).join('')}
          </div>
          ${rec ? `
            <p class="map-summary"><b>Nominee:</b> ${safe(rec.nomineeName)} · <b>Clinch Target:</b> ${rec.clinchTarget} delegates</p>
            ${renderPrimarySvgMap(rec.stateResults || {})}
            <div style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px">
              ${(rec.candidates || []).slice(0, 8).map((c) => `
                <div class="v165-chamber-card" style="padding:8px">
                  <div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.color};margin-right:6px"></span><b>${safe(c.name)}</b></div>
                  <small style="color:var(--muted)">${safe(c.factionName)} · <b>${c.delegates || 0}</b> del</small>
                </div>
              `).join('')}
            </div>
          ` : ''}
        `}
      </div>
    </div>
  `;
}

function formatSaveSizeMb(bytes) {
  const mb = Number(bytes || 0) / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
}

function renderSaveSlotsModalMarkup() {
  if (!saveSlotsModalOpen) return '';
  const slots = cachedSaveSlots || (window.PartyChairEngine?.listSaveSlots ? window.PartyChairEngine.listSaveSlots() : []);
  const saveStatus = window.PartyChairEngine?.getLastSaveStatus ? window.PartyChairEngine.getLastSaveStatus() : null;
  const est = cachedStorageEstimate;
  let quotaSummary = 'IndexedDB + Gzip Active (100 MB per-slot cap)';
  if (est && est.supported && Number.isFinite(est.usage)) {
    const usedMb = (est.usage / (1024 * 1024)).toFixed(2);
    const quotaText = est.quota ? `${(est.quota / (1024 * 1024 * 1024)).toFixed(2)} GB` : 'Unknown';
    quotaSummary = `Storage Quota: ${usedMb} MB used of ${quotaText}`;
  }
  const hasWarnSlot = Boolean(saveStatus?.sizeWarning) || slots.some((s) => !s.empty && Number(s.rawBytes || 0) >= 80 * 1024 * 1024);
  const hasLimitError = Boolean(saveStatus?.limitExceeded || (typeof window !== 'undefined' && window.__saveSizeLimitExceeded));
  return `
    <div class="v167-save-slots-modal" id="save-slots-backdrop">
      <div class="v167-save-slots-card" role="dialog" aria-label="Local Save Slots">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <div class="eyebrow">Local IndexedDB v2 · Gzip · 5 Slots (100 MB Ready)</div>
            <h2 style="margin:2px 0 0">Campaign Save Slots</h2>
          </div>
          <button type="button" class="button button-small" id="close-save-slots">Close</button>
        </div>
        <p class="map-summary" style="margin-bottom:8px">Save and load up to 5 compressed local campaigns in IndexedDB.</p>
        <div style="font-size:12px;color:var(--muted);margin-bottom:8px;padding:6px 10px;background:rgba(15,23,42,0.45);border:1px solid var(--line);border-radius:6px;">
          ${safe(quotaSummary)}
        </div>
        ${hasLimitError ? `<div style="font-size:12px;color:#fecaca;background:rgba(127,29,29,0.5);border:1px solid #ef4444;border-radius:6px;padding:6px 10px;margin-bottom:8px;">Save exceeds the 100.00 MB uncompressed save ceiling and could not be written.</div>` : ''}
        ${hasWarnSlot && !hasLimitError ? `<div style="font-size:12px;color:#fde68a;background:rgba(120,53,15,0.45);border:1px solid #f59e0b;border-radius:6px;padding:6px 10px;margin-bottom:8px;">Warning: A save is approaching the 100.00 MB uncompressed ceiling (>= 80.00 MB raw).</div>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0 12px;padding:10px 12px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.25);border-radius:8px;">
          <div style="flex:1;min-width:160px;font-size:12px;color:#cbd5e1;">
            <b>Compressed Backup &amp; Transfer</b><br/>
            <span style="opacity:0.8;">Export as .cbsave.gz or import .cbsave.gz / .json files.</span>
          </div>
          ${game ? `<button type="button" class="button button-small button-gold" id="idb-export-save-btn">Export (.cbsave.gz)</button>` : ''}
          <button type="button" class="button button-small" id="idb-import-save-btn">Import (.cbsave.gz / .json)</button>
          <input type="file" id="idb-import-save-input" accept=".cbsave.gz,.gz,.json,application/gzip,application/json" style="display:none;" />
          <div id="idb-import-status" style="width:100%;font-size:11.5px;color:${saveSlotStatusMsg?.error ? '#fca5a5' : '#86efac'};display:${saveSlotStatusMsg ? 'block' : 'none'};">${saveSlotStatusMsg ? safe(saveSlotStatusMsg.text) : ''}</div>
        </div>
        ${slots.map((s) => {
          const ts = s.savedAt ? new Date(s.savedAt).toLocaleString() : '';
          const sizeLabel = (!s.empty && Number.isFinite(Number(s.rawBytes)))
            ? ` · Raw: ${formatSaveSizeMb(s.rawBytes)} · Stored: ${formatSaveSizeMb(s.compressedBytes ?? s.rawBytes)} (${safe(s.encoding === 'gzip-json' ? 'gzip' : (s.encoding || 'json'))})`
            : '';
          return `
            <div class="v167-save-slot-row">
              <div>
                <b>Slot ${s.slot}: ${s.empty ? 'Empty Slot' : safe(s.partyName)}</b>
                <div style="font-size:12px;color:var(--muted)">
                  ${s.empty ? 'No campaign saved yet.' : `${s.year} · ${safe(s.phase === 'off-cycle-interlude' ? 'Governing Phase' : s.phase)} · Saved ${safe(ts)}${sizeLabel}`}
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${game ? `<button type="button" class="button button-small button-gold" data-save-slot="${s.slot}">${s.empty ? 'Save' : 'Overwrite'}</button>` : ''}
                ${!s.empty ? `<button type="button" class="button button-small" data-load-slot="${s.slot}">Load</button>` : ''}
                ${!s.empty ? `<button type="button" class="button button-small" data-export-slot="${s.slot}">Export (.cbsave.gz)</button>` : ''}
                ${!s.empty ? `<button type="button" class="button button-small" data-delete-slot="${s.slot}">Delete</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function render() {
  savedFocusStateBeforeRender = captureActiveFocusState();
  captureActionSelectSelections();
  // v0.18.8 CAUCUS & DYNAMIC FACTION HOOK: Inject scoped caucus & lifecycle styles
  if (typeof FactionCaucusUI !== 'undefined' && typeof FactionCaucusUI.ensureStylesInjected === 'function') {
    FactionCaucusUI.ensureStylesInjected();
  }
  if (typeof document !== 'undefined') { const _tip = document.getElementById('en-hover-tooltip'); if (_tip && _tip.style) _tip.style.display = 'none'; }
  if (typeof ensurePrimaryAutoPlayback === 'function') ensurePrimaryAutoPlayback();
  syncGameSessionState();
  if (game && V07 && (!game.sittingMembers?.length || !game.trust || !game.leadershipRoles)) {
    game = V07.hydrateV07GameState(game);
  }
  if (game && game.electionNight?.active) {
    app.innerHTML = renderElectionNightScreen();
    bindElectionNightControls();
    ensureElectionNightPlayback();
    return;
  }
  stopElectionNightPlayback();
  if (game && game.phase === 'presidential-primary' && game.activePresidentialPrimary) {
    app.innerHTML = renderPresidentialPrimaryScreen() + renderSaveSlotsModalMarkup() + renderPrimaryArchiveModalMarkup();
    restoreActionSelectSelections();
    if (game) saveGame(game);
    bind();
    restoreActiveFocusState(savedFocusStateBeforeRender);
    return;
  }
  // [PERF-STRESS-FIX] B3-02: never suppress Game Over overlay with off-cycle-interlude early return
  if (game && game.phase === 'off-cycle-interlude' && !game.gameOver && window.OffCycleInterludeSystem) {
    app.innerHTML = window.OffCycleInterludeSystem.renderScreen(game) + renderSaveSlotsModalMarkup() + renderPpMilestoneModalMarkup(game);
    restoreActionSelectSelections();
    if (game) saveGame(game);
    bind();
    window.OffCycleInterludeSystem.bindUI(game, { setGame: (g) => { game = g; }, render, saveGame });
    restoreActiveFocusState(savedFocusStateBeforeRender);
    return;
  }
  const gameOverOverlay = (game && game.gameOver) ? `
    <div id="party-collapse-gameover-modal" style="position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,0.88);display:flex;align-items:center;justify-content:center;padding:24px">
      <div style="max-width:520px;width:100%;background:#0f172a;border:2px solid #ef4444;border-radius:12px;padding:28px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.65);text-align:center">
        <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#f87171;font-weight:700;margin-bottom:8px">Game Over · ${safe(String(game.year || 2028))}</div>
        <h2 style="margin:0 0 12px;font-size:24px;color:#fff">${safe(game.gameOverTitle || 'Party Collapsed — All Factions Lost')}</h2>
        <p style="margin:0 0 22px;font-size:14.5px;line-height:1.55;color:#cbd5e1">${safe(game.gameOverMessage || 'Every faction in your party has abandoned the coalition. Without a base of support, your party has collapsed.')}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button type="button" class="button" data-action="open-political-atlas" data-atlas-start-tab="legacy" style="padding:12px 20px;font-size:14px;font-weight:700">Open Political Atlas &amp; Legacy</button>
          <button type="button" id="btn-gameover-new-party" class="button button-gold" style="padding:12px 24px;font-size:14px;font-weight:700">Return to Party Setup</button>
        </div>
      </div>
    </div>
  ` : '';
  // [v0.18.4 ATLAS-HOTSEAT]
  const atlasHotseatOverlay = window.AtlasMultiplayerSystem ? window.AtlasMultiplayerSystem.renderOverlays(game, MAPS) : '';
  // [v0.18.5 CAMPAIGN-EVENTS]
  const campaignEventsOverlay = window.CampaignEventsSystem ? window.CampaignEventsSystem.renderOverlays(game) : '';
  app.innerHTML = (game ? campaignMarkup() : setupMarkup()) + gameOverOverlay + renderSaveSlotsModalMarkup() + (game ? renderPrimaryArchiveModalMarkup() : '') + (game ? renderFinalMapsModalMarkup() : '') + atlasHotseatOverlay + campaignEventsOverlay + (game ? renderPpMilestoneModalMarkup(game) : '') + (game ? renderPendingFactionUltimatumModalMarkup(game) : '');
  restoreActionSelectSelections();
  if (game) saveGame(game);
  bind();
  // [v0.18.4 ATLAS-HOTSEAT]
  if (window.AtlasMultiplayerSystem) {
    window.AtlasMultiplayerSystem.bindUI(game, { setGame: (g) => { game = g; }, render, saveGame, resetToSetup: () => { game = null; render(); } });
  }
  // [v0.18.5 CAMPAIGN-EVENTS]
  if (window.CampaignEventsSystem) {
    window.CampaignEventsSystem.bindUI(game, { setGame: (g) => { game = g; }, render, saveGame });
  }
  restoreActiveFocusState(savedFocusStateBeforeRender);
  renderTutorial();
}

function dispatchAction(actionId, payload = {}) {
  if (
    actionId === 'start-campaign' &&
    game &&
    (game.year || 2028) % 4 === 0 &&
    !game.simulatedPrimaries?.[game.year || 2028]?.[playerIdentity()] &&
    game.phase !== 'presidential-primary'
  ) {
    actionId = 'start-presidential-primary';
  }
  game = takeAction(game, actionId, payload);
  if (game && game.phase === 'organizing') {
    game.organizingActionsRemaining = 0;
    game.actionsLeft = 0;
  }
  if (game && window.PartyChairEngine?.enforceGameTrustCaps) {
    window.PartyChairEngine.enforceGameTrustCaps(game);
  }
  if (game && typeof saveGame === 'function') {
    saveGame(game);
  }
  if (V07 && game) {
    // Fallback safeguard if any field stayed stale
    if (!game.trust) game = V07.hydrateV07GameState(game);
  }
}

function bind() {
  window.GovernmentUI.bind(game, next => { game = next; render(); });
  const nameInput = document.querySelector('#custom-party-name');
  const leaderInput = document.querySelector('#custom-leader-name');
  const colorInput = document.querySelector('#custom-party-color');
  document.querySelectorAll('[data-template]').forEach((button) => button.addEventListener('click', () => {
    selectedTemplate = button.dataset.template;
    custom = false;
    if (nameInput) customPartyName = nameInput.value;
    render();
  }));
  document.querySelectorAll('[data-leader-archetype]').forEach((button) => button.addEventListener('click', () => {
    selectedLeaderArchetype = button.dataset.leaderArchetype;
    if (nameInput) customPartyName = nameInput.value;
    render();
  }));

  // Consolidated bindings for Custom Party Inputs (REQ-246 & REQ-263)
  const syncPartyName = (e) => {
    customPartyName = e.target.value;
    e.target.classList.remove('invalid');
  };
  ['#custom-party-name', '#party-name'].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) {
      el.addEventListener('input', syncPartyName);
      el.addEventListener('change', syncPartyName);
    }
  });

  const syncLeaderName = (e) => {
    customLeaderName = e.target.value;
  };
  ['#custom-leader-name', '#leader-name'].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) {
      el.addEventListener('input', syncLeaderName);
      el.addEventListener('change', syncLeaderName);
    }
  });

  const syncColorValue = (e) => {
    customPartyColor = e.target.value;
    ['#custom-party-color', '#custom-party-color-hex', '#party-color', '#party-color-hex'].forEach((sel) => {
      const el = document.querySelector(sel);
      if (el && el !== e.target && el.value !== e.target.value) {
        el.value = e.target.value;
      }
    });
  };
  ['#custom-party-color', '#custom-party-color-hex', '#party-color', '#party-color-hex'].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) {
      el.addEventListener('input', syncColorValue);
      el.addEventListener('change', syncColorValue);
    }
  });

  document.querySelectorAll('[data-custom-color]').forEach((btn) => btn.addEventListener('click', () => {
    customPartyColor = btn.dataset.customColor;
    render();
  }));

  document.querySelectorAll('[data-custom-cat]').forEach((button) => button.addEventListener('click', () => {
    customIssueCategory = button.dataset.customCat;
    if (nameInput) customPartyName = nameInput.value;
    render();
  }));

  document.querySelectorAll('[data-custom-issue]').forEach((input) => {
    input.addEventListener('input', (event) => {
      const issueId = input.dataset.customIssue;
      const val = Number(event.target.value);
      const positions = getCustomPartyIssuePositions();
      positions[issueId] = val;

      const out = document.querySelector(`#custom-output-${issueId}`);
      if (out) out.textContent = `${val}/10`;

      const descEl = document.querySelector(`#custom-stance-desc-${issueId}`);
      if (descEl) {
        const desc = window.PartyChairData?.STANCE_DESCRIPTIONS?.[issueId]?.[val] || '';
        descEl.textContent = desc;
      }

      input.style.setProperty('--range', `${((val - 1) / 9) * 100}%`);

      const cleaned = cleanCustomIssuePositions(positions);
      const axes = window.PartyChairEngine?.recalculateWeightedPlatformAxes
        ? window.PartyChairEngine.recalculateWeightedPlatformAxes(cleaned, template(), [])
        : { economic: 0, social: 0, climate: 0, local: 0 };

      const eco = document.querySelector('#custom-axis-economic');
      if (eco) eco.textContent = formatAxisValue(axes.economic);
      const soc = document.querySelector('#custom-axis-social');
      if (soc) soc.textContent = formatAxisValue(axes.social);
      const cli = document.querySelector('#custom-axis-climate');
      if (cli) cli.textContent = formatAxisValue(axes.climate);
      const loc = document.querySelector('#custom-axis-local');
      if (loc) loc.textContent = formatAxisValue(axes.local);
    });
  });

  document.querySelector('#cur-pol-office')?.addEventListener('change', (e) => {
    customPoliticianOffice = e.target.value;
    if (customPoliticianOffice === 'governor') customPoliticianSeat = customPoliticianState;
    else if (customPoliticianOffice === 'senate') customPoliticianSeat = '1';
    else customPoliticianSeat = `${customPoliticianState}-1`;
    render();
  });
  document.querySelector('#cur-pol-state')?.addEventListener('change', (e) => {
    customPoliticianState = e.target.value;
    if (customPoliticianOffice === 'governor') customPoliticianSeat = customPoliticianState;
    else if (customPoliticianOffice === 'senate') customPoliticianSeat = '1';
    else customPoliticianSeat = `${customPoliticianState}-1`;
    render();
  });
  document.querySelector('#cur-pol-seat')?.addEventListener('change', (e) => {
    customPoliticianSeat = e.target.value;
    render();
  });

  document.querySelector('#btn-close-alloc-modal')?.addEventListener('click', () => {
    allocValidationModalOpen = false;
    render();
  });
  document.querySelector('#alloc-validation-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'alloc-validation-modal-overlay') {
      allocValidationModalOpen = false;
      render();
    }
  });

  const start = document.querySelector('#start-game');
  if (start) start.addEventListener('click', () => {
    if (nameInput) customPartyName = nameInput.value;
    if (leaderInput) customLeaderName = leaderInput.value;
    const colorInput = document.querySelector('#custom-party-color-hex')
      || document.querySelector('#custom-party-color')
    if (colorInput) customPartyColor = colorInput.value;

    const isCustomMode = custom || selectedTemplate === 'custom';
    const customName = (customPartyName || '').trim();
    if (isCustomMode && !customName) {
      nameInput?.focus();
      nameInput?.classList.add('invalid');
      return;
    }

    if (isCustomMode && customOrigin === 'not_major_movement') {
      const allocSum = Object.values(custom100kStateAllocations || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
      if (allocSum !== 100000) {
        allocValidationModalOpen = true;
        allocValidationSum = allocSum;
        render();
        return;
      }
    } else if (isCustomMode && (!Array.isArray(customSelectedFactionIds) || customSelectedFactionIds.length === 0)) {
      render();
      return;
    }

    const archetypeChoice = custom ? selectedLeaderArchetype : null;
    const positions = custom ? cleanCustomIssuePositions(getCustomPartyIssuePositions()) : null;
    const calculatedAxes = (custom && positions && window.PartyChairEngine?.recalculateWeightedPlatformAxes)
      ? window.PartyChairEngine.recalculateWeightedPlatformAxes(positions, template(), [])
      : null;

    let claimedSeat = null;
    if (custom && archetypeChoice === 'current-politician') {
      const office = customPoliticianOffice || 'governor';
      const stateId = customPoliticianState || 'PA';
      const seatId = customPoliticianSeat || (office === 'governor' ? stateId : office === 'senate' ? '1' : `${stateId}-1`);
      const incumbent = window.PartyChairEngine?.getIncumbentForClaimedSeat
        ? window.PartyChairEngine.getIncumbentForClaimedSeat(office, stateId, seatId)
        : null;
      claimedSeat = {
        office,
        stateId,
        seatId,
        incumbentName: incumbent?.name || null,
        party: incumbent?.party || null,
        districtId: office === 'house' ? seatId : undefined,
        senateClass: office === 'senate' ? (parseInt(seatId, 10) || 1) : undefined,
      };
    }

    const customValues = isCustomMode ? {
      ...(calculatedAxes || {}),
      issuePositions: positions,
      leaderArchetype: archetypeChoice,
      color: customPartyColor || '#8b5cf6',
      leaderName: (customLeaderName || '').trim() || undefined,
      claimedSeat,
      code: customPartyCode,
      emblem: customSelectedEmblem,
      motto: customPartyMotto,
      foundingStateId: customFoundingStateId,
      origin: customOrigin,
      schismParentPartyId: customSchismParent,
      charterTraits: customCharterTraits,
    } : {};

    game = createGame({
      baseTemplateId: selectedTemplate,
      customName: isCustomMode ? customName : '',
      customValues,
      issuePositions: positions,
      customOrigin,
      customCharterTraits,
      customCode: customPartyCode,
      customEmblem: customSelectedEmblem,
      customMotto: customPartyMotto,
      foundingStateId: customFoundingStateId,
      schismParentPartyId: customSchismParent,
      selectedFactionIds: customSelectedFactionIds,
      customFactionName: custom100kName,
      customFactionSliders: custom100kSliders,
      customFactionKeyIssues: custom100kIssues,
      customFactionStateAllocations: custom100kStateAllocations,
    });
    if (V07) game = V07.hydrateV07GameState(game);
    // [v0.18.4 ATLAS-HOTSEAT]
    if (window.AtlasMultiplayerSystem && game) game = window.AtlasMultiplayerSystem.applyHotseatSetupToGame(game);
    if (archetypeChoice && game) {
      game.player = game.player || {};
      game.player.leaderArchetype = archetypeChoice;
      if (customPartyColor) game.player.color = customPartyColor;
      if (customLeaderName) game.player.leaderName = customLeaderName;
    }
    resetCustomPartySetupDefaults();
    const tutorialStatus = JSON.parse(localStorage.getItem(TUTORIAL_STORAGE_KEY) || 'null')?.status;
    if (!['completed', 'skipped'].includes(tutorialStatus)) {
      tutorialActive = true;
      tutorialStepIndex = 0;
      persistTutorial('active');
    }
    render();
  });

  // Top-level Fullscreen Tab Bar (REQ-01)
  document.querySelectorAll('[data-main-tab]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('set-active-tab', { tab: button.dataset.mainTab });
    render();
  }));

  // 4-Step Guided Turn Workflow (REQ-02)
  document.querySelectorAll('[data-turn-step]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('set-turn-step', { step: Number(button.dataset.turnStep) });
    render();
  }));
  document.querySelector('#step-back')?.addEventListener('click', () => {
    dispatchAction('set-turn-step', { step: Math.max(1, currentStep() - 1) });
    render();
  });
  document.querySelector('#step-next')?.addEventListener('click', () => {
    dispatchAction('set-turn-step', { step: Math.min(5, currentStep() + 1) });
    render();
  });

  // Step 1: 40 Issue Sliders (REQ-37 Unified Platform)
  document.querySelectorAll('[data-issue-category]').forEach((button) => button.addEventListener('click', () => {
    issueCategory = button.dataset.issueCategory;
    render();
  }));
  document.querySelectorAll('[data-issue]').forEach((input) => {
    input.addEventListener('input', (event) => {
      const val = Number(event.target.value);
      const desc = window.PartyChairData?.STANCE_DESCRIPTIONS?.[input.dataset.issue]?.[val] || '';
      const out = document.querySelector(`output[for="issue-${input.dataset.issue}"]`);
      if (out) out.textContent = desc;
      const descEl = document.querySelector(`#stance-desc-${input.dataset.issue}`);
      if (descEl) descEl.textContent = desc;
      input.setAttribute('aria-label', `${input.dataset.issue} position: ${desc}`);
      input.style.setProperty('--range', `${((val - 1) / 9) * 100}%`);
    });
    input.addEventListener('change', (event) => {
      completeTutorialStep('issue-slider');
      dispatchAction('set-issue-position', { issueId: input.dataset.issue, value: Number(event.target.value) });
      render();
    });
  });

  // Step 2: Two-Tier Strategic Priorities (PRIORITIES_REWORK_DESIGN.md)
  // Main Priorities Deck: Quest Selection Modal triggers
  document.querySelectorAll('[data-open-quest-modal]').forEach((el) => {
    const handler = () => {
      questModalTargetSlot = Number(el.dataset.openQuestModal) || 0;
      questModalOpen = true;
      render();
    };
    el.addEventListener('click', handler);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  });

  document.querySelector('#close-quest-modal')?.addEventListener('click', () => {
    questModalOpen = false;
    render();
  });

  document.querySelectorAll('[data-pick-main-quest]').forEach((btn) => btn.addEventListener('click', () => {
    const questId = btn.dataset.pickMainQuest;
    const slotIdx = Number(btn.dataset.slotIndex) || 0;
    dispatchAction('select-main-priority', { questId, slotIndex: slotIdx });
    questModalOpen = false;
    render();
  }));

  document.querySelectorAll('[data-remove-main-quest]').forEach((btn) => btn.addEventListener('click', () => {
    const slotIdx = Number(btn.dataset.removeMainQuest) || 0;
    dispatchAction('deselect-main-priority', { slotIndex: slotIdx });
    render();
  }));

  // Additional Priorities Deck: Slot Type Switchers
  document.querySelectorAll('[data-set-additional-type]').forEach((btn) => btn.addEventListener('click', () => {
    if (game.focusesLocked) return;
    const maxFocusSlots = getPlayerMaxFocusSlots(game);

    const slotIdx = Number(btn.dataset.setAdditionalType) || 0;
    const newType = btn.dataset.type;
    
    if (!game.priorities) {
      game.priorities = { main: [], additional: [] };
    }
    if (!Array.isArray(game.priorities.additional)) {
      game.priorities.additional = [];
    }
    while (game.priorities.additional.length < maxFocusSlots) {
      game.priorities.additional.push({ type: 'issue', targetId: '' });
    }

    const currentSlot = game.priorities.additional[slotIdx] || { type: 'issue', targetId: '' };
    if (currentSlot.type !== newType) {
      game.priorities.additional[slotIdx] = { type: newType, targetId: '' };
      dispatchAction('set-additional-priority-type', { slotIndex: slotIdx, type: newType });
      render();
    }
  }));

  // Additional Priorities Deck: Target Dropdown Change
  document.querySelectorAll('[data-additional-target]').forEach((select) => select.addEventListener('change', (e) => {
    if (game.focusesLocked) return;
    const maxFocusSlots = getPlayerMaxFocusSlots(game);

    const slotIdx = Number(select.dataset.additionalTarget) || 0;
    const targetId = e.target.value;

    if (!game.priorities) {
      game.priorities = { main: [], additional: [] };
    }
    if (!Array.isArray(game.priorities.additional)) {
      game.priorities.additional = [];
    }
    while (game.priorities.additional.length < maxFocusSlots) {
      game.priorities.additional.push({ type: 'issue', targetId: '' });
    }

    const currentType = game.priorities.additional[slotIdx]?.type || 'issue';
    if (targetId && game.priorities.additional.some((s, j) => j !== slotIdx && s && s.type === currentType && s.targetId === targetId)) {
      render();
      return;
    }
    game.priorities.additional[slotIdx] = { type: currentType, targetId };

    dispatchAction('set-additional-priority', { slotIndex: slotIdx, type: currentType, targetId });
    render();
  }));

  // Additional Priorities Deck: Clear Slot (REQ-155)
  document.querySelectorAll('[data-clear-additional-slot]').forEach((btn) => btn.addEventListener('click', () => {
    if (game.focusesLocked) return;
    const slotIdx = Number(btn.dataset.clearAdditionalSlot) || 0;
    dispatchAction('clear-additional-priority', { slotIndex: slotIdx });
    render();
  }));

  // REQ-155: Lock In Party Focuses Action
  document.querySelector('#btn-lock-party-focuses')?.addEventListener('click', () => {
    if (game.focusesLocked) return;
    dispatchAction('lock-party-focuses', {});
    render();
  });

  // Major Priorities Confirmation Modal & Lock Handlers (REQ-97 & [v0.18.8 PLAYTEST-FIX #3])
  document.querySelector('#btn-lock-major-priorities-confirm')?.addEventListener('click', () => {
    majorPrioritiesConfirmModalOpen = false;
    dispatchAction('lock-priorities', { selectedQuestIds: [...(game.priorities?.main || [])] });
    render();
  });
  document.querySelector('#btn-lock-major-priorities-cancel')?.addEventListener('click', () => {
    majorPrioritiesConfirmModalOpen = false;
    render();
  });
  document.querySelector('#major-priorities-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'major-priorities-modal-overlay') {
      majorPrioritiesConfirmModalOpen = false;
      render();
    }
  });

  // Bench Quick Filters Handler (REQ-93)
  document.querySelectorAll('[data-bench-filter]').forEach((button) => button.addEventListener('click', () => {
    sittingMembersFilter = button.dataset.benchFilter || 'all';
    render();
  }));

  // Legacy Step 2 fallbacks for compatibility
  document.querySelectorAll('[data-select-overall-quest]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('select-overall-priority-quest', { questId: button.dataset.selectOverallQuest });
    render();
  }));
  document.querySelector('[data-clear-overall-quest]')?.addEventListener('click', () => {
    dispatchAction('select-overall-priority-quest', { questId: null });
    render();
  });
  document.querySelectorAll('[data-priority-cat]').forEach((button) => button.addEventListener('click', () => {
    priorityIssueCategory = button.dataset.priorityCat;
    render();
  }));
  document.querySelectorAll('[data-toggle-issue-priority]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('toggle-issue-priority', { issueId: button.dataset.toggleIssuePriority });
    render();
  }));
  document.querySelectorAll('[data-toggle-region-priority]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('toggle-regional-priority', { region: button.dataset.toggleRegionPriority });
    render();
  }));

  // Step 3: Primary Endorsements (REQ-04, REQ-05, REQ-08, REQ-10)
  document.querySelectorAll('[data-primary-filter]').forEach((button) => button.addEventListener('click', () => {
    primaryFilter = button.dataset.primaryFilter;
    render();
  }));
  document.querySelectorAll('[data-pick-race]').forEach((button) => button.addEventListener('click', () => {
    primaryRace = button.dataset.pickRace;
    render();
  }));
  document.querySelectorAll('[data-pick-statewide-state]').forEach((button) => button.addEventListener('click', () => {
    primaryStatewideState = button.dataset.pickStatewideState;
    const data = window.PartyChairData || {};
    const first = (data.STATEWIDE_OFFICES_REGISTRY || []).find((o) => o.stateId === primaryStatewideState);
    if (first) primaryRace = `statewide:${first.id}`;
    render();
  }));
  document.querySelectorAll('[data-contest-seo]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('contest-statewide-office', { officeId: button.dataset.contestSeo });
    render();
  }));
  document.querySelectorAll('[data-contest-seo-slate]').forEach((button) => button.addEventListener('click', () => {
    dispatchAction('contest-statewide-slate', { stateId: button.dataset.contestSeoSlate });
    render();
  }));
  // Step 4 & Campaign Reminder: Bicameral State Legislative Slates Interactive Map, Filter & Quick Stepper Controls
  const campaignSlatesDetails = document.querySelector('#campaign-slates-reminder-details');
  if (campaignSlatesDetails) {
    campaignSlatesDetails.addEventListener('toggle', () => {
      campaignSlatesReminderOpen = Boolean(campaignSlatesDetails.open);
    });
  }
  document.querySelector('#state-leg-slates-map-wrap')?.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });
  document.querySelectorAll('[data-slate-map-state]').forEach((el) => {
    const isReadOnlyMap = el.dataset.slateMapReadonly === 'true';
    el.addEventListener('click', (event) => {
      event.preventDefault();
      const stateId = el.dataset.slateMapState;
      if (!stateId) return;
      selectedSlateMapState = stateId;
      if (!isReadOnlyMap) {
        const target = resolveStateSlateClickTarget(game, stateId, bicameralChamberFilter, 1);
        if (target?.chamber) {
          dispatchAction('set-state-legislative-slate-tier', { stateId, chamber: target.chamber, delta: 1 });
        }
      }
      render();
    });
    el.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const stateId = el.dataset.slateMapState;
      if (!stateId) return;
      selectedSlateMapState = stateId;
      if (!isReadOnlyMap) {
        const target = resolveStateSlateClickTarget(game, stateId, bicameralChamberFilter, -1);
        if (target?.chamber) {
          dispatchAction('set-state-legislative-slate-tier', { stateId, chamber: target.chamber, delta: -1 });
        }
      }
      render();
    });
  });
  document.querySelectorAll('[data-slate-filter]').forEach((button) => button.addEventListener('click', () => {
    bicameralChamberFilter = button.dataset.slateFilter || 'all';
    render();
  }));
  document.querySelectorAll('[data-slate-step]').forEach((button) => button.addEventListener('click', () => {
    const delta = Number(button.dataset.slateStep || 0);
    const stateId = button.dataset.state;
    const chamber = button.dataset.chamber || (stateId === 'NE' ? 'unicameral' : 'house');
    if (stateId && delta) {
      dispatchAction('set-state-legislative-slate-tier', { stateId, chamber, delta });
      render();
    }
  }));
  document.querySelector('#btn-assign-slates-randomly')?.addEventListener('click', () => {
    dispatchAction('assign-state-leg-slates-randomly', {});
    render();
  });
  document.querySelector('#btn-clear-all-slates')?.addEventListener('click', () => {
    dispatchAction('clear-all-state-leg-slates', {});
    render();
  });
  document.querySelector('#btn-convert-action-to-slates')?.addEventListener('click', () => {
    dispatchAction('convert-action-to-state-leg-slates', {});
    render();
  });
  document.querySelector('#primary-race')?.addEventListener('change', (event) => {
    completeTutorialStep('endorse-candidate');
    primaryRace = event.target.value;
    render();
  });
  document.querySelector('#primary-party')?.addEventListener('change', (event) => {
    primaryParty = event.target.value;
    render();
  });

  // Step 4: Keynote Speaker, Recruit Bridge & Actions
  document.querySelector('[data-dup-id="select-keynote"]')?.addEventListener('click', () => {
    const memberId = document.querySelector('[data-dup-id="keynote-speaker"]')?.value;
    if (memberId) {
      dispatchAction('select-keynote-speaker', { memberId });
      render();
    }
  });
  document.querySelector('#step4-open-recruit')?.addEventListener('click', () => {
    const chosen = document.querySelector('#step4-recruit-race')?.value;
    if (chosen) {
      primaryRace = chosen;
      primaryFilter = chosen.startsWith('governor:') ? 'governor' : 'senate';
    }
    dispatchAction('set-turn-step', { step: 3 });
    render();
  });

  // Generic [data-action] handlers
  document.querySelectorAll('[data-action]').forEach((button) => { if (button.tagName === 'SELECT' || button.tagName === 'INPUT' || button.tagName === 'TEXTAREA') return; button.addEventListener('click', () => {
    const action = button.dataset.action;
    let payload = {};
    if (action === 'recruit') payload.memberId = button.dataset.member;
    if (action === 'contest-state-legislative-slate') payload.stateId = button.dataset.state;
    if (action === 'candidate-endorse' || action === 'encourage-state-recruit') {
      payload.raceId = button.dataset.race;
      payload.partyId = button.dataset.party;
      payload.candidateId = button.dataset.candidate;
      if (action === 'encourage-state-recruit') {
        payload.factionId = document.querySelector('#recruit-faction-select')?.value || '';
      }
    }
    if (action === 'chapter') {
      payload.stateId = document.querySelector('#chapter-state')?.value || mapState;
    }
    if (action === 'introduce-bill') {
      payload.billId = document.querySelector('#bill-choice')?.value;
      payload.stateId = document.querySelector('#bill-state')?.value;
    }
    if (action === 'endorse-bill') payload.factionId = document.querySelector('#bill-endorser')?.value;
    if (action === 'tour') {
      payload.memberId = document.querySelector('[data-dup-id="tour-member"]')?.value;
      payload.stateId = document.querySelector('#tour-state')?.value;
      payload.actionId = 'member-tour';
    }
    if (action === 'voter-registration-drive') {
      payload.stateId = document.querySelector('#reg-state')?.value || mapState;
    }
    // [v0.18.4 MAPS-BALLOT]
    if (action === 'sponsor-ballot-initiative') {
      payload.stateId = document.querySelector('#ballot-init-state')?.value || mapState;
      payload.archetypeId = document.querySelector('#ballot-init-archetype')?.value;
    }
    if (action === 'persuade-independent-caucus' || action === 'court-politician') {
      const targetId = button.dataset.targetId || document.querySelector('#ind-caucus-target')?.value || '';
      if (!targetId) return;
      const roleVal = document.querySelector('#court-role-select')?.value;
      payload.memberId = targetId;
      payload.targetId = targetId;
      payload.leadershipRoleId = roleVal;
      payload.roleId = roleVal;
      payload.concessionType = 'committee';
    }
    if (action === 'fundraise') {
      payload.stateId = document.querySelector('#fundraise-state')?.value || mapState;
    }
    if (action === 'launch-petition-drive') {
      payload.stateId = button.dataset.stateId || document.querySelector('#petition-state')?.value || null;
      payload.bufferTier = document.querySelector('#petition-buffer')?.value || 'prudent';
    }
    if (action === 'enact-state-voting-law') {
      payload.stateId = document.querySelector('#voting-law-state')?.value;
      payload.billId = document.querySelector('#voting-law-bill')?.value;
    }
    if (action === 'resolve-ballot-crisis') {
      payload.option = button.dataset.crisisOption || 'law_firm';
    }
    if (action === 'vet-candidate') {
      payload.candidateId = button.dataset.candidate;
    }
    if (action === 'audit-vp') {
      payload.candidateId = button.dataset.candidate;
    }
    if (action === 'mentor-prospect') {
      payload.politicianId = document.querySelector('#mentor-prospect-select')?.value;
    }
    if (action === 'resolve-scandal-crisis') {
      payload.option = button.dataset.crisisOption || 'stand_by';
    }
    if (action === 'resolve-succession-crisis') {
      payload.path = button.dataset.path;
    }
    // [v0.18.4 LEADING-FACTION]
    if (action === 'resolve-leading-faction-challenge') {
      payload.decision = button.dataset.decision || 'accept';
    }
    if (action === 'promote-state-legislator') {
      payload.memberId = button.dataset.memberId;
      payload.targetOffice = button.dataset.targetOffice;
    }
    if (action === 'commission-poll-btn') {
      payload.actionId = 'commission-poll';
      payload.raceId = button.dataset.race;
    }
    if (action === 'deploy-leader-candidate-btn') {
      payload.actionId = 'deploy-leader-candidate';
      payload.raceId = button.dataset.race;
      payload.leaderId = document.querySelector('#deploy-leader-select')?.value;
    }
    const actionId = payload.actionId || action;
    delete payload.actionId;
    dispatchAction(actionId, payload);
    render();
  }); });;

  document.querySelector('#btn-gameover-new-party')?.addEventListener('click', () => {
    try { localStorage.removeItem('partyChairGame.save.v18.4'); localStorage.removeItem('partyChairGame.save.v18.3'); localStorage.removeItem('partyChairGame.save.v16.2'); } catch (_) {}
    game = null;
    resetCustomPartySetupDefaults();
    render();
  });

  // Custom Party Creator controls (REQ-235 - REQ-242)
  document.querySelector('#btn-create-custom-party')?.addEventListener('click', () => {
    selectedTemplate = 'custom';
    custom = true;
    render();
  });
  document.querySelectorAll('[data-custom-origin]').forEach((card) => card.addEventListener('click', () => {
    customOrigin = card.dataset.customOrigin;
    render();
  }));
  // Bug #8: Wire Major-Party Schism parent radio buttons so Republican Party can be selected
  document.querySelectorAll('input[name="schism-parent"]').forEach((radio) => radio.addEventListener('change', () => {
    if (radio.checked) {
      customSchismParent = radio.value;
      render();
    }
  }));
  document.querySelectorAll('[data-custom-emblem]').forEach((btn) => btn.addEventListener('click', () => {
    customSelectedEmblem = btn.dataset.customEmblem;
    render();
  }));
  document.querySelectorAll('[data-custom-trait]').forEach((cb) => cb.addEventListener('change', () => {
    const trait = cb.dataset.customTrait;
    if (cb.checked) {
      if (trait === 'big_tent_pragmatism') customCharterTraits = customCharterTraits.filter((t) => t !== 'doctrinal_vanguard');
      if (trait === 'doctrinal_vanguard') customCharterTraits = customCharterTraits.filter((t) => t !== 'big_tent_pragmatism');
      if (!customCharterTraits.includes(trait)) customCharterTraits.push(trait);
    } else {
      customCharterTraits = customCharterTraits.filter((t) => t !== trait);
    }
    render();
  }));
  document.querySelectorAll('[data-set-custom-leading-faction]').forEach((btn) => btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const fid = btn.dataset.setCustomLeadingFaction;
    if (fid && customSelectedFactionIds.includes(fid)) {
      customLeadingFactionId = fid;
      const cat = window.PartyChairData?.FACTIONS_CATALOG || [];
      const leadObj = cat.find((x) => x.id === fid);
      if (leadObj && window.CustomPartyCore?.deriveIssuePositionsFromFaction) {
        customIssuePositions = window.CustomPartyCore.deriveIssuePositionsFromFaction(leadObj, window.PartyChairData?.VERSION_021_ISSUES || [], getCustomPartyIssuePositions());
      }
      render();
    }
  }));
  document.querySelectorAll('[data-custom-faction]').forEach((cb) => cb.addEventListener('change', () => {
    const fid = cb.dataset.customFaction;
    const cat = (window.PartyChairEngine?.getFactionsCatalog?.() || window.PartyChairData?.FACTIONS_CATALOG || []);
    const targetF = cat.find((x) => x && x.id === fid);
    const isAnchor = Boolean(targetF?.isIroncladAnchor) || fid === 'dem_liberal_establishment' || fid === 'gop_maga';
    if (isAnchor) {
      cb.checked = false;
      customSelectedFactionIds = customSelectedFactionIds.filter((x) => x !== fid);
      render();
      return;
    }
    if (cb.checked) {
      if (!customSelectedFactionIds.includes(fid)) customSelectedFactionIds.push(fid);
    } else {
      customSelectedFactionIds = customSelectedFactionIds.filter((x) => x !== fid);
    }
    render();
  }));
  document.querySelectorAll('[data-alloc-preset]').forEach((btn) => btn.addEventListener('click', () => {
    const preset = btn.dataset.allocPreset;
    const homeState = customFoundingStateId || 'PA';
    if (preset === 'home-state') {
      custom100kStateAllocations = { [homeState]: 100000 };
    } else if (preset === 'regional') {
      const homeStObj = STATES.find((s) => s.id === homeState);
      const reg = homeStObj?.region || 'Rust Belt';
      const regStates = STATES.filter((s) => s.region === reg).map((s) => s.id);
      const perState = Math.floor(100000 / regStates.length / 100) * 100;
      custom100kStateAllocations = {};
      regStates.forEach((st, idx) => {
        custom100kStateAllocations[st] = idx === 0 ? (100000 - perState * (regStates.length - 1)) : perState;
      });
    } else if (preset === 'national') {
      const perState = 2000;
      custom100kStateAllocations = {};
      STATES.forEach((s) => {
        custom100kStateAllocations[s.id] = perState;
      });
    } else if (preset === 'clear') {
      custom100kStateAllocations = {};
    }
    render();
  }));
  document.querySelectorAll('[data-state-alloc]').forEach((input) => {
    input.addEventListener('input', (e) => {
      const st = input.dataset.stateAlloc;
      const val = parseInt(e.target.value, 10) || 0;
      custom100kStateAllocations[st] = Math.max(0, val);
      const sum = Object.values(custom100kStateAllocations).reduce((a, b) => a + b, 0);
      const totalEl = document.querySelector('#custom-100k-total');
      if (totalEl) {
        totalEl.textContent = `Allocated: ${sum.toLocaleString()} / 100,000 Voters`;
        totalEl.style.color = sum === 100000 ? '#86efac' : '#f87171';
      }
      const startBtn = document.querySelector('#start-game');
      if (startBtn && (custom || selectedTemplate === 'custom') && customOrigin === 'not_major_movement') {
        if (sum === 100000) {
          startBtn.removeAttribute('disabled');
          startBtn.style.opacity = '1';
          startBtn.style.cursor = 'pointer';
        } else {
          startBtn.setAttribute('disabled', 'disabled');
          startBtn.style.opacity = '0.5';
          startBtn.style.cursor = 'not-allowed';
        }
      }
    });
    const handleSnap = () => {
      const st = input.dataset.stateAlloc;
      const raw = parseInt(input.value, 10) || 0;
      const snapped = Math.max(0, Math.round(raw / 100) * 100);
      input.value = snapped;
      custom100kStateAllocations[st] = snapped;
      const sum = Object.values(custom100kStateAllocations).reduce((a, b) => a + b, 0);
      const totalEl = document.querySelector('#custom-100k-total');
      if (totalEl) {
        totalEl.textContent = `Allocated: ${sum.toLocaleString()} / 100,000 Voters`;
        totalEl.style.color = sum === 100000 ? '#86efac' : '#f87171';
      }
      const startBtn = document.querySelector('#start-game');
      if (startBtn && (custom || selectedTemplate === 'custom') && customOrigin === 'not_major_movement') {
        if (sum === 100000) {
          startBtn.removeAttribute('disabled');
          startBtn.style.opacity = '1';
          startBtn.style.cursor = 'pointer';
        } else {
          startBtn.setAttribute('disabled', 'disabled');
          startBtn.style.opacity = '0.5';
          startBtn.style.cursor = 'not-allowed';
        }
      }
    };
    input.addEventListener('change', handleSnap);
    input.addEventListener('blur', handleSnap);
  });
  document.querySelector('#custom-party-code')?.addEventListener('input', (e) => {
    customPartyCode = e.target.value.toUpperCase().slice(0, 4);
  });
  document.querySelector('#custom-party-motto')?.addEventListener('input', (e) => {
    customPartyMotto = e.target.value;
  });
  document.querySelector('#custom-founding-state')?.addEventListener('change', (e) => {
    customFoundingStateId = e.target.value;
    render();
  });
  document.querySelector('#custom-100k-name')?.addEventListener('input', (e) => {
    custom100kName = e.target.value;
  });
  document.querySelector('#custom-100k-econ')?.addEventListener('input', (e) => {
    custom100kSliders.economic = parseFloat(e.target.value);
  });
  document.querySelector('#custom-100k-soc')?.addEventListener('input', (e) => {
    custom100kSliders.social = parseFloat(e.target.value);
  });

  // Draft-of-7 Priorities Controls (REQ-230, REQ-231)
  document.querySelector('#btn-redraw-hand')?.addEventListener('click', () => {
    dispatchAction('redraw-priorities-hand');
    render();
  });
  document.querySelectorAll('[data-draft-select-quest]').forEach((btn) => btn.addEventListener('click', () => {
    const questId = btn.dataset.draftSelectQuest;
    dispatchAction('select-main-priority', { questId });
    render();
  }));
  document.querySelectorAll('[data-draft-deselect-quest]').forEach((btn) => btn.addEventListener('click', () => {
    const questId = btn.dataset.draftDeselectQuest;
    dispatchAction('deselect-main-priority', { questId });
    render();
  }));
  document.querySelectorAll('[data-targetable-select]').forEach((sel) => sel.addEventListener('change', (e) => {
    const questId = sel.dataset.targetableSelect;
    const targetStateId = e.target.value;
    dispatchAction('select-main-priority', { questId, targetStateId });
    render();
  }));
  document.querySelector('#btn-lock-main-priorities')?.addEventListener('click', () => {
    majorPrioritiesConfirmModalOpen = true;
    render();
  });

  // Forecast Map Chamber Controls (REQ-162)
  document.querySelectorAll('[data-forecast-map-chamber]').forEach((button) => button.addEventListener('click', () => {
    forecastMapChamber = button.dataset.forecastMapChamber;
    render();
  }));

  // Map Tab Controls
  document.querySelectorAll('[data-map]').forEach((button) => button.addEventListener('click', () => {
    activeMap = button.dataset.map;
    if (activeMap === 'senate') {
      const activeClass = game?.activeSenateClass || 3;
      senateMapClass = activeClass === 1 ? 'I' : activeClass === 2 ? 'II' : 'III';
    }
    render();
  }));
  document.querySelectorAll('[data-forecaster-source]').forEach((button) => button.addEventListener('click', () => {
    forecasterMapSource = button.dataset.forecasterSource;
    render();
  }));
  document.querySelectorAll('[data-jump-forecaster-map]').forEach((button) => button.addEventListener('click', () => {
    forecasterMapSource = button.dataset.jumpForecasterMap;
    dispatchAction('set-active-tab', { tab: 'forecast' });
    const el = document.getElementById('forecast-projection-map-container');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    render();
  }));
  document.querySelectorAll('[data-senate-class]').forEach((button) => button.addEventListener('click', () => {
    activeMap = 'senate';
    senateMapClass = button.dataset.senateClass;
    render();
  }));
  document.querySelectorAll('[data-map-state]').forEach((el) => el.addEventListener('click', () => {
    mapState = String(el.dataset.mapState || 'PA').split('-')[0];
    render();
  }));
  document.querySelectorAll('[data-open-state]').forEach((btn) => btn.addEventListener('click', () => {
    mapState = btn.dataset.openState;
    dispatchAction('set-active-tab', { tab: 'states' });
    render();
  }));

  // States Tab Controls
  document.querySelectorAll('[data-state-region]').forEach((btn) => btn.addEventListener('click', () => {
    stateRegionFilter = btn.dataset.stateRegion;
    render();
  }));
  document.querySelector('#state-search')?.addEventListener('input', (e) => {
    stateSearch = e.target.value;
    render();
  });
  document.querySelector('#state-bill-eligible')?.addEventListener('change', (e) => {
    stateBillEligibleOnly = e.target.checked;
    render();
  });
  document.querySelectorAll('[data-select-state]').forEach((btn) => btn.addEventListener('click', () => {
    mapState = btn.dataset.selectState;
    render();
  }));
  document.querySelectorAll('[data-quick-chapter]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('chapter', { stateId: btn.dataset.quickChapter });
    render();
  }));
  document.querySelectorAll('[data-open-primary]').forEach((btn) => btn.addEventListener('click', () => {
    primaryRace = btn.dataset.openPrimary;
    primaryFilter = primaryRace.startsWith('governor:') ? 'governor' : 'senate';
    dispatchAction('set-active-tab', { tab: 'actions' });
    dispatchAction('set-turn-step', { step: 3 });
    render();
  }));

  // Strategic Priorities Lock-In (REQ-69)

  // State Subview & Registration Sorting (REQ-66)
  const indTargetSel = document.getElementById('ind-caucus-target');
  const courtRoleSel = document.getElementById('court-role-select');
  if (indTargetSel && courtRoleSel && window.PartyChairEngine?.getEligibleCourtingRolesForMember) {
    indTargetSel.addEventListener('change', () => {
      const m = (game?.sittingMembers || []).find((x) => x && (x.id === indTargetSel.value || x.sittingId === indTargetSel.value));
      const roles = m ? window.PartyChairEngine.getEligibleCourtingRolesForMember(game, m, playerIdentity()) : [];
      courtRoleSel.innerHTML = roles.length
        ? roles.map((r) => `<option value="${r.id}">Appoint: ${safe(r.label || r.title)}</option>`).join('')
        : '<option value="">No Leadership Promise</option>';
    });
  }
  if (window.PoliticiansDirectoryUI?.bindEvents) {
    window.PoliticiansDirectoryUI.bindEvents(render);
  }
  document.querySelectorAll('[data-state-subview]').forEach((button) => button.addEventListener('click', () => {
    stateSubview = button.dataset.stateSubview;
    render();
  }));
  window.StatesOfficialsTables?.attachListeners?.(render);
  document.querySelectorAll('[data-reg-sort]').forEach((th) => th.addEventListener('click', () => {
    const col = th.dataset.regSort;
    if (regSortCol === col) {
      regSortDir = regSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      regSortCol = col;
      regSortDir = 'asc';
    }
    render();
  }));

  // Forecast Tab: Leadership Roles & Filter (REQ-11)
  document.querySelectorAll('[data-role-filter]').forEach((btn) => btn.addEventListener('click', () => {
    roleCategoryFilter = btn.dataset.roleFilter;
    render();
  }));
  document.querySelectorAll('[data-assign-role]').forEach((select) => select.addEventListener('change', (e) => {
    dispatchAction('assign-leadership-role', { roleId: select.dataset.assignRole, memberId: e.target.value || null });
    render();
  }));

  // Forecast Tab: Forecaster and History Filters (REQ-12 & REQ-38)
  document.querySelectorAll('[data-forecaster-filter]').forEach((btn) => btn.addEventListener('click', () => {
    forecasterRaceFilter = btn.dataset.forecasterFilter;
    render();
  }));
  document.querySelectorAll('[data-history-tab]').forEach((btn) => btn.addEventListener('click', () => {
    historyViewTab = btn.dataset.historyTab;
    render();
  }));
  document.querySelectorAll('[data-seat-history-cat]').forEach((btn) => btn.addEventListener('click', () => {
    seatHistoryCategory = btn.dataset.seatHistoryCat || 'governors';
    render();
  }));
  document.querySelector('#seat-history-scope')?.addEventListener('change', (e) => {
    seatHistoryScope = e.target.value || 'national';
    render();
  });
  document.querySelector('#btn-seat-history-scale')?.addEventListener('click', () => {
    seatHistoryFullScale = !seatHistoryFullScale;
    render();
  });
  document.querySelector('#btn-seat-history-zero-parties')?.addEventListener('click', () => {
    seatHistoryShowZeroParties = !seatHistoryShowZeroParties;
    render();
  });
  document.querySelectorAll('[data-seat-history-party]').forEach((btn) => btn.addEventListener('click', () => {
    const pid = btn.dataset.seatHistoryParty;
    if (!pid) return;
    if (seatHistoryHiddenParties.has(pid)) seatHistoryHiddenParties.delete(pid);
    else seatHistoryHiddenParties.add(pid);
    render();
  }));
  document.querySelectorAll('[data-seat-history-year]').forEach((node) => node.addEventListener('click', () => {
    const yr = Number(node.dataset.seatHistoryYear);
    if (Number.isFinite(yr)) {
      seatHistorySelectedYear = yr;
      render();
    }
  }));
  document.querySelectorAll('[data-history-map-year]').forEach((btn) => btn.addEventListener('click', () => {
    const yr = Number(btn.dataset.historyMapYear);
    const md = btn.dataset.historyMapMode || 'presidential';
    if (window.__historyMapYear === yr && window.__historyMapMode === md) {
      window.__historyMapYear = null;
    } else {
      window.__historyMapYear = yr;
      window.__historyMapMode = md;
    }
    render();
  }));

  // MAS-01: Active Era Dossier & Historic Realignment Transition Modal controls
  document.querySelectorAll('[data-open-era-dossier]').forEach((btn) => btn.addEventListener('click', () => {
    eraDossierModalOpen = true;
    render();
  }));
  document.querySelectorAll('[data-close-era-dossier]').forEach((btn) => btn.addEventListener('click', () => {
    eraDossierModalOpen = false;
    render();
  }));
  document.querySelectorAll('[data-dismiss-realignment-modal]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('dismiss-realignment-modal');
    render();
  }));
  document.querySelectorAll('[data-era-decision]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('resolve-era-decision', { decisionId: btn.dataset.eraDecision });
    render();
  }));
  document.querySelectorAll('[data-switch-chair-party]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('switch-chair-party', { partyId: btn.dataset.switchChairParty });
    render();
  }));
  document.querySelectorAll('[data-absorb-regional-party]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('absorb-regional-party', { regionalPartyId: btn.dataset.absorbRegionalParty });
    render();
  }));

  // MAS-01 Phase 4: Era #18 Coalition Party Selection, Bargaining, Stability Summit & Fracture Crisis
  document.querySelectorAll('[data-select-coalition-party]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('select-coalition-era-party', { partyId: btn.dataset.selectCoalitionParty });
    render();
  }));
  document.querySelectorAll('[data-coalition-bargain]').forEach((btn) => btn.addEventListener('click', () => {
    const mode = btn.dataset.coalitionBargain;
    if (mode === 'anchor') {
      const checked = Array.from(document.querySelectorAll('.era-coalition-partner-cb:checked')).map((el) => el.value);
      dispatchAction('resolve-coalition-bargaining', { mode: 'anchor', partnerIds: checked });
    } else if (mode === 'join') {
      dispatchAction('resolve-coalition-bargaining', { mode: 'join', invitationId: btn.dataset.coalitionInvitation });
    } else {
      dispatchAction('resolve-coalition-bargaining', { mode: 'opposition' });
    }
    render();
  }));
  document.querySelectorAll('[data-stabilize-coalition]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('stabilize-coalition', {});
    render();
  }));
  document.querySelectorAll('[data-resolve-coalition-fracture]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('resolve-coalition-fracture', { choice: btn.dataset.resolveCoalitionFracture });
    render();
  }));

  // MAS-01 Phase 4: Era #16 Robot Party Selection
  document.querySelectorAll('[data-select-robot-party]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('select-robot-era-party', { partyId: btn.dataset.selectRobotParty });
    render();
  }));

  // Version 0.16.1: Cluster A Presidential Primaries & Convention Event Listeners
  document.querySelectorAll('[data-pres-strategy]').forEach((btn) => btn.addEventListener('click', () => {
    const strategy = btn.dataset.presStrategy;
    const candidateId = btn.dataset.candidateId || null;
    dispatchAction('presidential-primary-chair-strategy', { strategy, candidateId });
    render();
  }));

  document.querySelector('#btn-advance-pres-wave')?.addEventListener('click', () => {
    dispatchAction('presidential-primary-advance-wave');
    render();
  });

  document.querySelector('#btn-step-aside-confirm')?.addEventListener('click', () => {
    dispatchAction('presidential-primary-step-aside');
    render();
  });

  document.querySelector('#btn-stand-by-confirm')?.addEventListener('click', () => {
    dispatchAction('presidential-primary-stand-by');
    render();
  });

  document.querySelectorAll('[data-vote-plank]').forEach((btn) => btn.addEventListener('click', () => {
    const amendmentId = btn.dataset.amendmentId;
    const adoptSide = btn.dataset.votePlank;
    dispatchAction('convention-vote-plank', { amendmentId, adoptSide });
    render();
  }));

  document.querySelectorAll('[data-select-vp]').forEach((btn) => btn.addEventListener('click', () => {
    const vpCandidateId = btn.dataset.selectVp;
    dispatchAction('convention-select-vp', { vpCandidateId });
    render();
  }));

  document.querySelectorAll('[data-keynote-speaker]').forEach((btn) => btn.addEventListener('click', () => {
    const speakerId = btn.dataset.keynoteSpeaker;
    dispatchAction('convention-deliver-keynote', { speakerId });
    render();
  }));

  document.querySelectorAll('[data-brokered-deal]').forEach((btn) => btn.addEventListener('click', () => {
    const dealType = btn.dataset.brokeredDeal;
    const concessions = dealType === 'vp'
      ? { offerVp: true }
      : dealType === 'cabinet_platform'
        ? { cabinetPosts: true, platformDemands: true }
        : {};
    dispatchAction('convention-broker-deal', { concessions });
    render();
  }));

  document.querySelector('#btn-finalize-convention')?.addEventListener('click', () => {
    dispatchAction('convention-finalize');
    render();
  });

  // [OFF-CYCLE] Enter off-cycle-interlude directly from post-election screen
  document.querySelector('#start-off-cycle-interlude')?.addEventListener('click', () => {
    dispatchAction('start-off-cycle-interlude');
    if (game && typeof saveGame === 'function') saveGame(game);
    render();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, 0);
  });

  // Post-Election: Start Next Cycle (2030)
  document.querySelector('#start-next-cycle')?.addEventListener('click', () => {
    if (window.PartyChairEngine?.startNextCycle) {
      game = window.PartyChairEngine.startNextCycle(game);
      if (V07 && game) game = V07.hydrateV07GameState(game);
      if (game && typeof saveGame === 'function') saveGame(game);
      render();
    } else {
      dispatchAction('start-next-cycle');
      if (game && typeof saveGame === 'function') saveGame(game);
      render();
    }
  });

  // Campaign Phase: Polling & Consensus Forecast Map Tabs (REQ-133)
  document.querySelectorAll('[data-camp-poll-tab]').forEach((btn) => btn.addEventListener('click', () => {
    campaignPollingTab = btn.dataset.campPollTab;
    render();
  }));

  // Factions Tab: 4D Faction Web Controls & Interactions (v1.2.4)
  document.querySelectorAll('[data-fw-view]').forEach((btn) => btn.addEventListener('click', () => {
    factionWebViewMode = btn.dataset.fwView || '3d';
    factionWebPanX = 0;
    factionWebPanY = 0;
    render();
  }));
  document.querySelectorAll('[data-fw-party]').forEach((btn) => btn.addEventListener('click', () => {
    factionWebPartyFilter = btn.dataset.fwParty || 'all';
    render();
  }));
  document.querySelectorAll('[data-fw-orbit]').forEach((btn) => btn.addEventListener('click', () => {
    const dir = btn.dataset.fwOrbit;
    if (dir === 'left') factionWebYaw -= 0.22;
    else if (dir === 'right') factionWebYaw += 0.22;
    else if (dir === 'up') factionWebPitch = Math.max(-1.2, factionWebPitch - 0.18);
    else if (dir === 'down') factionWebPitch = Math.min(1.2, factionWebPitch + 0.18);
    render();
  }));
  document.querySelectorAll('[data-fw-zoom]').forEach((btn) => btn.addEventListener('click', () => {
    const mode = btn.dataset.fwZoom;
    if (mode === 'in') factionWebZoom = Math.min(2.4, Math.round((factionWebZoom + 0.2) * 100) / 100);
    else if (mode === 'out') factionWebZoom = Math.max(0.7, Math.round((factionWebZoom - 0.2) * 100) / 100);
    else {
      factionWebZoom = 1.0;
      factionWebPanX = 0;
      factionWebPanY = 0;
      factionWebYaw = -0.60;
      factionWebPitch = 0.44;
    }
    render();
  }));
  document.querySelector('#fw-close-inspector')?.addEventListener('click', () => {
    factionWebSelectedId = null;
    render();
  });
  document.querySelectorAll('[data-faction-web-node]').forEach((nodeEl) => {
    nodeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      factionWebSelectedId = nodeEl.dataset.factionWebNode || null;
      render();
    });
    nodeEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        factionWebSelectedId = nodeEl.dataset.factionWebNode || null;
        render();
      }
    });
    nodeEl.addEventListener('mouseenter', (e) => {
      const tip = document.querySelector('#faction-web-hover-tooltip');
      const wrap = document.querySelector('#faction-web-canvas-wrap');
      const titleNode = nodeEl.querySelector('title');
      if (!tip || !wrap || !titleNode) return;
      tip.textContent = titleNode.textContent || '';
      tip.hidden = false;
      const rect = wrap.getBoundingClientRect();
      tip.style.left = `${Math.max(8, Math.min(rect.width - 270, e.clientX - rect.left + 12))}px`;
      tip.style.top = `${Math.max(8, Math.min(rect.height - 90, e.clientY - rect.top + 12))}px`;
    });
    nodeEl.addEventListener('mousemove', (e) => {
      const tip = document.querySelector('#faction-web-hover-tooltip');
      const wrap = document.querySelector('#faction-web-canvas-wrap');
      if (!tip || !wrap || tip.hidden) return;
      const rect = wrap.getBoundingClientRect();
      tip.style.left = `${Math.max(8, Math.min(rect.width - 270, e.clientX - rect.left + 12))}px`;
      tip.style.top = `${Math.max(8, Math.min(rect.height - 90, e.clientY - rect.top + 12))}px`;
    });
    nodeEl.addEventListener('mouseleave', () => {
      const tip = document.querySelector('#faction-web-hover-tooltip');
      if (tip) tip.hidden = true;
    });
  });

  const fwCanvasWrap = document.querySelector('#faction-web-canvas-wrap');
  if (fwCanvasWrap) {
    let fwDragState = null;
    fwCanvasWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target?.closest?.('[data-faction-web-node]')) return;
      fwDragState = { startX: e.clientX, startY: e.clientY, startYaw: factionWebYaw, startPitch: factionWebPitch, startPanX: factionWebPanX, startPanY: factionWebPanY, moved: false };
      fwCanvasWrap.classList.add('is-dragging');
    });
    fwCanvasWrap.addEventListener('pointermove', (e) => {
      if (!fwDragState) return;
      const dx = e.clientX - fwDragState.startX;
      const dy = e.clientY - fwDragState.startY;
      if (Math.hypot(dx, dy) > 4) fwDragState.moved = true;
      if (factionWebViewMode === '3d') {
        factionWebYaw = fwDragState.startYaw + dx * 0.006;
        factionWebPitch = Math.max(-1.2, Math.min(1.2, fwDragState.startPitch + dy * 0.006));
      } else {
        factionWebPanX = fwDragState.startPanX + dx;
        factionWebPanY = fwDragState.startPanY + dy;
        const tfEl = document.querySelector('#faction-web-viewport-transform');
        if (tfEl && window.FactionWeb4D?.DEFAULT_VIEW_BOX) {
          const cx = window.FactionWeb4D.DEFAULT_VIEW_BOX.width * 0.5;
          const cy = window.FactionWeb4D.DEFAULT_VIEW_BOX.height * 0.5;
          tfEl.setAttribute('transform', `translate(${(cx + factionWebPanX).toFixed(1)} ${(cy + factionWebPanY).toFixed(1)}) scale(${factionWebZoom.toFixed(3)}) translate(${-cx} ${-cy})`);
        }
      }
    });
    const endFwDrag = () => {
      if (!fwDragState) return;
      const wasMoved = fwDragState.moved;
      fwDragState = null;
      fwCanvasWrap.classList.remove('is-dragging');
      if (wasMoved) render();
    };
    fwCanvasWrap.addEventListener('pointerup', endFwDrag);
    fwCanvasWrap.addEventListener('pointercancel', endFwDrag);
    fwCanvasWrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.12 : 0.12;
      factionWebZoom = Math.max(0.7, Math.min(2.4, Math.round((factionWebZoom + delta) * 100) / 100));
      render();
    }, { passive: false });
  }

  // Factions Tab: Faction Filter and State Inspector (REQ-152)
  document.querySelectorAll('[data-faction-filter]').forEach((btn) => btn.addEventListener('click', () => {
    factionCategoryFilter = btn.dataset.factionFilter;
    render();
  }));
  const factionStateSelect = document.querySelector('#faction-state-select');
  if (factionStateSelect) {
    factionStateSelect.addEventListener('change', (e) => {
      factionInspectorState = e.target.value;
      render();
    });
  }

  // REC-02, REC-03, REC-06: Faction Courtship, Wedge, Subsidize, and Expulsion action bindings
  document.querySelectorAll('[data-faction-op]').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const op = btn.dataset.factionOp;
    const fid = btn.dataset.factionId;
    if (op && fid) {
      dispatchAction(op, { factionId: fid });
      render();
    }
  }));

  // Coalition Summit Modal bindings (SUM-02, SUM-06)
  document.querySelectorAll('[data-summit-faction]').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const fid = btn.dataset.summitFaction;
    summitModalFactionId = fid;
    summitModalOpen = true;
    render();
  }));
  document.querySelector('#btn-dismiss-tier-up-modal')?.addEventListener('click', () => {
    dispatchAction('dismiss-tier-up-modal', {});
    render();
  });
  document.querySelector('#btn-dismiss-tier3-realignment-modal')?.addEventListener('click', () => {
    dispatchAction('dismiss-tier3-realignment-modal', {});
    render();
  });
  document.querySelector('#btn-dismiss-pp-milestones')?.addEventListener('click', () => {
    dispatchAction('dismiss-pp-milestones', {});
    render();
  });
  document.querySelectorAll('[data-close-summit]').forEach((btn) => btn.addEventListener('click', () => {
    summitModalOpen = false;
    summitModalFactionId = null;
    render();
  }));
  document.querySelector('#summit-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'summit-modal-overlay') {
      summitModalOpen = false;
      summitModalFactionId = null;
      render();
    }
  });
  document.querySelectorAll('[data-sign-accord]').forEach((btn) => btn.addEventListener('click', () => {
    const fid = btn.dataset.signAccord;
    if (fid) {
      dispatchAction('sign-coalition-accord', { factionId: fid });
      summitModalOpen = false;
      summitModalFactionId = null;
      render();
    }
  }));

  // Campaign Phase: Advance Week & October Surprise (REQ-39 & REQ-41)
  document.querySelector('#advance-campaign-week')?.addEventListener('click', (ev) => {
    // [v0.19.5.2.1] Campaign events disabled — never block advancing month on stale pendingEvent
    const btn = ev?.currentTarget || document.querySelector('#advance-campaign-week');
    if (btn?.disabled) return;
    if (window.PartyChairEngine?.advanceCampaignWeek) {
      const origText = btn ? btn.textContent : '';
      if (btn) {
        btn.disabled = true;
        btn.style.cursor = 'wait';
        btn.textContent = Number(game?.campaign?.week || 1) >= Number(game?.campaign?.maxWeeks || 5)
          ? 'Calculating Election Night...'
          : 'Advancing Month...';
      }
      setTimeout(() => {
        const prevGame = game;
        try {
          if (game?.phase === 'general-campaign' && game.campaign && !game.campaign.active) {
            game = { ...game, campaign: { ...game.campaign, active: true, week: Math.max(1, Number(game.campaign.week || 1)) } };
          }
          const nextGame = window.PartyChairEngine.advanceCampaignWeek(game);
          if (!nextGame || typeof nextGame !== 'object') {
            throw new Error('advanceCampaignWeek returned an empty game state.');
          }
          game = nextGame;
          if (V07 && game) game = V07.hydrateV07GameState(game);
          if (game && typeof saveGame === 'function') {
            try { saveGame(game); } catch (saveErr) { console.error('[PartyChair] Non-fatal save error during campaign advance:', saveErr); }
          }
          render();
        } catch (err) {
          console.error('[PartyChair] Error advancing campaign week:', err);
          if (!game && prevGame) game = prevGame;
        } finally {
          if (btn && btn.isConnected) {
            btn.disabled = false;
            btn.style.cursor = '';
            if (origText) btn.textContent = origText;
          }
        }
      }, 16);
    }
  });
  document.querySelectorAll('[data-campaign-event-choice]').forEach((btn) => btn.addEventListener('click', () => {
    if (window.PartyChairEngine?.applyCampaignEventChoice) {
      game = window.PartyChairEngine.applyCampaignEventChoice(game, Number(btn.dataset.campaignEventChoice));
      if (V07 && game) game = V07.hydrateV07GameState(game);
      if (game && typeof saveGame === 'function') saveGame(game);
      render();
    } else {
      dispatchAction('resolve-campaign-event', { choiceIndex: Number(btn.dataset.campaignEventChoice) });
      if (game && typeof saveGame === 'function') saveGame(game);
      render();
    }
  }));

  // Campaign Phase: Weekly Funding Requests (REQ-19)
  document.querySelectorAll('[data-approve-funding]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('approve-funding-request', { requestId: btn.dataset.approveFunding });
    render();
  }));
  document.querySelectorAll('[data-refuse-funding]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('refuse-funding-request', { requestId: btn.dataset.refuseFunding });
    render();
  }));

  // Campaign Phase: Candidate Budget Triage (REQ-19)
  document.querySelectorAll('[data-triage-filter]').forEach((btn) => btn.addEventListener('click', () => {
    campaignTriageFilter = btn.dataset.triageFilter;
    render();
  }));
  document.querySelectorAll('[data-triage-sort]').forEach((th) => th.addEventListener('click', () => {
    const col = th.dataset.triageSort;
    if (!col) return;
    if (campaignTriageSortCol === col) {
      campaignTriageSortDir = campaignTriageSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      campaignTriageSortCol = col;
      campaignTriageSortDir = ['baseline', 'allocated', 'happiness', 'marginDistance'].includes(col) ? 'desc' : 'asc';
    }
    render();
  }));
  const triageSearchInput = document.querySelector('#triage-search');
  if (triageSearchInput) {
    triageSearchInput.addEventListener('input', (e) => {
      campaignTriageSearch = e.target.value;
      render();
    });
  }
  const triageWithinInput = document.querySelector('#triage-within-pct');
  if (triageWithinInput) {
    triageWithinInput.addEventListener('input', (e) => {
      campaignTriageWithinPct = e.target.value;
      render();
    });
  }
  document.querySelector('#btn-triage-within-clear')?.addEventListener('click', () => {
    campaignTriageWithinPct = '';
    render();
  });
  document.querySelectorAll('[data-allocate-funds]').forEach((btn) => btn.addEventListener('click', () => {
    const raceKey = btn.dataset.allocateFunds;
    const isHouse = raceKey.startsWith('house:');
    const amount = isHouse ? 1 : 2;
    dispatchAction('allocate-candidate-funds', { raceKey, amount });
    render();
  }));
  document.querySelector('#btn-batch-fund-view')?.addEventListener('click', (e) => {
    const keys = String(e.currentTarget.dataset.batchRaceKeys || '').split(',').filter(Boolean);
    if (keys.length) {
      dispatchAction('allocate-candidate-funds-batch', { raceKeys: keys, amount: 1 });
      render();
    }
  });
  document.querySelectorAll('[data-pull-funds]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('pull-candidate-funds', { raceKey: btn.dataset.pullFunds });
    render();
  }));

  // Live Campaign Polling & Commissioned Polls (REQ-140)
  document.querySelector('#btn-commission-poll')?.addEventListener('click', () => {
    commissionPollModalOpen = true;
    render();
  });
  document.querySelector('#btn-view-commissioned-polls')?.addEventListener('click', () => {
    commissionedPollsModalOpen = true;
    render();
  });
  document.querySelector('#close-commission-poll-modal')?.addEventListener('click', () => {
    commissionPollModalOpen = false;
    render();
  });
  document.querySelector('#btn-cancel-commission-poll')?.addEventListener('click', () => {
    commissionPollModalOpen = false;
    render();
  });
  document.querySelector('#close-commissioned-polls-modal')?.addEventListener('click', () => {
    commissionedPollsModalOpen = false;
    render();
  });
  document.querySelector('#btn-close-commissioned-polls')?.addEventListener('click', () => {
    commissionedPollsModalOpen = false;
    render();
  });
  document.querySelector('#commission-poll-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'commission-poll-modal-overlay') {
      commissionPollModalOpen = false;
      render();
    }
  });
  document.querySelector('#commissioned-polls-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'commissioned-polls-modal-overlay') {
      commissionedPollsModalOpen = false;
      render();
    }
  });
  document.querySelector('#btn-confirm-commission-poll')?.addEventListener('click', () => {
    const raceSelect = document.querySelector('#commission-race-select');
    if (!raceSelect) return;
    const raceKey = raceSelect.value;
    const opt = raceSelect.selectedOptions?.[0];
    const office = opt?.dataset?.office || raceKey.split(':')[0];
    const stateId = opt?.dataset?.stateId || raceKey.split(':')[1];
    dispatchAction('commission-race-poll', { raceKey, office, stateId });
    commissionPollModalOpen = false;
    commissionedPollsModalOpen = true;
    render();
  });

  // Campaign Phase: 5-Step Monthly Navigation & Reworked Action Handlers
  document.querySelectorAll('[data-campaign-step]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('set-campaign-step', { step: Number(btn.dataset.campaignStep || 1) });
    render();
  }));
  document.querySelector('#campaign-step-back')?.addEventListener('click', () => {
    const curStep = Math.max(1, Math.min(5, Number(game?.campaign?.step || 1)));
    dispatchAction('set-campaign-step', { step: Math.max(1, curStep - 1) });
    render();
  });
  document.querySelector('#campaign-step-next')?.addEventListener('click', () => {
    const curStep = Math.max(1, Math.min(5, Number(game?.campaign?.step || 1)));
    dispatchAction('set-campaign-step', { step: Math.min(5, curStep + 1) });
    render();
  });
  document.querySelectorAll('[data-step3-faction-action]').forEach((btn) => btn.addEventListener('click', () => {
    const mode = btn.dataset.step3FactionAction || 'hold-firm';
    const factionId = btn.dataset.factionId;
    if (!factionId) return;
    dispatchAction('campaign-step3-faction-action', { factionId, mode });
    render();
  }));
  document.querySelectorAll('[data-jump-poll-tab]').forEach((btn) => btn.addEventListener('click', () => {
    const targetTab = btn.dataset.jumpPollTab;
    if (targetTab) {
      campaignPollingTab = targetTab;
      render();
    }
  }));
  document.querySelector('#btn-candidates-requesting-money')?.addEventListener('click', () => {
    campaignRequestingMoneyOpen = !campaignRequestingMoneyOpen;
    render();
  });
  document.querySelector('#btn-close-requesting-money')?.addEventListener('click', () => {
    campaignRequestingMoneyOpen = false;
    render();
  });
  document.querySelector('#btn-joint-victory')?.addEventListener('click', () => {
    const identity = playerIdentity();
    const partySitting = (game?.sittingMembers || []).filter((m) => m.party === identity);
    const leader = partySitting.slice().sort((a, b) => ((b.fame || 50) + (b.ratings?.charisma || 6) * 4) - ((a.fame || 50) + (a.ratings?.charisma || 6) * 4))[0];
    dispatchAction('joint-fundraising', { leaderId: leader?.id || null });
    render();
  });
  document.querySelectorAll('[data-local-scope]').forEach((btn) => btn.addEventListener('click', () => {
    const [actId, scopeVal] = String(btn.dataset.localScope || '').split(':');
    if (actId && (scopeVal === 'state' || scopeVal === 'region')) {
      campaignLocalScope[actId] = scopeVal;
      render();
    }
  }));
  document.querySelectorAll('[data-local-action]').forEach((btn) => btn.addEventListener('click', () => {
    const actId = btn.dataset.localAction;
    if (!actId) return;
    const scope = campaignLocalScope[actId] === 'region' ? 'region' : 'state';
    const stateSel = btn.dataset.stateSelect ? document.querySelector(`#${btn.dataset.stateSelect}`) : null;
    const regionSel = btn.dataset.regionSelect ? document.querySelector(`#${btn.dataset.regionSelect}`) : null;
    const stateId = stateSel?.value || getSelectedActionState(btn.dataset.stateSelect, 'PA');
    const regionId = regionSel?.value || getSelectedActionState(btn.dataset.regionSelect, 'Rust Belt');
    if (stateSel?.id && stateId) setSelectedActionState(stateSel.id, stateId);
    if (regionSel?.id && regionId) setSelectedActionState(regionSel.id, regionId);
    dispatchAction(actId, { targetScope: scope, stateId, regionId });
    render();
  }));

  // Post-Election Autopsy Modal Actions (REQ-76, REQ-77)
  document.querySelector('#btn-show-final-maps')?.addEventListener('click', () => {
    finalMapsModalOpen = true;
    finalMapsMode = ((game?.year || 2028) % 4 === 0) ? 'presidential' : 'senate-class';
    render();
  });
  document.querySelector('#btn-close-final-maps')?.addEventListener('click', () => {
    finalMapsModalOpen = false;
    render();
  });
  document.querySelectorAll('[data-final-map-mode]').forEach((btn) => btn.addEventListener('click', () => {
    finalMapsMode = btn.dataset.finalMapMode || 'presidential';
    render();
  }));
  document.querySelector('#btn-view-autopsy-report')?.addEventListener('click', () => {
    dispatchAction('open-autopsy-modal');
    render();
  });
  document.querySelector('#btn-close-autopsy')?.addEventListener('click', () => {
    dispatchAction('close-autopsy-modal');
    render();
  });
  document.querySelector('#btn-reopen-autopsy-close')?.addEventListener('click', () => {
    dispatchAction('close-autopsy-modal');
    render();
  });
  document.querySelectorAll('[data-autopsy-action]').forEach((btn) => btn.addEventListener('click', () => {
    const disposition = btn.dataset.autopsyAction;
    dispatchAction('resolve-autopsy-disposition', { disposition });
    render();
  }));
  document.querySelectorAll('[data-autopsy-option-id]').forEach((btn) => btn.addEventListener('click', () => {
    const optionId = btn.dataset.autopsyOptionId;
    dispatchAction('resolve-autopsy-option', { optionId });
    render();
  }));

  // State Machine Crisis Actions (REQ-82)
  document.querySelectorAll('[data-crisis-choice]').forEach((btn) => btn.addEventListener('click', () => {
    const choice = btn.dataset.crisisChoice;
    const stateId = btn.dataset.crisisState;
    dispatchAction('resolve-state-crisis', { stateId, choice });
    render();
  }));

  // Version 0.15.9: Fusion Voting & Cross-Endorsement Handlers
  document.querySelector('#fusion-partner-select')?.addEventListener('change', (e) => {
    fusionPartnerSelection = e.target.value;
    render();
  });
  document.querySelector('#fusion-pledge-select')?.addEventListener('change', (e) => {
    fusionPledgeSelection = e.target.value;
    render();
  });
  document.querySelectorAll('[data-accept-reverse-fusion]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('accept-reverse-fusion-offer', {
      raceId: btn.dataset.acceptReverseFusion,
      majorPartyId: btn.dataset.majorParty,
    });
    render();
  }));
  document.querySelectorAll('[data-decline-reverse-fusion]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('decline-reverse-fusion-offer', {
      raceId: btn.dataset.declineReverseFusion,
      majorPartyId: btn.dataset.majorParty,
    });
    render();
  }));
  document.querySelector('#btn-offer-fusion-endorsement')?.addEventListener('click', (e) => {
    const raceId = e.currentTarget.dataset.race || primaryRace;
    const partnerPartyId = document.querySelector('#fusion-partner-select')?.value || fusionPartnerSelection || 'people';
    const policyPledgeId = document.querySelector('#fusion-pledge-select')?.value || fusionPledgeSelection || 'pledge-electoral-reform';
    dispatchAction('offer-fusion-endorsement', { raceId, partnerPartyId, policyPledgeId });
    render();
  });

  document.querySelectorAll('[data-chamber-reform-choice]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('apply-chamber-reform-choice', {
      stateId: btn.dataset.chamberReformState,
      reformSystem: btn.dataset.chamberReformChoice,
    });
    render();
  }));

  // Version 0.15.9: Inter-Cycle Electoral Reform Popup Dismiss
  document.querySelector('#btn-dismiss-electoral-reform')?.addEventListener('click', () => {
    dispatchAction('dismiss-electoral-reform-event', {});
    render();
  });

  // Version 0.15.9: Kingmaker Caucus Confidence-and-Supply Modal Handlers
  document.querySelectorAll('[data-kingmaker-partner]').forEach((btn) => btn.addEventListener('click', () => {
    kingmakerSelectedPartner = btn.dataset.kingmakerPartner;
    render();
  }));
  document.querySelectorAll('[data-kingmaker-concession]').forEach((btn) => btn.addEventListener('click', () => {
    kingmakerSelectedConcession = btn.dataset.kingmakerConcession;
    render();
  }));
  document.querySelector('#kingmaker-reform-type')?.addEventListener('change', (e) => {
    kingmakerReformType = e.target.value;
    render();
  });
  document.querySelector('#kingmaker-state-1')?.addEventListener('change', (e) => {
    kingmakerTargetState1 = e.target.value;
    render();
  });
  document.querySelector('#kingmaker-state-2')?.addEventListener('change', (e) => {
    kingmakerTargetState2 = e.target.value;
    render();
  });
  document.querySelectorAll('[data-knock-off-demand]').forEach((btn) => btn.addEventListener('click', (e) => {
    const demandId = e.currentTarget.dataset.knockOffDemand;
    const chamber = e.currentTarget.dataset.chamber;
    const stateId = e.currentTarget.dataset.state || null;
    dispatchAction('knock-off-plurality-demand', { chamber, stateId, demandId });
    render();
  }));
  document.querySelector('#btn-plurality-negotiate')?.addEventListener('click', (e) => {
    const chamber = e.currentTarget.dataset.chamber;
    const stateId = e.currentTarget.dataset.state || null;
    dispatchAction('knock-off-plurality-demand', { chamber, stateId });
    render();
  });
  document.querySelector('#btn-plurality-accept')?.addEventListener('click', (e) => {
    const chamber = e.currentTarget.dataset.chamber;
    const stateId = e.currentTarget.dataset.state || null;
    const partner = e.currentTarget.dataset.partner || 'people';
    dispatchAction('resolve-kingmaker-negotiation', { chamber, stateId, partner, decision: 'accept' });
    render();
  });
  document.querySelector('#btn-plurality-decline')?.addEventListener('click', (e) => {
    const chamber = e.currentTarget.dataset.chamber;
    const stateId = e.currentTarget.dataset.state || null;
    dispatchAction('resolve-kingmaker-negotiation', { chamber, stateId, partner: 'minority', decision: 'decline' });
    render();
  });
  document.querySelector('#btn-confirm-kingmaker')?.addEventListener('click', (e) => {
    const chamber = e.currentTarget.dataset.chamber;
    const stateId = e.currentTarget.dataset.state || null;
    const partner = kingmakerSelectedPartner || 'independent';
    const concession = kingmakerSelectedConcession || 'gavels';
    const targetStates = stateId
      ? [stateId]
      : [
          document.querySelector('#kingmaker-state-1')?.value || kingmakerTargetState1,
          document.querySelector('#kingmaker-state-2')?.value || kingmakerTargetState2,
        ].filter(Boolean);
    const reformType = document.querySelector('#kingmaker-reform-type')?.value || kingmakerReformType || 'rcv';
    dispatchAction('resolve-kingmaker-negotiation', { chamber, stateId, partner, concession, targetStates, reformType });
    kingmakerSelectedPartner = null;
    kingmakerSelectedConcession = 'gavels';
    render();
  });

  // Version 0.15.9: 12th Amendment Contingent Election Modal Handlers
  document.querySelectorAll('[data-contingent-endorse]').forEach((btn) => btn.addEventListener('click', () => {
    contingentEndorseParty = btn.dataset.contingentEndorse;
    render();
  }));
  document.querySelectorAll('[data-contingent-concession]').forEach((btn) => btn.addEventListener('click', () => {
    contingentConcession = btn.dataset.contingentConcession;
    render();
  }));
  document.querySelector('#contingent-cabinet-select')?.addEventListener('change', (e) => {
    contingentCabinetRole = e.target.value;
    render();
  });
  document.querySelector('#contingent-reform-select')?.addEventListener('change', (e) => {
    contingentReformType = e.target.value;
    render();
  });
  document.querySelector('#btn-confirm-contingent-election')?.addEventListener('click', () => {
    const cabinetRole = document.querySelector('#contingent-cabinet-select')?.value || contingentCabinetRole || 'cabinet_state';
    const reformType = document.querySelector('#contingent-reform-select')?.value || contingentReformType || 'rcv';
    dispatchAction('resolve-contingent-election', {
      endorseParty: contingentEndorseParty || 'people',
      concession: contingentConcession || 'cabinet',
      cabinetRole,
      reformType,
    });
    render();
  });

  // Version 0.15.9: Ideological Crossroads & Party Doctrine Modal Handlers
  document.querySelectorAll('[data-resolve-doctrine]').forEach((btn) => btn.addEventListener('click', () => {
    const doctrine = btn.dataset.resolveDoctrine;
    dispatchAction('resolve-identity-crisis', { doctrine });
    render();
  }));

  // Version 0.15.9: Debate Stage Breakthrough Modal Handlers
  document.querySelectorAll('[data-resolve-debate-choice]').forEach((btn) => btn.addEventListener('click', () => {
    const choiceIndex = Number(btn.dataset.resolveDebateChoice) || 0;
    dispatchAction('resolve-debate-stage-event', { choiceIndex });
    render();
  }));

  // Version 0.15.9: Purist Bolt Threat Appeasement Handlers
  document.querySelectorAll('[data-appease-faction]').forEach((btn) => btn.addEventListener('click', () => {
    const factionId = btn.dataset.appeaseFaction;
    const mode = btn.dataset.appeaseMode || 'concession';
    dispatchAction('appease-faction-threat', { factionId, mode });
    render();
  }));

  // Version 1.2.3: Interactive Faction Ultimatum Modal Handlers
  document.querySelectorAll('[data-resolve-faction-ultimatum]').forEach((btn) => btn.addEventListener('click', () => {
    const decision = btn.dataset.resolveFactionUltimatum || 'accept';
    const ultimatumId = btn.dataset.ultimatumId || '';
    dispatchAction('resolve-faction-ultimatum', { ultimatumId, decision });
    render();
  }));

  // Version 0.17.0: Coalition Demands Response Handlers
  document.querySelectorAll('[data-demand-action]').forEach((btn) => btn.addEventListener('click', () => {
    const demandId = btn.dataset.demandId;
    const response = btn.dataset.demandAction;
    dispatchAction('respond-coalition-demand', { demandId, response });
    render();
  }));

  // Confirm Turn / Election Resolution / Launch Campaign (REQ-101)
  document.querySelector('#advance-year')?.addEventListener('click', () => {
    if (game && game.phase === 'organizing') {
      // Fast-forward discrete turns to resolve primaries and enter 15-Week Campaign Phase
      game.chairTurn = 19;
      game.organizingActionsRemaining = 0;
      game.actionsLeft = 0;
    }
    game = advanceYear(game);
    if (V07 && game) game = V07.hydrateV07GameState(game);
    render();
  });

  // Topbar Save Management (#95 non-blocking confirmation & #40 stop playback)
  document.querySelector('#new-game')?.addEventListener('click', (ev) => {
    const btn = ev.currentTarget;
    if (btn && btn.dataset.confirmArmed !== '1') {
      btn.dataset.confirmArmed = '1';
      btn.dataset.origLabel = btn.textContent || 'New Game';
      btn.textContent = 'Click again to confirm New Party';
      setTimeout(() => {
        if (btn.dataset.confirmArmed === '1') {
          btn.dataset.confirmArmed = '';
          btn.textContent = btn.dataset.origLabel || 'New Game';
        }
      }, 4500);
      return;
    }
    if (btn) btn.dataset.confirmArmed = '';
    if (typeof stopElectionNightPlayback === 'function') stopElectionNightPlayback();
    if (typeof stopPrimaryAutoPlayback === 'function') stopPrimaryAutoPlayback();
    {
      Object.keys(localStorage).filter((k) => k.startsWith('partyChairGame.save.')).forEach((k) => localStorage.removeItem(k));
      game = null;
      custom = false;
      customIssuePositions = null;
      customPartyName = '';
      customIssueCategory = 'All';
      selectedLeaderArchetype = 'former-politician';
      selectedTemplate = 'people';
      activeMap = 'house';
      senateMapClass = 'universal';
      issueCategory = 'Economy & Affordability';
      render();
    }
  });
  document.querySelector('[data-dup-id="open-primary-archive"]')?.addEventListener('click', () => {
    primaryArchiveOpen = true;
    render();
  });
  document.querySelector('#close-primary-archive')?.addEventListener('click', () => {
    primaryArchiveOpen = false;
    render();
  });
  document.querySelector('#primary-archive-backdrop')?.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'primary-archive-backdrop') {
      primaryArchiveOpen = false;
      render();
    }
  });
  document.querySelectorAll('[data-archive-year]').forEach((btn) => btn.addEventListener('click', () => {
    primaryArchiveYear = btn.dataset.archiveYear;
    render();
  }));
  document.querySelectorAll('[data-archive-party]').forEach((btn) => btn.addEventListener('click', () => {
    primaryArchiveParty = btn.dataset.archiveParty;
    render();
  }));
  document.querySelectorAll('[data-pri-reorder]').forEach((btn) => btn.addEventListener('click', () => {
    dispatchAction('reorder-primary-state', { stateId: btn.dataset.priReorder, direction: btn.dataset.priDir });
    render();
  }));
  document.querySelectorAll('[data-pri-asset]').forEach((cb) => cb.addEventListener('change', (e) => {
    primaryFilterAssets[e.target.dataset.priAsset] = Boolean(e.target.checked);
  }));
  document.querySelector('#pri-filter-state')?.addEventListener('change', (e) => {
    primaryFilterStatePick = e.target.value;
  });
  document.querySelectorAll('[data-assign-superdelegates]').forEach((btn) => btn.addEventListener('click', () => {
    const candidateId = btn.dataset.assignSuperdelegates;
    const amount = Number(btn.dataset.superAmt || 10);
    if (candidateId && amount > 0) {
      dispatchAction('assign-primary-superdelegates', { candidateId, amount });
      render();
    }
  }));
  document.querySelectorAll('[data-pri-filter-cand]').forEach((btn) => btn.addEventListener('click', () => {
    const st = document.querySelector('#pri-filter-state')?.value || primaryFilterStatePick || null;
    dispatchAction('filter-primary-support', { candidateId: btn.dataset.priFilterCand, stateId: st, assets: { ...primaryFilterAssets } });
    render();
  }));
  document.querySelectorAll('[data-pri-action]').forEach((btn) => btn.addEventListener('click', () => {
    const act = btn.dataset.priAction;
    if (act === 'advance') dispatchAction('advance-primary-day', {});
    else if (act === 'finish') dispatchAction('finish-presidential-primary', {});
    render();
  }));
  const refreshSaveSlotsState = async () => {
    if (window.PartyChairEngine?.listSaveSlotsAsync) {
      cachedSaveSlots = await window.PartyChairEngine.listSaveSlotsAsync();
    }
    if (window.PartyChairEngine?.getStorageEstimateAsync) {
      cachedStorageEstimate = await window.PartyChairEngine.getStorageEstimateAsync();
    }
  };
  const triggerGzipSaveDownload = async (targetGame) => {
    if (!targetGame || !window.PartyChairEngine?.exportSaveToGzipAsync) return;
    const pkg = await window.PartyChairEngine.exportSaveToGzipAsync(targetGame);
    if (!pkg || !pkg.ok) {
      saveSlotStatusMsg = { error: true, text: pkg?.error || 'Export failed.' };
      render();
      return;
    }
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
      const blob = new Blob([pkg.bytes], { type: pkg.mimeType || 'application/gzip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pkg.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
    }
    saveSlotStatusMsg = {
      error: false,
      text: `Exported ${pkg.filename} (Raw: ${formatSaveSizeMb(pkg.rawBytes)}, Stored: ${formatSaveSizeMb(pkg.compressedBytes)}).`,
    };
    render();
  };
  document.querySelector('[data-dup-id="open-save-slots"]')?.addEventListener('click', async () => {
    saveSlotsModalOpen = true;
    saveSlotStatusMsg = null;
    await refreshSaveSlotsState();
    render();
  });
  document.querySelector('#close-save-slots')?.addEventListener('click', () => {
    saveSlotsModalOpen = false;
    render();
  });
  document.querySelector('#save-slots-backdrop')?.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'save-slots-backdrop') {
      saveSlotsModalOpen = false;
      render();
    }
  });
  document.querySelectorAll('[data-save-slot]').forEach((btn) => btn.addEventListener('click', async () => {
    const slot = Number(btn.dataset.saveSlot);
    if (game && window.PartyChairEngine?.saveToSlotAsync) {
      const ok = await window.PartyChairEngine.saveToSlotAsync(slot, game);
      if (!ok) {
        const st = window.PartyChairEngine?.getLastSaveStatus ? window.PartyChairEngine.getLastSaveStatus() : null;
        saveSlotStatusMsg = { error: true, text: st?.error === 'SAVE_SIZE_LIMIT_EXCEEDED' ? 'Save exceeds 100 MB ceiling.' : 'Failed to save slot.' };
      } else {
        saveSlotStatusMsg = { error: false, text: `Saved to Slot ${slot}.` };
      }
      await refreshSaveSlotsState();
      render();
    }
  }));
  document.querySelectorAll('[data-load-slot]').forEach((btn) => btn.addEventListener('click', async () => {
    const slot = Number(btn.dataset.loadSlot);
    if (window.PartyChairEngine?.loadFromSlotAsync) {
      const loaded = await window.PartyChairEngine.loadFromSlotAsync(slot);
      if (loaded) {
        game = loaded;
        saveSlotsModalOpen = false;
        saveSlotStatusMsg = null;
        render();
      }
    }
  }));
  document.querySelectorAll('[data-export-slot]').forEach((btn) => btn.addEventListener('click', async () => {
    const slot = Number(btn.dataset.exportSlot);
    if (window.PartyChairEngine?.loadFromSlotAsync) {
      const loaded = await window.PartyChairEngine.loadFromSlotAsync(slot);
      if (loaded) await triggerGzipSaveDownload(loaded);
    }
  }));
  document.querySelectorAll('[data-delete-slot]').forEach((btn) => btn.addEventListener('click', async () => {
    const slot = Number(btn.dataset.deleteSlot);
    if (window.PartyChairEngine?.deleteSaveSlotAsync) {
      await window.PartyChairEngine.deleteSaveSlotAsync(slot);
      await refreshSaveSlotsState();
      render();
    }
  }));
  document.querySelector('#idb-export-save-btn')?.addEventListener('click', async () => {
    if (game) await triggerGzipSaveDownload(game);
  });
  const idbImportBtn = document.querySelector('#idb-import-save-btn');
  const idbImportInput = document.querySelector('#idb-import-save-input');
  if (idbImportBtn && idbImportInput) {
    idbImportBtn.addEventListener('click', () => idbImportInput.click());
    idbImportInput.addEventListener('change', async (ev) => {
      const file = ev.target?.files?.[0];
      if (!file || !window.PartyChairEngine?.importSaveFromFileAsync) return;
      const buf = await file.arrayBuffer();
      const res = await window.PartyChairEngine.importSaveFromFileAsync(new Uint8Array(buf));
      if (!res?.ok) {
        saveSlotStatusMsg = { error: true, text: res?.error || 'Import failed.' };
        render();
        return;
      }
      game = res.game;
      if (window.PartyChairEngine?.saveGame) window.PartyChairEngine.saveGame(game, { immediate: true });
      if (window.PartyChairEngine?.flushPendingSaves) await window.PartyChairEngine.flushPendingSaves();
      saveSlotsModalOpen = false;
      saveSlotStatusMsg = null;
      await refreshSaveSlotsState();
      render();
    });
  }
  // [v0.18.4 COALITION-POLITICS] Bind Proposals #5, #6, #9 UI listeners
  if (window.CoalitionPoliticsSystem?.bindEvents) {
    window.CoalitionPoliticsSystem.bindEvents(game, dispatchAction, render);
  }
}

window.PartyChairApp = {
  render,
  campaignMarkup,
  getRecommendedCampaignTargets,
  setCampaignRequestingMoneyOpen: (v) => { campaignRequestingMoneyOpen = Boolean(v); },
  setCampaignLocalScope: (actId, sc) => { if (actId) campaignLocalScope[actId] = sc === 'region' ? 'region' : 'state'; },
  campaignDashboardMarkup,
  campaignPollingMapMarkup,
  commissionPollModalMarkup,
  commissionedPollsModalMarkup,
  factionsTabMarkup,
  statesTabMarkup,
  summitModalMarkup,
  forecastersMarkup,
  partyInfoTabMarkup,
  forecastTabMarkup,
  actionsTabMarkup,
  step1IssuesMarkup,
  step2PrioritiesMarkup,
  step3PrimariesMarkup,
  step4WorkMarkup,
  step5StatesMarkup: step4WorkMarkup,
  step4StateLegMarkup,
  STATE_SLATE_GRADIENTS,
  computeSlateMapStateInfo,
  resolveStateSlateClickTarget,
  majorPrioritiesConfirmModalMarkup,
  platformMarkup,
  unifiedPartyApprovalEntries,
  playerIdentity,
  modeledVotersForParty,
  stateSlateCost,
  renderPoliticalLandscape: mapTabMarkup,
  mapTabMarkup,
  nationalMapSvg,
  SENATE_SPLIT_COLOR_BLENDS,
  resolveCombinedSenateSplitColor,
  getFactionWebState: () => ({ viewMode: factionWebViewMode, partyFilter: factionWebPartyFilter, yaw: factionWebYaw, pitch: factionWebPitch, zoom: factionWebZoom, panX: factionWebPanX, panY: factionWebPanY, selectedFactionId: factionWebSelectedId }),
  setFactionWebState: (st = {}) => {
    if (st.viewMode !== undefined) factionWebViewMode = st.viewMode;
    if (st.partyFilter !== undefined) factionWebPartyFilter = st.partyFilter;
    if (st.yaw !== undefined) factionWebYaw = Number(st.yaw);
    if (st.pitch !== undefined) factionWebPitch = Number(st.pitch);
    if (st.zoom !== undefined) factionWebZoom = Number(st.zoom);
    if (st.panX !== undefined) factionWebPanX = Number(st.panX);
    if (st.panY !== undefined) factionWebPanY = Number(st.panY);
    if (st.selectedFactionId !== undefined) factionWebSelectedId = st.selectedFactionId;
  },
  renderFinalMapsModalMarkup,
  setFinalMapsModalOpen: (v) => { finalMapsModalOpen = Boolean(v); },
  setFinalMapsMode: (m) => { finalMapsMode = m || 'presidential'; },
  renderStateVoterRegistrationTable,
  factionsMarkup,
  memberMetricsBadgesMarkup,
  getForecastMapChamber: () => forecastMapChamber,
  setForecastMapChamber: (c) => { forecastMapChamber = c; },
  getForecasterMapSource: () => forecasterMapSource,
  setForecasterMapSource: (s) => { forecasterMapSource = s; },
  getForecasterRaceFilter: () => forecasterRaceFilter,
  setForecasterRaceFilter: (f) => { forecasterRaceFilter = f; },
  getPlayerTierInfo,
  getPlayerMaxFocusSlots,
  institutionalStatusBadgeMarkup,
  partyDoctrineBadgeMarkup,
  getStateElectoralBadgesMarkup,
  getStateBreakthroughBadgeMarkup,
  electoralReformModalMarkup,
  kingmakerModalMarkup,
  contingentElectionModalMarkup,
  identityCrisisModalMarkup,
  formatPartyDisplayName,
  institutionalStatusBadgeMarkup,
  ascensionGauntletProgressStripMarkup,
  ascensionGauntletModalMarkup,
  getFieldDirectorDispatch,
  debateStageModalMarkup,
  activeV159DecisionModalMarkup,
  getActiveMap: () => activeMap,
  setActiveMap: (m) => { activeMap = m; },
  getCampaignPollingTab: () => campaignPollingTab,
  setCampaignPollingTab: (t) => { campaignPollingTab = t; },
  setCampaignTriageFilter: (f) => { campaignTriageFilter = f || 'all'; },
  setCampaignTriageSearch: (q) => { campaignTriageSearch = String(q || ''); },
  setCampaignTriageWithinPct: (x) => { campaignTriageWithinPct = String(x ?? ''); },
  setKingmakerSelectedConcession: (c) => { kingmakerSelectedConcession = c || 'gavels'; },
  setContingentConcession: (c) => { contingentConcession = c || 'cabinet'; },
  setSeatHistoryCategory: (c) => { seatHistoryCategory = c || 'governors'; },
  setSeatHistoryScope: (s) => { seatHistoryScope = s || 'national'; },
  getSeatHistoryState: () => ({ seatHistoryCategory, seatHistoryScope, seatHistoryFullScale, seatHistoryShowZeroParties }),
  getFactionCategoryFilter: () => factionCategoryFilter,
  setFactionCategoryFilter: (f) => { factionCategoryFilter = f; },
  getSummitModalOpen: () => summitModalOpen,
  setSummitModalOpen: (open) => { summitModalOpen = open; },
  getSummitModalFactionId: () => summitModalFactionId,
  setSummitModalFactionId: (id) => { summitModalFactionId = id; },
  getGame: () => game,
  setGame: (g) => { game = g; },
  setFactionInspectorState: (st) => { factionInspectorState = st; },
  getSelectedActionState,
  setSelectedActionState,
  candidateEraBadgeMarkup,
  activeEraFeedbackBannerMarkup,
  eraChairSwitcherMarkup,
  eraRegionalMergerMarkup,
  regionalStateBadgeMarkup,
  // Version 0.16.9 Exports (Coding Agent A)
  setupMarkup,
  customPartyCreatorMarkup,
  allocationValidationModalMarkup,
  resetCustomPartySetupDefaults,
  getAllocValidationModalOpen: () => allocValidationModalOpen,
  setAllocValidationModalOpen: (open) => { allocValidationModalOpen = open; },
  getAllocValidationSum: () => allocValidationSum,
  setAllocValidationSum: (sum) => { allocValidationSum = sum; },
  getCustom100kStateAllocations: () => custom100kStateAllocations,
  setCustom100kStateAllocations: (allocs) => { custom100kStateAllocations = allocs; },
  getCustomPartyName: () => customPartyName,
  setCustomPartyName: (name) => { customPartyName = name; },
  getCustomLeaderName: () => customLeaderName,
  setCustomLeaderName: (name) => { customLeaderName = name; },
  getCustomPartyColor: () => customPartyColor,
  setCustomPartyColor: (color) => { customPartyColor = color; },
  getCustomPartyMotto: () => customPartyMotto,
  setCustomPartyMotto: (motto) => { customPartyMotto = motto; },
  getCustomSelectedTemplate: () => selectedTemplate,
  setCustomSelectedTemplate: (tmpl) => { selectedTemplate = tmpl; },
  getCustom: () => custom,
  setCustom: (c) => { custom = c; },
  getCustomIssuePositions: () => customIssuePositions,
  setCustomIssuePositions: (pos) => { customIssuePositions = pos; },
  getCustomOrigin: () => customOrigin,
  setCustomOrigin: (o) => { customOrigin = o; },
  getCustomSelectedFactionIds: () => customSelectedFactionIds,
  setCustomSelectedFactionIds: (fids) => { customSelectedFactionIds = fids; },
  // Developer 4: Dark-Money Blocs & Electoral Reform Exports
  renderDonorBlocsDossierMarkup,
  renderFinanceTab,
  renderElectoralSystemsMap,
  getStatePollingBreakdown,
};

window.renderFinanceTab = renderFinanceTab;
window.renderElectoralSystemsMap = renderElectoralSystemsMap;

// v0.18.8 CAUCUS & DYNAMIC FACTION HOOK: Ensure styles injected on app boot
if (typeof FactionCaucusUI !== 'undefined' && typeof FactionCaucusUI.ensureStylesInjected === 'function') {
  FactionCaucusUI.ensureStylesInjected();
}

render();

// v0.18.2: Delegated Campaign War Room action bindings
if (typeof document !== 'undefined' && !window.__v0180WarRoomBound) {
  window.__v0180WarRoomBound = true;
  document.addEventListener('change', (e) => {
    if (e.target?.classList?.contains('war-room-strat-select')) {
      // [v0.18.4 MAPS-BALLOT]
      dispatchAction('select-redistricting-strategy', { stateId: e.target.dataset.state, strategy: e.target.value });
    } else if (e.target?.classList?.contains('state-reform-select')) {
      const stateId = e.target.dataset.stateId;
      const newSystem = e.target.value;
      if (['stv', 'mmp', 'state_mmp'].includes(newSystem)) {
        dispatchAction('set-state-voting-reform', { stateId, scope: 'legislative', value: newSystem });
        if (typeof saveGame === 'function') saveGame(game);
        if (typeof render === 'function') render();
      } else {
        const ba = (typeof window !== 'undefined' && window.BallotAccess) || (typeof global !== 'undefined' && global.BallotAccess);
        if (ba?.processStateElectoralReform) {
          game = ba.processStateElectoralReform(game, stateId, newSystem);
          if (typeof saveGame === 'function') saveGame(game);
          if (typeof render === 'function') render();
        }
      }
    } else if (e.target?.matches?.('[data-action="set-state-voting-reform"]')) {
      const stateId = e.target.getAttribute('data-state-id');
      const scope = e.target.getAttribute('data-reform-scope') || 'legislative';
      if (stateId && game) {
        votingReformsUiState.selectedStateId = stateId;
        dispatchAction('set-state-voting-reform', { stateId, scope, value: e.target.value });
        render();
      }
    }
  });
  document.addEventListener('click', (e) => {
    const vrLensBtn = e.target?.closest?.('[data-vr-lens]');
    if (vrLensBtn) {
      votingReformsUiState.lensMode = vrLensBtn.getAttribute('data-vr-lens') || 'legislative';
      render();
      return;
    }
    const vrStateEl = e.target?.closest?.('[data-vr-state]');
    if (vrStateEl) {
      votingReformsUiState.selectedStateId = vrStateEl.getAttribute('data-vr-state') || 'PA';
      render();
      return;
    }
    const trifectaBtn = e.target?.closest?.('[data-action="enact-trifecta-reform"]');
    if (trifectaBtn && game) {
      const reformId = trifectaBtn.getAttribute('data-reform-id');
      if (reformId) {
        dispatchAction('enact-trifecta-reform', { reformId });
        render();
      }
      return;
    }
    const overlayBtn = e.target?.closest?.('[data-toggle-voting-overlay]');
    if (overlayBtn) {
      showVotingSystemsOverlay = !showVotingSystemsOverlay;
      render();
      return;
    }
    // Developer 4: Dark-Money PAC Partnerships & NPVIC State Toggle
    const darkBlocBtn = e.target?.closest?.('[data-action="partner-dark-bloc"]');
    if (darkBlocBtn && game) {
      const blocId = darkBlocBtn.getAttribute('data-bloc-id');
      if (blocId && window.PartyChairEngine?.partnerWithDarkMoneyBloc) {
        game = window.PartyChairEngine.partnerWithDarkMoneyBloc(game, blocId);
        if (typeof saveGame === 'function') saveGame(game);
        if (typeof render === 'function') render();
      }
      return;
    }
    const npvicToggleBtn = e.target?.closest?.('[data-action="toggle-npvic"]');
    if (npvicToggleBtn && game) {
      const stateId = npvicToggleBtn.getAttribute('data-state-id');
      if (stateId && window.PartyChairEngine) {
        const compact = new Set(game.npvicStates || []);
        if (compact.has(stateId)) {
          game = window.PartyChairEngine.leaveNpvic(game, stateId);
        } else {
          game = window.PartyChairEngine.joinNpvic(game, stateId);
        }
        if (typeof saveGame === 'function') saveGame(game);
        if (typeof render === 'function') render();
      }
      return;
    }
    // [v0.18.4 MEDIA-SHOCKS]
    if (window.MediaShocksSystem?.handleUiClick?.(e, () => game, (g) => { game = g; }, typeof saveGame === 'function' ? saveGame : null, typeof render === 'function' ? render : null)) return;
    const primCtrlBtn = e.target?.closest?.('[data-v0182-primary]');
    if (primCtrlBtn && game) {
      const pAct = primCtrlBtn.getAttribute('data-v0182-primary');
      const spd = primCtrlBtn.getAttribute('data-speed');
      game = window.PartyChairEngine.takeAction(game, pAct, spd ? { speed: Number(spd) } : {});
      if (typeof saveGame === 'function') saveGame(game);
      if (typeof render === 'function') render();
      return;
    }
    const primStateBtn = e.target?.closest?.('[data-primary-state]');
    if (primStateBtn && game?.activePresidentialPrimary) {
      primaryFilterStatePick = primStateBtn.getAttribute('data-primary-state');
      if (typeof render === 'function') render();
      return;
    }
    const btn = e.target?.closest?.('[data-v0180-action]');
    if (!btn || !game) return;
    const act = btn.getAttribute('data-v0180-action');
    let payload = {};
    if (act === 'campaign-coalition-unity-summit') {
      payload.factionA = document.getElementById('v0180-summit-faction-a')?.value || undefined;
      payload.factionB = document.getElementById('v0180-summit-faction-b')?.value || undefined;
    }
    game = window.PartyChairEngine.takeAction(game, act, payload);
    if (typeof saveGame === 'function') saveGame(game);
    if (typeof render === 'function') render();
  });
}

} catch (bootErr) {
  console.error('[PartyChair] Fatal startup error:', bootErr);
  try {
    const rootEl = document.querySelector('#app') || document.body;
    if (rootEl) {
      rootEl.innerHTML = `<div style="max-width:720px;margin:48px auto;padding:24px;background:#111923;border:1px solid #ef4444;border-radius:10px;color:#f8fafc;font-family:system-ui,sans-serif;">
        <h2 style="margin:0 0 10px;color:#f87171;">Startup Error</h2>
        <p style="margin:0 0 12px;color:#cbd5e1;font-size:14px;">The game hit an error while initializing:</p>
        <pre style="white-space:pre-wrap;background:#090d14;padding:12px;border-radius:6px;color:#fca5a5;font-size:12px;overflow:auto;">${String(bootErr && (bootErr.stack || bootErr.message || bootErr)).replace(/</g, '&lt;')}</pre>
      </div>`;
    }
  } catch (_) {}
}
})();
