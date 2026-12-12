// @ts-check
// Tier costs and effect deltas are absolute for the selected strength.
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
 * @property {number} cost Political power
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
 * @property {boolean} [isConstitutionalAmendment]
 * @property {boolean} [isVotingLaw]
 * @property {boolean} [filibusterExempt]
 * @property {Coordinates} ideologicalProfile
 * @property {LawTiers} tiers
 */
(function () {
  /** @type {Law[]} */
  const laws = [];
  if (typeof window !== 'undefined') Object.assign(window, { LawsCatalog: laws });
  if (typeof module !== 'undefined') module.exports = laws;
})();
