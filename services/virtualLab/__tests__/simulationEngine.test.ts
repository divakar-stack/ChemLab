import {
  calculateGalvanicCell,
  calculateSolubilityAtTemp,
  calculateTitrationPoint,
  classifyPh,
  generateTitrationCurve,
  measurePhSample,
  PH_SAMPLE_PROFILES,
  SOLUBILITY_SOLUTES,
  STANDARD_ELECTRODES,
  TITRATION_PRESETS,
} from '../simulationEngine';

function assertOk(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(`Assertion failed (${message}): expected ${String(expected)}, got ${String(actual)}`);
  }
}

function assertThrows(fn: () => unknown, pattern: RegExp, message: string): void {
  let threw = false;
  try {
    fn();
  } catch (err) {
    threw = true;
    const msg = err instanceof Error ? err.message : String(err);
    assertOk(pattern.test(msg), `${message} (error "${msg}" did not match ${pattern})`);
  }
  assertOk(threw, `${message} (expected error to be thrown)`);
}

function approxEqual(actual: number, expected: number, tolerance = 0.03, label = ''): void {
  assertOk(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`
  );
}

export function runVirtualLabPhase2Tests(): number {
  let passed = 0;

  // 1. Strong Acid + Strong Base (0.10 M HCl + 0.10 M NaOH)
  const hcl = TITRATION_PRESETS[0];
  const p0 = calculateTitrationPoint(hcl, 0);
  approxEqual(p0.ph, 1.0, 0.02, 'HCl initial pH');
  assertEqual(p0.stage, 'initial', 'HCl initial stage');
  passed++;

  const p10 = calculateTitrationPoint(hcl, 10);
  approxEqual(p10.ph, 1.37, 0.02, 'HCl at 10 mL');
  assertEqual(p10.stage, 'before-equivalence', 'HCl 10 mL stage');
  passed++;

  const p245 = calculateTitrationPoint(hcl, 24.5);
  assertEqual(p245.stage, 'near-endpoint', 'HCl 24.5 mL stage');
  passed++;

  const pEq = calculateTitrationPoint(hcl, 25.0);
  approxEqual(pEq.ph, 7.0, 0.02, 'HCl equivalence pH');
  assertEqual(pEq.stage, 'at-equivalence', 'HCl eq stage');
  passed++;

  const p50 = calculateTitrationPoint(hcl, 50.0);
  approxEqual(p50.ph, 12.52, 0.02, 'HCl at 50 mL');
  assertEqual(p50.stage, 'past-equivalence', 'HCl 50 mL stage');
  assertEqual(p50.indicatorColorHex, '#ec4899', 'HCl 50 mL indicator color');
  passed++;

  // 2. Weak Acid + Strong Base (0.10 M CH3COOH + 0.10 M NaOH)
  const hac = TITRATION_PRESETS[1];
  const hac0 = calculateTitrationPoint(hac, 0);
  approxEqual(hac0.ph, 2.87, 0.03, 'Acetic acid initial pH');
  passed++;

  const hacHalf = calculateTitrationPoint(hac, 12.5);
  approxEqual(hacHalf.ph, 4.74, 0.03, 'Acetic acid half-equivalence pH');
  passed++;

  const hacEq = calculateTitrationPoint(hac, 25.0);
  approxEqual(hacEq.ph, 8.72, 0.03, 'Acetic acid equivalence pH');
  assertEqual(hacEq.indicatorColorHex, '#f9a8d4', 'Acetic acid eq indicator');
  passed++;

  // 3. Invalid Input Handling
  assertThrows(() => calculateTitrationPoint(hcl, -1), /non-negative/i, 'Negative volume');
  assertThrows(() => calculateTitrationPoint(hcl, Number.NaN), /non-negative/i, 'NaN volume');
  passed++;

  // 4. Curve Data Validation
  for (const preset of TITRATION_PRESETS) {
    const curve = generateTitrationCurve(preset);
    assertOk(curve.length >= 35, 'Curve should have sufficient resolution');
    assertOk(
      curve.some((pt) => Math.abs(pt.volumeMl - preset.equivalenceVolumeMl) < 0.01),
      'Curve should include equivalence volume'
    );
    for (let i = 1; i < curve.length; i++) {
      assertOk(curve[i].volumeMl > curve[i - 1].volumeMl, 'Volume strictly increasing');
      assertOk(curve[i].ph >= curve[i - 1].ph, 'pH monotonically non-decreasing');
      assertOk(curve[i].ph >= 0 && curve[i].ph <= 14, 'pH within [0, 14]');
    }
    passed++;
  }

  // 5. pH Measurement Sample Profiles
  const expected: Record<string, { ph: number; cls: 'Acidic' | 'Neutral' | 'Alkaline' }> = {
    'hcl-010': { ph: 1.0, cls: 'Acidic' },
    'hcl-0001': { ph: 3.0, cls: 'Acidic' },
    'acetic-010': { ph: 2.87, cls: 'Acidic' },
    'distilled-water': { ph: 7.0, cls: 'Neutral' },
    'naoh-0001': { ph: 11.0, cls: 'Alkaline' },
    'naoh-010': { ph: 13.0, cls: 'Alkaline' },
  };

  for (const sample of PH_SAMPLE_PROFILES) {
    const res = measurePhSample(sample);
    const exp = expected[sample.id];
    approxEqual(res.ph, exp.ph, 0.03, `Sample ${sample.id}`);
    assertEqual(res.classification, exp.cls, `Class ${sample.id}`);
    approxEqual(res.ph + res.poh, 14.0, 0.02, `pH+pOH ${sample.id}`);
    passed++;
  }

  assertEqual(classifyPh(6.5), 'Acidic', 'classify 6.5');
  assertEqual(classifyPh(7.0), 'Neutral', 'classify 7.0');
  assertEqual(classifyPh(7.5), 'Alkaline', 'classify 7.5');
  passed++;

  // 6. Solubility vs. Temperature
  const kno3 = SOLUBILITY_SOLUTES[0];
  const sol20 = calculateSolubilityAtTemp(kno3, 20, 40);
  approxEqual(sol20.maxSolubilityG, 31.6, 0.1, 'KNO3 at 20C');
  approxEqual(sol20.dissolvedG, 31.6, 0.1, 'KNO3 dissolved at 20C');
  approxEqual(sol20.precipitateG, 8.4, 0.1, 'KNO3 precipitate at 20C');
  assertEqual(sol20.saturationState, 'Precipitate Present', 'KNO3 precipitate state');
  passed++;

  const sol60 = calculateSolubilityAtTemp(kno3, 60, 40);
  approxEqual(sol60.maxSolubilityG, 109.0, 0.1, 'KNO3 at 60C');
  approxEqual(sol60.precipitateG, 0, 0.01, 'KNO3 no precipitate at 60C');
  assertEqual(sol60.saturationState, 'Unsaturated', 'KNO3 unsaturated at 60C');
  assertThrows(() => calculateSolubilityAtTemp(kno3, 20, -5), /non-negative/i, 'Negative solute mass');
  passed++;

  // 7. Galvanic Cell Voltage (Standard & Nernst)
  const zn = STANDARD_ELECTRODES[0];
  const cu = STANDARD_ELECTRODES[2];
  const ag = STANDARD_ELECTRODES[3];

  const daniellStd = calculateGalvanicCell(zn, cu, 1.0, 1.0, 25);
  approxEqual(daniellStd.e0CellV, 1.1, 0.005, 'Daniell E0');
  approxEqual(daniellStd.eCellV, 1.1, 0.005, 'Daniell E at 1M');
  assertEqual(daniellStd.anode.id, 'zn', 'Daniell anode Zn');
  assertEqual(daniellStd.cathode.id, 'cu', 'Daniell cathode Cu');
  assertEqual(daniellStd.electronFlowDirection, 'left-to-right', 'Daniell electron flow');
  passed++;

  const daniellNernst = calculateGalvanicCell(zn, cu, 1.0, 0.01, 25);
  // Q = 1.0 / 0.01 = 100 -> E = 1.100 - 0.0296 * 2 = 1.041 V
  approxEqual(daniellNernst.eCellV, 1.041, 0.005, 'Daniell Nernst Q=100');
  assertEqual(daniellNernst.isStandardState, false, 'Daniell non-standard flag');
  passed++;

  const cuAg = calculateGalvanicCell(ag, cu, 1.0, 1.0, 25);
  approxEqual(cuAg.e0CellV, 0.46, 0.005, 'Cu-Ag E0');
  assertEqual(cuAg.nTransferred, 2, 'Cu-Ag n=2');
  assertEqual(cuAg.electronFlowDirection, 'right-to-left', 'Cu-Ag electron flow');
  passed++;

  const sameCell = calculateGalvanicCell(cu, cu, 1.0, 1.0, 25);
  approxEqual(sameCell.eCellV, 0, 0.001, 'Identical electrodes E=0');
  assertThrows(() => calculateGalvanicCell(zn, cu, 0, 1.0, 25), /positive/i, 'Zero ion concentration');
  passed++;

  return passed;
}

const totalPassed = runVirtualLabPhase2Tests();
if (typeof console !== 'undefined') {
  console.log(`ALL VIRTUAL LAB SIMULATION TESTS PASSED (${totalPassed} test groups)`);
}
