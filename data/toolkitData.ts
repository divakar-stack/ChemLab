export type ToolkitCategoryId =
  | 'basic-chemistry'
  | 'mole-concept'
  | 'solutions'
  | 'acids-bases'
  | 'chemical-equilibrium'
  | 'thermodynamics'
  | 'chemical-kinetics'
  | 'electrochemistry'
  | 'stoichiometry'
  | 'gas-laws'
  | 'analytical-chemistry';

export interface ToolkitCategory {
  id: ToolkitCategoryId;
  title: string;
  accent: string;
}

export interface CalcFieldDef {
  key: string;
  label: string;
  placeholder: string;
  keyboardType?: 'default' | 'numeric' | 'numbers-and-punctuation';
  units?: string[];
  defaultUnit?: string;
}

export interface CalculatorDefinition {
  id: string;
  categoryId: ToolkitCategoryId;
  secondaryCategoryIds?: ToolkitCategoryId[];
  title: string;
  shortExplanation: string;
  formula: string;
  fields: CalcFieldDef[];
  exampleInputs: Record<string, string>;
  exampleUnits?: Record<string, string>;
  commonMistakes: string[];
  limitations: string[];
  frequentlyUsed?: boolean;
}

export const TOOLKIT_CATEGORIES: ToolkitCategory[] = [
  { id: 'basic-chemistry', title: 'Basic Chemistry', accent: '#22D3EE' },
  { id: 'mole-concept', title: 'Mole Concept', accent: '#38BDF8' },
  { id: 'solutions', title: 'Solutions', accent: '#60A5FA' },
  { id: 'acids-bases', title: 'Acids and Bases', accent: '#34D399' },
  { id: 'chemical-equilibrium', title: 'Chemical Equilibrium', accent: '#2DD4BF' },
  { id: 'thermodynamics', title: 'Thermodynamics', accent: '#FB7185' },
  { id: 'chemical-kinetics', title: 'Chemical Kinetics', accent: '#FBBF24' },
  { id: 'electrochemistry', title: 'Electrochemistry', accent: '#F59E0B' },
  { id: 'stoichiometry', title: 'Stoichiometry', accent: '#A78BFA' },
  { id: 'gas-laws', title: 'Gas Laws', accent: '#818CF8' },
  { id: 'analytical-chemistry', title: 'Analytical Chemistry', accent: '#EC4899' },
];

