// @ts-check
// Proposal PP is calculated from jurisdiction, size and strength by billProposalCost.
// Each delayed step fires once at its cycle offset. Successive steps form a ramp.
/**
 * @typedef {{econ: number, social: number, gov: number}} Coordinates
 * @typedef {'economy'|'publicServices'|'publicSafetyStability'|'environment'|'civilLibertiesInstitutions'} CoreMeter
 * @typedef {object} LawEffects
 * @property {Partial<Record<CoreMeter|'federalDebt', number>>} [conditions] Debt is federal only.
 * @property {{nonCitizens?: number, minors?: number, birthRate?: number, turnout?: number}} [demographics] Headcounts, annual fractional growth and turnout points.
 * @property {Record<string, {cooling?: number, fervor?: number}>} [factions] Cycles to dissolution and fervor intensity (0–1).
 * @property {Record<string, string|number|boolean|object>} [structuralRules]
 * @property {Partial<Coordinates>} [ideologicalDrift]
 *
 * @typedef {object} LawTier
 * @property {number} [cost] Legacy display value
 * @property {{immediate: LawEffects, perCycle?: LawEffects, delayed?: Array<{afterCycles: number, effects: LawEffects}>}} effects
 * @property {string[]} directionalPreview
 *
 * @typedef {{moderate?: LawTier, standard: LawTier, bold?: LawTier} |
 *           {moderate: LawTier, standard?: LawTier, bold: LawTier}} LawTiers
 *
 * @typedef {object} Law
 * @property {string} id
 * @property {string} name
 * @property {string} domain
 * @property {'federal'|'state'|'both'} scope
 * @property {'small'|'standard'|'major'|'landmark'} size
 * @property {'federal_preempts'|'state_reserved'} constitutionalDomain
 * @property {string[]} [conflictsWith] Incompatible statute IDs across jurisdictions
 * @property {string[]} [preempts] Federal laws suspended while this law is in force
 * @property {string} [exclusiveGroup]
 * @property {boolean} [permanent]
 * @property {string} [ratificationRule]
 * @property {boolean} [isConstitutionalAmendment]
 * @property {boolean} [isVotingLaw]
 * @property {boolean} [filibusterExempt]
 * @property {Coordinates} ideologicalProfile
 * @property {LawTiers} tiers
 */
