import { runChemistryCalculation } from '../calculatorEngine';
import {
  ElectrodeHalfCell,
  GalvanicCellResult,
  PhClassification,
  PhMeasurementResult,
  PhSampleProfile,
  SolubilityResult,
  SolubilitySolute,
  TitrationPoint,
  TitrationPreset,
  TitrationStage,
} from '../../types/virtualLab';

const KW_25C = 1.0e-14;

export const TITRATION_PRESETS: TitrationPreset[] = [
  {
    id: 'hcl-naoh',
    title: 'Strong Acid + Strong Base (HCl / NaOH)',
    analyteName: 'Hydrochloric Acid (Simulated)',
    analyteFormula: 'HCl',
    analyteType: 'strong-acid',
    analyteConcentrationM: 0.1,
    analyteVolumeMl: 25.0,
    titrantName: 'Sodium Hydroxide (Simulated)',
    titrantFormula: 'NaOH',
    titrantConcentrationM: 0.1,
    indicatorName: 'Phenolphthalein',
    indicatorRange: [8.2, 10.0],
    maxBuretteMl: 50.0,
    equivalenceVolumeMl: 25.0,
    equivalencePh: 7.0,
    description:
      '25.0 mL of 0.10 M HCl titrated with 0.10 M NaOH at 25 °C. Produces a sharp vertical pH jump around 25.0 mL.',
    assumptions: [
      '25 °C standard aqueous temperature (Kw = 1.0 × 10⁻¹⁴).',
      'Complete dissociation of HCl and NaOH; activity coefficients approximated as 1.0.',
      'Simulated readings illustrate theoretical stoichiometry and do not replace calibrated lab measurements.',
    ],
  },
  {
    id: 'ch3cooh-naoh',
    title: 'Weak Acid + Strong Base (CH₃COOH / NaOH)',
    analyteName: 'Acetic Acid (Simulated)',
    analyteFormula: 'CH₃COOH',
    analyteType: 'weak-acid',
    ka: 1.8e-5,
    analyteConcentrationM: 0.1,
    analyteVolumeMl: 25.0,
    titrantName: 'Sodium Hydroxide (Simulated)',
    titrantFormula: 'NaOH',
    titrantConcentrationM: 0.1,
    indicatorName: 'Phenolphthalein',
    indicatorRange: [8.2, 10.0],
    maxBuretteMl: 50.0,
    equivalenceVolumeMl: 25.0,
    equivalencePh: 8.72,
    description:
      '25.0 mL of 0.10 M CH₃COOH (Kₐ = 1.8 × 10⁻⁵) titrated with 0.10 M NaOH. Features a buffer region and basic equivalence point (pH ≈ 8.72).',
    assumptions: [
      '25 °C aqueous equilibrium (Kₐ = 1.8 × 10⁻⁵, Kw = 1.0 × 10⁻¹⁴).',
      'Exact charge-balance solver used across initial, buffer, equivalence, and excess-base regions.',
      'Activity coefficients approximated as 1.0; simulated values for educational visualization.',
    ],
  },
];

