// @ts-check
// Proposal PP is calculated from jurisdiction, size and strength by billProposalCost.
// Each delayed step fires once at its cycle offset. Successive steps form a ramp.
/**
 * @typedef {{econ: number, social: number, gov: number}} Coordinates
 * @typedef {'economy'|'publicServices'|'publicSafetyStability'|'environment'|'civilLibertiesInstitutions'} CoreMeter
 * @typedef {object} LawEffects
 * @property {Partial<Record<CoreMeter|'federalDebt', number>>} [conditions] Debt is federal only.
 * @property {{nonCitizens?: number, minors?: number, birthRate?: number, turnout?: number}} [demographics]
 * @property {Record<string, {cooling?: number, fervor?: number}>} [factions] Independent deltas by faction ID.
 * @property {Record<string, boolean|number|string>} [structuralRules]
 * @property {Partial<Coordinates>} [ideologicalDrift]
 *
 * @typedef {object} LawTier
 * @property {number} [cost] Legacy display value
 * @property {{immediate: LawEffects, delayed?: Array<{afterCycles: number, effects: LawEffects}>}} effects
 * @property {string[]} directionalPreview
 *
 * @typedef {{moderate: LawTier, standard: LawTier, bold?: LawTier} |
 *           {moderate: LawTier, standard?: LawTier, bold: LawTier} |
 *           {moderate?: LawTier, standard: LawTier, bold: LawTier}} LawTiers
 *
 * @typedef {object} Law
 * @property {string} id
 * @property {string} name
 * @property {string} domain
 * @property {'federal'|'state'|'both'} scope
 * @property {'small'|'standard'|'major'|'landmark'} size
 * @property {'federal_preempts'|'state_reserved'} constitutionalDomain
 * @property {string[]} [conflictsWith] Incompatible statute IDs across jurisdictions
 * @property {boolean} [isConstitutionalAmendment]
 * @property {boolean} [isVotingLaw]
 * @property {boolean} [filibusterExempt]
 * @property {Coordinates} ideologicalProfile
 * @property {LawTiers} tiers
 */
(function () {
  /** @type {Law[]} */
  const laws = [{
    id: 'dc_statehood', name: 'District of Columbia Statehood Amendment',
    domain: 'dc-statehood', scope: 'federal', size: 'landmark',
    constitutionalDomain: 'federal_preempts', isConstitutionalAmendment: true,
    ideologicalProfile: { econ: 4, social: 3, gov: 3 },
    tiers: {
      standard: { effects: { immediate: {} }, directionalPreview: ['Refer DC statehood to the states'] },
      bold: { effects: { immediate: {} }, directionalPreview: ['Refer DC statehood to the states'] },
    },
  }];
  if (typeof window !== 'undefined') Object.assign(window, { LawsCatalog: laws });
  if (typeof module !== 'undefined') module.exports = laws;
})();
