import {
  CHEMISTRY_DOMAINS,
  ChemistryDomain,
  DifficultyLevel,
  RichVirtualLabExperiment,
} from '../../types/virtualLab';

export const RICH_EXPERIMENTS: RichVirtualLabExperiment[] = [
  // 1. Analytical Chemistry — Beginner
  {
    id: 'acid-base-titration',
    title: 'Acid–Base Titration (HCl / CH₃COOH with NaOH)',
    domain: 'Analytical Chemistry',
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    interactiveSimulationId: 'acid-base-titration',
    learningObjectives: [
      'Measure delivered titrant volume accurately using a burette.',
      'Distinguish indicator endpoint from stoichiometric equivalence point.',
      'Interpret strong-acid vs weak-acid titration curves.',
    ],
    scientificBackground:
      'Volumetric titration determines the unknown concentration of an analyte by reacting it quantitatively with a standardized titrant.',
    theoreticalExplanation:
      'At the equivalence point, moles of added OH⁻ equal initial moles of ionizable H⁺. For HCl + NaOH, pH = 7.00 at 25 °C; for CH₃COOH + NaOH, acetate hydrolysis yields a basic equivalence point (pH ≈ 8.72).',
    chemicalEquations: [
      'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
      'CH₃COOH(aq) + NaOH(aq) → CH₃COONa(aq) + H₂O(l)',
    ],
    chemicalFormulas: ['HCl', 'NaOH', 'CH₃COOH', 'H₂O'],
    requiredApparatusIds: ['burette', 'conical-flask', 'pipette', 'beaker'],
    chemicalProperties: [
      { label: 'Analyte Volume', value: '25.0 mL (0.10 M)', status: 'simulated' },
      { label: 'Titrant Concentration', value: '0.10 M NaOH', status: 'simulated' },
      { label: 'Phenolphthalein Range', value: 'pH 8.2 – 10.0', status: 'verified' },
    ],
    overview:
      'Dispense standardized NaOH dropwise from a 50 mL burette into 25.0 mL of acid containing phenolphthalein indicator and plot pH vs. volume.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Initial Analyte',
        instruction: 'Measure 25.0 mL of 0.10 M acid into the conical flask with 2 drops of phenolphthalein.',
        observation: 'Solution is clear and colorless (acidic pH).',
        liquidLevel: 0.35,
        liquidColor: '#cbd5e1',
      },
      {
        stepNumber: 2,
        title: 'Pre-Equivalence Addition',
        instruction: 'Open the burette stopcock to add NaOH in 1.0–5.0 mL increments.',
        observation: 'Transient pink swirls fade quickly upon mixing.',
        liquidLevel: 0.55,
        liquidColor: '#cbd5e1',
      },
      {
        stepNumber: 3,
        title: 'Endpoint & Equivalence',
        instruction: 'Add 0.1 mL drops near 25.0 mL until a faint persistent pink appears.',
        observation: 'At 25.0 mL, pH jumps sharply through the phenolphthalein transition.',
        liquidLevel: 0.65,
        liquidColor: '#f9a8d4',
      },
    ],
    expectedObservations: [
      'Gradual pH rise initially, followed by a steep vertical inflection at 25.0 mL.',
      'Colorless-to-pink transition in phenolphthalein.',
    ],
    numericalReadings: [
      { label: 'Equivalence Volume', value: '25.0', unit: 'mL', note: 'Simulated 1:1 stoichiometry' },
      { label: 'Equivalence pH (HCl)', value: '7.00', unit: 'pH', note: 'Simulated at 25 °C' },
      { label: 'Equivalence pH (CH₃COOH)', value: '8.72', unit: 'pH', note: 'Simulated at 25 °C' },
    ],
    calculationMethod: 'Exact charge-balance solver at 25 °C (Kw = 1.0 × 10⁻¹⁴) + Chemistry Toolkit pH engine.',
    calculatorId: 'ph-calculator',
    graphData: {
      kind: 'titration',
      title: 'Simulated 0.10 M HCl + 0.10 M NaOH Curve',
      xLabel: 'NaOH Volume',
      xUnit: 'mL',
      yLabel: 'pH',
      yUnit: 'pH',
      series: [
        { x: 0, y: 1.0 },
        { x: 10, y: 1.37 },
        { x: 20, y: 1.95 },
        { x: 24, y: 2.69 },
        { x: 25, y: 7.0 },
        { x: 26, y: 11.29 },
        { x: 35, y: 12.22 },
        { x: 50, y: 12.52 },
      ],
      highlightX: 25,
      highlightLabel: 'Equivalence (25.0 mL)',
    },
    resultsAndInterpretation:
      'Equivalence occurs at 25.0 mL where n(NaOH) = n(Acid) = 2.50 mmol. Weak acids exhibit a buffer region around pH = pKₐ before equivalence.',
    scientificConclusion:
      'Stoichiometric titration paired with indicator selection accurately identifies neutralization equivalence.',
    commonMistakes: [
      'Overshooting the endpoint by adding bulk volume near 25 mL.',
      'Assuming every acid–base equivalence point occurs at pH 7.00.',
    ],
    safetyInfo: [
      'Simulated experiment only. Real NaOH and HCl require splash goggles, gloves, and lab coat.',
    ],
    references: [
      { title: 'Acid-Base Titrations', source: 'Chemistry LibreTexts (Analytical Chemistry)' },
      { title: 'IUPAC Compendium of Chemical Terminology (Gold Book)', source: 'IUPAC' },
    ],
    moleculeIds: ['water', 'acetic-acid'],
    reactionId: 'acid-base-neutralization',
    supported2D: { available: true, modes: ['molecule', 'reaction', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 2. Analytical Chemistry — Intermediate
  {
    id: 'ph-measurement',
    title: 'pH Measurement & [H⁺] Scale Analysis',
    domain: 'Analytical Chemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    interactiveSimulationId: 'ph-measurement',
    learningObjectives: [
      'Relate logarithmic pH values to molar [H⁺] and [OH⁻] concentrations.',
      'Compare strong acid, weak acid, neutral water, and strong base ionization.',
    ],
    scientificBackground:
      'A glass pH electrode responds to hydrogen ion activity across a thin hydrated glass membrane relative to an internal reference electrode.',
    theoreticalExplanation:
      'pH = −log₁₀([H⁺]) and pH + pOH = 14.00 at 25 °C. Strong acids ionize completely, whereas weak acids obey Kₐ = x² / (C − x).',
    chemicalEquations: [
      'H₂O(l) ⇌ H⁺(aq) + OH⁻(aq)   (Kw = 1.0 × 10⁻¹⁴)',
      'CH₃COOH(aq) ⇌ H⁺(aq) + CH₃COO⁻(aq)   (Kₐ = 1.8 × 10⁻⁵)',
    ],
    chemicalFormulas: ['HCl', 'CH₃COOH', 'H₂O', 'NaOH'],
    requiredApparatusIds: ['ph-meter', 'beaker', 'test-tube-rack'],
    chemicalProperties: [
      { label: '0.10 M HCl pH', value: '1.00', status: 'simulated' },
      { label: '0.10 M CH₃COOH pH', value: '2.87', status: 'simulated' },
      { label: 'Pure Water pH (25 °C)', value: '7.00', status: 'verified' },
    ],
    overview:
      'Immerse a simulated glass pH electrode into six aqueous samples to measure pH, [H⁺], and [OH⁻].',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Calibration Check',
        instruction: 'Select Pure Distilled Water and immerse the probe.',
        observation: 'Meter stabilizes at pH 7.00 (neutral).',
        liquidLevel: 0.6,
        liquidColor: '#bae6fd',
      },
      {
        stepNumber: 2,
        title: 'Compare Strong vs Weak Acid',
        instruction: 'Measure 0.10 M HCl and 0.10 M CH₃COOH sequentially.',
        observation: 'HCl reads pH 1.00 while equimolar acetic acid reads pH 2.87.',
        liquidLevel: 0.6,
        liquidColor: '#38bdf8',
      },
      {
        stepNumber: 3,
        title: 'Alkaline Comparison',
        instruction: 'Measure 0.001 M and 0.10 M NaOH solutions.',
        observation: 'Readings jump to pH 11.00 and 13.00.',
        liquidLevel: 0.6,
        liquidColor: '#2dd4bf',
      },
    ],
    expectedObservations: [
      'Each 100× dilution of strong acid increases pH by 2.00 units.',
      'Weak acids have higher pH than strong acids at the same molarity.',
    ],
    numericalReadings: [
      { label: '0.10 M HCl [H⁺]', value: '1.00 × 10⁻¹', unit: 'M', note: 'Complete dissociation' },
      { label: '0.10 M CH₃COOH [H⁺]', value: '1.34 × 10⁻³', unit: 'M', note: '~1.3% ionized' },
    ],
    calculationMethod: 'Reuses ChemLab Chemistry Toolkit pH calculator (exact quadratic for weak acids).',
    calculatorId: 'ph-calculator',
    graphData: {
      kind: 'ph',
      title: 'pH vs. −log₁₀(C) for Strong Acid (HCl)',
      xLabel: 'Concentration',
      xUnit: 'M',
      yLabel: 'pH',
      yUnit: 'pH',
      series: [
        { x: 0.0001, y: 4.0 },
        { x: 0.001, y: 3.0 },
        { x: 0.01, y: 2.0 },
        { x: 0.05, y: 1.3 },
        { x: 0.1, y: 1.0 },
      ],
    },
    resultsAndInterpretation:
      'Logarithmic scaling compresses ten orders of magnitude of [H⁺] into a 0–14 scale.',
    scientificConclusion:
      'Acid strength (Kₐ) and molarity jointly determine aqueous [H⁺] and measured pH.',
    commonMistakes: [
      'Confusing acid concentration with acid strength.',
      'Assuming pH 0 is an absolute lower bound for very concentrated acids.',
    ],
    safetyInfo: [
      'Simulated probe only. Never wipe a glass pH bulb with rough tissue in a physical lab.',
    ],
    references: [
      { title: 'NIST Standard Reference Material for pH', source: 'NIST' },
      { title: 'Aqueous Acid-Base Equilibria', source: 'Chemistry LibreTexts' },
    ],
    moleculeIds: ['water', 'acetic-acid'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 3. Physical Chemistry — Beginner
  {
    id: 'boyles-ideal-gas-law',
    title: 'Ideal Gas Pressure–Volume Behavior (Boyle’s Law)',
    domain: 'Physical Chemistry',
    difficulty: 'Beginner',
    estimatedMinutes: 12,
    learningObjectives: [
      'Verify inverse proportionality between pressure and volume at constant T and n.',
      'Apply PV = nRT with consistent SI/atmosphere units.',
    ],
    scientificBackground:
      'Ideal gas molecules are modeled as point particles undergoing elastic collisions with negligible intermolecular forces.',
    theoreticalExplanation:
      'At constant temperature (273.15 K) and 1.00 mol of gas, P = nRT / V = 22.414 / V (in atm·L).',
    chemicalEquations: ['PV = nRT'],
    chemicalFormulas: ['CH₄', 'N₂', 'CO₂'],
    requiredApparatusIds: ['measuring-cylinder', 'thermometer', 'workbench'],
    chemicalProperties: [
      { label: 'Gas Constant R', value: '0.08206 L·atm·mol⁻¹·K⁻¹', status: 'verified' },
      { label: 'Molar Volume (273.15 K, 1 atm)', value: '22.41 L', status: 'verified' },
    ],
    overview:
      'Examine how compressing 1.00 mol of an ideal gas at 273.15 K alters pressure across volumes from 5 L to 40 L.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Initial State',
        instruction: 'Set n = 1.00 mol, T = 273.15 K, V = 22.41 L.',
        observation: 'Calculated pressure equals 1.00 atm.',
        liquidLevel: 0.75,
        liquidColor: '#38bdf8',
      },
      {
        stepNumber: 2,
        title: 'Halve Volume',
        instruction: 'Compress gas to V = 11.21 L at constant temperature.',
        observation: 'Pressure doubles to 2.00 atm.',
        liquidLevel: 0.45,
        liquidColor: '#06b6d4',
      },
    ],
    expectedObservations: ['Hyperbolic P vs. V curve; product P·V remains constant (22.41 L·atm).'],
    numericalReadings: [
      { label: 'P at 10.0 L', value: '2.24', unit: 'atm', note: 'Ideal gas law at 273.15 K' },
      { label: 'P at 22.41 L', value: '1.00', unit: 'atm', note: 'Standard STP reference' },
    ],
    calculationMethod: 'Deterministic Ideal Gas Law (PV = nRT) via ChemLab Ideal Gas Calculator.',
    calculatorId: 'ideal-gas',
    graphData: {
      kind: 'temperature',
      title: 'Isothermal P vs. V (1.00 mol, 273.15 K)',
      xLabel: 'Volume',
      xUnit: 'L',
      yLabel: 'Pressure',
      yUnit: 'atm',
      series: [5, 10, 15, 20, 22.4, 30, 40].map((v) => ({
        x: v,
        y: Number((22.414 / v).toFixed(2)),
      })),
    },
    resultsAndInterpretation:
      'Halving the container volume doubles collision frequency per unit wall area, doubling pressure.',
    scientificConclusion:
      'Ideal gas behavior holds accurately at moderate temperatures and low-to-moderate pressures.',
    commonMistakes: ['Using Celsius instead of Kelvin in PV = nRT.'],
    safetyInfo: ['Never pressurize glass apparatus in a real laboratory.'],
    references: [{ title: 'NIST Chemistry WebBook — Thermophysical Properties', source: 'NIST' }],
    moleculeIds: ['methane', 'carbon-dioxide'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 4. Physical Chemistry — Intermediate
  {
    id: 'first-order-kinetics',
    title: 'First-Order Reaction Kinetics & Half-Life',
    domain: 'Physical Chemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    learningObjectives: [
      'Apply the integrated first-order rate law [A]ₜ = [A]₀e^(−kt).',
      'Verify that half-life t₁/₂ = ln(2)/k is independent of initial concentration.',
    ],
    scientificBackground:
      'First-order processes occur when the rate of reactant consumption is directly proportional to its instantaneous concentration.',
    theoreticalExplanation:
      'For k = 0.1155 min⁻¹, t₁/₂ = 0.6931 / 0.1155 = 6.00 min. Concentration drops to 50% at 6 min, 25% at 12 min, and 12.5% at 18 min.',
    chemicalEquations: ['A → Products', 'ln([A]ₜ / [A]₀) = −kt'],
    chemicalFormulas: ['[A]ₜ = [A]₀ e^(−kt)', 't₁/₂ = ln(2)/k'],
    requiredApparatusIds: ['beaker', 'thermometer', 'display-board'],
    chemicalProperties: [
      { label: 'Rate Constant k', value: '0.1155 min⁻¹', status: 'simulated' },
      { label: 'Half-life t₁/₂', value: '6.00 min', status: 'simulated' },
    ],
    overview:
      'Track exponential concentration decay over 30 minutes and verify constant half-life intervals.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 't = 0 min',
        instruction: 'Record initial concentration [A]₀ = 1.00 M.',
        observation: '100% reactant remaining.',
        liquidLevel: 0.7,
        liquidColor: '#0ea5e9',
      },
      {
        stepNumber: 2,
        title: 'One Half-Life (6 min)',
        instruction: 'Observe concentration at t = 6.0 min.',
        observation: '[A] drops to 0.500 M (50%).',
        liquidLevel: 0.7,
        liquidColor: '#38bdf8',
      },
      {
        stepNumber: 3,
        title: 'Three Half-Lives (18 min)',
        instruction: 'Observe concentration at t = 18.0 min.',
        observation: '[A] drops to 0.125 M (12.5%).',
        liquidLevel: 0.7,
        liquidColor: '#bae6fd',
      },
    ],
    expectedObservations: ['Exponential decay curve approaching zero asymptotically.'],
    numericalReadings: [
      { label: '[A] at 6 min', value: '0.500', unit: 'M', note: '1st half-life' },
      { label: '[A] at 12 min', value: '0.250', unit: 'M', note: '2nd half-life' },
    ],
    calculationMethod: 'Deterministic exponential decay integrated rate law via First-Order Rate Calculator.',
    calculatorId: 'first-order-rate',
    graphData: {
      kind: 'kinetics',
      title: 'First-Order Decay (k = 0.1155 min⁻¹)',
      xLabel: 'Time',
      xUnit: 'min',
      yLabel: '[A]',
      yUnit: 'M',
      series: [0, 3, 6, 9, 12, 18, 24, 30].map((t) => ({
        x: t,
        y: Number(Math.exp(-0.1155 * t).toFixed(3)),
      })),
      highlightX: 6,
      highlightLabel: 't₁/₂ = 6.0 min',
    },
    resultsAndInterpretation:
      'A linear plot of ln[A] versus time confirms first-order kinetics with slope −k.',
    scientificConclusion: 'First-order half-life depends solely on temperature-dependent k.',
    commonMistakes: ['Treating first-order half-life as dependent on [A]₀ (which applies to zero/second order).'],
    safetyInfo: ['Simulated kinetics dataset; maintain constant temperature in physical kinetics runs.'],
    references: [{ title: 'Chemical Kinetics — Integrated Rate Laws', source: 'Chemistry LibreTexts' }],
    moleculeIds: ['aspirin'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 5. Organic Chemistry — Intermediate
  {
    id: 'fischer-esterification',
    title: 'Fischer Esterification (Acetic Acid + Ethanol)',
    domain: 'Organic Chemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify nucleophilic acyl substitution of a carboxylic acid with an alcohol.',
      'Understand Le Chatelier equilibrium shifting in reversible esterification.',
    ],
    scientificBackground:
      'Carboxylic acids react reversibly with alcohols under acid catalysis to produce esters and water.',
    theoreticalExplanation:
      'Protonation of the carbonyl oxygen activates the electrophilic carbon toward ethanol attack, followed by proton transfer and elimination of water.',
    chemicalEquations: ['CH₃COOH + CH₃CH₂OH ⇌ CH₃COOCH₂CH₃ + H₂O'],
    chemicalFormulas: ['CH₃COOH', 'C₂H₅OH', 'CH₃COOC₂H₅', 'H₂O'],
    requiredApparatusIds: ['conical-flask', 'thermometer', 'beaker'],
    chemicalProperties: [
      { label: 'Equilibrium Constant Keq (approx.)', value: '≈ 4.0 (25 °C)', status: 'estimated' },
      { label: 'Product Odor Class', value: 'Fruity volatile ester', status: 'verified' },
    ],
    overview:
      'Explore the reversible condensation of acetic acid and ethanol in 2D/3D molecular views and animated mechanism stages.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Carbonyl Protonation',
        instruction: 'Catalytic H⁺ protonates the acetic acid carbonyl oxygen.',
        observation: 'Electrophilicity of the carbonyl carbon increases.',
      },
      {
        stepNumber: 2,
        title: 'Nucleophilic Attack',
        instruction: 'Ethanol oxygen attacks the carbonyl carbon.',
        observation: 'Tetrahedral intermediate forms.',
      },
      {
        stepNumber: 3,
        title: 'Water Elimination',
        instruction: 'H₂O leaves and catalyst H⁺ is regenerated.',
        observation: 'Ethyl acetate ester product forms.',
      },
    ],
    expectedObservations: ['Equilibrium mixture of reactants, ethyl acetate, and water.'],
    numericalReadings: [
      { label: 'Equimolar Yield (Keq ≈ 4)', value: '66.7', unit: '%', note: 'Theoretical equilibrium yield' },
    ],
    calculationMethod: 'Equilibrium stoichiometry: x² / (1 − x)² = 4 → x = 2/3 (66.7%).',
    calculatorId: 'theoretical-yield',
    graphData: {
      kind: 'concentration',
      title: 'Approach to Equilibrium (1:1 Reactants, Keq = 4)',
      xLabel: 'Reaction Progress',
      xUnit: '%',
      yLabel: 'Ester Fraction',
      yUnit: 'mol',
      series: [0, 20, 40, 60, 80, 100].map((p) => ({
        x: p,
        y: Number((0.667 * (1 - Math.exp(-0.04 * p))).toFixed(3)),
      })),
    },
    resultsAndInterpretation:
      'Removing water or using excess ethanol drives equilibrium toward higher ester conversion.',
    scientificConclusion: 'Acid-catalyzed esterification is a classic reversible acyl substitution.',
    commonMistakes: ['Assuming Fischer esterification goes to 100% completion without water removal.'],
    safetyInfo: ['Simulated mechanism only. Do not heat concentrated mineral acids or flammable alcohols outside a fume hood.'],
    references: [
      { title: 'PubChem — Ethyl Acetate & Acetic Acid', source: 'PubChem (NCBI)' },
      { title: 'Fischer Esterification Mechanism', source: 'Chemistry LibreTexts' },
    ],
    moleculeIds: ['acetic-acid', 'ethanol', 'water'],
    reactionId: 'fischer-esterification',
    supported2D: { available: true, modes: ['molecule', 'reaction', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'reaction', 'lab'] },
  },

  // 6. Organic Chemistry — Advanced
  {
    id: 'sn2-inversion-mechanism',
    title: 'Bimolecular Nucleophilic Substitution (SN2 Inversion)',
    domain: 'Organic Chemistry',
    difficulty: 'Advanced',
    estimatedMinutes: 18,
    learningObjectives: [
      'Analyze concerted backside attack and Walden stereochemical inversion.',
      'Interpret second-order rate law Rate = k[Substrate][Nucleophile].',
    ],
    scientificBackground:
      'SN2 reactions proceed in a single concerted step through a trigonal bipyramidal pentacoordinate transition state.',
    theoreticalExplanation:
      'Because the nucleophile approaches 180° opposite the leaving group, steric hindrance strongly governs reactivity (methyl > primary > secondary ≫ tertiary).',
    chemicalEquations: ['HO⁻ + CH₃Br → [HO···CH₃···Br]‡ → CH₃OH + Br⁻'],
    chemicalFormulas: ['CH₃Br', 'HO⁻', 'CH₃OH', 'Br⁻'],
    requiredApparatusIds: ['display-board', 'conical-flask'],
    chemicalProperties: [
      { label: 'Reaction Order', value: 'Second-order (bimolecular)', status: 'verified' },
      { label: 'Stereochemistry', value: '100% Inversion', status: 'verified' },
    ],
    overview:
      'Inspect the energy profile, concerted transition state, and 2D/3D reaction stages of SN2 substitution.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Backside Approach',
        instruction: 'Hydroxide nucleophile approaches carbon 180° opposite C–Br.',
        observation: 'Partial C–O bond begins forming.',
      },
      {
        stepNumber: 2,
        title: 'Trigonal Bipyramidal Transition State',
        instruction: 'Three C–H bonds flatten into a trigonal plane.',
        observation: 'Maximum potential energy at reaction coordinate 0.5.',
      },
      {
        stepNumber: 3,
        title: 'Leaving Group Departure',
        instruction: 'Bromide ion departs and C–H bonds invert like an umbrella.',
        observation: 'Methanol product formed with inverted configuration.',
      },
    ],
    expectedObservations: ['Single energy barrier with no carbocation intermediate.'],
    numericalReadings: [
      { label: 'Transition State Peak', value: '0.50', unit: 'coord', note: 'Concerted single-step profile' },
    ],
    calculationMethod: 'Second-order rate proportionality and reaction-coordinate energy profile.',
    graphData: {
      kind: 'kinetics',
      title: 'Illustrative SN2 Reaction Coordinate Energy Profile',
      xLabel: 'Reaction Coordinate',
      xUnit: 'ξ',
      yLabel: 'Relative Energy',
      yUnit: 'kJ/mol',
      series: [
        { x: 0.0, y: 20 },
        { x: 0.25, y: 52 },
        { x: 0.5, y: 95 },
        { x: 0.75, y: 38 },
        { x: 1.0, y: 5 },
      ],
      highlightX: 0.5,
      highlightLabel: 'Transition State ‡',
    },
    resultsAndInterpretation:
      'Rate depends linearly on both [CH₃Br] and [OH⁻]; polar aprotic solvents accelerate SN2 by leaving anions unsolvated.',
    scientificConclusion: 'Concerted backside attack dictates both SN2 kinetics and stereochemical inversion.',
    commonMistakes: ['Drawing a carbocation intermediate in an SN2 mechanism.'],
    safetyInfo: ['Educational mechanism visualization; bromomethane is toxic and gaseous in real life.'],
    references: [{ title: 'SN2 Reaction Mechanism', source: 'Chemistry LibreTexts (Organic Chemistry)' }],
    moleculeIds: ['methane'],
    reactionId: 'sn2-bromomethane',
    supported2D: { available: true, modes: ['molecule', 'reaction', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'reaction'] },
  },

  // 7. Inorganic Chemistry — Beginner
  {
    id: 'inorganic-neutralization-salt',
    title: 'Inorganic Neutralization & Exothermic Salt Formation',
    domain: 'Inorganic Chemistry',
    difficulty: 'Beginner',
    estimatedMinutes: 12,
    learningObjectives: [
      'Balance acid–base neutralization equations and identify spectator ions.',
      'Calculate standard enthalpy change of strong acid–base neutralization.',
    ],
    scientificBackground:
      'Strong acids and strong bases react via the net ionic equation H⁺(aq) + OH⁻(aq) → H₂O(l).',
    theoreticalExplanation:
      'Because spectator ions (Na⁺, Cl⁻) remain dissociated in solution, ΔH°_neut for any strong monoprotic acid + strong base is approximately −57.3 kJ/mol at 25 °C.',
    chemicalEquations: ['HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)', 'H⁺(aq) + OH⁻(aq) → H₂O(l)'],
    chemicalFormulas: ['HCl', 'NaOH', 'NaCl', 'H₂O'],
    requiredApparatusIds: ['beaker', 'thermometer', 'measuring-cylinder'],
    chemicalProperties: [
      { label: 'Standard ΔH°_neut (25 °C)', value: '−57.3 kJ/mol', status: 'verified' },
    ],
    overview:
      'Combine equimolar HCl and NaOH in a simulated calorimeter beaker and observe temperature rise.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Measure Reactants',
        instruction: 'Place 50 mL 1.0 M HCl in beaker; record T₁ = 22.0 °C.',
        observation: 'Clear aqueous solution at room temperature.',
      },
      {
        stepNumber: 2,
        title: 'Mix Equimolar Base',
        instruction: 'Add 50 mL 1.0 M NaOH and swirl gently.',
        observation: 'Temperature rises by ΔT ≈ 6.8 °C.',
      },
    ],
    expectedObservations: ['Exothermic temperature increase; neutral aqueous NaCl solution remains clear.'],
    numericalReadings: [
      { label: 'Heat Released (0.05 mol)', value: '2.86', unit: 'kJ', note: 'q = n × 57.3 kJ/mol' },
      { label: 'Simulated ΔT (100 g water)', value: '+6.85', unit: '°C', note: 'c = 4.184 J/g·K' },
    ],
    calculationMethod: 'q = m·c·ΔT and ΔH = −q / n_water formed.',
    calculatorId: 'molarity-calculator',
    graphData: {
      kind: 'temperature',
      title: 'Simulated Temperature vs. Mole Ratio (NaOH / HCl)',
      xLabel: 'Added 1.0 M NaOH',
      xUnit: 'mL',
      yLabel: 'Temperature',
      yUnit: '°C',
      series: [
        { x: 0, y: 22.0 },
        { x: 15, y: 24.4 },
        { x: 30, y: 26.5 },
        { x: 50, y: 28.85 },
        { x: 70, y: 27.6 },
      ],
      highlightX: 50,
      highlightLabel: '1:1 Stoichiometric Peak',
    },
    resultsAndInterpretation:
      'Maximum temperature occurs at 1:1 stoichiometry because further NaOH dilutes the solution without forming more water.',
    scientificConclusion: 'Strong acid–base neutralization is exothermic and driven by water formation.',
    commonMistakes: ['Forgetting to include total solution mass (100 g) in q = m·c·ΔT.'],
    safetyInfo: ['Simulated calorimetry. In a real lab, always add acid to water slowly with eye protection.'],
    references: [{ title: 'Standard Enthalpies of Neutralization', source: 'NIST / LibreTexts' }],
    moleculeIds: ['water'],
    reactionId: 'acid-base-neutralization',
    supported2D: { available: true, modes: ['molecule', 'reaction', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 8. Inorganic Chemistry — Intermediate
  {
    id: 'ionic-salt-solubility-curves',
    title: 'Temperature-Dependent Solubility of Ionic Salts (KNO₃ vs NaCl)',
    domain: 'Inorganic Chemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    interactiveSimulationId: 'solubility',
    learningObjectives: [
      'Compare endothermic vs nearly-athermal dissolution enthalpy via solubility curves.',
      'Predict recrystallization yield upon cooling a saturated KNO₃ solution.',
    ],
    scientificBackground:
      'Solubility depends on the balance between lattice energy and hydration enthalpy.',
    theoreticalExplanation:
      'KNO₃ dissolution is strongly endothermic (ΔH_sol > 0), so solubility rises steeply with temperature; NaCl has ΔH_sol ≈ +3.9 kJ/mol and changes little with T.',
    chemicalEquations: ['KNO₃(s) ⇌ K⁺(aq) + NO₃⁻(aq)   (ΔH_sol = +34.9 kJ/mol)'],
    chemicalFormulas: ['KNO₃', 'NaCl', 'H₂O'],
    requiredApparatusIds: ['beaker', 'thermometer', 'balance'],
    chemicalProperties: [
      { label: 'KNO₃ Solubility (20 °C)', value: '31.6 g / 100 g H₂O', status: 'verified' },
      { label: 'KNO₃ Solubility (60 °C)', value: '109 g / 100 g H₂O', status: 'verified' },
    ],
    overview:
      'Inspect solubility-vs-temperature curves to separate KNO₃ from NaCl by fractional recrystallization.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Heat to 60 °C',
        instruction: 'Dissolve 100 g KNO₃ in 100 g water at 60 °C.',
        observation: 'All KNO₃ dissolves (below 109 g limit).',
      },
      {
        stepNumber: 2,
        title: 'Cool to 20 °C',
        instruction: 'Cool solution slowly to 20 °C.',
        observation: '68.4 g of KNO₃ crystallizes out of solution.',
      },
    ],
    expectedObservations: ['Sharp crystal precipitation of KNO₃ on cooling; NaCl stays dissolved.'],
    numericalReadings: [
      { label: 'Theoretical Crystal Yield', value: '68.4', unit: 'g', note: '100 g − 31.6 g at 20 °C' },
    ],
    calculationMethod: 'Mass balance from IUPAC/CRC solubility table values.',
    graphData: {
      kind: 'temperature',
      title: 'KNO₃ Solubility in 100 g H₂O vs Temperature',
      xLabel: 'Temperature',
      xUnit: '°C',
      yLabel: 'Solubility',
      yUnit: 'g/100g',
      series: [
        { x: 0, y: 13.9 },
        { x: 20, y: 31.6 },
        { x: 40, y: 61.3 },
        { x: 60, y: 109.0 },
        { x: 80, y: 169.0 },
      ],
    },
    resultsAndInterpretation:
      'Steep solubility gradients enable purification of salts via cooling recrystallization.',
    scientificConclusion: 'Le Chatelier’s principle predicts higher solubility at elevated T for endothermic salts.',
    commonMistakes: ['Assuming all solids become more soluble when heated (e.g., Ce₂(SO₄)₃ decreases).'],
    safetyInfo: ['Simulated thermal data; KNO₃ is an oxidizer—keep away from combustibles in real labs.'],
    references: [{ title: 'Solubility of Inorganic Salts in Water', source: 'IUPAC-NIST Solubility Data' }],
    moleculeIds: ['water'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 9. Environmental Chemistry — Beginner
  {
    id: 'ocean-acidification-carbonate',
    title: 'Atmospheric CO₂ & Ocean Carbonate Equilibrium',
    domain: 'Environmental Chemistry',
    difficulty: 'Beginner',
    estimatedMinutes: 14,
    learningObjectives: [
      'Trace dissolved CO₂ equilibria forming carbonic acid, bicarbonate, and H⁺.',
      'Explain why rising atmospheric pCO₂ lowers surface ocean pH.',
    ],
    scientificBackground:
      'Oceans absorb roughly one quarter of anthropogenic CO₂ emissions, shifting the marine carbonate buffer.',
    theoreticalExplanation:
      'CO₂(aq) + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻. Increased [H⁺] reacts with CO₃²⁻ to form HCO₃⁻, reducing carbonate availability for calcifying organisms.',
    chemicalEquations: [
      'CO₂(g) + H₂O(l) ⇌ H₂CO₃(aq)',
      'H₂CO₃(aq) ⇌ H⁺(aq) + HCO₃⁻(aq)',
    ],
    chemicalFormulas: ['CO₂', 'H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'],
    requiredApparatusIds: ['ph-meter', 'beaker', 'display-board'],
    chemicalProperties: [
      { label: 'Pre-industrial Surface Ocean pH', value: '≈ 8.2', status: 'verified' },
      { label: 'Modern Surface Ocean pH', value: '≈ 8.05', status: 'verified' },
    ],
    overview:
      'Model how atmospheric CO₂ partial pressure shifts aqueous carbonate equilibrium and lowers pH.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Baseline (280 ppm CO₂)',
        instruction: 'Observe pre-industrial equilibrium.',
        observation: 'Surface ocean pH ≈ 8.18.',
      },
      {
        stepNumber: 2,
        title: 'Elevated (420–600 ppm CO₂)',
        instruction: 'Increase dissolved CO₂.',
        observation: 'H⁺ rises and pH drops toward ~7.90.',
      },
    ],
    expectedObservations: ['Inverse trend between atmospheric pCO₂ and seawater pH.'],
    numericalReadings: [
      { label: 'pH Shift (8.2 → 8.05)', value: '+41', unit: '% [H⁺]', note: 'Logarithmic [H⁺] increase' },
    ],
    calculationMethod: 'Henry’s Law dissolution coupled with carbonate equilibrium constants.',
    graphData: {
      kind: 'ph',
      title: 'Illustrative Seawater pH vs Atmospheric CO₂',
      xLabel: 'Atmospheric CO₂',
      xUnit: 'ppm',
      yLabel: 'Surface pH',
      yUnit: 'pH',
      series: [
        { x: 280, y: 8.18 },
        { x: 350, y: 8.11 },
        { x: 420, y: 8.05 },
        { x: 550, y: 7.95 },
        { x: 700, y: 7.86 },
      ],
    },
    resultsAndInterpretation:
      'Even a 0.15-unit pH drop corresponds to a >40% increase in hydrogen ion concentration.',
    scientificConclusion: 'Dissolved CO₂ directly perturbs marine carbonate buffering and calcification.',
    commonMistakes: ['Thinking "ocean acidification" means seawater has become pH < 7 (it remains slightly alkaline).'],
    safetyInfo: ['Environmental modeling module; no hazardous lab procedures.'],
    references: [{ title: 'Ocean Acidification', source: 'NOAA / EPA' }],
    moleculeIds: ['carbon-dioxide', 'water'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 10. Biochemistry — Intermediate
  {
    id: 'enzyme-michaelis-menten',
    title: 'Enzyme Catalysis & Michaelis–Menten Kinetics',
    domain: 'Biochemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    learningObjectives: [
      'Interpret Vmax and Km on a hyperbolic rate vs. substrate concentration curve.',
      'Explain active-site saturation at high [S].',
    ],
    scientificBackground:
      'Enzymes lower activation energy by stabilizing the substrate transition state inside an active site.',
    theoreticalExplanation:
      'v₀ = Vmax [S] / (Km + [S]). When [S] = Km, v₀ = 0.5 Vmax; when [S] ≫ Km, the enzyme is saturated and rate approaches Vmax.',
    chemicalEquations: ['E + S ⇌ ES → E + P'],
    chemicalFormulas: ['v₀ = Vmax[S] / (Km + [S])'],
    requiredApparatusIds: ['test-tube-rack', 'pipette', 'thermometer'],
    chemicalProperties: [
      { label: 'Simulated Vmax', value: '100 µmol/min', status: 'simulated' },
      { label: 'Simulated Km', value: '5.0 mM', status: 'simulated' },
    ],
    overview:
      'Vary substrate concentration [S] from 0 to 40 mM and observe enzyme saturation behavior.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Low [S] (First-Order Regime)',
        instruction: 'Test [S] = 1.0 mM (< Km).',
        observation: 'Rate increases nearly linearly with [S].',
      },
      {
        stepNumber: 2,
        title: 'Half-Maximal Rate ([S] = Km)',
        instruction: 'Test [S] = 5.0 mM.',
        observation: 'v₀ equals exactly 50 µmol/min (0.5 Vmax).',
      },
    ],
    expectedObservations: ['Hyperbolic saturation plateau approaching Vmax = 100 µmol/min.'],
    numericalReadings: [
      { label: 'v₀ at [S] = Km (5 mM)', value: '50.0', unit: 'µmol/min', note: 'Exact 0.5 Vmax' },
    ],
    calculationMethod: 'Deterministic Michaelis–Menten equation.',
    graphData: {
      kind: 'kinetics',
      title: 'Michaelis–Menten Rate Curve (Vmax=100, Km=5 mM)',
      xLabel: '[S]',
      xUnit: 'mM',
      yLabel: 'Initial Rate v₀',
      yUnit: 'µmol/min',
      series: [0, 1, 2.5, 5, 10, 20, 30, 40].map((s) => ({
        x: s,
        y: Number(((100 * s) / (5 + s)).toFixed(1)),
      })),
      highlightX: 5,
      highlightLabel: 'Km = 5.0 mM',
    },
    resultsAndInterpretation:
      'Lower Km indicates higher apparent affinity of the enzyme for its substrate under assay conditions.',
    scientificConclusion: 'Active-site saturation limits maximum catalytic throughput at high [S].',
    commonMistakes: ['Assuming adding more substrate always increases reaction rate linearly.'],
    safetyInfo: ['Educational biochemistry model.'],
    references: [{ title: 'Enzyme Kinetics — Michaelis-Menten', source: 'Chemistry LibreTexts' }],
    moleculeIds: ['caffeine', 'water'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 11. Industrial Chemistry — Advanced
  {
    id: 'haber-bosch-ammonia',
    title: 'Haber–Bosch Ammonia Synthesis Equilibrium',
    domain: 'Industrial Chemistry',
    difficulty: 'Advanced',
    estimatedMinutes: 18,
    learningObjectives: [
      'Apply Le Chatelier’s principle to N₂ + 3H₂ ⇌ 2NH₃ across temperature and pressure.',
      'Balance thermodynamic yield vs catalytic kinetic rate.',
    ],
    scientificBackground:
      'Industrial ammonia synthesis converts atmospheric nitrogen and hydrogen over an iron-based catalyst.',
    theoreticalExplanation:
      'Because 4 gas moles convert to 2 gas moles (Δn = −2) and ΔH° = −92.4 kJ/mol, high pressure favors NH₃ thermodynamically while moderate high temperature (400–450 °C) is needed for acceptable catalytic rate.',
    chemicalEquations: ['N₂(g) + 3H₂(g) ⇌ 2NH₃(g)   (ΔH° = −92.4 kJ/mol)'],
    chemicalFormulas: ['N₂', 'H₂', 'NH₃'],
    requiredApparatusIds: ['display-board', 'thermometer'],
    chemicalProperties: [
      { label: 'Reaction ΔH°', value: '−92.4 kJ/mol', status: 'verified' },
      { label: 'Industrial Pressure', value: '150 – 250 atm', status: 'verified' },
    ],
    overview:
      'Examine equilibrium ammonia mole fraction vs temperature at 200 atm and inspect the trigonal pyramidal NH₃ molecule.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Low-T Thermodynamic Limit',
        instruction: 'Evaluate equilibrium at 200 °C, 200 atm.',
        observation: 'High equilibrium yield, but reaction rate is negligibly slow without catalyst.',
      },
      {
        stepNumber: 2,
        title: 'Industrial Compromise',
        instruction: 'Evaluate at 450 °C, 200 atm with Fe catalyst.',
        observation: 'Moderate single-pass yield (~25%) with rapid recycle.',
      },
    ],
    expectedObservations: ['Equilibrium NH₃ % decreases as temperature rises due to exothermic ΔH°.'],
    numericalReadings: [
      { label: 'Yield at 450 °C, 200 atm', value: '~25', unit: '%', note: 'Representative industrial literature value' },
    ],
    calculationMethod: 'Van ’t Hoff temperature dependence + Le Chatelier pressure shift.',
    graphData: {
      kind: 'temperature',
      title: 'Representative NH₃ Equilibrium % vs Temp (200 atm)',
      xLabel: 'Temperature',
      xUnit: '°C',
      yLabel: 'NH₃ Yield',
      yUnit: '%',
      series: [
        { x: 200, y: 85 },
        { x: 300, y: 63 },
        { x: 400, y: 36 },
        { x: 450, y: 25 },
        { x: 550, y: 12 },
      ],
      highlightX: 450,
      highlightLabel: 'Industrial Optimum (450 °C)',
    },
    resultsAndInterpretation:
      'Unreacted N₂/H₂ is recycled continuously after condensing liquid NH₃.',
    scientificConclusion: 'Industrial process design optimizes kinetics, thermodynamics, and energy cost together.',
    commonMistakes: ['Believing higher temperature increases equilibrium yield of an exothermic synthesis.'],
    safetyInfo: ['Industrial high-pressure process study; no home or bench synthesis of NH₃.'],
    references: [{ title: 'The Haber Process', source: 'Chemistry LibreTexts' }],
    moleculeIds: ['ammonia'],
    reactionId: 'haber-bosch',
    supported2D: { available: true, modes: ['molecule', 'reaction', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'reaction'] },
  },

  // 12. Electrochemistry — Intermediate
  {
    id: 'daniell-galvanic-cell',
    title: 'Daniell Galvanic Cell & Nernst Equation',
    domain: 'Electrochemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 16,
    interactiveSimulationId: 'galvanic-cell',
    learningObjectives: [
      'Compute standard cell potential E°cell = E°cathode − E°anode.',
      'Predict voltage shifts with concentration ratio Q using the Nernst equation.',
    ],
    scientificBackground:
      'A spontaneous redox reaction generates electrical work when oxidation and reduction half-cells are separated by a salt bridge.',
    theoreticalExplanation:
      'For Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s): E°cell = +0.34 V − (−0.76 V) = +1.10 V. At 25 °C (n = 2), E = 1.10 − (0.0592/2) log₁₀([Zn²⁺]/[Cu²⁺]).',
    chemicalEquations: ['Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)'],
    chemicalFormulas: ['Zn', 'Cu²⁺', 'Zn²⁺', 'Cu'],
    requiredApparatusIds: ['beaker', 'ph-meter', 'display-board'],
    chemicalProperties: [
      { label: 'Standard E°cell (25 °C)', value: '+1.10 V', status: 'verified' },
      { label: 'Electrons Transferred (n)', value: '2', status: 'verified' },
    ],
    overview:
      'Calculate galvanic cell voltage across varying reaction quotients Q = [Zn²⁺]/[Cu²⁺] and verify with the Nernst Calculator.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Standard Conditions (Q = 1)',
        instruction: 'Set [Zn²⁺] = 1.0 M and [Cu²⁺] = 1.0 M.',
        observation: 'Voltmeter reads E°cell = +1.100 V.',
      },
      {
        stepNumber: 2,
        title: 'Depleted Cu²⁺ (Q = 100)',
        instruction: 'Increase [Zn²⁺]/[Cu²⁺] ratio to 100.',
        observation: 'Cell potential drops to +1.041 V.',
      },
    ],
    expectedObservations: ['Voltage decreases linearly with log₁₀(Q).'],
    numericalReadings: [
      { label: 'E at Q = 1', value: '1.100', unit: 'V', note: 'Standard state' },
      { label: 'E at Q = 100', value: '1.041', unit: 'V', note: 'Nernst equation (25 °C)' },
    ],
    calculationMethod: 'Deterministic Nernst Equation via ChemLab Nernst Calculator.',
    calculatorId: 'nernst-equation',
    graphData: {
      kind: 'electrochemical',
      title: 'Daniell Cell Potential E vs log₁₀(Q) at 25 °C',
      xLabel: 'log₁₀(Q)',
      xUnit: 'decade',
      yLabel: 'Cell Potential E',
      yUnit: 'V',
      series: [-2, -1, 0, 1, 2, 3].map((lq) => ({
        x: lq,
        y: Number((1.1 - 0.0296 * lq).toFixed(3)),
      })),
      highlightX: 0,
      highlightLabel: 'Standard State E° = 1.10 V',
    },
    resultsAndInterpretation:
      'As the battery discharges, [Zn²⁺] rises and [Cu²⁺] falls, increasing Q and lowering E until E = 0 at equilibrium.',
    scientificConclusion: 'The Nernst equation links thermodynamics (ΔG = −nFE) to instantaneous concentrations.',
    commonMistakes: ['Reversing cathode and anode signs in E°cell = E°red(cathode) − E°red(anode).'],
    safetyInfo: ['Simulated electrochemistry module; copper salts should be disposed of properly in real labs.'],
    references: [{ title: 'Standard Electrode Potentials & Nernst Equation', source: 'IUPAC / NIST' }],
    moleculeIds: ['water'],
    supported2D: { available: true, modes: ['apparatus', 'graph'] },
    supported3D: { available: true, modes: ['lab'] },
  },

  // 13. Materials Chemistry — Advanced
  {
    id: 'graphene-sp2-bonding',
    title: 'Carbon Allotropes: sp² Aromatic vs sp³ Tetrahedral Geometry',
    domain: 'Materials Chemistry',
    difficulty: 'Advanced',
    estimatedMinutes: 16,
    learningObjectives: [
      'Compare planar sp² conjugated π-networks (benzene/graphene) with tetrahedral sp³ networks (methane/diamond).',
      'Relate bond hybridization and π-delocalization to electrical conductivity.',
    ],
    scientificBackground:
      'Carbon’s ability to adopt sp³, sp², and sp hybridizations produces materials ranging from insulating diamond to conductive graphene.',
    theoreticalExplanation:
      'In sp² lattices (120° bond angles), unhybridized p_z orbitals overlap sideways across the sheet to form delocalized π-bands, enabling high electron mobility.',
    chemicalEquations: ['C(sp³) — 109.5° tetrahedral', 'C(sp²) — 120° trigonal planar'],
    chemicalFormulas: ['CH₄', 'C₆H₆'],
    requiredApparatusIds: ['display-board'],
    chemicalProperties: [
      { label: 'sp² C–C Bond Length (Benzene)', value: '1.39 Å', status: 'verified' },
      { label: 'sp³ C–H Bond Angle (Methane)', value: '109.5°', status: 'verified' },
    ],
    overview:
      'Compare 3D molecular geometry of planar sp² benzene and tetrahedral sp³ methane.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Inspect sp³ Geometry',
        instruction: 'Rotate Methane (CH₄) in 3D Ball-and-Stick mode.',
        observation: 'All four C–H bonds point to tetrahedron vertices (109.5°).',
      },
      {
        stepNumber: 2,
        title: 'Inspect sp² Ring',
        instruction: 'Switch to Benzene (C₆H₆) in 3D/2D view.',
        observation: 'Planar hexagonal ring (120°) with conjugated π-bonds.',
      },
    ],
    expectedObservations: ['Planar hexagonal symmetry in sp² vs 3D tetrahedron in sp³.'],
    numericalReadings: [
      { label: 'sp² Bond Angle', value: '120.0', unit: '°', note: 'Trigonal planar geometry' },
      { label: 'sp³ Bond Angle', value: '109.5', unit: '°', note: 'Tetrahedral geometry' },
    ],
    calculationMethod: 'VSEPR & molecular orbital hybridization analysis.',
    resultsAndInterpretation:
      'Delocalized π electrons in sp² sheets explain graphene’s conductivity and mechanical strength.',
    scientificConclusion: 'Atomic hybridization governs macroscopic electronic and mechanical properties.',
    commonMistakes: ['Thinking benzene has alternating localized short/long C–C bonds; all six are equal (1.39 Å).'],
    safetyInfo: ['Computational/structural visualization only.'],
    references: [{ title: 'PubChem — Benzene & Methane', source: 'PubChem (NCBI)' }],
    moleculeIds: ['benzene', 'methane'],
    supported2D: { available: true, modes: ['molecule'] },
    supported3D: { available: true, modes: ['molecule'] },
  },

  // 14. Nuclear Chemistry — Advanced
  {
    id: 'radioactive-decay-kinetics',
    title: 'Radioactive Decay & Half-Life Modeling (⁹⁹ᵐTc)',
    domain: 'Nuclear Chemistry',
    difficulty: 'Advanced',
    estimatedMinutes: 15,
    learningObjectives: [
      'Model nuclear decay N(t) = N₀ e^(−λt) with decay constant λ = ln(2)/t₁/₂.',
      'Understand medical isotope decay timing and radiation shielding concepts.',
    ],
    scientificBackground:
      'Nuclear decay is a stochastic first-order quantum process independent of temperature, pressure, or chemical bonding.',
    theoreticalExplanation:
      'Technetium-99m (used in medical imaging) has t₁/₂ = 6.01 hours (λ ≈ 0.1153 h⁻¹), allowing diagnostic scans while decaying rapidly afterward.',
    chemicalEquations: ['⁹⁹ᵐTc → ⁹⁹Tc + γ (t₁/₂ = 6.01 h)'],
    chemicalFormulas: ['N(t) = N₀ e^(−λt)'],
    requiredApparatusIds: ['display-board'],
    chemicalProperties: [
      { label: '⁹⁹ᵐTc Half-Life', value: '6.01 hours', status: 'verified' },
      { label: 'Decay Constant λ', value: '0.1153 h⁻¹', status: 'verified' },
    ],
    overview:
      'Plot deterministic decay of a 100-unit ⁹⁹ᵐTc activity sample over 30 hours.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Initial Activity',
        instruction: 'Record 100% activity at t = 0 h.',
        observation: 'Baseline activity = 100%.',
      },
      {
        stepNumber: 2,
        title: 'After 4 Half-Lives (24 h)',
        instruction: 'Inspect remaining fraction at t = 24.0 h.',
        observation: 'Remaining activity ≈ 6.25% (1/16).',
      },
    ],
    expectedObservations: ['Activity halves every 6.01 hours regardless of chemical environment.'],
    numericalReadings: [
      { label: 'Remaining at 6.01 h', value: '50.0', unit: '%', note: '1 half-life' },
      { label: 'Remaining at 24.0 h', value: '6.28', unit: '%', note: '~4 half-lives' },
    ],
    calculationMethod: 'First-order nuclear decay law N(t) = N₀ (0.5)^(t / t₁/₂).',
    calculatorId: 'first-order-rate',
    graphData: {
      kind: 'kinetics',
      title: '⁹⁹ᵐTc Activity Decay Curve (t₁/₂ = 6.01 h)',
      xLabel: 'Elapsed Time',
      xUnit: 'hours',
      yLabel: 'Activity',
      yUnit: '%',
      series: [0, 3, 6, 9, 12, 18, 24, 30].map((h) => ({
        x: h,
        y: Number((100 * Math.pow(0.5, h / 6.01)).toFixed(1)),
      })),
      highlightX: 6,
      highlightLabel: 't₁/₂ = 6.01 h',
    },
    resultsAndInterpretation:
      'Short half-lives minimize patient radiation dose after diagnostic imaging.',
    scientificConclusion: 'Nuclear decay follows exact temperature-independent first-order kinetics.',
    commonMistakes: ['Assuming radioactive decay speeds up when heated.'],
    safetyInfo: ['Purely mathematical educational model; follow ALARA (Time, Distance, Shielding) principles.'],
    references: [{ title: 'IAEA LiveChart of Nuclides', source: 'IAEA Nuclear Data Section' }],
    moleculeIds: [],
    supported2D: {
      available: true,
      modes: ['graph'],
      reasonIfUnavailable: 'Nuclear decay models atomic nuclei rather than covalent molecular bonds.',
    },
    supported3D: {
      available: false,
      modes: [],
      reasonIfUnavailable: '3D covalent molecular conformer is not applicable to single-nuclide nuclear decay.',
    },
  },

  // 15. Coordination Chemistry — Intermediate
  {
    id: 'copper-ammine-ligand-exchange',
    title: 'Copper(II) Aqua vs. Ammine Ligand Exchange',
    domain: 'Coordination Chemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    learningObjectives: [
      'Identify coordinate covalent bonding between transition metal ions and ligands.',
      'Explain ligand-field color shifts from pale blue [Cu(H₂O)₆]²⁺ to deep royal blue [Cu(NH₃)₄(H₂O)₂]²⁺.',
    ],
    scientificBackground:
      'Transition metal cations act as Lewis acids accepting electron pairs from Lewis-base ligands such as H₂O and NH₃.',
    theoreticalExplanation:
      'NH₃ is a stronger-field ligand than H₂O in the spectrochemical series, increasing d-orbital crystal-field splitting Δ and shifting light absorption to shorter wavelengths.',
    chemicalEquations: ['[Cu(H₂O)₆]²⁺(aq) + 4NH₃(aq) ⇌ [Cu(NH₃)₄(H₂O)₂]²⁺(aq) + 4H₂O(l)'],
    chemicalFormulas: ['[Cu(H₂O)₆]²⁺', '[Cu(NH₃)₄(H₂O)₂]²⁺', 'NH₃', 'H₂O'],
    requiredApparatusIds: ['test-tube-rack', 'pipette', 'beaker'],
    chemicalProperties: [
      { label: 'Coordination Number', value: '6 (Jahn–Teller distorted octahedral)', status: 'verified' },
      { label: 'Color Shift', value: 'Pale cyan-blue → Deep royal blue', status: 'verified' },
    ],
    overview:
      'Explore ligand structures (NH₃, H₂O) and stepwise color shift during aqueous Cu²⁺ complexation.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Hexaaquacopper(II)',
        instruction: 'Inspect pale blue [Cu(H₂O)₆]²⁺ solution.',
        observation: 'Pale sky-blue aqueous color.',
        liquidLevel: 0.5,
        liquidColor: '#7dd3fc',
      },
      {
        stepNumber: 2,
        title: 'Excess Ammonia Ligand Exchange',
        instruction: 'Add excess NH₃ ligand.',
        observation: 'Solution turns deep royal blue as [Cu(NH₃)₄(H₂O)₂]²⁺ forms.',
        liquidLevel: 0.65,
        liquidColor: '#2563eb',
      },
    ],
    expectedObservations: ['Dramatic intensification to deep royal blue upon NH₃ coordination.'],
    numericalReadings: [
      { label: 'NH₃ : Cu²⁺ Ligand Ratio', value: '4 : 1', unit: 'mol/mol', note: 'Equatorial replacement' },
    ],
    calculationMethod: 'Stepwise formation constants and spectrochemical splitting comparison.',
    resultsAndInterpretation:
      'Stronger σ-donor NH₃ ligands widen the d–d energy gap Δ, altering absorbed photon energy.',
    scientificConclusion: 'Ligand identity directly tunes coordination geometry and optical absorption.',
    commonMistakes: ['Thinking NH₃ oxidizes or reduces Cu²⁺; copper remains in the +2 oxidation state.'],
    safetyInfo: ['Simulated test-tube observation; aqueous ammonia vapors require fume hood ventilation in real labs.'],
    references: [{ title: 'Crystal Field Theory & Spectrochemical Series', source: 'Chemistry LibreTexts' }],
    moleculeIds: ['ammonia', 'water'],
    supported2D: { available: true, modes: ['molecule', 'apparatus'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 16. Polymer Chemistry — Beginner
  {
    id: 'ethene-addition-polymerization',
    title: 'Addition Polymerization & Degree of Polymerization',
    domain: 'Polymer Chemistry',
    difficulty: 'Beginner',
    estimatedMinutes: 12,
    learningObjectives: [
      'Relate monomer molar mass (M₀) and degree of polymerization (DP) to polymer molar mass.',
      'Contrast thermoplastic addition polymers with condensation polymers.',
    ],
    scientificBackground:
      'Addition polymerization links unsaturated alkene monomers (such as ethene, C₂H₄) without losing small molecules.',
    theoreticalExplanation:
      'Number-average molar mass Mn = DP × M₀. For polyethylene, M₀(C₂H₄) = 28.05 g/mol.',
    chemicalEquations: ['n CH₂=CH₂ → −(CH₂−CH₂)ₙ−'],
    chemicalFormulas: ['C₂H₄', '-(C₂H₄)ₙ-'],
    requiredApparatusIds: ['display-board', 'balance'],
    chemicalProperties: [
      { label: 'Monomer M₀ (C₂H₄)', value: '28.05 g/mol', status: 'verified' },
    ],
    overview:
      'Calculate polymer chain molar mass across degrees of polymerization from DP = 100 to 5,000.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Initiation & Propagation',
        instruction: 'Examine chain growth from DP = 100 to DP = 2000.',
        observation: 'Molar mass scales linearly with chain length.',
      },
    ],
    expectedObservations: ['Linear Mn vs DP relationship with slope 28.05 g/mol.'],
    numericalReadings: [
      { label: 'Mn at DP = 1000', value: '28.05', unit: 'kg/mol', note: '1000 × 28.05 g/mol' },
    ],
    calculationMethod: 'Mn = DP × M₀ using verified IUPAC atomic masses.',
    calculatorId: 'molar-mass',
    graphData: {
      kind: 'concentration',
      title: 'Polyethylene Molar Mass Mn vs Degree of Polymerization',
      xLabel: 'Degree of Polymerization (DP)',
      xUnit: 'units',
      yLabel: 'Molar Mass Mn',
      yUnit: 'kg/mol',
      series: [100, 500, 1000, 2000, 3500, 5000].map((dp) => ({
        x: dp,
        y: Number(((dp * 28.05) / 1000).toFixed(2)),
      })),
    },
    resultsAndInterpretation:
      'Longer polymer chains increase chain entanglement, tensile strength, and melting range.',
    scientificConclusion: 'Controlling DP tailors polymer mechanical performance.',
    commonMistakes: ['Subtracting water mass in addition polymerization (only applies to condensation polymers).'],
    safetyInfo: ['Educational polymer calculation; industrial polymerization uses controlled high-pressure reactors.'],
    references: [{ title: 'Polymer Molecular Weight', source: 'IUPAC Gold Book / LibreTexts' }],
    moleculeIds: ['methane'],
    supported2D: { available: true, modes: ['molecule', 'graph'] },
    supported3D: { available: true, modes: ['molecule'] },
  },

  // 17. Surface Chemistry — Intermediate
  {
    id: 'langmuir-adsorption-isotherm',
    title: 'Langmuir Surface Adsorption Isotherm',
    domain: 'Surface Chemistry',
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    learningObjectives: [
      'Apply the Langmuir monolayer adsorption equation θ = (K·C) / (1 + K·C).',
      'Distinguish physisorption from chemisorption at solid–liquid interfaces.',
    ],
    scientificBackground:
      'Activated carbon removes organic dyes and trace pollutants from water via surface adsorption.',
    theoreticalExplanation:
      'Assuming identical independent surface sites and monolayer saturation, fractional coverage θ approaches 1.0 asymptotically as concentration C increases.',
    chemicalEquations: ['A(aq) + Site(s) ⇌ A-Site(ads)'],
    chemicalFormulas: ['θ = KC / (1 + KC)'],
    requiredApparatusIds: ['beaker', 'balance', 'conical-flask'],
    chemicalProperties: [
      { label: 'Simulated Langmuir K', value: '0.40 L/mg', status: 'simulated' },
    ],
    overview:
      'Plot monolayer surface coverage θ versus equilibrium solute concentration C.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Low Concentration Coverage',
        instruction: 'Evaluate θ at C = 1.0 mg/L.',
        observation: 'θ = 0.286 (28.6% surface sites occupied).',
      },
      {
        stepNumber: 2,
        title: 'High Concentration Saturation',
        instruction: 'Evaluate θ at C = 25.0 mg/L.',
        observation: 'θ = 0.909 (approaching monolayer saturation).',
      },
    ],
    expectedObservations: ['Type I saturation isotherm plateauing below θ = 1.0.'],
    numericalReadings: [
      { label: 'Half-Coverage (θ = 0.5)', value: '2.50', unit: 'mg/L', note: 'C = 1 / K' },
    ],
    calculationMethod: 'Deterministic Langmuir isotherm model.',
    graphData: {
      kind: 'concentration',
      title: 'Langmuir Adsorption Isotherm (K = 0.40 L/mg)',
      xLabel: 'Equilibrium Conc. C',
      xUnit: 'mg/L',
      yLabel: 'Surface Coverage θ',
      yUnit: 'fraction',
      series: [0, 1, 2.5, 5, 10, 15, 25].map((c) => ({
        x: c,
        y: Number(((0.4 * c) / (1 + 0.4 * c)).toFixed(3)),
      })),
      highlightX: 2.5,
      highlightLabel: 'θ = 0.50 at C = 2.5 mg/L',
    },
    resultsAndInterpretation:
      'Once all monolayer sites are occupied, additional solute remains in the bulk phase.',
    scientificConclusion: 'Langmuir isotherms quantify adsorbent capacity in water purification.',
    commonMistakes: ['Applying monolayer Langmuir equations to multilayer BET adsorption without adjustment.'],
    safetyInfo: ['Safe aqueous adsorption modeling.'],
    references: [{ title: 'Adsorption Isotherms', source: 'IUPAC / Chemistry LibreTexts' }],
    moleculeIds: ['caffeine'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 18. Pharmaceutical Chemistry — Advanced
  {
    id: 'aspirin-ph-partitioning',
    title: 'Aspirin (Acetylsalicylic Acid) Ionization & pH Partitioning',
    domain: 'Pharmaceutical Chemistry',
    difficulty: 'Advanced',
    estimatedMinutes: 16,
    learningObjectives: [
      'Calculate ionized vs neutral drug fraction across gastric and intestinal pH using Henderson–Hasselbalch.',
      'Inspect the ester and carboxylic acid functional groups of aspirin in 2D and 3D.',
    ],
    scientificBackground:
      'Weak-acid drugs cross lipid membranes more readily in their uncharged protonated form (HA) than as charged anions (A⁻).',
    theoreticalExplanation:
      'For aspirin (pKₐ ≈ 3.5 at 25 °C), f_neutral = 1 / (1 + 10^(pH − pKₐ)). At gastric pH 1.5, ~99% is neutral; at intestinal pH 7.4, >99.9% is ionized.',
    chemicalEquations: ['C₉H₈O₄(aq) ⇌ H⁺(aq) + C₉H₇O₄⁻(aq)   (pKₐ ≈ 3.5)'],
    chemicalFormulas: ['C₉H₈O₄'],
    requiredApparatusIds: ['ph-meter', 'beaker', 'display-board'],
    chemicalProperties: [
      { label: 'Molecular Formula', value: 'C₉H₈O₄ (180.16 g/mol)', status: 'verified' },
      { label: 'pKₐ (25 °C)', value: '≈ 3.5', status: 'verified' },
    ],
    overview:
      'Inspect aspirin’s 2D/3D structure and compute neutral vs ionized fraction across physiological pH 1–8.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Gastric Environment (pH 1.5)',
        instruction: 'Evaluate neutral fraction at pH 1.5.',
        observation: '99.0% of aspirin exists in neutral HA form.',
      },
      {
        stepNumber: 2,
        title: 'Plasma / Intestinal Environment (pH 7.4)',
        instruction: 'Evaluate neutral fraction at pH 7.4.',
        observation: '99.99% is ionized A⁻, increasing aqueous solubility.',
      },
    ],
    expectedObservations: ['Sigmoidal drop in neutral HA fraction centered at pH = pKₐ = 3.5.'],
    numericalReadings: [
      { label: 'Neutral % at pH 3.5', value: '50.0', unit: '%', note: 'pH = pKₐ' },
    ],
    calculationMethod: 'Henderson–Hasselbalch ionization fraction f_HA = 1 / (1 + 10^(pH − pKₐ)).',
    calculatorId: 'ph-calculator',
    graphData: {
      kind: 'ph',
      title: 'Aspirin Neutral Fraction (%) vs pH (pKₐ = 3.5)',
      xLabel: 'Solution pH',
      xUnit: 'pH',
      yLabel: 'Neutral HA',
      yUnit: '%',
      series: [1, 2, 3, 3.5, 4, 5, 6, 7.4].map((ph) => ({
        x: ph,
        y: Number((100 / (1 + Math.pow(10, ph - 3.5))).toFixed(1)),
      })),
      highlightX: 3.5,
      highlightLabel: 'pKₐ = 3.5 (50%)',
    },
    resultsAndInterpretation:
      'pH-partition theory explains why weak acids favor neutral membrane diffusion at low pH while dissolving rapidly at higher pH.',
    scientificConclusion: 'pKₐ relative to physiological pH governs drug ionization and solubility.',
    commonMistakes: ['Reversing the Henderson–Hasselbalch sign for weak bases vs weak acids.'],
    safetyInfo: ['Educational pharmaceutical chemistry only; not medical advice.'],
    references: [{ title: 'PubChem — Aspirin (CID 2244)', source: 'PubChem (NCBI)' }],
    moleculeIds: ['aspirin'],
    supported2D: { available: true, modes: ['molecule', 'apparatus', 'graph'] },
    supported3D: { available: true, modes: ['molecule', 'lab'] },
  },

  // 19. Green Chemistry — Beginner
  {
    id: 'green-atom-economy',
    title: 'Atom Economy & Waste Minimization Metrics',
    domain: 'Green Chemistry',
    difficulty: 'Beginner',
    estimatedMinutes: 12,
    learningObjectives: [
      'Calculate percentage Atom Economy = (MW desired product / Σ MW reactants) × 100%.',
      'Compare addition reactions (100% atom economy) with elimination/condensation reactions.',
    ],
    scientificBackground:
      'Green Chemistry Principle #2 encourages synthetic methods that maximize incorporation of all reactant atoms into the final desired product.',
    theoreticalExplanation:
      'For Fischer esterification (CH₃COOH 60.05 + C₂H₅OH 46.07 → Ethyl acetate 88.11 + H₂O 18.02), Atom Economy = 88.11 / 106.12 = 83.0%.',
    chemicalEquations: ['CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O'],
    chemicalFormulas: ['CH₃COOC₂H₅', 'H₂O'],
    requiredApparatusIds: ['balance', 'conical-flask'],
    chemicalProperties: [
      { label: 'Ethyl Acetate Atom Economy', value: '83.0%', status: 'verified' },
      { label: 'Water Byproduct Share', value: '17.0%', status: 'verified' },
    ],
    overview:
      'Evaluate molar-mass efficiency of Fischer esterification and compare green synthesis metrics.',
    simulationSteps: [
      {
        stepNumber: 1,
        title: 'Compute Reactant Sum',
        instruction: 'Sum molar masses of acetic acid (60.05) + ethanol (46.07).',
        observation: 'Total reactant mass = 106.12 g/mol.',
      },
      {
        stepNumber: 2,
        title: 'Compute Atom Economy',
        instruction: 'Divide ethyl acetate mass (88.11) by 106.12.',
        observation: '83.0% atom economy with benign water as the only byproduct.',
      },
    ],
    expectedObservations: ['High atom economy with non-toxic H₂O byproduct.'],
    numericalReadings: [
      { label: 'Atom Economy', value: '83.0', unit: '%', note: '88.11 / 106.12 × 100' },
    ],
    calculationMethod: 'IUPAC verified atomic weights via ChemLab Molar Mass Calculator.',
    calculatorId: 'molar-mass',
    graphData: {
      kind: 'concentration',
      title: 'Atom Economy vs Reaction Class (%)',
      xLabel: 'Process Index',
      xUnit: '#',
      yLabel: 'Atom Economy',
      yUnit: '%',
      series: [
        { x: 1, y: 100 },
        { x: 2, y: 83 },
        { x: 3, y: 58 },
      ],
    },
    resultsAndInterpretation:
      'Choosing catalytic pathways with benign byproducts reduces waste treatment cost and environmental impact.',
    scientificConclusion: 'Atom economy complements percentage yield by measuring intrinsic molecular efficiency.',
    commonMistakes: ['Confusing Percentage Yield (experimental efficiency) with Atom Economy (stoichiometric efficiency).'],
    safetyInfo: ['Educational green chemistry metrics study.'],
    references: [{ title: '12 Principles of Green Chemistry', source: 'ACS / EPA' }],
    moleculeIds: ['acetic-acid', 'ethanol', 'water'],
    reactionId: 'fischer-esterification',
    supported2D: { available: true, modes: ['molecule', 'reaction', 'graph'] },
    supported3D: { available: true, modes: ['molecule'] },
  },
];