export const PH_SAMPLE_PROFILES: PhSampleProfile[] = [
  {
    id: 'hcl-010',
    name: '0.10 M Hydrochloric Acid',
    formulaOrSource: 'HCl (aq, strong acid)',
    mode: 'strong-acid',
    concentrationM: 0.1,
    sampleColorHex: '#38bdf8',
    description: 'Strong monoprotic acid that dissociates completely in dilute aqueous solution.',
    safetyNote: 'Simulated sample. Real HCl is corrosive; wear goggles and gloves in a physical lab.',
  },
  {
    id: 'hcl-0001',
    name: '0.001 M Hydrochloric Acid',
    formulaOrSource: 'HCl (aq, dilute strong acid)',
    mode: 'strong-acid',
    concentrationM: 0.001,
    sampleColorHex: '#7dd3fc',
    description: 'Dilute strong acid demonstrating how a 100× dilution raises pH by 2.00 units.',
    safetyNote: 'Simulated sample for educational pH scale comparison.',
  },
  {
    id: 'acetic-010',
    name: '0.10 M Acetic Acid',
    formulaOrSource: 'CH₃COOH (aq, Kₐ = 1.8 × 10⁻⁵)',
    mode: 'weak-acid',
    concentrationM: 0.1,
    ka: 1.8e-5,
    sampleColorHex: '#fde047',
    description: 'Weak organic acid (similar to household vinegar concentration) that only partially ionizes.',
    safetyNote: 'Simulated sample. Even weak acids require eye protection in laboratory settings.',
  },
  {
    id: 'distilled-water',
    name: 'Pure Distilled Water',
    formulaOrSource: 'H₂O (l, 25 °C)',
    mode: 'neutral',
    sampleColorHex: '#bae6fd',
    description: 'Neutral reference at 25 °C where [H⁺] = [OH⁻] = 1.0 × 10⁻⁷ M from water autoionization.',
    safetyNote: 'Safe neutral reference used to verify pH 7.00 calibration.',
  },
  {
    id: 'naoh-0001',
    name: '0.001 M Sodium Hydroxide',
    formulaOrSource: 'NaOH (aq, dilute strong base)',
    mode: 'strong-base',
    concentrationM: 0.001,
    sampleColorHex: '#5eead4',
    description: 'Dilute strong base with pOH = 3.00 and pH = 11.00 at 25 °C.',
    safetyNote: 'Simulated sample. Real NaOH solutions are caustic and irritate skin/eyes.',
  },
  {
    id: 'naoh-010',
    name: '0.10 M Sodium Hydroxide',
    formulaOrSource: 'NaOH (aq, strong base)',
    mode: 'strong-base',
    concentrationM: 0.1,
    sampleColorHex: '#2dd4bf',
    description: 'Standard strong base benchtop titrant with [OH⁻] = 0.10 M and pH = 13.00.',
    safetyNote: 'Simulated sample. Real 0.10 M NaOH requires eye protection and spill awareness.',
  },
];

