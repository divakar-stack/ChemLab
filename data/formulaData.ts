export type FormulaCategoryId =
  | 'basic-chemistry'
  | 'mole-concept'
  | 'atomic-structure'
  | 'chemical-bonding'
  | 'chemical-equilibrium'
  | 'thermodynamics'
  | 'chemical-kinetics'
  | 'solutions'
  | 'electrochemistry'
  | 'acids-and-bases'
  | 'organic-chemistry';

export interface FormulaCategory {
  id: FormulaCategoryId;
  title: string;
  accent: string;
}

export interface FormulaSymbol {
  symbol: string;
  meaning: string;
}

export interface FormulaVariable {
  symbol: string;
  name: string;
  siUnit: string;
  commonNote?: string;
}

export interface ChemistryFormula {
  id: string;
  categoryId: FormulaCategoryId;
  name: string;
  expression: string;
  symbols: FormulaSymbol[];
  units: string;
  explanation: string;
  conditions: string;
  derivation: string;
  workedExample: {
    problem: string;
    steps: string[];
    result: string;
  };
  commonMistakes: string[];
  relatedFormulaIds: string[];
  variables?: FormulaVariable[];
  linkedCalculatorRoute?: string;
  examTip?: string;
  sympyExpr?: string;
}

export interface FundamentalConstant {
  symbol: string;
  name: string;
  value: string;
  unit: string;
  copyValue: string;
  note: string;
}

export interface PolyatomicIon {
  formula: string;
  name: string;
  charge: string;
  exampleCompound: string;
}

export const FORMULA_CATEGORIES: FormulaCategory[] = [
  { id: 'basic-chemistry', title: 'Basic Chemistry', accent: '#22D3EE' },
  { id: 'mole-concept', title: 'Mole Concept', accent: '#38BDF8' },
  { id: 'atomic-structure', title: 'Atomic Structure', accent: '#A78BFA' },
  { id: 'chemical-bonding', title: 'Chemical Bonding', accent: '#2DD4BF' },
  { id: 'chemical-equilibrium', title: 'Chemical Equilibrium', accent: '#34D399' },
  { id: 'thermodynamics', title: 'Thermodynamics', accent: '#FB7185' },
  { id: 'chemical-kinetics', title: 'Chemical Kinetics', accent: '#FBBF24' },
  { id: 'solutions', title: 'Solutions', accent: '#60A5FA' },
  { id: 'electrochemistry', title: 'Electrochemistry', accent: '#F59E0B' },
  { id: 'acids-and-bases', title: 'Acids and Bases', accent: '#10B981' },
  { id: 'organic-chemistry', title: 'Organic Chemistry', accent: '#EC4899' },
];