export const CALCULATORS: CalculatorDefinition[] = [
  {
    id: 'molar-mass',
    categoryId: 'basic-chemistry',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Molar Mass Calculator',
    shortExplanation: 'Computes the molar mass of any chemical formula from IUPAC standard atomic weights.',
    formula: 'M = Σ (nᵢ × Aᵢ)',
    fields: [{ key: 'formula', label: 'Chemical Formula', placeholder: 'e.g. H2SO4 or Ca(OH)2' }],
    exampleInputs: { formula: 'H2SO4' },
    commonMistakes: ['Using lowercase for element symbols (e.g. "co" instead of "Co" or "CO").', 'Forgetting parentheses multipliers like Ca(OH)2.'],
    limitations: ['Uses natural-abundance standard atomic weights; isotopically enriched samples differ.'],
    frequentlyUsed: true,
  },
  {
    id: 'equation-balancer',
    categoryId: 'basic-chemistry',
    secondaryCategoryIds: ['stoichiometry'],
    title: 'Chemical Equation Balancer',
    shortExplanation: 'Balances chemical equations deterministically via exact rational linear algebra.',
    formula: 'Σ(reactant atoms) = Σ(product atoms)',
    fields: [{ key: 'equation', label: 'Unbalanced Equation', placeholder: 'e.g. Fe + O2 -> Fe2O3' }],
    exampleInputs: { equation: 'Fe + O2 -> Fe2O3' },
    commonMistakes: ['Changing chemical subscripts instead of stoichiometric coefficients.', 'Omitting an element on one side of the arrow.'],
    limitations: ['Balances mass conservation only; does not verify thermodynamic feasibility.'],
    frequentlyUsed: true,
  },
  {
    id: 'percent-composition',
    categoryId: 'basic-chemistry',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Percentage Composition Calculator',
    shortExplanation: 'Calculates the mass percentage of each element in a pure chemical compound.',
    formula: '%E = (n × A_E / M_total) × 100%',
    fields: [{ key: 'formula', label: 'Chemical Formula', placeholder: 'e.g. C2H5OH' }],
    exampleInputs: { formula: 'H2O' },
    commonMistakes: ['Dividing by atomic number instead of atomic mass.', 'Forgetting that percentages should sum to 100%.'],
    limitations: ['Applies to pure stoichiometric compounds.'],
  },
  {
    id: 'mole-calculator',
    categoryId: 'mole-concept',
    title: 'Mole Calculator',
    shortExplanation: 'Converts sample mass (g, mg, kg) into chemical amount in moles.',
    formula: 'n = m / M',
    fields: [
      { key: 'formula', label: 'Chemical Formula', placeholder: 'e.g. NaCl' },
      { key: 'mass', label: 'Sample Mass', placeholder: 'e.g. 58.44', keyboardType: 'numbers-and-punctuation', units: ['g', 'mg', 'kg'], defaultUnit: 'g' },
    ],
    exampleInputs: { formula: 'H2O', mass: '36.03' },
    exampleUnits: { mass: 'g' },
    commonMistakes: ['Forgetting to convert mg or kg to grams before dividing by g/mol.'],
    limitations: ['Assumes a pure, dry sample of the given formula.'],
    frequentlyUsed: true,
  },
  {
    id: 'particles-calculator',
    categoryId: 'mole-concept',
    title: 'Number of Particles Calculator',
    shortExplanation: 'Converts moles of substance into exact count of atoms, molecules, or formula units.',
    formula: 'N = n × Nₐ',
    fields: [{ key: 'moles', label: 'Amount (mol)', placeholder: 'e.g. 0.50', keyboardType: 'numbers-and-punctuation' }],
    exampleInputs: { moles: '0.50' },
    commonMistakes: ['Confusing number of molecules with total number of individual atoms.'],
    limitations: ['Uses exact 2019 SI Avogadro constant (6.02214076 × 10²³ mol⁻¹).'],
  },
  {
    id: 'empirical-formula',
    categoryId: 'mole-concept',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Empirical Formula Calculator',
    shortExplanation: 'Determines the simplest whole-number atomic ratio from elemental mass or % data.',
    formula: 'nᵢ = mᵢ / Aᵢ → divide by min(nᵢ)',
    fields: [
      { key: 'el1', label: 'Element 1 Symbol', placeholder: 'C' },
      { key: 'pct1', label: 'Element 1 Mass or %', placeholder: '40.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'el2', label: 'Element 2 Symbol', placeholder: 'H' },
      { key: 'pct2', label: 'Element 2 Mass or %', placeholder: '6.7', keyboardType: 'numbers-and-punctuation' },
      { key: 'el3', label: 'Element 3 Symbol (optional)', placeholder: 'O' },
      { key: 'pct3', label: 'Element 3 Mass or %', placeholder: '53.3', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { el1: 'C', pct1: '40.0', el2: 'H', pct2: '6.7', el3: 'O', pct3: '53.3' },
    commonMistakes: ['Using mass percentages directly as mole ratios without dividing by atomic mass.'],
    limitations: ['Supports up to 3 elements in this interface; tolerance ±0.08 on mole ratios.'],
  },
  {
    id: 'molecular-formula',
    categoryId: 'mole-concept',
    title: 'Molecular Formula Calculator',
    shortExplanation: 'Scales an empirical formula using experimental molar mass to find the molecular formula.',
    formula: 'n = round(M_exp / M_emp)',
    fields: [
      { key: 'empirical', label: 'Empirical Formula', placeholder: 'e.g. CH2O' },
      { key: 'molarMass', label: 'Experimental Molar Mass (g/mol)', placeholder: 'e.g. 180.16', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { empirical: 'CH2O', molarMass: '180.16' },
    commonMistakes: ['Dividing M_emp by M_exp instead of M_exp / M_emp.'],
    limitations: ['Requires an accurate experimental molar mass (e.g., from mass spectrometry).'],
  },
  {
    id: 'molarity',
    categoryId: 'solutions',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Molarity Calculator',
    shortExplanation: 'Computes molar concentration (mol/L) from solute moles and total solution volume.',
    formula: 'M = n / V_solution',
    fields: [
      { key: 'moles', label: 'Solute Moles (mol)', placeholder: 'e.g. 0.50', keyboardType: 'numbers-and-punctuation' },
      { key: 'volume', label: 'Total Solution Volume', placeholder: 'e.g. 250', keyboardType: 'numbers-and-punctuation', units: ['L', 'mL'], defaultUnit: 'mL' },
    ],
    exampleInputs: { moles: '0.50', volume: '250' },
    exampleUnits: { volume: 'mL' },
    commonMistakes: ['Dividing by mL instead of converting to liters.', 'Using solvent volume instead of total final solution volume.'],
    limitations: ['Molarity varies slightly with temperature due to thermal volume expansion.'],
    frequentlyUsed: true,
  },
  {
    id: 'molality',
    categoryId: 'solutions',
    title: 'Molality Calculator',
    shortExplanation: 'Computes temperature-independent molal concentration (mol solute per kg solvent).',
    formula: 'b = n_solute / m_solvent(kg)',
    fields: [
      { key: 'moles', label: 'Solute Moles (mol)', placeholder: 'e.g. 1.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'solventMass', label: 'Solvent Mass', placeholder: 'e.g. 500', keyboardType: 'numbers-and-punctuation', units: ['kg', 'g'], defaultUnit: 'g' },
    ],
    exampleInputs: { moles: '1.0', solventMass: '500' },
    exampleUnits: { solventMass: 'g' },
    commonMistakes: ['Using total solution mass instead of pure solvent mass in kg.'],
    limitations: ['Requires pure solvent mass rather than solution volume.'],
  },
  {
    id: 'normality',
    categoryId: 'solutions',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Normality Calculator',
    shortExplanation: 'Calculates equivalent concentration (N = M × n_eq) for acid-base or redox titrations.',
    formula: 'N = M × n_eq',
    fields: [
      { key: 'molarity', label: 'Molarity (M)', placeholder: 'e.g. 0.50', keyboardType: 'numbers-and-punctuation' },
      { key: 'eqFactor', label: 'Equivalence Factor (n_eq)', placeholder: 'e.g. 2', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { molarity: '0.50', eqFactor: '2' },
    commonMistakes: ['Assuming n_eq is fixed for a compound regardless of the reaction occurring.'],
    limitations: ['Normality is reaction-dependent; verify n_eq for the specific balanced reaction.'],
  },
  {
    id: 'dilution',
    categoryId: 'solutions',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Dilution Calculator',
    shortExplanation: 'Determines the stock volume (V₁) required to prepare a target diluted solution.',
    formula: 'M₁V₁ = M₂V₂',
    fields: [
      { key: 'm1', label: 'Stock Molarity M₁ (M)', placeholder: 'e.g. 6.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'm2', label: 'Target Molarity M₂ (M)', placeholder: 'e.g. 0.30', keyboardType: 'numbers-and-punctuation' },
      { key: 'v2', label: 'Final Volume V₂', placeholder: 'e.g. 500', keyboardType: 'numbers-and-punctuation', units: ['mL', 'L'], defaultUnit: 'mL' },
    ],
    exampleInputs: { m1: '6.0', m2: '0.30', v2: '500' },
    exampleUnits: { v2: 'mL' },
    commonMistakes: ['Adding V₂ of water instead of diluting V₁ up to V₂ total volume.'],
    limitations: ['Valid only for non-reacting dilutions where solute moles are conserved.'],
    frequentlyUsed: true,
  },
  {
    id: 'solution-mixing',
    categoryId: 'solutions',
    title: 'Solution Mixing Calculator',
    shortExplanation: 'Finds the resulting molarity when two solutions of the same solute are combined.',
    formula: 'M_mix = (M₁V₁ + M₂V₂) / (V₁ + V₂)',
    fields: [
      { key: 'm1', label: 'Molarity 1 (M)', placeholder: '1.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'v1', label: 'Volume 1', placeholder: '100', keyboardType: 'numbers-and-punctuation', units: ['mL', 'L'], defaultUnit: 'mL' },
      { key: 'm2', label: 'Molarity 2 (M)', placeholder: '0.50', keyboardType: 'numbers-and-punctuation' },
      { key: 'v2', label: 'Volume 2', placeholder: '200', keyboardType: 'numbers-and-punctuation', units: ['mL', 'L'], defaultUnit: 'mL' },
    ],
    exampleInputs: { m1: '1.0', v1: '100', m2: '0.50', v2: '200' },
    exampleUnits: { v1: 'mL', v2: 'mL' },
    commonMistakes: ['Taking a simple average (M₁+M₂)/2 when volumes are unequal.'],
    limitations: ['Assumes ideal volume additivity and no chemical reaction between solutions.'],
  },
  {
    id: 'ph-calculator',
    categoryId: 'acids-bases',
    secondaryCategoryIds: ['chemical-equilibrium', 'analytical-chemistry'],
    title: 'pH Calculator',
    shortExplanation: 'Calculates pH for strong acids, strong bases, or weak acid equilibrium (exact quadratic).',
    formula: 'pH = −log₁₀([H⁺])  |  x²/(C−x) = Kₐ',
    fields: [
      { key: 'concentration', label: 'Initial Concentration (M)', placeholder: 'e.g. 0.001', keyboardType: 'numbers-and-punctuation', units: ['strong-acid', 'strong-base', 'weak-acid'], defaultUnit: 'strong-acid' },
      { key: 'ka', label: 'Kₐ (for Weak Acid mode)', placeholder: 'e.g. 1.8e-5', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { concentration: '0.10', ka: '1.8e-5' },
    exampleUnits: { acidType: 'weak-acid' },
    commonMistakes: ['Applying −log₁₀(C) directly to weak acids without using Kₐ.'],
    limitations: ['Assumes 25 °C (pK_w = 14.00) and neglects water autoionization for C ≫ 10⁻⁷ M.'],
    frequentlyUsed: true,
  },
  {
    id: 'poh-calculator',
    categoryId: 'acids-bases',
    secondaryCategoryIds: ['chemical-equilibrium'],
    title: 'pOH Calculator',
    shortExplanation: 'Calculates pOH and pH for strong bases or weak base equilibrium (exact quadratic).',
    formula: 'pOH = −log₁₀([OH⁻])  |  x²/(C−x) = K_b',
    fields: [
      { key: 'concentration', label: 'Initial Concentration (M)', placeholder: 'e.g. 0.01', keyboardType: 'numbers-and-punctuation', units: ['strong-base', 'weak-base'], defaultUnit: 'strong-base' },
      { key: 'kb', label: 'K_b (for Weak Base mode)', placeholder: 'e.g. 1.8e-5', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { concentration: '0.01', kb: '1.8e-5' },
    exampleUnits: { baseType: 'strong-base' },
    commonMistakes: ['Reporting pOH as pH without subtracting from 14.00 at 25 °C.'],
    limitations: ['Assumes 25 °C and dilute aqueous conditions.'],
  },
  {
    id: 'ideal-gas',
    categoryId: 'gas-laws',
    secondaryCategoryIds: ['thermodynamics'],
    title: 'Ideal Gas Calculator',
    shortExplanation: 'Solves for gas volume (V) from pressure, moles, and temperature using PV = nRT.',
    formula: 'PV = nRT  →  V = nRT / P',
    fields: [
      { key: 'pressure', label: 'Pressure (P)', placeholder: '1.00', keyboardType: 'numbers-and-punctuation', units: ['atm', 'kPa', 'mmHg'], defaultUnit: 'atm' },
      { key: 'moles', label: 'Moles (n in mol)', placeholder: '2.00', keyboardType: 'numbers-and-punctuation' },
      { key: 'temperature', label: 'Temperature (T)', placeholder: '298.15', keyboardType: 'numbers-and-punctuation', units: ['K', '°C'], defaultUnit: 'K' },
    ],
    exampleInputs: { pressure: '1.00', moles: '1.00', temperature: '273.15' },
    exampleUnits: { pressure: 'atm', temperature: 'K' },
    commonMistakes: ['Using °C instead of Kelvin (K = °C + 273.15).', 'Mismatching R units with pressure units.'],
    limitations: ['Deviates at high pressures or very low temperatures near condensation.'],
    frequentlyUsed: true,
  },
  {
    id: 'combined-gas',
    categoryId: 'gas-laws',
    title: 'Combined Gas Law Calculator',
    shortExplanation: 'Finds final gas volume (V₂) when pressure and temperature change at constant moles.',
    formula: '(P₁V₁)/T₁ = (P₂V₂)/T₂',
    fields: [
      { key: 'p1', label: 'Initial Pressure P₁', placeholder: '1.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'v1', label: 'Initial Volume V₁', placeholder: '2.0', keyboardType: 'numbers-and-punctuation', units: ['L', 'mL'], defaultUnit: 'L' },
      { key: 't1', label: 'Initial Temp T₁ (K)', placeholder: '300', keyboardType: 'numbers-and-punctuation' },
      { key: 'p2', label: 'Final Pressure P₂', placeholder: '2.0', keyboardType: 'numbers-and-punctuation' },
      { key: 't2', label: 'Final Temp T₂ (K)', placeholder: '600', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { p1: '1.0', v1: '2.0', t1: '300', p2: '2.0', t2: '600' },
    exampleUnits: { v1: 'L' },
    commonMistakes: ['Entering Celsius temperatures instead of Kelvin.'],
    limitations: ['Requires constant moles (n) and matching pressure units for P₁ and P₂.'],
  },
  {
    id: 'stoichiometry',
    categoryId: 'stoichiometry',
    title: 'Stoichiometry Calculator',
    shortExplanation: 'Converts moles of reactant A into moles and mass of product B using mole ratios.',
    formula: 'n(B) = n(A) × (c_B / c_A)',
    fields: [
      { key: 'molesA', label: 'Moles of Reactant A (mol)', placeholder: '2.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'coeffA', label: 'Reactant A Coefficient', placeholder: '2', keyboardType: 'numbers-and-punctuation' },
      { key: 'coeffB', label: 'Product B Coefficient', placeholder: '2', keyboardType: 'numbers-and-punctuation' },
      { key: 'formulaB', label: 'Product B Formula', placeholder: 'H2O' },
    ],
    exampleInputs: { molesA: '2.0', coeffA: '2', coeffB: '2', formulaB: 'H2O' },
    commonMistakes: ['Using an unbalanced equation ratio.'],
    limitations: ['Assumes Reactant A is limiting and reaction goes to 100% completion.'],
  },
  {
    id: 'limiting-reagent',
    categoryId: 'stoichiometry',
    title: 'Limiting Reagent Calculator',
    shortExplanation: 'Identifies the limiting reactant between A and B and computes maximum product moles.',
    formula: 'ξ = min(n_A / c_A, n_B / c_B)',
    fields: [
      { key: 'molesA', label: 'Moles of A', placeholder: '3.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'coeffA', label: 'Coefficient of A', placeholder: '1', keyboardType: 'numbers-and-punctuation' },
      { key: 'molesB', label: 'Moles of B', placeholder: '4.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'coeffB', label: 'Coefficient of B', placeholder: '2', keyboardType: 'numbers-and-punctuation' },
      { key: 'coeffP', label: 'Product Coefficient', placeholder: '1', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { molesA: '3.0', coeffA: '1', molesB: '4.0', coeffB: '2', coeffP: '1' },
    commonMistakes: ['Assuming the reactant with fewer initial moles is automatically limiting without dividing by coefficients.'],
    limitations: ['Assumes irreversible complete conversion.'],
  },
  {
    id: 'theoretical-yield',
    categoryId: 'stoichiometry',
    title: 'Theoretical Yield Calculator',
    shortExplanation: 'Calculates maximum product mass (g) expected from limiting reactant moles.',
    formula: 'm_theo = n_lim × ratio × M_product',
    fields: [
      { key: 'molesLim', label: 'Limiting Reactant Moles', placeholder: '1.5', keyboardType: 'numbers-and-punctuation' },
      { key: 'ratio', label: 'Mole Ratio (prod / lim)', placeholder: '1', keyboardType: 'numbers-and-punctuation' },
      { key: 'formula', label: 'Product Formula', placeholder: 'CO2' },
    ],
    exampleInputs: { molesLim: '1.5', ratio: '1', formula: 'CO2' },
    commonMistakes: ['Using excess reactant moles instead of limiting reactant moles.'],
    limitations: ['Represents idealized 100% yield without side reactions.'],
  },
  {
    id: 'percent-yield',
    categoryId: 'stoichiometry',
    secondaryCategoryIds: ['analytical-chemistry'],
    title: 'Percentage Yield Calculator',
    shortExplanation: 'Evaluates synthesis efficiency by comparing actual isolated mass to theoretical yield.',
    formula: '%Yield = (Actual / Theoretical) × 100%',
    fields: [
      { key: 'actual', label: 'Actual Yield (g)', placeholder: '12.5', keyboardType: 'numbers-and-punctuation' },
      { key: 'theoretical', label: 'Theoretical Yield (g)', placeholder: '15.0', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { actual: '12.5', theoretical: '15.0' },
    commonMistakes: ['Inverting theoretical and actual yield in the fraction.'],
    limitations: ['Values > 100% indicate residual solvent or impurities in isolated product.'],
  },
  {
    id: 'gibbs-free-energy',
    categoryId: 'thermodynamics',
    secondaryCategoryIds: ['chemical-equilibrium'],
    title: 'Gibbs Free Energy Calculator',
    shortExplanation: 'Computes ΔG = ΔH − TΔS with automatic J → kJ conversion and spontaneity assessment.',
    formula: 'ΔG = ΔH − TΔS',
    fields: [
      { key: 'dh', label: 'ΔH (kJ/mol)', placeholder: '-40.0', keyboardType: 'numbers-and-punctuation' },
      { key: 'ds', label: 'ΔS (J/(mol·K))', placeholder: '-100', keyboardType: 'numbers-and-punctuation' },
      { key: 'temp', label: 'Temperature (T)', placeholder: '298.15', keyboardType: 'numbers-and-punctuation', units: ['K', '°C'], defaultUnit: 'K' },
    ],
    exampleInputs: { dh: '-40.0', ds: '-100', temp: '298.15' },
    exampleUnits: { temp: 'K' },
    commonMistakes: ['Forgetting to divide ΔS (J/mol·K) by 1000 before subtracting from ΔH (kJ/mol).'],
    limitations: ['Assumes constant T, P, and temperature-independent ΔH and ΔS.'],
    frequentlyUsed: true,
  },
  {
    id: 'first-order-kinetics',
    categoryId: 'chemical-kinetics',
    title: 'First-Order Reaction Rate Calculator',
    shortExplanation: 'Computes remaining reactant concentration [A]ₜ and half-life t₁/₂ for first-order decay.',
    formula: '[A]ₜ = [A]₀ e^(−kt);  t₁/₂ = ln(2)/k',
    fields: [
      { key: 'a0', label: 'Initial [A]₀ (M)', placeholder: '1.00', keyboardType: 'numbers-and-punctuation' },
      { key: 'k', label: 'Rate Constant k (s⁻¹)', placeholder: '0.020', keyboardType: 'numbers-and-punctuation' },
      { key: 't', label: 'Elapsed Time t (s)', placeholder: '35', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { a0: '1.00', k: '0.020', t: '35' },
    commonMistakes: ['Applying first-order half-life to zero- or second-order reactions.'],
    limitations: ['Valid only for first-order kinetics at constant temperature.'],
  },
  {
    id: 'nernst-equation',
    categoryId: 'electrochemistry',
    secondaryCategoryIds: ['chemical-equilibrium'],
    title: 'Nernst Equation Calculator',
    shortExplanation: 'Determines non-standard cell potential E from E°, temperature, electron count n, and Q.',
    formula: 'E = E° − (RT / nF) ln Q',
    fields: [
      { key: 'e0', label: 'Standard Potential E° (V)', placeholder: '1.10', keyboardType: 'numbers-and-punctuation' },
      { key: 'n', label: 'Electrons Transferred (n)', placeholder: '2', keyboardType: 'numbers-and-punctuation' },
      { key: 'q', label: 'Reaction Quotient (Q)', placeholder: '0.010', keyboardType: 'numbers-and-punctuation' },
      { key: 'temp', label: 'Temperature (T)', placeholder: '298.15', keyboardType: 'numbers-and-punctuation', units: ['K', '°C'], defaultUnit: 'K' },
    ],
    exampleInputs: { e0: '1.10', n: '2', q: '0.010', temp: '298.15' },
    exampleUnits: { temp: 'K' },
    commonMistakes: ['Confusing natural log (ln) with base-10 log when using RT/nF.'],
    limitations: ['Assumes reversible cell behavior and activities ≈ concentrations.'],
  },
  {
    id: 'cell-potential',
    categoryId: 'electrochemistry',
    title: 'Electrochemical Cell Potential Calculator',
    shortExplanation: 'Calculates standard cell EMF (E°_cell) and ΔG° from cathode and anode reduction potentials.',
    formula: 'E°_cell = E°_cathode − E°_anode',
    fields: [
      { key: 'cathode', label: 'Cathode E°_red (V)', placeholder: '0.34', keyboardType: 'numbers-and-punctuation' },
      { key: 'anode', label: 'Anode E°_red (V)', placeholder: '-0.76', keyboardType: 'numbers-and-punctuation' },
      { key: 'n', label: 'Electrons Transferred (n)', placeholder: '2', keyboardType: 'numbers-and-punctuation' },
    ],
    exampleInputs: { cathode: '0.34', anode: '-0.76', n: '2' },
    commonMistakes: ['Multiplying E° values by stoichiometric coefficients (E° is intensive!).'],
    limitations: ['Standard potentials apply strictly at 298.15 K, 1 M, and 1 bar.'],
  },
];

export function getCalculatorById(id: string): CalculatorDefinition | undefined {
  return CALCULATORS.find((c) => c.id === id);
}
