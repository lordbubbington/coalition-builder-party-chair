// Pure previews and copy-on-write governing actions. No UI or campaign side effects.
(function () {
  const strengths = ['moderate', 'standard', 'bold'];
  const sizes = { small: 0.5, standard: 1, major: 2, landmark: 4 };
  const modes = ['readOnly', 'symbolic', 'incoming', 'proactive', 'kingmaker', 'coalition', 'unilateral'];
  const clamp = n => Math.max(0, Math.min(100, n));
  const priority = f => f.topPriority || f.keyIssues?.[0];
  const sum = values => values.reduce((a, b) => a + b, 0);
  class LegislativeRuleError extends Error {}
  function check(condition, message) {
    if (!condition) throw new LegislativeRuleError(message);
  }

  function billProposalCost(law, tier, stateId = null, game = null) {
    check(law.tiers[tier] && strengths.includes(tier) && Object.hasOwn(sizes, law.size), 'Invalid size or strength');
    const base = stateId ? 10 : game?.federalBillDiscount ? 75 : 100;
    return Math.ceil(base * sizes[law.size] * [0.75, 1, 1.5][strengths.indexOf(tier)]);
  }

  function create(api) {
    const { getPlayerPartyId, getPoliticalPower, setPoliticalPower } = api;
    const lookup = api.lookupLaw || (id => api.lawsCatalog.find(law => law.id === id));
    const federalCache = new WeakMap();
    const issueDomains = {
      'institutional-trust': 'corruption-ethics', 'medicare-social-security': 'healthcare',
      'health-coverage': 'healthcare', 'corporate-tax-rate': 'taxes', 'wealth-tax': 'taxes',
      'taxes-spending': 'taxes', 'minimum-wage': 'labor', 'cost-of-living': 'state-policy',
      'nimbyism-housing': 'state-policy', 'federal-public-lands-energy': 'climate',
      'racial-equity': 'civil-rights', 'lgbtq-policy': 'civil-rights',
      'religious-liberty': 'civil-rights', 'criminal-justice-reform': 'civil-rights',
      'church-state-schools': 'civil-rights', 'abortion': 'civil-rights',
      'immigration-visas': 'state-federal', 'border-enforcement': 'state-federal',
    };
    function promiseDomain(f) {
      for (const issue of [f.topPriority, ...(f.keyIssues || [])]) {
        const id = issue?.id || issue;
        if (!id) continue;
        const domain = lookup(id)?.domain || window.PartyChairData?.signatureDomain?.(id) || issueDomains[id] || id;
        if (api.lawsCatalog.some(law => law.domain === domain)) return domain;
      }
      return null;
    }
    const caucus = (game, pid) => game.factions.filter(f => f.partyId === pid && !f.inactive && !f.locked);

    function chamber(game, stateId, office) {
      const senate = office === 'senate';
      if (stateId) {
        const rec = (senate ? game.stateSenateSeatCounts : game.stateHouseSeatCounts)?.[stateId] || {};
        const seats = Object.fromEntries(Object.entries(rec).filter(([key, n]) =>
          !['total', 'unallocated'].includes(key) && Number.isInteger(n) && n > 0));
        return { office, seats, total: rec.total || sum(Object.values(seats)), members: [] };
      }
      const members = (game.sittingMembers || []).filter(m => m.office === office && !m.vacant);
      const seats = {};
      for (const m of members) {
        const pid = m.caucus || m.party || m.partyId;
        seats[pid] = (seats[pid] || 0) + 1;
      }
      const core = api.getTrifectaReformsCore();
      const total = senate ? core?.getSenateTotalSeats(game) || 100 : core?.getHouseTotalSeats(game) || 435;
      return { office, seats, total, members };
    }

    function chambersFor(game, stateId) {
      const offices = stateId && game.stateHouseSeatCounts?.[stateId]?.chamber === 'unicameral'
        ? ['house'] : ['house', 'senate'];
      return offices.map(office => chamber(game, stateId, office)).filter(c => c.total);
    }

    function thresholdFor(game, stateId, c, law, old) {
      const majority = Math.floor(c.total / 2) + 1;
      if (stateId && old?.enactedVia === 'ballot_initiative') return Math.ceil(c.total * 2 / 3);
      if (law.isConstitutionalAmendment) return Math.ceil(c.total * 2 / 3);
      if (!stateId && c.office === 'senate' && game.government.filibuster &&
        (!law.filibusterExempt || (old && !lookup(old.id).filibusterExempt))) return Math.max(60, majority);
      return majority;
    }

    function getGoverningTier(game, stateId = null) {
      if (stateId) check(Object.hasOwn(game.government.statuteBook.states, stateId), 'Inactive state');
      const pid = getPlayerPartyId(game);
      const points = stateId ? Object.fromEntries(api.getActivePartyIdsForIdeology(game).map(id =>
        [id, api.computePartyLegitimacy(game, id, stateId).legitimacy])) : game.partyLegitimacy;
      const total = sum(Object.values(points));
      const percent = total ? (points[pid] || 0) * 100 / total : 0;
      const tier = percent === 0 ? 0 : 1 + [1, 5, 10, 25, 50].filter(n => percent >= n).length;
      const chambers = chambersFor(game, stateId);
      const majority = chambers.length > 0 && chambers.every(c => c.seats[pid] > c.total / 2);
      const plurality = chambers.some(c => c.seats[pid] === Math.max(...Object.values(c.seats)));
      let mode = modes[tier];
      if (tier === 5) mode = majority ? 'majority' : plurality ? 'coalition' : 'kingmaker';
      return { points: points[pid] || 0, percent, tier, mode, majority, plurality, chambers,
        caretaker: !!stateId && !game.government.legislativeActivity[stateId] };
    }

    // Assign whole seats by largest remainder. Explicit caucus shares supersede
    // roster counts. Only unattributed seats use voter weights.
    function factionSeats(factions, c, pid) {
      const count = c.seats[pid] || 0;
      const explicit = factions.some(f => f.caucusShare > 0);
      const rows = factions.map(f => ({
        f, seats: explicit ? 0 : c.members.filter(m => (m.caucus || m.party || m.partyId) === pid && m.factionId === f.id).length,
        weight: Math.max(0, explicit ? f.caucusShare || 0 : f.voters ?? f.targetVoters ?? 1),
      }));
      const remaining = count - sum(rows.map(r => r.seats));
      const total = sum(rows.map(r => r.weight));
      for (const row of rows) {
        const quota = remaining * (total ? row.weight / total : 1 / rows.length);
        row.seats += Math.floor(quota);
        row.remainder = quota % 1;
      }
      const extra = count - sum(rows.map(r => r.seats));
      rows.sort((a, b) => b.remainder - a.remainder).slice(0, extra).forEach(r => r.seats++);
      return rows;
    }

    function stance(f, law, tier, repeal) {
      const p = law.ideologicalProfile;
      const s = f.sliders;
      const distance = Math.hypot(s.economic - p.econ, s.social - p.social, s.governance - p.gov) / Math.sqrt(3);
      const gap = distance - [3.5, 2.75, 2][strengths.indexOf(tier)];
      return { aligned: repeal ? gap > 0 : gap <= 0, distance, whipCost: Math.ceil(5 * (1 + Math.abs(gap)) ** 2) };
    }

    function stateRatifies(game, stateId, law, tier, repeal) {
      const chambers = chambersFor(game, stateId);
      return chambers.length > 0 && chambers.every(c =>
        sum(Object.keys(c.seats).flatMap(id => factionSeats(caucus(game, id), c, id)
          .map(({ f, seats }) => stance(f, law, tier, repeal).aligned ? seats : 0))) > c.total / 2);
    }

    function canProposeLaw(game, law, stateId, replaceId) {
      const book = game.government.statuteBook;
      const entries = stateId ? book.states[stateId] : book.federal;
      if (!law || (law.scope !== 'both' && law.scope !== (stateId ? 'state' : 'federal'))) return false;
      if (law.mapStrategy && !api.maps()?.canAdoptMap(game, stateId, law.mapStrategy)) return false;
      if (law.isConstitutionalAmendment && (stateId || replaceId || law.scope !== 'federal' ||
          game.constitutionalAmendments?.amendments?.[law.id]?.status === 'proposed')) return false;
      if ((law.permanent || law.domain === 'statehood') && replaceId) return false;
      return !entries.some(e => e.id !== replaceId && (e.id === law.id ||
        (law.exclusiveGroup && law.exclusiveGroup === lookup(e.id)?.exclusiveGroup)));
    }

    function getEffectiveLaws(game, stateId) {
      const book = game.government.statuteBook;
      const states = book.states;
      // The statute book can also be edited in place by amendments and migrations.
      const entries = book.federal;
      let cached = federalCache.get(entries);
      if (!cached || cached.catalogSize !== api.lawsCatalog.length || cached.ids.length !== entries.length ||
          entries.some((entry, i) => entry.id !== cached.ids[i] || entry !== cached.rows[i])) {
        const preempted = new Set(entries.flatMap(e => lookup(e.id)?.preempts || []));
        cached = { catalogSize: api.lawsCatalog.length, ids: entries.map(e => e.id), rows: entries.slice(),
          federal: entries.filter(e => !preempted.has(e.id)) };
        federalCache.set(entries, cached);
      }
      const federal = cached.federal;
      if (!stateId) return [...federal];
      return [...federal, ...(states[stateId] || []).filter(entry => {
        const local = lookup(entry.id);
        return !local || local.constitutionalDomain === 'state_reserved' || !federal.some(f => {
          const national = lookup(f.id);
          return national && national.constitutionalDomain !== 'state_reserved' &&
            (national.id === local.id || national.conflictsWith?.includes(local.id) ||
             local.conflictsWith?.includes(national.id));
        });
      })];
    }

    function proposal(game, request) {
      const { stateId, repealId, lawId, compromise } = request;
      const book = game.government.statuteBook;
      const entries = stateId ? book.states[stateId] : book.federal;
      const old = repealId && entries.find(e => e.id === repealId);
      check(!repealId || old, 'No such active law');
      const law = lookup(lawId || repealId);
      const repeal = !lawId && !!old;
      const previous = old && lookup(old.id);
      check(!old || (previous && !previous.permanent && (!previous.isConstitutionalAmendment || repeal)), 'Invalid repeal or replacement');
      check(!repeal || game.constitutionalAmendments?.amendments?.[old.id]?.status !== 'proposed', 'Repeal already proposed');
      check(law && (law.scope === 'both' || law.scope === (stateId ? 'state' : 'federal')), 'Invalid law or jurisdiction');
      check(repeal || canProposeLaw(game, law, stateId, repealId), 'Already enacted, proposed or conflicting law');
      let tier = repeal ? old.tier : request.tier || 'standard';
      check(strengths.includes(tier) && law.tiers[tier], 'Unavailable strength');
      if (compromise) {
        check(!repeal, 'Cannot weaken a repeal');
        tier = strengths.slice(0, strengths.indexOf(tier)).reverse().find(t => law.tiers[t]);
        check(tier, 'No weaker strength');
      }
      const cost = billProposalCost(law, tier, stateId, game);
      return { law, tier, repeal, old, cost: old ? Math.max(cost, billProposalCost(previous, old.tier, stateId, game)) : cost };
    }

    const canonical = (game, id) => id === 'player' ? getPlayerPartyId(game) : id;

    function pact(game, partyId, stateId, type) {
      const districts = {};
      for (const m of game.sittingMembers || []) {
        if (m.office !== 'house' || m.vacant || !m.districtId || (stateId && m.stateId !== stateId)) continue;
        const holder = canonical(game, m.party || m.partyId || m.caucus);
        if (holder === partyId || holder === getPlayerPartyId(game)) districts['house:' + m.districtId] = holder;
      }
      return { type, partyId, stateId, year: game.year, districts };
    }

    function isRaceRestricted(game, id, raceId) {
      const player = getPlayerPartyId(game);
      const pid = canonical(game, id);
      return game.government?.legislativeDeals?.some(d => {
        if (d.year + 2 !== game.year) return false;
        if (d.type === 'dropSpoiler') return pid === player && d.raceId === raceId;
        const holder = d.districts?.[raceId];
        return (pid === player && holder === d.partyId) || (pid === d.partyId && holder === player);
      }) || false;
    }

    // Replay the last House vote under the proposed rules. Count missing
    // returns in the denominator so a few reported races cannot inflate gains.
    function projectVotingLawGain(game, partyId, law, tier, stateId, projections = new Map()) {
      const system = law.tiers[tier].effects?.immediate?.structuralRules?.votingSystem;
      if (!['rcv', 'plurality'].includes(system)) return 0;
      if (!projections.has(system)) {
        const parties = api.partyList(game);
        const groups = new Map();
        const group = id => {
          if (!groups.has(id)) groups.set(id, { total: 0, gains: new Map() });
          return groups.get(id);
        };
        const national = group(null);
        for (const row of game.representatives || []) {
          const local = row.stateId ? group(row.stateId) : null;
          national.total++;
          if (local) local.total++;
          if (!row.allShares) continue;
          const candidates = parties.filter(p => row.allShares[p.id] > 0);
          if (!candidates.length) continue;
          const winner = system === 'rcv' ? api.rankedChoice(row.allShares, candidates, game).winner
            : candidates.sort((a, b) => row.allShares[b.id] - row.allShares[a.id])[0].id;
          const incoming = canonical(game, winner), outgoing = canonical(game, row.partyId);
          for (const bucket of [national, local]) {
            if (!bucket) continue;
            const gains = bucket.gains;
            gains.set(incoming, (gains.get(incoming) || 0) + 1);
            gains.set(outgoing, (gains.get(outgoing) || 0) - 1);
          }
        }
        projections.set(system, groups);
      }
      const result = projections.get(system).get(stateId || null);
      const gain = result?.gains.get(partyId);
      return gain > 0 ? gain / result.total : 0;
    }

    function reluctant(game, id, law, tier, stateId, projections) {
      return law.isVotingLaw && (api.isMajorPartyId(game, id) || api.isMajorParty(game, id)) &&
        projectVotingLawGain(game, id, law, tier, stateId, projections) < .10;
    }

    // Campaign and coalition systems can award a single-use, party-specific chip.
    function grantBargainingChip(game, partyId) {
      check(game.parties?.[partyId] && canonical(game, partyId) !== getPlayerPartyId(game), 'Invalid chip issuer');
      const government = api.normalizeGovernment(game);
      government.legislativeDeals.push({ partyId, type: 'chip', year: game.year });
      return { ...game, government };
    }

    function partnerPrice(game, partyId, stateId, { cost, law, tier, repeal }) {
      if (!repeal && game.government.proposals.some(p => p.sponsor === partyId && p.stateId === stateId &&
        p.id === law.id && (p.tier !== 'bold' || tier === 'bold'))) return { resistant: false, amount: 0 };
      const resistant = reluctant(game, partyId, law, tier, stateId);
      return { resistant, amount: Math.ceil(cost * (resistant ? 2 : .5)) };
    }

    function quotePartner(game, request, partyId) {
      return partnerPrice(game, partyId, request.stateId, proposal(game, request));
    }

    // A deal commits a partner's caucus. The player must still whip their own votes.
    function negotiate(game, access, request, cost, law, tier, repeal) {
      const pid = getPlayerPartyId(game);
      const partners = new Set();
      const contracts = [];
      let price = 0;
      for (const { partyId, type, raceId } of request.offers || []) {
        check(access.tier >= 3 && partyId !== pid && !partners.has(partyId) &&
          access.chambers.some(c => c.seats[partyId]) && game.parties?.[partyId], 'Invalid proactive offer');
        const prior = game.government.legislativeDeals.filter(d => d.partyId === partyId);
        const { resistant, amount } = partnerPrice(game, partyId, request.stateId, { cost, law, tier, repeal });
        check(!resistant || type === 'pp', 'Major party requires PP for voting reform');
        if (type === 'pp') price += amount;
        else if (type === 'chip' || type === 'voteCredit') check(prior.some(d => d.type === type &&
          (type === 'chip' || d.stateId === request.stateId)), 'No bargaining chip or vote credit');
        else {
          check(['voteTrade', 'dropSpoiler', 'nonAggression'].includes(type), 'Unknown terms');
          check(!prior.some(d => d.type === type && d.stateId === request.stateId), 'Already committed');
          if (type === 'dropSpoiler') {
            const [kind, target] = String(raceId).split(':');
            const sid = target?.split('-')[0];
            const valid = kind === 'house' ? api.legislativeDistricts(game).some(d => d.id === target)
              : ['senate', 'governor', 'presidential'].includes(kind) && target === sid &&
                Object.hasOwn(game.government.statuteBook.states, sid);
            check(valid && raceId === kind + ':' + target && (!request.stateId || sid === request.stateId) &&
              !game.government.legislativeDeals.some(d => d.raceId === raceId) &&
              !contracts.some(d => d.raceId === raceId), 'Specify an uncommitted race');
          }
        }
        partners.add(partyId);
        contracts.push(type === 'nonAggression' ? pact(game, partyId, request.stateId, type) :
          { partyId, type, amount, stateId: request.stateId, year: game.year,
          ...(type === 'dropSpoiler' ? { raceId } : {}) });
      }
      return { partners, contracts, price };
    }

    /**
     * Preview a roll call without spending PP. Omit stateId for Congress.
     * Supply repealId alone to repeal or alongside lawId to replace.
     * @param {object} game
     * @param {{lawId?: string, repealId?: string, stateId?: string, tier?: string,
     *   action?: 'agenda'|'symbolic'|'incoming'|'proactive'|'forceFloor'|'bundle'|'block',
     *   sponsor?: string, offerId?: string, compromise?: boolean, whips?: Record<string,'pp'|'promise'>,
     *   offers?: Array<{partyId: string, type: 'pp'|'chip'|'voteCredit'|'voteTrade'|'nonAggression'|'dropSpoiler', raceId?: string}>}} request
     */
    function resolveLegislativeVotes(game, request) {
      const projections = new Map();
      const { stateId, sponsor, whips = {}, action = 'agenda' } = request;
      const pid = getPlayerPartyId(game);
      const access = getGoverningTier(game, stateId);
      check(access.tier, 'Read-only');
      const { law, tier, repeal, old, cost } = proposal(game, request);
      const factions = caucus(game, pid);
      const positions = Object.fromEntries(factions.map(f => [f.id, stance(f, law, tier, repeal)]));
      if (action === 'symbolic' || access.tier === 1) {
        check(!sponsor && !old && !request.offers?.length && !Object.keys(whips).length &&
          ['symbolic', 'agenda'].includes(action), 'Symbolic bills cannot negotiate');
        const rewardKey = JSON.stringify([game.year, stateId || 'federal', law.id]);
        return { action: 'symbolic', tier, positions, passed: false, cost: stateId ? 1 : 5, chambers: [],
          rewardKey, rewarded: !game.government.symbolicRewards?.[rewardKey] };
      }
      const incoming = action === 'incoming' || action === 'block';
      if (!stateId && !repeal && action !== 'block') {
        const debt = law.tiers[tier].effects?.immediate?.conditions?.federalDebt ?? 0;
        check(api.canAffordFederalDebtChange(game, debt), 'Federal debt limit exceeded');
      }
      const deal = negotiate(game, access, request, cost, law, tier, repeal);
      const offer = incoming ? game.government.incomingOffers.find(o => o.offerId === request.offerId) : null;
      if (incoming) {
        check(offer && offer.sponsor === sponsor && offer.stateId === stateId && offer.lawId === law.id &&
          offer.tier === tier && !old && !request.compromise, 'Unavailable incoming offer');
        check(sponsor && sponsor !== pid && game.parties?.[sponsor] && !deal.partners.size &&
          access.chambers.some(c => c.seats[sponsor]), 'Invalid incoming sponsor');
        check(caucus(game, sponsor).some(f => stance(f, law, tier, repeal).aligned), 'Sponsor opposes bill');
        check(action !== 'block' || (access.tier >= 4 && !Object.keys(whips).length), 'Cannot block');
        if (action === 'block') check(!game.government.legislativeDeals.some(d =>
          d.partyId === sponsor && (!d.stateId || d.stateId === stateId) &&
          ['nonAggression', 'voteTrade'].includes(d.type)), 'Legislative agreement prevents a veto');
      } else if (action === 'bundle') {
        check(access.tier >= 4 && deal.partners.has(sponsor) &&
          sum(access.chambers.map(c => c.seats[sponsor] || 0)) > sum(access.chambers.map(c => c.seats[pid] || 0)), 'Larger partner required');
      } else if (action === 'forceFloor') check(access.tier >= 4, 'Cannot force a vote');
      else if (action === 'proactive') check(deal.partners.size, 'Partner required');
      else check(action === 'agenda' && ['coalition', 'majority', 'unilateral'].includes(access.mode), 'No agenda control');

      if (action === 'agenda' && access.mode === 'coalition') check(deal.partners.size, 'Coalition partner required');

      const promises = [];
      let whipCost = 0;
      for (const [id, method] of Object.entries(whips)) {
        const f = factions.find(f => f.id === id);
        check(f && !positions[id].aligned, 'Invalid whip target');
        if (method === 'pp') whipCost += positions[id].whipCost;
        else {
          const domain = promiseDomain(f);
          check(method === 'promise' && domain && !game.government.promises.some(p => p.factionId === id), 'Unavailable promise');
          promises.push({ factionId: id, priority: domain, dueYear: game.year + 2 });
        }
      }

      const chambers = access.chambers.map(c => {
        const threshold = thresholdFor(game, stateId, c, law, old);
        const votes = factionSeats(factions, c, pid).map(({ f, seats }) => ({
          factionId: f.id, seats, yes: action !== 'block' && (positions[f.id].aligned || !!whips[f.id]) ? seats : 0,
        }));
        const own = sum(votes.map(v => v.yes));
        const outside = sum(Object.entries(c.seats).map(([id, seats]) => {
          if (id === pid) return 0;
          if (deal.partners.has(id)) return seats;
          if (id !== offer?.sponsor && reluctant(game, id, law, tier, stateId, projections)) return 0;
          return sum(factionSeats(caucus(game, id), c, id).map(({ f, seats: n }) =>
            (stance(f, law, tier, repeal).aligned || (id === sponsor && offer?.sponsorWhips.includes(f.id))) ? n : 0));
        }));
        // Each reform victory persuades one more percent of the outside chamber.
        const reform = !repeal && (law.id === 'ranked_ballots' || /^(votingSystem_approval|legislative_(proportional|mmp|stv|open_list_proportional))$/.test(law.id));
        const available = sum(Object.values(c.seats)) - (c.seats[pid] || 0);
        const extra = reform && game.electoralReformMomentum ? Math.min(available - outside, Math.ceil(available * game.electoralReformMomentum / 100)) : 0;
        const potential = outside + extra + (c.seats[pid] || 0);
        return { office: c.office, threshold, votes, yes: own + outside + extra, outside: outside + extra, potential };
      });
      check(chambers.length, 'No legislature');
      const pivotal = chambers.every(c => c.potential >= c.threshold) && chambers.some(c => c.outside < c.threshold);
      if (incoming) check(pivotal, 'Seats are not pivotal');
      const protectedLaw = !!stateId && old?.enactedVia === 'ballot_initiative';
      const governor = game.governorships?.[stateId];
      // Only the governing party can provide executive assent. Legislative deals do not bind a governor.
      const responsibleParty = canonical(game, (incoming || action === 'bundle') ? sponsor : pid);
      const governorApproved = !protectedLaw || canonical(game, governor) === responsibleParty;
      const complete = !protectedLaw || chambers.length ===
        (game.stateHouseSeatCounts?.[stateId]?.chamber === 'unicameral' ? 1 : 2);
      const supporting = stateId ? factions.filter(f => positions[f.id].aligned || whips[f.id]) : [];
      if (stateId) for (const id of deal.partners) supporting.push(...caucus(game, id));
      if (offer) supporting.push(...caucus(game, sponsor).filter(f =>
        offer.sponsorWhips.includes(f.id) || stance(f, law, tier, repeal).aligned));
      const signoff = stateId && api.getPartySystemsEngine()?.getBillSignoffRequirement?.(game, supporting);
      const passed = (!signoff?.required || signoff.canPass) && complete && governorApproved && chambers.every(c => c.yes >= c.threshold);

      const penalty = !passed && action !== 'block' ? Math.ceil(cost / 4) : 0;
      return { action, tier, repeal, responsibleParty, positions, promises, chambers, pivotal, passed, penalty, governorApproved, signoff,
        cost: (incoming ? 0 : cost) + whipCost + (passed ? deal.price : 0), partnerCost: passed ? deal.price : 0, whipCost, contracts: deal.contracts };
    }

    function getIncomingOffers(game, stateId) {
      if (!game.offCycle?.active || game.offCycle.resolved) return [];
      return game.government.incomingOffers.filter(o => !stateId || o.stateId === stateId)
        .map(o => ({ ...o, sponsorWhips: [...o.sponsorWhips], reward: { ...o.reward } }));
    }

    // Quote the actual PP needed to deliver the pivotal votes. Manual whips
    // and promises remain available through submitLegislation.
    function previewIncomingOffer(game, offer) {
      const request = { ...offer, whips: {} };
      let result = resolveLegislativeVotes(game, request);
      const dissent = Object.entries(result.positions).filter(([, p]) => !p.aligned)
        .sort((a, b) => a[1].whipCost - b[1].whipCost);
      for (const [id] of dissent) {
        if (result.passed) break;
        if ((!result.signoff?.required || result.signoff.canPass) &&
            !result.chambers.some(c => c.yes < c.threshold && c.votes.some(v => v.factionId === id && v.seats))) continue;
        request.whips[id] = 'pp';
        result = resolveLegislativeVotes(game, request);
      }
      let canBlock = false;
      try {
        resolveLegislativeVotes(game, { ...offer, action: 'block' });
        canBlock = true;
      } catch (err) {
        if (!(err instanceof LegislativeRuleError)) throw err;
      }
      return { request, cost: result.cost, canAccept: result.passed && getPoliticalPower(game) >= result.cost, canBlock };
    }

    function closeOffer(gov, key, status) {
      gov.incomingOffers = gov.incomingOffers.filter(o => (o.stateId || 'federal') !== key);
      gov.aiAgenda[key] = { ...gov.aiAgenda[key], status };
    }

    function declineIncomingOffer(game, offerId) {
      requireGoverningPhase(game);
      const offer = game.government.incomingOffers.find(o => o.offerId === offerId);
      check(offer, 'Unavailable incoming offer');
      const government = api.normalizeGovernment(game);
      closeOffer(government, offer.stateId || 'federal', 'declined');
      return { ...game, government };
    }

    // Allocate seats once per legislature. Try bills in priority order and
    // buy dissenting factions only when their votes would close a shortfall.
    function planAgenda(game, stateId, leaders, reserved, cache) {
      const eligible = id => {
        if (!cache.caucuses.has(id)) cache.caucuses.set(id, caucus(game, id));
        return cache.caucuses.get(id);
      };
      const position = (f, law, tier) => {
        if (!cache.stances.has(f)) cache.stances.set(f, new Map());
        const positions = cache.stances.get(f);
        const key = law.id + ':' + tier;
        if (!positions.has(key)) positions.set(key, stance(f, law, tier));
        return positions.get(key);
      };
      const player = getPlayerPartyId(game);
      const chambers = chambersFor(game, stateId);
      if (!chambers.length) return;
      const ids = [...new Set(chambers.flatMap(c => Object.keys(c.seats)))];
      const rows = chambers.map(c => Object.fromEntries(ids.map(id =>
        [id, factionSeats(eligible(id), c, id)])));
      const meters = api.getConditionMeters(game, stateId);
      const crisis = !stateId && api.effects.getGoverningCrisis(game);
      const active = getEffectiveLaws(game, stateId);
      const candidates = [];
      const represented = ids.filter(id => id !== player && game.parties[id] && !game.dissolvedParties?.includes(id));
      if (!represented.length) return;
      for (const law of api.lawsCatalog) {
        // Campaign-specific measures enter AI agendas once a campaign has pledged them.
        if (law.campaignPledge && !game.government.proposals.some(p => p.id === law.id)) continue;
        if (!canProposeLaw(game, law, stateId) || active.some(e => e.id === law.id)) continue;
        for (const tier of ['standard', 'moderate', 'bold']) {
          if (!law.tiers[tier]) continue;
          const changes = law.tiers[tier].effects?.immediate?.conditions || {};
          if (!stateId && !api.canAffordFederalDebtChange(game, changes.federalDebt || 0)) continue;
          const cost = billProposalCost(law, tier, stateId);
          const urgency = sum(Object.entries(changes).map(([key, delta]) =>
            delta > 0 && key !== 'federalDebt' ? Math.max(0, 50 - meters[key]) + (crisis?.trigger?.meter === key ? 50 : 0) : 0));
          const resistant = new Set(represented.filter(id => reluctant(game, id, law, tier, stateId, cache.projections)));
          for (const sponsor of represented) {
            const request = game.stateBillRequests?.[stateId];
            const requested = (request?.id === law.id && (!request.sponsor || request.sponsor === sponsor)) ||
              game.government.proposals.some(p => p.stateId === stateId && p.id === law.id && p.tier === tier &&
                (!p.sponsor || p.sponsor === sponsor));
            const map = law.mapStrategy && game.redistrictingWarRoom?.controlledStates.find(s => s.stateId === stateId);
            if (map && (map.controlType === 'player_trifecta' || map.controlType === 'split' ||
              (map.controllingParty && map.controllingParty !== sponsor) ||
              game.redistrictingWarRoom.selections[stateId] !== law.mapStrategy)) continue;
            // Reluctant parties rarely initiate reform even with enough PP.
            if (!requested && !map && resistant.has(sponsor) && api.hash([game.seed, game.year, stateId, sponsor, law.id].join(':')) >= .12) continue;
            const price = resistant.has(sponsor) && !map && !requested ? cost * 4 : cost;
            const budget = getPoliticalPower(game, sponsor) - (reserved[sponsor] || 0);
            if (budget < price) continue;
            if (!leaders.has(sponsor)) leaders.set(sponsor, api.getPartyLeadingFactionObj(game, sponsor));
            const leader = leaders.get(sponsor);
            if (!leader) continue;
            const fit = position(leader, law, tier);
            const priorityBill = [law.id, law.domain].includes(priority(leader));
            const controls = chambers.every(c => c.seats[sponsor] > c.total / 2);
            const compromise = controls && tier === 'moderate' && fit.distance <= 4;
            if (!requested && !urgency && !priorityBill && !fit.aligned && !compromise) continue;
            if (!eligible(sponsor).some(f => position(f, law, tier).aligned)) continue;
            const weight = sum(chambers.map(c => (c.seats[sponsor] || 0) / c.total));
            const score = (map ? 200 : requested ? 100 : 0) + urgency - (resistant.has(sponsor) ? 20 : 0) + weight * 5 - fit.distance +
              (priorityBill ? 8 : 0) + (tier === 'standard' ? 1 : 0);
            candidates.push({ sponsor, law, tier, cost: price, budget, score, resistant });
          }
        }
      }
      let access;

      for (const { sponsor, law, tier, cost, budget, resistant } of candidates.sort((a, b) => b.score - a.score)) {
        const dissent = new Map(), supporters = new Set();
        const votes = chambers.map((c, i) => {
          let yes = 0;
          for (const id of ids) {
            if (id === player || (id !== sponsor && resistant.has(id))) continue;
            for (const { f, seats } of rows[i][id]) {
              if (!seats) continue;
              const pos = position(f, law, tier);
              if (pos.aligned) {
                yes += seats;
                supporters.add(f);
              }
              else if (id === sponsor) {
                if (!dissent.has(f.id)) dissent.set(f.id, { cost: pos.whipCost, seats: [] });
                dissent.get(f.id).seats[i] = seats;
              }
            }
          }
          return { office: c.office, yes, threshold: thresholdFor(game, stateId, c, law), player: c.seats[player] || 0 };
        });
        const targets = [...dissent].sort((a, b) => a[1].cost - b[1].cost);
        // Prefer a self-sufficient majority. If it is unaffordable, retry
        // with the player's seats before committing any proposal or whip PP.
        function whip(includePlayer) {
          const totals = votes.map(v => v.yes);
          const whips = [];
          let spend = cost;
          const short = (v, i) => totals[i] + (includePlayer ? v.player : 0) < v.threshold;
          for (const [id, row] of targets) {
            if (spend + row.cost > budget || !votes.some((v, i) => short(v, i) && row.seats[i])) continue;
            spend += row.cost;
            whips.push(id);
            votes.forEach((v, i) => totals[i] += row.seats[i] || 0);
          }
          if (votes.some(short)) return null;
          if (stateId) {
            const blocs = [...supporters, ...eligible(sponsor).filter(f => whips.includes(f.id))];
            if (includePlayer) blocs.push(...eligible(player));
            const signoff = api.getPartySystemsEngine()?.getBillSignoffRequirement?.(game, blocs);
            if (signoff?.required && !signoff.canPass) return null;
          }
          votes.forEach((v, i) => v.yes = totals[i]);
          return { sponsor, lawId: law.id, tier, spend, whips, votes };
        }
        const independent = whip(false);
        if (independent) return independent;
        if (votes.every(v => v.yes >= v.threshold)) continue;
        const plan = whip(true);
        if (!plan) continue;
        const { spend, whips } = plan;
        const trade = game.government.legislativeDeals.find(d => d.type === 'voteTrade' &&
          d.partyId === sponsor && d.stateId === stateId);
        if (trade) {
          votes.forEach(v => v.yes += v.player);
          return { ...plan, trade };
        }
        access ??= getGoverningTier(game, stateId);
        if (access.tier < 2) continue;
        const offerId = [game.year, stateId || 'federal', sponsor, law.id, tier].join(':');
        const amount = Math.ceil(cost * (access.tier === 2 ? .1 : .2 * (access.tier - 1)));
        const cash = budget >= spend + amount && api.hash(game.seed + offerId) < .6;
        const reward = cash ? { type: 'pp', amount } : { type: access.tier === 2 ? 'nonCompete' : 'voteTrade' };
        reserved[sponsor] = (reserved[sponsor] || 0) + (reward.amount || 0);
        return { ...plan, offer: { action: 'incoming', offerId, sponsor, stateId, lawId: law.id, tier, sponsorWhips: whips, reward } };
      }
    }

    function recordPassage(game, stateId, law, tier, chambers, old, repeal, sponsor, playerBacked = false) {
      if (law.isConstitutionalAmendment) {
        return api.effects.referAmendment(game, law, tier, chambers, repeal);
      }
      const book = game.government.statuteBook;
      const entries = stateId ? book.states[stateId] : book.federal;
      if (old) entries.splice(entries.findIndex(e => e.id === old.id), 1);
      const fulfilled = p => !repeal && p.stateId === stateId && p.id === law.id &&
        (p.tier !== 'bold' || tier === 'bold');
      const commitments = game.government.proposals.filter(fulfilled);
      const coalitionConcession = commitments.some(p => p.source === 'Confidence-and-supply');
      game.government.proposals = game.government.proposals.filter(p => !fulfilled(p));
      const entry = { id: law.id, tier, passageCycle: game.year, rampProgress: 0 };
      if (playerBacked || commitments.length) entry.playerBacked = true;
      if (coalitionConcession) {
        entry.coalitionConcession = true;
        entry.agreementId = commitments.find(p => p.source === 'Confidence-and-supply' && p.agreementId)?.agreementId;
      }
      if (!repeal) entries.push(entry);
      if (!stateId) game = api.effects.applyFederalChanges(game, repeal ? null : law, tier, old);
      if (!repeal) game = api.effects.onPassage(game, law, tier, stateId, chambers);
      if (playerBacked || commitments.length) {
        game = api.effects.onLegislativeDecision(game, law, stateId, entry, repeal, old);
      }
      if (stateId && old?.enactedVia === 'ballot_initiative' && game.year - old.passageCycle < 10) {
        const pid = canonical(game, sponsor || game.governorships?.[stateId] || game.governingParty);
        const row = game.government.opinion[stateId] || {};
        game.government.opinion[stateId] = { ...row,
          backlash: { ...row.backlash, [pid]: (row.backlash?.[pid] || 0) + 30 },
          overturn: { party: pid, until: game.year + 2, trustLoss: 25, turnoutLoss: 15 } };
        game.yearLog = [...(game.yearLog || []), { year: game.year,
          action: stateId + ' voters punish the repeal of ' + lookup(old.id).name + ' (−30 approval, −25 trust, −15 turnout).' }];
      }
      if (!repeal && law.mapStrategy) return api.maps().applyEnactedMap(game, stateId, law.mapStrategy);
      return game;
    }

    function runAIGoverning(game) {
      requireGoverningPhase(game);
      if (game.government.aiGoverningYear === game.year) return game;
      let next = { ...game, government: { ...api.normalizeGovernment(game),
        aiGoverningYear: game.year, aiAgenda: {}, incomingOffers: [] } };
      const leaders = new Map(), reserved = {};
      const cache = { caucuses: new Map(), stances: new Map(), projections: new Map() };
      const pendingStates = new Set();
      let federalChanged = false;
      let changed = false;
      // Rotate first access to limited national party budgets each cycle.
      const states = Object.keys(next.government.statuteBook.states);
      const start = Math.floor(api.hash(game.seed + ':' + game.year) * states.length);
      for (const stateId of [undefined, ...states.slice(start), ...states.slice(0, start)]) {
        const key = stateId || 'federal';
        const plan = planAgenda(next, stateId, leaders, reserved, cache);
        const gov = next.government;
        if (!plan) {
          gov.aiAgenda[key] = { status: 'noPassableBill' };
          continue;
        }
        const { sponsor, lawId, tier, spend, whips, offer, trade, votes } = plan;
        next = setPoliticalPower(next, getPoliticalPower(next, sponsor) - spend, sponsor);
        gov.aiAgenda[key] = { sponsor, lawId, tier, spend, whips, votes, status: offer ? 'pending' : 'passed' };
        if (offer) {
          gov.incomingOffers.push(offer);
          continue;
        }
        if (trade) gov.legislativeDeals.splice(gov.legislativeDeals.indexOf(trade), 1);
        const law = lookup(lawId);
        gov.legislativeActivity[key] = [law.domain, lawId];
        const before = next.factions;
        next = recordPassage(next, stateId, law, tier, votes, undefined, false, sponsor, !!trade);
        const factions = law.tiers[tier].effects?.immediate?.factions;
        if (stateId) pendingStates.add(stateId);
        else federalChanged = true;
        if (factions) {
          // Cooling reads all jurisdictions, including earlier bills without faction effects.
          api.effects.refreshPolicy(next, federalChanged ? null : pendingStates);
          pendingStates.clear();
          federalChanged = false;
          next = api.effects.coolFactions(next, factions, stateId);
        }
        if (next.factions !== before) {
          cache.caucuses.clear();
          cache.stances.clear();
          cache.projections.clear();
        }
        changed = true;
      }
      next.stateBillRequests = {};
      if (changed) {
        api.effects.refreshPolicy(next);
        next.partyApprovals = api.computeUnifiedPartyApproval(next);
      }
      return next;
    }

    function changeFactions(game, deltas, broken = new Set()) {
      const happiness = { ...game.factionHappiness };
      const factions = game.factions.map(f => {
        if (!deltas[f.id]) return f;
        const delta = deltas[f.id] > 0 ? deltas[f.id] * (1 - .5 * api.effects.getFactionFervor(game, f.id)) : deltas[f.id];
        happiness[f.id] = clamp((happiness[f.id] ?? f.happiness ?? 50) + delta);
        return { ...f, happiness: happiness[f.id],
          ...(broken.has(f.id) ? { frictionIndex: clamp((f.frictionIndex || 0) + 45) } : {}) };
      });
      return { ...game, factions, factionHappiness: happiness };
    }

    function finishLegislativeCycle(game, next) {
      next = { ...next, government: { ...next.government } };
      next.government.legislativeDeals = next.government.legislativeDeals.filter(d =>
        !['nonAggression', 'nonCompete', 'dropSpoiler'].includes(d.type) || d.year + 2 >= next.year);
      const activity = Object.values(game.government.legislativeActivity);
      const broken = new Set(next.government.promises.filter(p => p.dueYear <= game.year).map(p => p.factionId));
      next.government.promises = next.government.promises.filter(p => p.dueYear > game.year);
      const deltas = {};
      for (const f of caucus(game, getPlayerPartyId(game))) {
        if (broken.has(f.id)) deltas[f.id] = -30;
        else if (activity.length && priority(f) && !activity.some(a => a.includes(priority(f))) &&
          (game.factionHappiness?.[f.id] ?? f.happiness ?? 50) < 50) deltas[f.id] = -3;
      }
      return changeFactions(next, deltas, broken);
    }

    function requireGoverningPhase(game) {
      check(game.phase === 'off-cycle-interlude' && game.offCycle?.active && !game.offCycle.resolved, 'Governing phase closed');
    }

    function submitLegislation(game, request) {
      requireGoverningPhase(game);
      const result = resolveLegislativeVotes(game, request);
      const { stateId, sponsor } = request;
      const { law, old, repeal, tier } = proposal(game, request);
      const { action, cost, passed, positions } = result;
      const balance = getPoliticalPower(game);
      check(balance >= cost + (result.penalty || 0), 'Insufficient PP');
      let next = setPoliticalPower(game, balance - cost - (result.penalty || 0));
      const gov = next.government = api.normalizeGovernment(game);
      const key = stateId || 'federal';
      const issues = new Set(gov.legislativeActivity[key] || []);
      const deltas = {};
      if (action === 'symbolic') {
        if (result.rewarded) {
          gov.symbolicRewards[result.rewardKey] = true;
          for (const [id, p] of Object.entries(positions)) if (p.aligned) deltas[id] = 1;
          next.trust = { ...next.trust, supporters: clamp((next.trust?.supporters ?? 50) + 1) };
        }
      } else if (action !== 'block') {
        for (const [id, p] of Object.entries(positions)) deltas[id] = passed ? (p.aligned ? 4 : -5) : -3;
        if (passed) {
          for (const contract of result.contracts) {
            const { partyId, type, amount } = contract;
            if (type === 'pp') next = setPoliticalPower(next, getPoliticalPower(next, partyId) + amount, partyId);
            else if (type === 'chip' || type === 'voteCredit') {
              gov.legislativeDeals.splice(gov.legislativeDeals.findIndex(d => d.partyId === partyId && d.type === type &&
                (type === 'chip' || d.stateId === stateId)), 1);
            } else gov.legislativeDeals.push(contract);
          }
          if (action === 'incoming') {
            const { reward } = gov.incomingOffers.find(o => o.offerId === request.offerId);
            if (reward.type === 'pp') {
              check(getPoliticalPower(next, sponsor) >= reward.amount, 'Insufficient sponsor PP');
              next = setPoliticalPower(next, getPoliticalPower(next, sponsor) - reward.amount, sponsor);
              next = setPoliticalPower(next, getPoliticalPower(next) + reward.amount);
            } else if (reward.type === 'nonCompete') {
              gov.legislativeDeals.push(pact(game, sponsor, stateId, reward.type));
            } else gov.legislativeDeals.push({ type: 'voteCredit', partyId: sponsor, stateId, year: game.year });
          }
          if (!repeal) {
            issues.add(law.domain);
            issues.add(law.id);
          }
          next = recordPassage(next, stateId, law, tier, result.chambers, old, repeal, result.responsibleParty, true);
          // The vote creates an obligation for a future enactment.
          next.government.promises.push(...result.promises);
          api.effects.refreshPolicy(next);
          const factions = law.tiers[tier].effects?.immediate?.factions;
          if (!repeal && factions) next = api.effects.coolFactions(next, factions, stateId);
          next.partyApprovals = api.computeUnifiedPartyApproval(next);
        }
      }
      if (action === 'bundle') {
        const agenda = next.government.aiAgenda[key] || {};
        next.government.aiAgenda[key] = { ...agenda, bundles: [...(agenda.bundles || []),
          { sponsor, lawId: law.id, tier, passed }] };
      }
      if (action === 'incoming' || action === 'block') {
        closeOffer(next.government, key, passed ? 'accepted' : action === 'block' ? 'blocked' : 'failed');
      } else if (passed && next.government.aiAgenda[key]?.lawId === law.id) {
        closeOffer(next.government, key, 'superseded');
      }
      next.government.legislativeActivity[key] = [...issues];
      return { game: changeFactions(next, deltas), result };
    }

    function abolishFilibuster(game, yesVotes) {
      requireGoverningPhase(game);
      const { tier, chambers } = getGoverningTier(game);
      const senate = chambers.find(c => c.office === 'senate');
      const seats = senate.seats[getPlayerPartyId(game)] || 0;
      const yes = yesVotes ?? seats;
      check(tier >= 2 && game.government.filibuster && Number.isInteger(yes) &&
        yes <= seats && yes >= Math.max(51, Math.floor(senate.total / 2) + 1), 'Senate majority required');
      const backlash = 40 * Math.max(0, 67 - seats) / 16;
      const government = api.normalizeGovernment(game);
      government.filibuster = false;
      const meters = government.conditions.federal;
      meters.civilLibertiesInstitutions = clamp(meters.civilLibertiesInstitutions - backlash);
      const trust = { ...game.trust, independents: clamp((game.trust?.independents ?? 50) - backlash) };
      return { game: { ...game, government, trust }, backlash };
    }

    return { runAIGoverning, previewIncomingOffer, declineIncomingOffer, isRaceRestricted, grantBargainingChip,
      quotePartner, previewPact: pact, projectVotingLawGain, getGoverningTier, billProposalCost, getIncomingOffers, resolveLegislativeVotes,
      promiseDomain, submitLegislation, abolishFilibuster, stateRatifies, canProposeLaw, getEffectiveLaws, finishLegislativeCycle };
  }
  window.LegislativeEngine = { create };
})();