export const FORMULAS: ChemistryFormula[] = [
  {
    id: 'density-formula',
    categoryId: 'basic-chemistry',
    name: 'Mass Density',
    expression: 'ρ = m / V',
    symbols: [
      { symbol: 'ρ', meaning: 'Density of the substance' },
      { symbol: 'm', meaning: 'Mass of the sample' },
      { symbol: 'V', meaning: 'Volume occupied by the sample' },
    ],
    units: 'kg·m⁻³ (SI) or g·cm⁻³ / g·mL⁻¹ (laboratory)',
    explanation:
      'Density measures how tightly matter is packed into a given volume. Because it is an intensive property, a pure substance has the same density regardless of sample size at fixed temperature and pressure.',
    conditions: 'Valid for a homogeneous substance at a specified temperature and pressure.',
    derivation:
      'Definitional intensive ratio obtained by dividing total mass by total volume.',
    workedExample: {
      problem: 'A pure ethanol sample has a mass of 39.45 g and occupies 50.0 mL at 20 °C. Calculate its density.',
      steps: ['ρ = m / V', 'ρ = 39.45 g / 50.0 mL'],
      result: 'ρ = 0.789 g·mL⁻¹',
    },
    commonMistakes: [
      'Forgetting that density varies with temperature (especially for gases and liquids).',
      'Mixing incompatible units such as kg with mL without converting.',
    ],
    relatedFormulaIds: ['molar-mass-moles', 'ideal-gas-law'],
  },
  {
    id: 'molar-mass-moles',
    categoryId: 'mole-concept',
    name: 'Amount of Substance (Moles)',
    expression: 'n = m / M',
    symbols: [
      { symbol: 'n', meaning: 'Amount of substance (moles)' },
      { symbol: 'm', meaning: 'Mass of the pure sample' },
      { symbol: 'M', meaning: 'Molar mass of the substance' },
    ],
    units: 'n in mol, m in g, M in g·mol⁻¹',
    explanation:
      'Relates the measurable laboratory mass of a pure substance to its chemical amount in moles using its molar mass from the periodic table.',
    conditions: 'Applies to pure substances or a known pure component of a mixture.',
    derivation:
      'Follows directly from the definition of molar mass M as mass per mole of entities.',
    workedExample: {
      problem: 'How many moles are present in 36.04 g of pure water (M = 18.015 g·mol⁻¹)?',
      steps: ['n = m / M', 'n = 36.04 g / 18.015 g·mol⁻¹'],
      result: 'n = 2.00 mol',
    },
    commonMistakes: [
      'Using atomic number instead of atomic mass from the periodic table.',
      'Forgetting to multiply atomic masses by subscripts in molecular formulas.',
    ],
    relatedFormulaIds: ['avogadro-particles', 'molarity-formula', 'ideal-gas-law'],
  },
  {
    id: 'avogadro-particles',
    categoryId: 'mole-concept',
    name: 'Avogadro Particle Relation',
    expression: 'N = n · Nₐ',
    symbols: [
      { symbol: 'N', meaning: 'Number of elementary entities (atoms, molecules, ions)' },
      { symbol: 'n', meaning: 'Amount of substance in moles' },
      { symbol: 'Nₐ', meaning: 'Avogadro constant (6.02214076 × 10²³ mol⁻¹)' },
    ],
    units: 'N is dimensionless (count), n in mol, Nₐ in mol⁻¹',
    explanation:
      'Converts between macroscopic moles and the microscopic count of atoms, molecules, or formula units using the fixed Avogadro constant.',
    conditions: 'Exact SI definition of the mole (since the 2019 SI redefinition).',
    derivation:
      'Definitional proportionality linking macroscopic mole count to microscopic particle count.',
    workedExample: {
      problem: 'Calculate the number of CO₂ molecules in 0.250 mol of CO₂.',
      steps: [
        'N = n · Nₐ',
        'N = 0.250 mol × 6.022 × 10²³ mol⁻¹',
      ],
      result: 'N = 1.51 × 10²³ molecules',
    },
    commonMistakes: [
      'Confusing the number of molecules with the total number of atoms (e.g., 1 CO₂ molecule has 3 atoms).',
    ],
    relatedFormulaIds: ['molar-mass-moles', 'planck-einstein'],
  },
  {
    id: 'planck-einstein',
    categoryId: 'atomic-structure',
    name: 'Planck–Einstein Photon Energy',
    expression: 'E = hν = hc / λ',
    symbols: [
      { symbol: 'E', meaning: 'Energy of a single photon' },
      { symbol: 'h', meaning: 'Planck constant (6.62607015 × 10⁻³⁴ J·s)' },
      { symbol: 'ν', meaning: 'Frequency of electromagnetic radiation' },
      { symbol: 'c', meaning: 'Speed of light in vacuum (2.99792458 × 10⁸ m·s⁻¹)' },
      { symbol: 'λ', meaning: 'Wavelength in vacuum' },
    ],
    units: 'E in J, ν in s⁻¹ (Hz), λ in m',
    explanation:
      'Shows that electromagnetic radiation is quantized in packets (photons) whose energy increases linearly with frequency and inversely with wavelength.',
    conditions: 'Applies to electromagnetic radiation in vacuum; energy is per single photon, not per mole.',
    derivation:
      'Introduced by Max Planck (1900) for blackbody oscillators and generalized by Einstein (1905) for quantized light.',
    workedExample: {
      problem: 'Find the energy of a photon with wavelength λ = 500 nm (5.00 × 10⁻⁷ m).',
      steps: [
        'E = hc / λ',
        'E = (6.626 × 10⁻³⁴ J·s × 2.998 × 10⁸ m·s⁻¹) / (5.00 × 10⁻⁷ m)',
      ],
      result: 'E = 3.97 × 10⁻¹⁹ J (or 2.48 eV)',
    },
    commonMistakes: [
      'Forgetting to convert wavelength from nm to m (1 nm = 10⁻⁹ m).',
      'Confusing per-photon energy (J) with per-mole energy (multiply by Nₐ for J·mol⁻¹).',
    ],
    relatedFormulaIds: ['de-broglie-wavelength', 'avogadro-particles'],
  },
  {
    id: 'de-broglie-wavelength',
    categoryId: 'atomic-structure',
    name: 'de Broglie Wavelength',
    expression: 'λ = h / (mv)',
    symbols: [
      { symbol: 'λ', meaning: 'Matter wavelength' },
      { symbol: 'h', meaning: 'Planck constant (6.626 × 10⁻³⁴ J·s)' },
      { symbol: 'm', meaning: 'Mass of the particle' },
      { symbol: 'v', meaning: 'Speed of the particle' },
    ],
    units: 'λ in m, m in kg, v in m·s⁻¹',
    explanation:
      'Expresses wave–particle duality for matter: every moving particle has an associated wavelength inversely proportional to its linear momentum.',
    conditions: 'Non-relativistic limit (v ≪ c). For relativistic speeds, replace mv with γmv.',
    derivation:
      'Obtained by equating photon momentum p = h/λ with classical particle momentum p = mv.',
    workedExample: {
      problem: 'Calculate the wavelength of an electron (m = 9.109 × 10⁻³¹ kg) moving at 2.00 × 10⁶ m·s⁻¹.',
      steps: [
        'λ = h / (mv)',
        'λ = (6.626 × 10⁻³⁴ J·s) / (9.109 × 10⁻³¹ kg × 2.00 × 10⁶ m·s⁻¹)',
      ],
      result: 'λ = 3.64 × 10⁻¹⁰ m (0.364 nm)',
    },
    commonMistakes: [
      'Entering mass in grams instead of kilograms (1 J = 1 kg·m²·s⁻²).',
    ],
    relatedFormulaIds: ['planck-einstein'],
  },
  {
    id: 'formal-charge',
    categoryId: 'chemical-bonding',
    name: 'Formal Charge',
    expression: 'FC = V − N − (B / 2)',
    symbols: [
      { symbol: 'FC', meaning: 'Formal charge assigned to an atom in a Lewis structure' },
      { symbol: 'V', meaning: 'Number of valence electrons in the neutral free atom' },
      { symbol: 'N', meaning: 'Number of non-bonding (lone-pair) electrons on the atom' },
      { symbol: 'B', meaning: 'Total number of bonding electrons shared with adjacent atoms' },
    ],
    units: 'Dimensionless (elementary charge units)',
    explanation:
      'Assigns a hypothetical charge to each atom in a Lewis structure to help identify the most plausible resonance contributor (minimizing formal charges).',
    conditions: 'Bookkeeping tool for Lewis structures; assumes equal sharing of bonding electrons (unlike oxidation state).',
    derivation:
      'Compares free-atom valence electrons to electrons owned under homolytic bond cleavage.',
    workedExample: {
      problem: 'Find the formal charge on nitrogen in the ammonium ion (NH₄⁺), which has 4 single bonds and 0 lone pairs.',
      steps: ['V = 5 (Group 15)', 'N = 0, B = 8', 'FC = 5 − 0 − (8 / 2)'],
      result: 'FC = +1',
    },
    commonMistakes: [
      'Confusing formal charge with real partial charge or oxidation number.',
      'Counting bonding pairs instead of total bonding electrons for B.',
    ],
    relatedFormulaIds: ['bond-order'],
  },
  {
    id: 'bond-order',
    categoryId: 'chemical-bonding',
    name: 'Molecular Orbital Bond Order',
    expression: 'BO = (N_b − N_a) / 2',
    symbols: [
      { symbol: 'BO', meaning: 'Net bond order between two atoms' },
      { symbol: 'N_b', meaning: 'Number of electrons in bonding molecular orbitals' },
      { symbol: 'N_a', meaning: 'Number of electrons in antibonding molecular orbitals' },
    ],
    units: 'Dimensionless',
    explanation:
      'Quantifies the net covalent bonding strength between two atoms in Molecular Orbital theory; higher bond order correlates with shorter, stronger bonds.',
    conditions: 'Applies within Molecular Orbital (MO) theory for diatomic species; BO > 0 suggests a stable bond.',
    derivation:
      'Each pair of bonding electrons contributes +1 bond, while each antibonding pair cancels 1 bond.',
    workedExample: {
      problem: 'Determine the bond order of O₂, which has 10 bonding and 6 antibonding valence/core-paired MO electrons (or 8 bonding, 4 antibonding in valence MOs).',
      steps: ['BO = (8 − 4) / 2'],
      result: 'BO = 2 (double bond)',
    },
    commonMistakes: [
      'Forgetting to divide by 2 when counting individual electrons rather than electron pairs.',
    ],
    relatedFormulaIds: ['formal-charge'],
  },
  {
    id: 'equilibrium-constant-kc',
    categoryId: 'chemical-equilibrium',
    name: 'Concentration Equilibrium Constant',
    expression: 'K_c = ([C]^c [D]^d) / ([A]^a [B]^b)',
    symbols: [
      { symbol: 'K_c', meaning: 'Equilibrium constant in terms of molar concentrations for aA + bB ⇌ cC + dD' },
      { symbol: '[X]', meaning: 'Equilibrium molar concentration of species X' },
      { symbol: 'a, b, c, d', meaning: 'Stoichiometric coefficients from the balanced equation' },
    ],
    units: 'Thermodynamic K is dimensionless (referenced to 1 M standard state); numerical K_c depends on temperature only.',
    explanation:
      'Quantifies the ratio of product concentrations to reactant concentrations once forward and reverse reaction rates become equal at equilibrium.',
    conditions: 'Applies to dilute solutions or ideal gases at equilibrium; pure solids and pure liquids are omitted (activity = 1).',
    derivation:
      'Derived from setting ΔG = ΔG° + RT ln Q = 0 at thermodynamic equilibrium.',
    workedExample: {
      problem: 'For N₂(g) + 3H₂(g) ⇌ 2NH₃(g), if [N₂] = 0.50 M, [H₂] = 1.0 M, and [NH₃] = 0.50 M at equilibrium, find K_c.',
      steps: ['K_c = [NH₃]² / ([N₂][H₂]³)', 'K_c = (0.50)² / (0.50 × 1.0³)'],
      result: 'K_c = 0.50',
    },
    commonMistakes: [
      'Including pure solids or pure liquid solvents (like H₂O(l)) in the K_c expression.',
      'Assuming changing concentration changes the value of K_c (only temperature changes K_c).',
    ],
    relatedFormulaIds: ['gibbs-free-energy', 'henderson-hasselbalch'],
  },
  {
    id: 'ideal-gas-law',
    categoryId: 'thermodynamics',
    name: 'Ideal Gas Law',
    expression: 'PV = nRT',
    symbols: [
      { symbol: 'P', meaning: 'Absolute pressure of the gas' },
      { symbol: 'V', meaning: 'Volume of the container' },
      { symbol: 'n', meaning: 'Amount of gas in moles' },
      { symbol: 'R', meaning: 'Ideal gas constant (8.31446 J·mol⁻¹·K⁻¹ or 0.082057 L·atm·mol⁻¹·K⁻¹)' },
      { symbol: 'T', meaning: 'Absolute temperature in Kelvin' },
    ],
    units: 'SI: P (Pa), V (m³), n (mol), T (K); Lab: P (atm), V (L)',
    explanation:
      'Relates the four macroscopic state variables of an ideal gas—pressure, volume, moles, and absolute temperature—into a single equation of state.',
    conditions: 'Valid for ideal gases at low pressure and high temperature where intermolecular forces and molecular volume are negligible.',
    derivation:
      'Combines Boyle’s Law (V ∝ 1/P), Charles’s Law (V ∝ T), and Avogadro’s Law (V ∝ n).',
    workedExample: {
      problem: 'What volume does 2.00 mol of an ideal gas occupy at 1.00 atm and 298 K?',
      steps: [
        'V = nRT / P',
        'V = (2.00 mol × 0.08206 L·atm·mol⁻¹·K⁻¹ × 298 K) / 1.00 atm',
      ],
      result: 'V = 48.9 L',
    },
    commonMistakes: [
      'Using Celsius (°C) instead of Kelvin (K = °C + 273.15).',
      'Using R = 8.314 with pressure in atm and volume in liters.',
    ],
    relatedFormulaIds: ['gibbs-free-energy', 'molar-mass-moles'],
  },
  {
    id: 'gibbs-free-energy',
    categoryId: 'thermodynamics',
    name: 'Gibbs Free Energy Change',
    expression: 'ΔG = ΔH − TΔS',
    symbols: [
      { symbol: 'ΔG', meaning: 'Gibbs free energy change' },
      { symbol: 'ΔH', meaning: 'Enthalpy change' },
      { symbol: 'T', meaning: 'Absolute temperature in Kelvin' },
      { symbol: 'ΔS', meaning: 'Entropy change' },
    ],
    units: 'ΔG, ΔH in kJ·mol⁻¹; T in K; ΔS in J·mol⁻¹·K⁻¹ (convert ΔS to kJ before subtracting)',
    explanation:
      'Balances enthalpic heat exchange (ΔH) against entropic dispersal (TΔS) to determine whether a chemical process is thermodynamically spontaneous.',
    conditions: 'Constant temperature and pressure. ΔG < 0 indicates a thermodynamically spontaneous process.',
    derivation:
      'Follows from G = H − TS differentiated at constant temperature: ΔG = ΔH − TΔS.',
    workedExample: {
      problem: 'At 298 K, a reaction has ΔH = −40.0 kJ·mol⁻¹ and ΔS = −100 J·mol⁻¹·K⁻¹. Calculate ΔG.',
      steps: [
        'Convert ΔS = −0.100 kJ·mol⁻¹·K⁻¹',
        'ΔG = −40.0 − (298 × −0.100)',
      ],
      result: 'ΔG = −10.2 kJ·mol⁻¹ (spontaneous at 298 K)',
    },
    commonMistakes: [
      'Subtracting ΔS in J·mol⁻¹·K⁻¹ directly from ΔH in kJ·mol⁻¹ without dividing ΔS by 1000.',
    ],
    relatedFormulaIds: ['equilibrium-constant-kc', 'nernst-equation'],
  },
  {
    id: 'first-order-kinetics',
    categoryId: 'chemical-kinetics',
    name: 'First-Order Integrated Rate Law',
    expression: 'ln[A]ₜ = ln[A]₀ − kt',
    symbols: [
      { symbol: '[A]ₜ', meaning: 'Concentration of reactant A at time t' },
      { symbol: '[A]₀', meaning: 'Initial concentration of reactant A at t = 0' },
      { symbol: 'k', meaning: 'First-order rate constant' },
      { symbol: 't', meaning: 'Elapsed reaction time' },
    ],
    units: 'k in s⁻¹ (or min⁻¹), t in s (or min); t₁/₂ = ln(2) / k',
    explanation:
      'Predicts the exponential decay of reactant concentration over time for a reaction whose rate is directly proportional to one reactant concentration.',
    conditions: 'Valid strictly for reactions whose rate depends linearly on a single reactant: Rate = k[A].',
    derivation:
      'Integrating −d[A]/dt = k[A] from [A]₀ at t = 0 to [A]ₜ at time t yields ln([A]ₜ/[A]₀) = −kt.',
    workedExample: {
      problem: 'A first-order reaction has k = 0.020 s⁻¹. If [A]₀ = 1.00 M, find [A]ₜ after 35 s.',
      steps: [
        'ln[A]ₜ = ln(1.00) − (0.020 s⁻¹ × 35 s) = −0.70',
        '[A]ₜ = e^(−0.70)',
      ],
      result: '[A]ₜ = 0.497 M',
    },
    commonMistakes: [
      'Using log₁₀ instead of the natural logarithm (ln).',
      'Assuming half-life depends on [A]₀ (for first-order reactions, t₁/₂ is independent of [A]₀).',
    ],
    relatedFormulaIds: ['equilibrium-constant-kc'],
  },
  {
    id: 'molarity-formula',
    categoryId: 'solutions',
    name: 'Molarity (Molar Concentration)',
    expression: 'M = n / V_solution',
    symbols: [
      { symbol: 'M', meaning: 'Molarity (amount concentration)' },
      { symbol: 'n', meaning: 'Moles of solute dissolved' },
      { symbol: 'V_solution', meaning: 'Total volume of the solution in liters' },
    ],
    units: 'mol·L⁻¹ (abbreviated M)',
    explanation:
      'Expresses solution concentration as the number of moles of dissolved solute per liter of total homogeneous solution.',
    conditions: 'Temperature-dependent because solution volume expands or contracts slightly with temperature.',
    derivation: 'Definitional ratio of solute moles per liter of final solution.',
    workedExample: {
      problem: 'What is the molarity of a solution containing 0.40 mol of NaCl in 250 mL of solution?',
      steps: ['V_solution = 0.250 L', 'M = 0.40 mol / 0.250 L'],
      result: 'M = 1.6 M',
    },
    commonMistakes: [
      'Dividing by the volume of solvent added instead of the final volume of the solution.',
      'Forgetting to convert mL to L.',
    ],
    relatedFormulaIds: ['dilution-formula', 'molar-mass-moles'],
  },
  {
    id: 'dilution-formula',
    categoryId: 'solutions',
    name: 'Dilution Equation',
    expression: 'M₁V₁ = M₂V₂',
    symbols: [
      { symbol: 'M₁, V₁', meaning: 'Molarity and volume of the concentrated stock solution' },
      { symbol: 'M₂, V₂', meaning: 'Molarity and final volume of the diluted solution' },
    ],
    units: 'Any consistent concentration and volume units on both sides (e.g. M and mL)',
    explanation:
      'Calculates how to prepare a lower-concentration solution from a concentrated stock solution by adding solvent while keeping solute moles constant.',
    conditions: 'Applies only when adding pure solvent without chemical reaction, conserving solute moles (n₁ = n₂).',
    derivation:
      'Since moles of solute remain unchanged on dilution, n₁ = M₁V₁ equals n₂ = M₂V₂.',
    workedExample: {
      problem: 'What volume of 6.0 M HCl stock is needed to prepare 500 mL of 0.30 M HCl?',
      steps: ['V₁ = (M₂V₂) / M₁', 'V₁ = (0.30 M × 500 mL) / 6.0 M'],
      result: 'V₁ = 25 mL (always add acid slowly to water)',
    },
    commonMistakes: [
      'Treating V₂ as the volume of water to add rather than the total final solution volume.',
    ],
    relatedFormulaIds: ['molarity-formula'],
  },
  {
    id: 'nernst-equation',
    categoryId: 'electrochemistry',
    name: 'Nernst Equation',
    expression: 'E = E° − (RT / nF) ln Q',
    symbols: [
      { symbol: 'E', meaning: 'Cell potential under non-standard conditions' },
      { symbol: 'E°', meaning: 'Standard cell potential' },
      { symbol: 'R', meaning: 'Ideal gas constant (8.3145 J·mol⁻¹·K⁻¹)' },
      { symbol: 'T', meaning: 'Absolute temperature in Kelvin' },
      { symbol: 'n', meaning: 'Moles of electrons transferred in the balanced redox equation' },
      { symbol: 'F', meaning: 'Faraday constant (96,485 C·mol⁻¹)' },
      { symbol: 'Q', meaning: 'Reaction quotient' },
    ],
    units: 'E, E° in Volts (V); at 298.15 K, RT/F ≈ 0.02569 V (or 0.05916 V with log₁₀)',
    explanation:
      'Adjusts the standard electrochemical cell potential E° for non-standard concentrations, pressures, and temperatures via the reaction quotient Q.',
    conditions: 'Reversible electrochemical cells; assumes activities are approximated by concentrations/pressures.',
    derivation:
      'Obtained by substituting ΔG = −nFE and ΔG° = −nFE° into ΔG = ΔG° + RT ln Q.',
    workedExample: {
      problem: 'For a cell with E° = 1.10 V, n = 2, T = 298 K, and Q = 0.010, calculate E.',
      steps: [
        'E = 1.10 − (0.05916 / 2) log₁₀(0.010)',
        'E = 1.10 − 0.02958 × (−2)',
      ],
      result: 'E = 1.16 V',
    },
    commonMistakes: [
      'Using log₁₀ with RT/nF instead of 2.303 RT/nF (0.05916 V at 298 K).',
      'Misidentifying n from unbalanced half-reactions.',
    ],
    relatedFormulaIds: ['gibbs-free-energy', 'equilibrium-constant-kc'],
  },
  {
    id: 'henderson-hasselbalch',
    categoryId: 'acids-and-bases',
    name: 'Henderson–Hasselbalch Equation',
    expression: 'pH = pKₐ + log₁₀([A⁻] / [HA])',
    symbols: [
      { symbol: 'pH', meaning: 'Negative base-10 logarithm of hydronium ion activity' },
      { symbol: 'pKₐ', meaning: '−log₁₀(Kₐ) of the weak acid HA' },
      { symbol: '[A⁻]', meaning: 'Equilibrium molar concentration of conjugate base' },
      { symbol: '[HA]', meaning: 'Equilibrium molar concentration of weak acid' },
    ],
    units: 'Dimensionless (pH, pKₐ); concentrations in mol·L⁻¹',
    explanation:
      'Relates the pH of a weak acid/conjugate base buffer to its pKₐ and the logarithmic ratio of conjugate base to acid concentrations.',
    conditions: 'Valid for buffer solutions where initial concentrations are used as approximations and [HA], [A⁻] ≫ [H₃O⁺], [OH⁻] (typically within pKₐ ± 1).',
    derivation:
      'Taking −log₁₀ of Kₐ = [H₃O⁺][A⁻]/[HA] and rearranging gives pH = pKₐ + log₁₀([A⁻]/[HA]).',
    workedExample: {
      problem: 'Calculate the pH of a buffer with 0.20 M CH₃COOH (pKₐ = 4.76) and 0.40 M CH₃COO⁻.',
      steps: ['pH = 4.76 + log₁₀(0.40 / 0.20)', 'pH = 4.76 + 0.30'],
      result: 'pH = 5.06',
    },
    commonMistakes: [
      'Inverting the ratio as [HA]/[A⁻] inside the logarithm.',
      'Applying the approximation to very dilute or strong-acid solutions.',
    ],
    relatedFormulaIds: ['equilibrium-constant-kc', 'molarity-formula'],
  },
  {
    id: 'degree-of-unsaturation',
    categoryId: 'organic-chemistry',
    name: 'Index of Hydrogen Deficiency (IHD)',
    expression: 'IHD = (2C + 2 + N − X − H) / 2',
    symbols: [
      { symbol: 'IHD', meaning: 'Combined number of rings and π bonds in a neutral organic molecule' },
      { symbol: 'C', meaning: 'Number of carbon atoms' },
      { symbol: 'N', meaning: 'Number of nitrogen atoms' },
      { symbol: 'X', meaning: 'Number of halogen atoms (F, Cl, Br, I)' },
      { symbol: 'H', meaning: 'Number of hydrogen atoms' },
    ],
    units: 'Dimensionless non-negative integer for neutral closed-shell molecules',
    explanation:
      'Counts the total number of rings plus π bonds in a molecular formula by measuring how many H₂ equivalents are missing relative to a saturated alkane.',
    conditions: 'Oxygen and sulfur atoms are divalent and do not affect the formula; applies to neutral organic formulas.',
    derivation:
      'Compares the hydrogen count of a molecule to a saturated acyclic alkane CₙH₂ₙ₊₂.',
    workedExample: {
      problem: 'Determine the IHD of benzene (C₆H₆).',
      steps: ['IHD = (2(6) + 2 + 0 − 0 − 6) / 2', 'IHD = 8 / 2'],
      result: 'IHD = 4 (1 ring + 3 π bonds)',
    },
    commonMistakes: [
      'Adding or subtracting oxygen atoms in the numerator (oxygen is omitted).',
      'Adding instead of subtracting halogen atoms X.',
    ],
    relatedFormulaIds: ['formal-charge'],
  },
];