(function () {
  /** @returns {LawTier} */
  function tax(relief, debt) {
    return {
      effects: {
        immediate: { conditions: { economy: relief, federalDebt: debt } },
        delayed: [{ afterCycles: 1, effects: { conditions: { economy: 1 } } }],
      },
      directionalPreview: ['Higher economic activity', 'More federal debt'],
    };
  }

  /** @returns {LawTier} */
  function childcare(scale) {
    return {
      effects: {
        immediate: { conditions: { publicServices: scale }, demographics: { minors: 500 * scale, birthRate: .002 * scale } },
        delayed: [
          { afterCycles: 1, effects: { conditions: { publicServices: scale }, demographics: { birthRate: .003 * scale, turnout: .5 * scale } } },
          { afterCycles: 2, effects: { demographics: { birthRate: .005 * scale, turnout: .5 * scale } } },
        ],
        perCycle: { ideologicalDrift: { econ: -.02 * scale } },
      },
      directionalPreview: ['More children', 'Higher turnout over two cycles', 'Gradual economic shift left'],
    };
  }

  /** @returns {LawTier} */
  function protections(bold) {
    return {
      effects: {
        immediate: {
          conditions: { publicServices: bold ? 8 : 4, civilLibertiesInstitutions: bold ? 10 : 5 },
          factions: {
            dem_capital_l_left: { cooling: bold ? 6 : 9 },
            gop_faith_and_flag: { cooling: bold ? 24 : 28, fervor: bold ? .9 : .5 },
          },
        },
        perCycle: { conditions: { publicServices: 1 }, ideologicalDrift: { social: bold ? -.06 : -.03 } },
      },
      directionalPreview: ['Stronger services and civil rights', 'Faster cooling on the left', 'Opposition mobilizes'],
    };
  }

  /** @param {Partial<Law>} options @returns {Law} */
  function federalReform(id, name, preview, rules, options = {}) {
    const amendment = !!options.isConstitutionalAmendment;
    return {
      id, name, scope: 'federal', domain: 'voting-rights',
      constitutionalDomain: 'federal_preempts', size: amendment ? 'landmark' : 'major',
      isVotingLaw: !amendment, isConstitutionalAmendment: amendment,
      ideologicalProfile: { econ: 5, social: 4, gov: 4 },
      tiers: { standard: { effects: { immediate: { structuralRules: rules } }, directionalPreview: [preview] } },
      ...options,
    };
  }
  function stateLaw(id, name, rules, preview, options = {}) {
    return {
      id, name, scope: 'state', domain: 'voting-rights', size: 'standard',
      constitutionalDomain: 'state_reserved', isVotingLaw: true,
      ideologicalProfile: { econ: 5, social: 4, gov: 4 },
      tiers: { standard: { effects: { immediate: { structuralRules: rules } }, directionalPreview: [preview] } },
      ...options,
    };
  }
  const conservative = { ideologicalProfile: { econ: 7, social: 8, gov: 7 } };
  const systems = (key, label, choices) => Object.entries(choices).map(([value, name]) =>
    stateLaw(key + '_' + value, label + ' · ' + name, { [key]: value }, name, { exclusiveGroup: key }));
  const measures = [
    ['min_wage_hike', 'Minimum Wage Increase', { economy: 2, publicServices: 1 }],
    ['reproductive_rights', 'Reproductive Rights', { civilLibertiesInstitutions: 4 }],
    ['constitutional_carry', 'Constitutional Carry', { civilLibertiesInstitutions: 2, publicSafetyStability: -1 }, true],
    ['property_tax_cap', 'Property Tax Cap', { economy: 2, publicServices: -2 }, true],
    ['marijuana_cj_reform', 'Marijuana and Criminal Justice Reform', { civilLibertiesInstitutions: 3 }],
    ['border_everify', 'Border Enforcement and E-Verify', { publicSafetyStability: 3, civilLibertiesInstitutions: -2 }, true],
    ['school_choice_vouchers', 'School Choice Vouchers', { publicServices: 2 }, true],
    ['clean_energy_mandate', 'Clean Energy Mandate', { environment: 4 }],
  ];
  // These measures already have donor and coalition consequences in the engine.
  // Corporate PAC alliances are negotiated in Finance, outside the legislature.
  const donorMeasures = [
    ['tech-antitrust', 'Technology Antitrust Enforcement', 'business-regulation', 'Tech Innovation'],
    ['ai-compute-caps', 'AI Compute Caps', 'business-regulation', 'Tech Innovation'],
    ['right-to-work', 'National Right to Work', 'labor', 'Organized Labor'],
    ['trade-deregulation', 'Trade Deregulation', 'trade', 'Organized Labor'],
    ['wealth-tax', 'Federal Wealth Tax', 'taxes', 'Wall Street Finance'],
    ['financial-transaction-tax', 'Financial Transaction Tax', 'taxes', 'Wall Street Finance'],
    ['carbon-tax', 'Federal Carbon Tax', 'climate', 'Energy Independence'],
    ['drilling-bans', 'Federal Drilling Ban', 'climate', 'Energy Independence'],
    ['drug-price-caps', 'Prescription Drug Price Caps', 'healthcare', 'Pharma & Health'],
    ['universal-healthcare', 'Universal Single-Payer Healthcare', 'healthcare', 'Pharma & Health'],
  ];
  const amendment = { isConstitutionalAmendment: true };
  const house = { exclusiveGroup: 'house-size' };

  /** @type {Law[]} */
  const laws = [
    { id: 'civic-compact', name: 'Civic Service Compact', scope: 'state', domain: 'state-federal',
      size: 'standard', constitutionalDomain: 'state_reserved', ideologicalProfile: { econ: 5, social: 5, gov: 7 },
      constituency: { axis: 'local', delta: 0.1, supporters: ['establishment-liberals', 'frontier-suburban-moderates', 'nationalist-populists', 'faith-flag-conservatives'] },
      tiers: { standard: { effects: { immediate: { conditions: { publicSafetyStability: 2 } } }, directionalPreview: ['Coordinates national service with local priorities.'] } } },
    { id: 'open-records', name: 'Open Local Government Act', scope: 'state', domain: 'corruption-ethics',
      size: 'standard', constitutionalDomain: 'state_reserved', ideologicalProfile: { econ: 5, social: 5, gov: 3 },
      constituency: { axis: 'local', delta: -0.1, supporters: ['progressive-activists', 'frontier-suburban-moderates', 'liberty-western-mavericks', 'liberty-civil-hawks'] },
      tiers: { standard: { effects: { immediate: { conditions: { civilLibertiesInstitutions: 2 } } }, directionalPreview: ['Gives state and local members more oversight.'] } } },
    { id: 'small-business', name: 'Independent Business Credit', scope: 'state', domain: 'business-regulation',
      size: 'standard', constitutionalDomain: 'state_reserved', ideologicalProfile: { econ: 7, social: 5, gov: 6 },
      constituency: { axis: 'economic', delta: 0.1, supporters: ['frontier-suburban-moderates', 'market-country-club', 'heartland-institutionalists', 'liberty-market-pragmatists'] },
      tiers: { standard: { effects: { immediate: { conditions: { economy: 2 } } }, directionalPreview: ['Offers a targeted credit for small employers.'] } } },
    { id: 'clean-industry', name: 'Clean Industry Compact', scope: 'state', domain: 'climate',
      size: 'standard', constitutionalDomain: 'state_reserved', ideologicalProfile: { econ: 4, social: 5, gov: 5 },
      constituency: { axis: 'climate', delta: -0.1, supporters: ['progressive-activists', 'labor-industrial-populists', 'market-country-club', 'green-ecosocialists'] },
      tiers: { standard: { effects: { immediate: { conditions: { environment: 2 } } }, directionalPreview: ['Pairs cleaner production with workforce investment.'] } } },
    { id: 'local-transit', name: 'Community Transit Grants', scope: 'state', domain: 'transportation',
      size: 'standard', constitutionalDomain: 'state_reserved', ideologicalProfile: { econ: 4, social: 5, gov: 5 },
      constituency: { axis: 'economic', delta: -0.1, supporters: ['establishment-liberals', 'labor-industrial-populists', 'community-faith-pillar', 'heartland-institutionalists'] },
      tiers: { standard: { effects: { immediate: { conditions: { publicServices: 2 } } }, directionalPreview: ['Funds local transit and connects more people to work.'] } } },
    ...donorMeasures.map(([id, name, domain, bloc]) => ({
      id, name, domain, scope: 'federal', size: 'standard', constitutionalDomain: 'federal_preempts',
      ideologicalProfile: { econ: ['right-to-work', 'trade-deregulation'].includes(id) ? 8 : 3, social: 5, gov: 5 },
      tiers: { standard: { effects: { immediate: {} },
        directionalPreview: [bloc + ' will withdraw funding if your party backs this law.'] } },
    })),
    federalReform('open-primaries', 'Open Primaries', 'Open federal primaries to unaffiliated voters',
      { openPrimaries: true }, { campaignPledge: true }),
    federalReform('anti-bundling', 'Campaign Bundling Restrictions', 'Restrict bundled contributions and require independent audits',
      { antiBundling: true }, { campaignPledge: true, domain: 'corruption-ethics', isVotingLaw: false }),
    ...systems('legislative', 'State legislature', { plurality: 'Plurality', proportional: 'List PR',
      open_list_proportional: 'Open-list PR', stv: 'Single transferable vote', mmp: 'Mixed-member proportional' }),
    ...systems('votingSystem', 'Single winner', { plurality: 'Plurality', approval: 'Approval' }),
    stateLaw('nonpartisan_top4', 'Nonpartisan Top Four + RCV', { votingSystem: 'rcv', primarySystem: 'top4' },
      'Top four advance to ranked voting', { exclusiveGroup: 'votingSystem' }),
    ...systems('presidentialEvRule', 'Electoral College', { winner_take_all: 'Winner takes all',
      district_split: 'District allocation', proportional_ev: 'Proportional allocation' }),
    stateLaw('npvic', 'National Popular Vote Interstate Compact', { npvic: true }, 'Pledge electors once members hold an EV majority'),
    stateLaw('independent_redistricting', 'Independent Redistricting Commission', { independentCommission: true }, 'Exclude parties from map drawing'),
    stateLaw('auto_voter_registration', 'Automatic Voter Registration', { autoVoterRegistration: true }, 'Automatic enrollment and 3% more youth registration'),
    stateLaw('strict-photo-id', 'Strict Photo Voter ID and Signature Match', { photoId: true },
      '20% more signatures, 1.5% less youth and urban registration, +4 conservative trust', conservative),
    stateLaw('universal-vote-by-mail', 'Universal Vote-by-Mail and Automatic Registration',
      { autoVoterRegistration: true, mailVoting: true }, 'Halve petition costs, +2.5 turnout and automatic enrollment'),
    stateLaw('early-voting-expansion', 'Early Voting and Drop-Box Expansion', { earlyVoting: true },
      '21 days of early voting, +1.8 working-class turnout and protection against bad weather'),
    stateLaw('ballot_access_eased', 'Lower Qualification and Retention Thresholds',
      { signatureFactor: .5, retentionFactor: .5 }, 'Halve signature and retention requirements', { exclusiveGroup: 'qualification' }),
    stateLaw('ballot_access_strict', 'Raise Qualification and Retention Thresholds',
      { signatureFactor: 1.5, retentionFactor: 1.5 }, 'Raise signature and retention requirements by 50%', { exclusiveGroup: 'qualification', ...conservative }),
    ...Object.entries({ nonpartisan: 'Non-Partisan Redistricting', fair_compact: 'Fair and Compact',
      incumbent_protection: 'Incumbent Protection', aggressive_gerrymander: 'Aggressive Gerrymander',
      special_master: 'Special Master' }).map(([strategy, name]) =>
      stateLaw('map_' + strategy, 'Decennial Map · ' + name, {}, strategy === 'nonpartisan'
        ? 'Independent drawing with no party involvement' : 'Adopt the simulated district plan',
      { mapStrategy: strategy, exclusiveGroup: 'decennial-map', permanent: true })),
    ...measures.map(([id, name, conditions, right]) => stateLaw(id, name, {}, name, {
      isVotingLaw: false, domain: 'state-policy', ...(right ? conservative : {}),
      tiers: { standard: { effects: { immediate: { conditions } }, directionalPreview: [name] } },
    })),
    {
    id: 'tax_relief', name: 'Federal Income Tax Relief', scope: 'federal', domain: 'taxes',
    size: 'standard', constitutionalDomain: 'federal_preempts', filibusterExempt: true,
    ideologicalProfile: { econ: 8, social: 5, gov: 6 },
    tiers: { moderate: tax(2, 4), standard: tax(4, 10), bold: tax(6, 18) },
  }, {
    id: 'childcare', name: 'Childcare Allowance', scope: 'both', domain: 'childcare',
    size: 'standard', constitutionalDomain: 'federal_preempts',
    // Family Care Partnership uses the state childcare tiers.
    constituency: { axis: 'social', delta: -0.1, supporters: ['labor-industrial-populists', 'community-faith-pillar', 'faith-flag-conservatives', 'heartland-institutionalists'] },
    ideologicalProfile: { econ: 3, social: 4, gov: 4 },
    tiers: { moderate: childcare(1), standard: childcare(2) },
  }, {
    id: 'equal_services', name: 'Equal Access to Public Services', scope: 'federal', domain: 'civil-rights',
    size: 'major', constitutionalDomain: 'federal_preempts',
    ideologicalProfile: { econ: 3, social: 1, gov: 3 },
    tiers: { standard: protections(false), bold: protections(true) },
  }, {
    id: 'ranked_ballots', exclusiveGroup: 'votingSystem', name: 'Ranked Ballots and Open Access', scope: 'state', domain: 'voting-rights',
    size: 'standard', constitutionalDomain: 'state_reserved', isVotingLaw: true,
    ideologicalProfile: { econ: 5, social: 4, gov: 4 },
    tiers: {
      standard: { effects: { immediate: { structuralRules: { votingSystem: 'rcv' } } },
        directionalPreview: ['Ranked-choice voting'] },
      bold: { effects: { immediate: { structuralRules: { votingSystem: 'rcv', ballotAccess: 'open', funding: 1.05 } } },
        directionalPreview: ['Ranked-choice voting', 'Open ballot access', 'Small-donor matching funds'] },
    },
  }, {
    ratificationRule: 'nonRepublicanControl',
    id: 'dc_statehood', name: 'District of Columbia Statehood Amendment',
    domain: 'dc-statehood', scope: 'federal', size: 'landmark',
    constitutionalDomain: 'federal_preempts', isConstitutionalAmendment: true,
    ideologicalProfile: { econ: 4, social: 3, gov: 3 },
    tiers: {
      standard: { effects: { immediate: { structuralRules: { admission: 'DC' } } }, directionalPreview: ['Refer DC statehood to the states'] },
      bold: { effects: { immediate: { structuralRules: { admission: 'DC' } } }, directionalPreview: ['Refer DC statehood to the states'] },
    },
  },
    federalReform('pr_statehood', 'Puerto Rico Admission Act', 'Admit Puerto Rico with two senators and four temporary House seats',
      { admission: 'PR' }, { domain: 'statehood', isVotingLaw: false }),
    federalReform('wyoming_rule', 'Wyoming Rule', 'Expand the House to 573 seats', { houseApportionmentMode: 'wyoming_rule' }, house),
    federalReform('cube_root_rule', 'Cube Root Rule', 'Expand the House to 692 seats', { houseApportionmentMode: 'cube_root_rule' }, house),
    federalReform('sabato_house_1000', '1,000-Seat House & Mandatory Nonpartisan Maps', 'Require independent maps and a 1,000-seat House',
      { houseApportionmentMode: 'sabato_1000', mandatoryNonpartisanRedistricting: true }, { ...amendment, preempts: ['wyoming_rule', 'cube_root_rule'] }),
    federalReform('sabato_mended_ec', 'Mended Electoral College', 'Distribute 75 bonus electors among the 15 largest states',
      { mendedElectoralCollege: true }, amendment),
    federalReform('sabato_senate_136', 'Expanded 136-Seat Senate', 'Add senators for populous states and D.C.', { senateExpanded136: true }, amendment),
    federalReform('sabato_term_cycle_overhaul', '6-Year Presidency & Retention Referendum', 'After six years, a majority vote can extend the incumbent’s term by two years. The next election then chooses a successor.',
      { termCycleOverhaul: true, presidentialTermYears: 6, presidentialRetentionReferendum: true }, amendment),
    federalReform('sabato_synced_senate', 'Synchronized Senate Elections', 'Hold Senate elections in presidential years',
      { syncedSenateCycles: true }, amendment),
    federalReform('sabato_congressional_term_limits', 'Congressional Term Limits', 'Limit representatives to four terms and senators to two',
      { congressionalTermLimits: { enabled: true, houseMaxTerms: 4, senateMaxTerms: 2 } }, amendment),
    federalReform('sabato_regional_primaries', 'Rotating Regional Presidential Primaries', 'Rotate regional primary blocks', { regionalPrimaries: true }),
    federalReform('compulsory_voting', 'Nationwide Compulsory Voting', 'Apply compulsory turnout nationwide', { compulsoryVoting: true }),
    federalReform('public_congressional_financing', 'Public Congressional Campaign Financing', 'Reduce campaign burn by 25%',
      { publicCongressionalFinancing: true, campaignBurnMultiplier: 0.75 }),
    federalReform('nationwide_mmp', 'Nationwide Mixed-Member Proportional Representation', 'Use nationwide MMP for legislative elections',
      { nationwideMmp: true }),
  ];
  if (typeof window !== 'undefined') Object.assign(window, { LawsCatalog: laws });
  if (typeof module !== 'undefined') module.exports = laws;
})();