export function getRichExperimentById(id: string): RichVirtualLabExperiment | undefined {
  return RICH_EXPERIMENTS.find((e) => e.id === id);
}

export function searchRichExperiments(
  query: string,
  domain: ChemistryDomain | 'All' = 'All',
  difficulty: DifficultyLevel | 'All' = 'All'
): RichVirtualLabExperiment[] {
  const q = query.trim().toLowerCase();
  return RICH_EXPERIMENTS.filter((exp) => {
    if (domain !== 'All' && exp.domain !== domain) return false;
    if (difficulty !== 'All' && exp.difficulty !== difficulty) return false;
    if (!q) return true;

    const hay = [
      exp.title,
      exp.domain,
      exp.difficulty,
      exp.overview,
      ...exp.chemicalFormulas,
      ...exp.chemicalEquations,
      ...exp.requiredApparatusIds,
      ...exp.moleculeIds,
    ]
      .join(' ')
      .toLowerCase();

    return hay.includes(q);
  });
}

export function getDomainCounts(): Record<ChemistryDomain, number> {
  const counts = {} as Record<ChemistryDomain, number>;
  for (const d of CHEMISTRY_DOMAINS) counts[d] = 0;
  for (const exp of RICH_EXPERIMENTS) counts[exp.domain] += 1;
  return counts;
}