const FORMULA_ENRICHMENTS: Record<
  string,
  Pick<ChemistryFormula, 'variables' | 'linkedCalculatorRoute' | 'examTip' | 'sympyExpr'>
> = {
  'density-formula': {
    variables: [
      { symbol: 'rho', name: 'Density', siUnit: 'kg/m³', commonNote: 'Often g/mL in lab' },
      { symbol: 'm', name: 'Mass', siUnit: 'kg', commonNote: 'Convert g to kg for SI' },
      { symbol: 'V', name: 'Volume', siUnit: 'm³', commonNote: '1 mL = 1 cm³' },
    ],
    examTip: 'Always match mass and volume units (g with mL, or kg with m³).',
    sympyExpr: 'rho*V - m',
  },
  'molar-mass-moles': {
    variables: [
      { symbol: 'n', name: 'Amount of substance', siUnit: 'mol' },
      { symbol: 'm', name: 'Sample mass', siUnit: 'g' },
      { symbol: 'M', name: 'Molar mass', siUnit: 'g/mol' },
    ],
    linkedCalculatorRoute: '/toolkit/mole-calculator',
    examTip: 'Never confuse molar mass (g/mol) with atomic number.',
    sympyExpr: 'n*M - m',
  },
  'avogadro-particles': {
    variables: [
      { symbol: 'N', name: 'Number of particles', siUnit: 'dimensionless' },
      { symbol: 'n', name: 'Moles', siUnit: 'mol' },
      { symbol: 'N_A', name: 'Avogadro constant', siUnit: 'mol⁻¹', commonNote: '6.022×10²³' },
    ],
    linkedCalculatorRoute: '/toolkit/particles-calculator',
    examTip: 'Multiply by atomicity if asked for atoms inside molecules (e.g., 3 atoms in H₂O).',
    sympyExpr: 'N - n*N_A',
  },
  'planck-einstein': {
    variables: [
      { symbol: 'E', name: 'Photon energy', siUnit: 'J' },
      { symbol: 'h', name: 'Planck constant', siUnit: 'J·s', commonNote: '6.626×10⁻³⁴' },
      { symbol: 'nu', name: 'Frequency', siUnit: 'Hz (s⁻¹)' },
    ],
    examTip: 'Convert wavelength from nm to m (×10⁻⁹) before using E = hc/λ.',
    sympyExpr: 'E - h*nu',
  },
  'de-broglie-wavelength': {
    variables: [
      { symbol: 'lambda', name: 'de Broglie wavelength', siUnit: 'm' },
      { symbol: 'h', name: 'Planck constant', siUnit: 'J·s' },
      { symbol: 'm', name: 'Particle mass', siUnit: 'kg' },
      { symbol: 'v', name: 'Velocity', siUnit: 'm/s' },
    ],
    examTip: 'Use mass in kg (electron mass = 9.109×10⁻³¹ kg), not grams.',
    sympyExpr: 'lambda*m*v - h',
  },
  'formal-charge': {
    variables: [
      { symbol: 'FC', name: 'Formal charge', siUnit: 'elementary charge' },
      { symbol: 'V', name: 'Valence electrons', siUnit: 'count' },
      { symbol: 'N', name: 'Non-bonding electrons', siUnit: 'count' },
      { symbol: 'B', name: 'Bonding electrons', siUnit: 'count' },
    ],
    examTip: 'The sum of formal charges across all atoms must equal the net ion/molecule charge.',
    sympyExpr: 'FC - (V - N - B/2)',
  },
  'bond-order': {
    variables: [
      { symbol: 'BO', name: 'Bond order', siUnit: 'dimensionless' },
      { symbol: 'N_b', name: 'Bonding MO electrons', siUnit: 'count' },
      { symbol: 'N_a', name: 'Antibonding MO electrons', siUnit: 'count' },
    ],
    examTip: 'BO = 0 means the diatomic species is unstable (e.g., He₂).',
    sympyExpr: '2*BO - (N_b - N_a)',
  },
  'equilibrium-constant-kc': {
    variables: [
      { symbol: 'K_c', name: 'Equilibrium constant', siUnit: 'dimensionless' },
      { symbol: 'C', name: 'Product [C]', siUnit: 'M' },
      { symbol: 'A', name: 'Reactant [A]', siUnit: 'M' },
    ],
    examTip: 'Omit pure solids and pure liquids from the Kc expression.',
  },
  'ideal-gas-law': {
    variables: [
      { symbol: 'P', name: 'Pressure', siUnit: 'Pa (or atm)', commonNote: 'Match R unit' },
      { symbol: 'V', name: 'Volume', siUnit: 'm³ (or L)' },
      { symbol: 'n', name: 'Moles of gas', siUnit: 'mol' },
      { symbol: 'R', name: 'Gas constant', siUnit: '8.314 J/(mol·K)', commonNote: '0.08206 L·atm/(mol·K)' },
      { symbol: 'T', name: 'Absolute temperature', siUnit: 'K', commonNote: '°C + 273.15' },
    ],
    linkedCalculatorRoute: '/toolkit/ideal-gas',
    examTip: 'Always convert temperature to Kelvin (T(K) = °C + 273.15).',
    sympyExpr: 'P*V - n*R*T',
  },
  'gibbs-free-energy': {
    variables: [
      { symbol: 'dG', name: 'Gibbs free energy change', siUnit: 'J/mol (or kJ/mol)' },
      { symbol: 'dH', name: 'Enthalpy change', siUnit: 'J/mol (or kJ/mol)' },
      { symbol: 'T', name: 'Temperature', siUnit: 'K' },
      { symbol: 'dS', name: 'Entropy change', siUnit: 'J/(mol·K)', commonNote: 'Convert to kJ if ΔH is in kJ' },
    ],
    linkedCalculatorRoute: '/toolkit/gibbs-free-energy',
    examTip: 'ΔH is usually in kJ/mol while ΔS is in J/(mol·K)—divide TΔS by 1000!',
    sympyExpr: 'dG - (dH - T*dS)',
  },
  'first-order-kinetics': {
    variables: [
      { symbol: 'k', name: 'Rate constant', siUnit: 's⁻¹' },
      { symbol: 't', name: 'Time elapsed', siUnit: 's' },
      { symbol: 'A_0', name: 'Initial concentration', siUnit: 'M' },
      { symbol: 'A_t', name: 'Concentration at time t', siUnit: 'M' },
    ],
    linkedCalculatorRoute: '/toolkit/first-order-kinetics',
    examTip: 'Half-life t₁/₂ = 0.693/k is independent of initial concentration [A]₀.',
    sympyExpr: 'k*t - log(A_0/A_t)',
  },
  'molarity-formula': {
    variables: [
      { symbol: 'M', name: 'Molarity', siUnit: 'mol/L' },
      { symbol: 'n', name: 'Moles of solute', siUnit: 'mol' },
      { symbol: 'V', name: 'Solution volume', siUnit: 'L', commonNote: 'Divide mL by 1000' },
    ],
    linkedCalculatorRoute: '/toolkit/molarity',
    examTip: 'V is total solution volume in Liters, not solvent volume.',
    sympyExpr: 'M*V - n',
  },
  'dilution-formula': {
    variables: [
      { symbol: 'M_1', name: 'Initial molarity', siUnit: 'M' },
      { symbol: 'V_1', name: 'Initial volume', siUnit: 'L (or mL)' },
      { symbol: 'M_2', name: 'Final molarity', siUnit: 'M' },
      { symbol: 'V_2', name: 'Final volume', siUnit: 'L (or mL)' },
    ],
    linkedCalculatorRoute: '/toolkit/dilution',
    examTip: 'V₁ and V₂ can be in mL as long as both use the same unit.',
    sympyExpr: 'M_1*V_1 - M_2*V_2',
  },
  'nernst-equation': {
    variables: [
      { symbol: 'E', name: 'Cell potential', siUnit: 'V' },
      { symbol: 'E_0', name: 'Standard cell potential', siUnit: 'V' },
      { symbol: 'n', name: 'Electrons transferred', siUnit: 'mol e⁻' },
      { symbol: 'Q', name: 'Reaction quotient', siUnit: 'dimensionless' },
    ],
    linkedCalculatorRoute: '/toolkit/nernst-equation',
    examTip: 'At 25 °C (298.15 K), RT/F·ln(10) simplifies to 0.0592 V.',
    sympyExpr: 'E - (E_0 - (0.0592/n)*log(Q, 10))',
  },
  'henderson-hasselbalch': {
    variables: [
      { symbol: 'pH', name: 'Solution pH', siUnit: 'pH units' },
      { symbol: 'pKa', name: 'Acid dissociation pKa', siUnit: 'dimensionless' },
      { symbol: 'A', name: 'Conjugate base [A⁻]', siUnit: 'M' },
      { symbol: 'HA', name: 'Weak acid [HA]', siUnit: 'M' },
    ],
    linkedCalculatorRoute: '/toolkit/ph-calculator',
    examTip: 'At half-equivalence ([A⁻] = [HA]), pH equals pKa directly.',
    sympyExpr: 'pH - (pKa + log(A/HA, 10))',
  },
  'degree-of-unsaturation': {
    variables: [
      { symbol: 'IHD', name: 'Unsaturation index', siUnit: 'rings + π bonds' },
      { symbol: 'C', name: 'Carbon count', siUnit: 'atoms' },
      { symbol: 'N', name: 'Nitrogen count', siUnit: 'atoms' },
      { symbol: 'X', name: 'Halogen count', siUnit: 'atoms' },
      { symbol: 'H', name: 'Hydrogen count', siUnit: 'atoms' },
    ],
    examTip: 'Oxygen and sulfur atoms are ignored in the IHD formula.',
    sympyExpr: '2*IHD - (2*C + 2 + N - X - H)',
  },
};

