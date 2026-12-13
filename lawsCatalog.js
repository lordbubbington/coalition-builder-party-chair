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
  const amendment = { isConstitutionalAmendment: true };
  const house = { exclusiveGroup: 'house-size' };

  /** @type {Law[]} */
  const laws = [{
    id: 'tax_relief', name: 'Federal Income Tax Relief', scope: 'federal', domain: 'taxes',
    size: 'standard', constitutionalDomain: 'federal_preempts', filibusterExempt: true,
    ideologicalProfile: { econ: 8, social: 5, gov: 6 },
    tiers: { moderate: tax(2, 4), standard: tax(4, 10), bold: tax(6, 18) },
  }, {
    id: 'childcare', name: 'Childcare Allowance', scope: 'both', domain: 'childcare',
    size: 'standard', constitutionalDomain: 'federal_preempts',
    ideologicalProfile: { econ: 3, social: 4, gov: 4 },
    tiers: { moderate: childcare(1), standard: childcare(2) },
  }, {
    id: 'equal_services', name: 'Equal Access to Public Services', scope: 'federal', domain: 'civil-rights',
    size: 'major', constitutionalDomain: 'federal_preempts',
    ideologicalProfile: { econ: 3, social: 1, gov: 3 },
    tiers: { standard: protections(false), bold: protections(true) },
  }, {
    id: 'ranked_ballots', name: 'Ranked Ballots and Open Access', scope: 'state', domain: 'voting-rights',
    size: 'standard', constitutionalDomain: 'state_reserved', isVotingLaw: true,
    ideologicalProfile: { econ: 5, social: 4, gov: 4 },
    tiers: {
      standard: { effects: { immediate: { structuralRules: { votingSystem: 'rcv' } } },
        directionalPreview: ['Ranked-choice voting'] },
      bold: { effects: { immediate: { structuralRules: { votingSystem: 'rcv', ballotAccess: 'open', funding: 1.05 } } },
        directionalPreview: ['Ranked-choice voting', 'Open ballot access', 'Small-donor matching funds'] },
    },
  }, {
    permanent: true, ratificationRule: 'nonRepublicanControl',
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
      { admission: 'PR' }, { domain: 'statehood', isVotingLaw: false, permanent: true }),
    federalReform('wyoming_rule', 'Wyoming Rule', 'Expand the House to 573 seats', { houseApportionmentMode: 'wyoming_rule' }, house),
    federalReform('cube_root_rule', 'Cube Root Rule', 'Expand the House to 692 seats', { houseApportionmentMode: 'cube_root_rule' }, house),
    federalReform('sabato_house_1000', '1,000-Seat House & Mandatory Nonpartisan Maps', 'Require independent maps and a 1,000-seat House',
      { houseApportionmentMode: 'sabato_1000', mandatoryNonpartisanRedistricting: true }, { ...amendment, preempts: ['wyoming_rule', 'cube_root_rule'] }),
    federalReform('sabato_mended_ec', 'Mended Electoral College', 'Distribute 75 bonus electors among the 15 largest states',
      { mendedElectoralCollege: true }, amendment),
    federalReform('sabato_senate_136', 'Expanded 136-Seat Senate', 'Add senators for populous states and D.C.', { senateExpanded136: true }, amendment),
    federalReform('sabato_term_cycle_overhaul', '6-Year Presidency & Retention Referendum', 'Set six-year presidential terms with a retention referendum',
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