function extractNumericPh(finalAnswer: string): number | null {
  const match = finalAnswer.match(/pH\s*=\s*(-?\d+(?:\.\d+)?)/i);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

/**
 * Deterministic charge-balance pH solver for monoprotic acid + strong base at 25 °C.
 * Monotonically decreasing f(pH) solved by bisection on [0, 14].
 */
function solveChargeBalancePh(
  ca: number,
  cb: number,
  analyteType: 'strong-acid' | 'weak-acid',
  ka?: number
): number {
  const evalChargeBalance = (ph: number): number => {
    const h = Math.pow(10, -ph);
    const oh = KW_25C / h;
    const anion =
      analyteType === 'strong-acid'
        ? ca
        : ca * ((ka ?? 1.8e-5) / (h + (ka ?? 1.8e-5)));
    return cb + h - oh - anion;
  };

  let low = 0.0;
  let high = 14.0;
  for (let i = 0; i < 64; i++) {
    const mid = (low + high) / 2;
    const f = evalChargeBalance(mid);
    if (f > 0) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return (low + high) / 2;
}

export function getIndicatorVisual(
  ph: number,
  preset: TitrationPreset
): { colorHex: string; label: string } {
  const [low, high] = preset.indicatorRange;
  if (ph < low) {
    return {
      colorHex: '#cbd5e1',
      label: `${preset.indicatorName}: Colorless (Acidic)`,
    };
  }
  if (ph <= high) {
    return {
      colorHex: '#f9a8d4',
      label: `${preset.indicatorName}: Faint Pink (Endpoint Zone)`,
    };
  }
  return {
    colorHex: '#ec4899',
    label: `${preset.indicatorName}: Deep Pink (Alkaline)`,
  };
}

function classifyTitrationStage(
  volumeMl: number,
  preset: TitrationPreset
): { stage: TitrationStage; explanation: string } {
  const eq = preset.equivalenceVolumeMl;
  const diff = volumeMl - eq;

  if (volumeMl <= 0.001) {
    return {
      stage: 'initial',
      explanation: `Initial analyte: ${preset.analyteVolumeMl.toFixed(1)} mL of ${preset.analyteConcentrationM.toFixed(2)} M ${preset.analyteFormula}. Open the stopcock to begin adding ${preset.titrantFormula}.`,
    };
  }
  if (Math.abs(diff) <= 0.05) {
    return {
      stage: 'at-equivalence',
      explanation: `Equivalence point reached at ${eq.toFixed(1)} mL (pH ${preset.equivalencePh.toFixed(2)}): moles of added ${preset.titrantFormula} equal initial moles of ${preset.analyteFormula}.`,
    };
  }
  if (diff < 0 && Math.abs(diff) <= 1.2) {
    return {
      stage: 'near-endpoint',
      explanation: `Approaching equivalence point (${Math.abs(diff).toFixed(1)} mL remaining). Add drops slowly (+0.1 mL) because pH rises steeply near ${eq.toFixed(1)} mL.`,
    };
  }
  if (diff < 0) {
    return {
      stage: 'before-equivalence',
      explanation:
        preset.analyteType === 'weak-acid'
          ? `Buffer region: ${preset.analyteFormula} and its conjugate base CH₃COO⁻ coexist, resisting rapid pH change.`
          : `Excess ${preset.analyteFormula} remains in the flask; added OH⁻ neutralizes H⁺ stoichiometrically.`,
    };
  }
  return {
    stage: 'past-equivalence',
    explanation: `Past equivalence point: all ${preset.analyteFormula} is neutralized and excess ${preset.titrantFormula} controls the alkaline pH.`,
  };
}

export function calculateTitrationPoint(
  preset: TitrationPreset,
  rawAddedVolumeMl: number
): TitrationPoint {
  if (
    !Number.isFinite(rawAddedVolumeMl) ||
    rawAddedVolumeMl < 0 ||
    preset.analyteVolumeMl <= 0 ||
    preset.analyteConcentrationM <= 0 ||
    preset.titrantConcentrationM <= 0
  ) {
    throw new Error('Invalid titration parameters: volumes and concentrations must be non-negative.');
  }

  const volumeMl = Math.min(preset.maxBuretteMl, Math.max(0, Number(rawAddedVolumeMl.toFixed(2))));

  let ph: number;
  if (volumeMl === 0) {
    // Reuse Chemistry Toolkit pH calculator for initial analyte state
    const calc = runChemistryCalculation(
      'ph-calculator',
      {
        concentration: String(preset.analyteConcentrationM),
        ka: preset.ka ? String(preset.ka) : '',
      },
      { acidType: preset.analyteType }
    );
    const parsed = calc.ok ? extractNumericPh(calc.finalAnswer) : null;
    ph =
      parsed ??
      solveChargeBalancePh(
        preset.analyteConcentrationM,
        0,
        preset.analyteType,
        preset.ka
      );
  } else {
    const totalVol = preset.analyteVolumeMl + volumeMl;
    const ca = (preset.analyteConcentrationM * preset.analyteVolumeMl) / totalVol;
    const cb = (preset.titrantConcentrationM * volumeMl) / totalVol;
    ph = solveChargeBalancePh(ca, cb, preset.analyteType, preset.ka);
  }

  const clampedPh = Number(Math.max(0, Math.min(14, ph)).toFixed(2));
  const indicator = getIndicatorVisual(clampedPh, preset);
  const { stage, explanation } = classifyTitrationStage(volumeMl, preset);

  return {
    volumeMl,
    ph: clampedPh,
    stage,
    indicatorColorHex: indicator.colorHex,
    indicatorLabel: indicator.label,
    explanation,
  };
}

export function generateTitrationCurve(
  preset: TitrationPreset
): { volumeMl: number; ph: number }[] {
  const volumes = new Set<number>();
  for (let v = 0; v <= preset.maxBuretteMl; v += 2) {
    volumes.add(Number(v.toFixed(2)));
  }
  // High-resolution sampling around equivalence point
  const eq = preset.equivalenceVolumeMl;
  for (let delta = -2.0; delta <= 2.0; delta += 0.25) {
    const v = Number((eq + delta).toFixed(2));
    if (v >= 0 && v <= preset.maxBuretteMl) {
      volumes.add(v);
    }
  }
  volumes.add(eq);

  return Array.from(volumes)
    .sort((a, b) => a - b)
    .map((v) => {
      const pt = calculateTitrationPoint(preset, v);
      return { volumeMl: pt.volumeMl, ph: pt.ph };
    });
}

export function classifyPh(ph: number): PhClassification {
  if (ph < 6.95) return 'Acidic';
  if (ph > 7.05) return 'Alkaline';
  return 'Neutral';
}

export function measurePhSample(sample: PhSampleProfile): PhMeasurementResult {
  if (sample.mode === 'neutral') {
    const ph = 7.0;
    return {
      ph,
      poh: 7.0,
      hydrogenIonM: 1.0e-7,
      hydroxideIonM: 1.0e-7,
      classification: 'Neutral',
      formula: 'Kw = [H⁺][OH⁻] = 1.0 × 10⁻¹⁴  →  pH = −log₁₀(1.0 × 10⁻⁷) = 7.00',
      explanation:
        'At 25 °C, pure water autoionizes equally into H⁺ and OH⁻ ions (1.0 × 10⁻⁷ M each), giving an exact neutral pH of 7.00.',
      assumptions: ['25 °C standard temperature (Kw = 1.0 × 10⁻¹⁴).', 'CO₂ absorption neglected.'],
    };
  }

  if (!sample.concentrationM || sample.concentrationM <= 0) {
    throw new Error('Sample concentration must be a positive number.');
  }

  // Reuse Chemistry Toolkit pH calculator
  const calc = runChemistryCalculation(
    'ph-calculator',
    {
      concentration: String(sample.concentrationM),
      ka: sample.ka ? String(sample.ka) : '',
    },
    { acidType: sample.mode }
  );

  if (!calc.ok) {
    throw new Error(calc.error);
  }

  const parsedPh = extractNumericPh(calc.finalAnswer);
  if (parsedPh === null) {
    throw new Error('Unable to parse deterministic pH result.');
  }

  const ph = Number(parsedPh.toFixed(2));
  const poh = Number((14 - ph).toFixed(2));
  const hydrogenIonM = Math.pow(10, -ph);
  const hydroxideIonM = Math.pow(10, -poh);
  const classification = classifyPh(ph);

  const explanation =
    classification === 'Acidic'
      ? `Because pH = ${ph.toFixed(2)} (< 7.00), [H⁺] = ${hydrogenIonM.toExponential(2)} M exceeds [OH⁻] = ${hydroxideIonM.toExponential(2)} M.`
      : `Because pH = ${ph.toFixed(2)} (> 7.00), [OH⁻] = ${hydroxideIonM.toExponential(2)} M exceeds [H⁺] = ${hydrogenIonM.toExponential(2)} M.`;

  return {
    ph,
    poh,
    hydrogenIonM,
    hydroxideIonM,
    classification,
    formula: calc.formula,
    explanation,
    assumptions: calc.assumptions,
  };
}

// ============================================================================
// Phase 5: Solubility vs. Temperature Simulation
// ============================================================================

export const SOLUBILITY_SOLUTES: SolubilitySolute[] = [
  {
    id: 'kno3',
    name: 'Potassium Nitrate',
    formula: 'KNO₃',
    solutionColorHex: '#7dd3fc',
    crystalColorHex: '#f8fafc',
    enthalpyNote: 'Strongly endothermic dissolution (ΔH_sol = +34.9 kJ/mol): solubility rises steeply with temperature.',
    reference: 'IUPAC-NIST Solubility Data Series / CRC Handbook (g per 100 g H₂O)',
    points: [
      { tempC: 0, solubilityGPer100g: 13.9 },
      { tempC: 10, solubilityGPer100g: 21.2 },
      { tempC: 20, solubilityGPer100g: 31.6 },
      { tempC: 30, solubilityGPer100g: 45.8 },
      { tempC: 40, solubilityGPer100g: 61.3 },
      { tempC: 50, solubilityGPer100g: 85.5 },
      { tempC: 60, solubilityGPer100g: 109.0 },
      { tempC: 80, solubilityGPer100g: 169.0 },
    ],
  },
  {
    id: 'nacl',
    name: 'Sodium Chloride',
    formula: 'NaCl',
    solutionColorHex: '#bae6fd',
    crystalColorHex: '#e2e8f0',
    enthalpyNote: 'Nearly athermal dissolution (ΔH_sol = +3.9 kJ/mol): solubility changes very little from 0 °C to 80 °C.',
    reference: 'IUPAC-NIST Solubility Data Series / CRC Handbook (g per 100 g H₂O)',
    points: [
      { tempC: 0, solubilityGPer100g: 35.7 },
      { tempC: 10, solubilityGPer100g: 35.8 },
      { tempC: 20, solubilityGPer100g: 36.0 },
      { tempC: 30, solubilityGPer100g: 36.3 },
      { tempC: 40, solubilityGPer100g: 36.6 },
      { tempC: 50, solubilityGPer100g: 37.0 },
      { tempC: 60, solubilityGPer100g: 37.3 },
      { tempC: 80, solubilityGPer100g: 38.4 },
    ],
  },
  {
    id: 'cuso4',
    name: 'Copper(II) Sulfate (anhydrous basis)',
    formula: 'CuSO₄',
    solutionColorHex: '#0284c7',
    crystalColorHex: '#38bdf8',
    enthalpyNote: 'Moderately endothermic dissolution: aqueous Cu²⁺ ions impart a deeper blue color as dissolved concentration rises.',
    reference: 'CRC Handbook of Chemistry and Physics (g anhydrous CuSO₄ per 100 g H₂O)',
    points: [
      { tempC: 0, solubilityGPer100g: 14.3 },
      { tempC: 10, solubilityGPer100g: 17.4 },
      { tempC: 20, solubilityGPer100g: 20.7 },
      { tempC: 30, solubilityGPer100g: 25.0 },
      { tempC: 40, solubilityGPer100g: 28.5 },
      { tempC: 60, solubilityGPer100g: 40.0 },
      { tempC: 80, solubilityGPer100g: 55.0 },
    ],
  },
];

export function calculateSolubilityAtTemp(
  solute: SolubilitySolute,
  rawTempC: number,
  rawAddedMassG: number
): SolubilityResult {
  if (!Number.isFinite(rawTempC) || !Number.isFinite(rawAddedMassG) || rawAddedMassG < 0) {
    throw new Error('Temperature must be finite and added solute mass must be non-negative.');
  }

  const pts = solute.points;
  const minT = pts[0].tempC;
  const maxT = pts[pts.length - 1].tempC;
  const tempC = Math.max(minT, Math.min(maxT, Number(rawTempC.toFixed(1))));
  const addedMassG = Number(rawAddedMassG.toFixed(1));

  let maxSolubilityG = pts[pts.length - 1].solubilityGPer100g;
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    if (tempC >= p1.tempC && tempC <= p2.tempC) {
      const frac = (tempC - p1.tempC) / (p2.tempC - p1.tempC || 1);
      maxSolubilityG = p1.solubilityGPer100g + frac * (p2.solubilityGPer100g - p1.solubilityGPer100g);
      break;
    }
  }

  maxSolubilityG = Number(maxSolubilityG.toFixed(1));
  const dissolvedG = Number(Math.min(addedMassG, maxSolubilityG).toFixed(1));
  const precipitateG = Number(Math.max(0, addedMassG - maxSolubilityG).toFixed(1));
  const massPercent = Number(((dissolvedG / (100 + dissolvedG)) * 100).toFixed(1));

  let saturationState: SolubilityResult['saturationState'] = 'Unsaturated';
  let explanation = `At ${tempC.toFixed(0)} °C, all ${dissolvedG.toFixed(1)} g of ${solute.formula} dissolves in 100 g H₂O (capacity: ${maxSolubilityG.toFixed(1)} g).`;
  if (precipitateG > 0.05) {
    saturationState = 'Precipitate Present';
    explanation = `Added ${addedMassG.toFixed(1)} g exceeds the ${tempC.toFixed(0)} °C solubility limit (${maxSolubilityG.toFixed(1)} g / 100 g H₂O), leaving ${precipitateG.toFixed(1)} g of undissolved/crystallized ${solute.formula} at the beaker base.`;
  } else if (Math.abs(addedMassG - maxSolubilityG) <= 0.2 && addedMassG > 0) {
    saturationState = 'Saturated';
    explanation = `Solution is saturated at ${tempC.toFixed(0)} °C (${dissolvedG.toFixed(1)} g per 100 g H₂O). Any cooling or extra solute will initiate crystallization.`;
  }

  return {
    tempC,
    addedMassG,
    maxSolubilityG,
    dissolvedG,
    precipitateG,
    saturationState,
    massPercent,
    explanation,
    assumptions: [
      'Solvent mass fixed at 100.0 g pure H₂O (1 atm, 0–80 °C valid range).',
      'Piecewise linear interpolation between verified reference solubility points.',
      'Simulated equilibrium: kinetic supersaturation metastability is represented as crystallization.',
    ],
  };
}

// ============================================================================
// Phase 5: Galvanic Cell Voltage Simulation
// ============================================================================

export const STANDARD_ELECTRODES: ElectrodeHalfCell[] = [
  {
    id: 'zn',
    label: 'Zinc (Zn²⁺ / Zn)',
    metalSymbol: 'Zn',
    ionFormula: 'Zn²⁺',
    halfReaction: 'Zn²⁺(aq) + 2e⁻ → Zn(s)',
    e0RedV: -0.76,
    nElectrons: 2,
    metalColorHex: '#94a3b8',
    solutionColorHex: '#e2e8f0',
  },
  {
    id: 'fe',
    label: 'Iron (Fe²⁺ / Fe)',
    metalSymbol: 'Fe',
    ionFormula: 'Fe²⁺',
    halfReaction: 'Fe²⁺(aq) + 2e⁻ → Fe(s)',
    e0RedV: -0.44,
    nElectrons: 2,
    metalColorHex: '#64748b',
    solutionColorHex: '#bbf7d0',
  },
  {
    id: 'cu',
    label: 'Copper (Cu²⁺ / Cu)',
    metalSymbol: 'Cu',
    ionFormula: 'Cu²⁺',
    halfReaction: 'Cu²⁺(aq) + 2e⁻ → Cu(s)',
    e0RedV: 0.34,
    nElectrons: 2,
    metalColorHex: '#d97706',
    solutionColorHex: '#38bdf8',
  },
  {
    id: 'ag',
    label: 'Silver (Ag⁺ / Ag)',
    metalSymbol: 'Ag',
    ionFormula: 'Ag⁺',
    halfReaction: 'Ag⁺(aq) + e⁻ → Ag(s)',
    e0RedV: 0.8,
    nElectrons: 1,
    metalColorHex: '#f1f5f9',
    solutionColorHex: '#e0f2fe',
  },
];

function lcm(a: number, b: number): number {
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  return (a * b) / gcd(a, b);
}

export function calculateGalvanicCell(
  leftElectrode: ElectrodeHalfCell,
  rightElectrode: ElectrodeHalfCell,
  leftConcM: number,
  rightConcM: number,
  tempC = 25
): GalvanicCellResult {
  if (
    !Number.isFinite(leftConcM) ||
    !Number.isFinite(rightConcM) ||
    leftConcM <= 0 ||
    rightConcM <= 0
  ) {
    throw new Error('Half-cell ion concentrations must be positive (> 0 M).');
  }
  const tempK = tempC + 273.15;
  if (tempK <= 0) {
    throw new Error('Absolute temperature must be > 0 K.');
  }

  const isSame = leftElectrode.id === rightElectrode.id;
  const leftIsCathode = leftElectrode.e0RedV > rightElectrode.e0RedV;
  const cathode = isSame
    ? rightElectrode
    : leftIsCathode
      ? leftElectrode
      : rightElectrode;
  const anode = isSame
    ? leftElectrode
    : leftIsCathode
      ? rightElectrode
      : leftElectrode;
  const anodeSide: GalvanicCellResult['anodeSide'] = isSame
    ? 'none'
    : leftIsCathode
      ? 'right'
      : 'left';

  const nTransferred = lcm(anode.nElectrons, cathode.nElectrons);
  const anodeCoeff = nTransferred / anode.nElectrons;
  const cathodeCoeff = nTransferred / cathode.nElectrons;

  const anodeConc = anodeSide === 'right' ? rightConcM : leftConcM;
  const cathodeConc = anodeSide === 'right' ? leftConcM : rightConcM;
  const q = Math.pow(anodeConc, anodeCoeff) / Math.pow(cathodeConc, cathodeCoeff);

  // Reuse Chemistry Toolkit deterministic calculators
  const stdRes = runChemistryCalculation('cell-potential', {
    cathode: String(cathode.e0RedV),
    anode: String(anode.e0RedV),
    n: String(nTransferred),
  }, {});
  if (!stdRes.ok) throw new Error(stdRes.error);

  const e0CellV = Number((cathode.e0RedV - anode.e0RedV).toFixed(3));
  const deltaG0KjMol = Number(((-nTransferred * 96485 * e0CellV) / 1000).toFixed(1));

  const nernstRes = runChemistryCalculation(
    'nernst-equation',
    {
      e0: String(e0CellV),
      n: String(nTransferred),
      q: String(q),
      temp: String(tempK),
    },
    { temp: 'K' }
  );
  if (!nernstRes.ok) throw new Error(nernstRes.error);

  const eCellV = Number(
    (e0CellV - ((8.3145 * tempK) / (nTransferred * 96485)) * Math.log(q)).toFixed(3)
  );

  const isStandardState =
    Math.abs(leftConcM - 1.0) < 0.001 &&
    Math.abs(rightConcM - 1.0) < 0.001 &&
    Math.abs(tempC - 25) < 0.1;

  const electronFlowDirection: GalvanicCellResult['electronFlowDirection'] =
    eCellV <= 0.0005
      ? 'none'
      : anodeSide === 'left'
        ? 'left-to-right'
        : 'right-to-left';

  const overallEquation = isSame
    ? `No net redox reaction (${leftElectrode.metalSymbol} | ${leftElectrode.ionFormula} || ${rightElectrode.ionFormula} | ${rightElectrode.metalSymbol})`
    : `${anodeCoeff > 1 ? anodeCoeff : ''}${anode.metalSymbol}(s) + ${cathodeCoeff > 1 ? cathodeCoeff : ''}${cathode.ionFormula}(aq) → ${anodeCoeff > 1 ? anodeCoeff : ''}${anode.ionFormula}(aq) + ${cathodeCoeff > 1 ? cathodeCoeff : ''}${cathode.metalSymbol}(s)`;

  const explanation = isSame
    ? 'Identical electrodes produce E°_cell = 0.000 V because both half-cells have equal standard reduction potentials.'
    : `${cathode.metalSymbol} (E° = ${cathode.e0RedV.toFixed(2)} V) has the higher reduction potential and acts as the cathode (reduction), while ${anode.metalSymbol} (E° = ${anode.e0RedV.toFixed(2)} V) is oxidized at the anode. Electrons flow from anode to cathode through the external wire.`;

  return {
    anode,
    cathode,
    anodeSide,
    e0CellV,
    eCellV,
    deltaG0KjMol,
    nTransferred,
    reactionQuotientQ: Number(q.toFixed(4)),
    isStandardState,
    overallEquation,
    electronFlowDirection,
    explanation,
    assumptions: [
      'Standard E°_red values at 298.15 K (IUPAC/NIST); activity coefficients approximated as 1.0.',
      'Salt bridge maintains electrical neutrality without liquid-junction potential.',
      'Reuses ChemLab Cell Potential & Nernst Equation deterministic engines.',
    ],
  };
}