for (const f of FORMULAS) {
  const extra = FORMULA_ENRICHMENTS[f.id];
  if (extra) {
    Object.assign(f, extra);
  }
}

export const FUNDAMENTAL_CONSTANTS: FundamentalConstant[] = [
  {
    symbol: 'R',
    name: 'Ideal Gas Constant (SI)',
    value: '8.31446 J·mol⁻¹·K⁻¹',
    unit: 'J/(mol·K)',
    copyValue: '8.31446',
    note: 'Also 0.082057 L·atm·mol⁻¹·K⁻¹',
  },
  {
    symbol: 'Nₐ',
    name: 'Avogadro Constant',
    value: '6.02214 × 10²³ mol⁻¹',
    unit: 'mol⁻¹',
    copyValue: '6.02214e23',
    note: 'Exact SI definition: 6.02214076 × 10²³',
  },
  {
    symbol: 'F',
    name: 'Faraday Constant',
    value: '96,485 C·mol⁻¹',
    unit: 'C/mol',
    copyValue: '96485',
    note: 'Charge of 1 mole of electrons (Nₐ · e)',
  },
  {
    symbol: 'h',
    name: 'Planck Constant',
    value: '6.62607 × 10⁻³⁴ J·s',
    unit: 'J·s',
    copyValue: '6.62607e-34',
    note: 'Links photon energy to frequency (E = hν)',
  },
  {
    symbol: 'c',
    name: 'Speed of Light in Vacuum',
    value: '2.99792 × 10⁸ m·s⁻¹',
    unit: 'm/s',
    copyValue: '2.99792e8',
    note: 'Exact SI value: 299,792,458 m/s',
  },
  {
    symbol: 'Kw',
    name: 'Water Autoionization (25 °C)',
    value: '1.00 × 10⁻¹⁴',
    unit: 'M²',
    copyValue: '1.0e-14',
    note: 'pKw = 14.00 at 298.15 K',
  },
];

export const COMMON_POLYATOMIC_IONS: PolyatomicIon[] = [
  { formula: 'NH₄⁺', name: 'Ammonium', charge: '+1', exampleCompound: 'NH₄Cl' },
  { formula: 'OH⁻', name: 'Hydroxide', charge: '−1', exampleCompound: 'NaOH' },
  { formula: 'NO₃⁻', name: 'Nitrate', charge: '−1', exampleCompound: 'KNO₃' },
  { formula: 'CH₃COO⁻', name: 'Acetate', charge: '−1', exampleCompound: 'CH₃COONa' },
  { formula: 'HCO₃⁻', name: 'Bicarbonate', charge: '−1', exampleCompound: 'NaHCO₃' },
  { formula: 'MnO₄⁻', name: 'Permanganate', charge: '−1', exampleCompound: 'KMnO₄' },
  { formula: 'SO₄²⁻', name: 'Sulfate', charge: '−2', exampleCompound: 'H₂SO₄' },
  { formula: 'CO₃²⁻', name: 'Carbonate', charge: '−2', exampleCompound: 'CaCO₃' },
  { formula: 'Cr₂O₇²⁻', name: 'Dichromate', charge: '−2', exampleCompound: 'K₂Cr₂O₇' },
  { formula: 'PO₄³⁻', name: 'Phosphate', charge: '−3', exampleCompound: 'Na₃PO₄' },
];
