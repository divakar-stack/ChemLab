import { ELEMENTS } from '@/data/elementsData';
import {
  balanceChemicalEquation,
  parseChemicalFormula,
} from '@/services/equationBalancer';

export interface CalculationSuccess {
  ok: true;
  finalAnswer: string;
  significantFigures: number;
  given: string[];
  required: string;
  formula: string;
  variableMeanings: string[];
  unitConversions: string[];
  substitution: string;
  steps: string[];
  assumptions: string[];
}

export interface CalculationError {
  ok: false;
  error: string;
}

export type CalculationOutcome = CalculationSuccess | CalculationError;

export type CalcInputMap = Record<string, string>;
export type CalcUnitMap = Record<string, string>;

const R_LATM = 0.082057366; // L·atm·mol⁻¹·K⁻¹
const R_J = 8.314462618; // J·mol⁻¹·K⁻¹
const AVOGADRO = 6.02214076e23; // mol⁻¹
const FARADAY = 96485.33212; // C·mol⁻¹

export const ATOMIC_MASS_MAP: Record<string, number> = Object.fromEntries(
  ELEMENTS.map((el) => {
    const cleaned = el.atomicMass.replace(/[()]/g, '');
    const parsed = parseFloat(cleaned);
    return [el.symbol, Number.isFinite(parsed) ? parsed : 0];
  })
);

export function computeFormulaMass(
  formula: string
): { mass: number; atoms: Record<string, number> } | null {
  const atoms = parseChemicalFormula(formula);
  if (!atoms) return null;
  let mass = 0;
  for (const [sym, cnt] of Object.entries(atoms)) {
    const aw = ATOMIC_MASS_MAP[sym];
    if (!aw || aw <= 0) return null;
    mass += aw * cnt;
  }
  return { mass, atoms };
}

export function countSigFigs(raw: string): number {
  const cleaned = raw.trim().replace(/^[+-]/, '').split(/[eE]/)[0];
  if (!cleaned || !/[1-9]/.test(cleaned)) return 3;
  if (cleaned.includes('.')) {
    const noLeading = cleaned.replace(/^0+\.?0*/, '').replace('.', '');
    return Math.max(2, noLeading.length);
  }
  const trimmed = cleaned.replace(/^0+/, '').replace(/0+$/, '');
  return Math.max(2, trimmed.length);
}

export function formatSigFigs(num: number, sigFigs: number): string {
  if (!Number.isFinite(num)) return 'NaN';
  if (num === 0) return '0';
  const clamped = Math.max(2, Math.min(6, sigFigs));
  if (Math.abs(num) >= 1e5 || (Math.abs(num) > 0 && Math.abs(num) < 1e-3)) {
    return num.toExponential(clamped - 1);
  }
  return Number(num.toPrecision(clamped)).toString();
}

function parsePositive(
  val: string | undefined,
  label: string
): { ok: true; value: number; sf: number } | { ok: false; error: string } {
  if (!val || !val.trim()) {
    return { ok: false, error: `Please enter a value for ${label}.` };
  }
  const n = Number(val.trim());
  if (!Number.isFinite(n) || n <= 0) {
    return { ok: false, error: `${label} must be a positive number (> 0).` };
  }
  return { ok: true, value: n, sf: countSigFigs(val) };
}

function parseNumber(
  val: string | undefined,
  label: string
): { ok: true; value: number; sf: number } | { ok: false; error: string } {
  if (!val || !val.trim()) {
    return { ok: false, error: `Please enter a value for ${label}.` };
  }
  const n = Number(val.trim());
  if (!Number.isFinite(n)) {
    return { ok: false, error: `${label} must be a valid number.` };
  }
  return { ok: true, value: n, sf: countSigFigs(val) };
}

function toGrams(val: number, unit: string): { g: number; note: string } {
  if (unit === 'kg') return { g: val * 1000, note: `${val} kg = ${val * 1000} g` };
  if (unit === 'mg') return { g: val / 1000, note: `${val} mg = ${val / 1000} g` };
  return { g: val, note: `${val} g (no conversion needed)` };
}

function toLiters(val: number, unit: string): { l: number; note: string } {
  if (unit === 'mL') return { l: val / 1000, note: `${val} mL = ${val / 1000} L` };
  return { l: val, note: `${val} L (no conversion needed)` };
}

function toKelvin(val: number, unit: string): { k: number; note: string } {
  if (unit === '°C') return { k: val + 273.15, note: `${val} °C = ${(val + 273.15).toFixed(2)} K` };
  return { k: val, note: `${val} K (no conversion needed)` };
}

function toAtm(val: number, unit: string): { atm: number; note: string } {
  if (unit === 'kPa') return { atm: val / 101.325, note: `${val} kPa = ${(val / 101.325).toFixed(4)} atm` };
  if (unit === 'mmHg') return { atm: val / 760, note: `${val} mmHg = ${(val / 760).toFixed(4)} atm` };
  return { atm: val, note: `${val} atm (no conversion needed)` };
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function runChemistryCalculation(
  calcId: string,
  inputs: CalcInputMap,
  units: CalcUnitMap
): CalculationOutcome {
  switch (calcId) {
    case 'molar-mass': {
      const formula = (inputs.formula ?? '').trim();
      const res = computeFormulaMass(formula);
      if (!res) {
        return { ok: false, error: 'Enter a valid chemical formula (e.g., H2SO4, Ca(OH)2, C6H12O6).' };
      }
      const breakdown = Object.entries(res.atoms)
        .map(([el, cnt]) => `${cnt} × ${ATOMIC_MASS_MAP[el]} (${el})`)
        .join(' + ');
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(res.mass, 5)} g/mol`,
        significantFigures: 5,
        given: [`Chemical formula: ${formula}`],
        required: 'Molar mass (M)',
        formula: 'M = Σ (nᵢ × Aᵢ)',
        variableMeanings: ['nᵢ = count of element i in formula', 'Aᵢ = standard atomic weight of element i'],
        unitConversions: ['Atomic weights in u are numerically equal to molar mass in g/mol.'],
        substitution: `M = ${breakdown}`,
        steps: [
          `Parsed atoms: ${Object.entries(res.atoms).map(([e, c]) => `${e}: ${c}`).join(', ')}.`,
          `Summed atomic contributions: ${res.mass.toFixed(4)} g/mol.`,
        ],
        assumptions: ['Uses IUPAC standard atomic weights for naturally occurring isotopic abundances.'],
      };
    }

    case 'equation-balancer': {
      const eq = (inputs.equation ?? '').trim();
      const res = balanceChemicalEquation(eq);
      if (!res.ok) {
        return { ok: false, error: `${res.error} ${res.hint}` };
      }
      return {
        ok: true,
        finalAnswer: res.balancedEquation,
        significantFigures: 0,
        given: [`Unbalanced equation: ${eq}`],
        required: 'Smallest whole-number stoichiometric coefficients',
        formula: 'Σ(reactant atoms) = Σ(product atoms) for every element',
        variableMeanings: ['Coefficients represent relative molar amounts of each species'],
        unitConversions: ['Dimensionless stoichiometric ratios'],
        substitution: res.atomCheck.map((a) => `${a.element}: ${a.lhs} = ${a.rhs}`).join(' | '),
        steps: res.steps.map((s) => `${s.title}: ${s.detail}`),
        assumptions: ['Assumes a single independent chemical reaction with conserved elements.'],
      };
    }

    case 'percent-composition': {
      const formula = (inputs.formula ?? '').trim();
      const res = computeFormulaMass(formula);
      if (!res) {
        return { ok: false, error: 'Enter a valid chemical formula (e.g., C2H5OH, H2O).' };
      }
      const rows = Object.entries(res.atoms).map(([el, cnt]) => {
        const pct = ((cnt * ATOMIC_MASS_MAP[el]) / res.mass) * 100;
        return { el, cnt, pct };
      });
      return {
        ok: true,
        finalAnswer: rows.map((r) => `${r.el}: ${r.pct.toFixed(2)}%`).join('  |  '),
        significantFigures: 4,
        given: [`Formula: ${formula}`, `Total Molar Mass M = ${res.mass.toFixed(4)} g/mol`],
        required: 'Mass percentage of each element',
        formula: '%Element = (n × A_element / M_compound) × 100%',
        variableMeanings: ['n = atoms of element per formula unit', 'A = atomic weight', 'M = total molar mass'],
        unitConversions: ['Expressed as mass percentage (%)'],
        substitution: rows
          .map((r) => `%${r.el} = (${r.cnt} × ${ATOMIC_MASS_MAP[r.el]} / ${res.mass.toFixed(4)}) × 100%`)
          .join('\n'),
        steps: rows.map((r) => `${r.el}: ${r.pct.toFixed(2)}%`),
        assumptions: ['Assumes pure stoichiometric compound.'],
      };
    }

    case 'mole-calculator': {
      const formula = (inputs.formula ?? '').trim();
      const massP = parsePositive(inputs.mass, 'Sample mass');
      if (!massP.ok) return massP;
      const mw = computeFormulaMass(formula);
      if (!mw) return { ok: false, error: 'Enter a valid chemical formula (e.g., NaCl, H2O).' };
      const conv = toGrams(massP.value, units.mass ?? 'g');
      const moles = conv.g / mw.mass;
      const sf = Math.min(massP.sf, 5);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(moles, sf)} mol`,
        significantFigures: sf,
        given: [`Mass m = ${massP.value} ${units.mass ?? 'g'}`, `Formula: ${formula} (M = ${mw.mass.toFixed(3)} g/mol)`],
        required: 'Amount of substance (n)',
        formula: 'n = m / M',
        variableMeanings: ['n = moles (mol)', 'm = mass (g)', 'M = molar mass (g/mol)'],
        unitConversions: [conv.note],
        substitution: `n = ${conv.g} g / ${mw.mass.toFixed(4)} g/mol`,
        steps: [`Computed M(${formula}) = ${mw.mass.toFixed(4)} g/mol`, `Divided mass in grams by M: ${moles.toPrecision(sf)} mol`],
        assumptions: ['Assumes a pure sample of the specified chemical formula.'],
      };
    }

    case 'particles-calculator': {
      const molesP = parsePositive(inputs.moles, 'Moles (n)');
      if (!molesP.ok) return molesP;
      const particles = molesP.value * AVOGADRO;
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(particles, molesP.sf)} particles`,
        significantFigures: molesP.sf,
        given: [`Amount n = ${molesP.value} mol`, `Nₐ = 6.02214 × 10²³ mol⁻¹`],
        required: 'Number of elementary entities (N)',
        formula: 'N = n × Nₐ',
        variableMeanings: ['N = particle count', 'n = amount in moles', 'Nₐ = Avogadro constant'],
        unitConversions: ['Exact SI Avogadro constant used.'],
        substitution: `N = ${molesP.value} mol × 6.02214 × 10²³ mol⁻¹`,
        steps: [`Multiplied n by Avogadro constant: ${particles.toExponential(Math.max(1, molesP.sf - 1))}`],
        assumptions: ['Applies to identical elementary entities (atoms, molecules, or formula units).'],
      };
    }

    case 'empirical-formula': {
      const elements = [
        { sym: (inputs.el1 ?? 'C').trim(), val: inputs.pct1 },
        { sym: (inputs.el2 ?? 'H').trim(), val: inputs.pct2 },
        { sym: (inputs.el3 ?? 'O').trim(), val: inputs.pct3 },
      ].filter((e) => e.sym && e.val && e.val.trim());

      if (elements.length < 2) {
        return { ok: false, error: 'Provide at least two elements with their mass or percentage values.' };
      }
      const molesList: { sym: string; mass: number; mol: number }[] = [];
      for (const item of elements) {
        const aw = ATOMIC_MASS_MAP[item.sym];
        if (!aw) return { ok: false, error: `Unknown element symbol "${item.sym}".` };
        const p = parsePositive(item.val, `${item.sym} mass/%`);
        if (!p.ok) return p;
        molesList.push({ sym: item.sym, mass: p.value, mol: p.value / aw });
      }
      const minMol = Math.min(...molesList.map((m) => m.mol));
      const ratios = molesList.map((m) => ({ ...m, ratio: m.mol / minMol }));

      let bestMult = 1;
      for (let mult = 1; mult <= 6; mult += 1) {
        if (ratios.every((r) => Math.abs(r.ratio * mult - Math.round(r.ratio * mult)) < 0.08)) {
          bestMult = mult;
          break;
        }
      }
      const finalInts = ratios.map((r) => ({ sym: r.sym, n: Math.max(1, Math.round(r.ratio * bestMult)) }));
      const g = finalInts.reduce((acc, x) => gcdInt(acc, x.n), finalInts[0].n);
      const reduced = finalInts.map((x) => ({ sym: x.sym, n: x.n / g }));
      const emp = reduced.map((x) => (x.n === 1 ? x.sym : `${x.sym}${x.n}`)).join('');

      return {
        ok: true,
        finalAnswer: emp,
        significantFigures: 3,
        given: molesList.map((m) => `${m.sym}: ${m.mass} (g or %)`),
        required: 'Empirical formula (simplest whole-number ratio)',
        formula: 'nᵢ = mᵢ / Aᵢ  →  divide by smallest nᵢ  →  scale to integers',
        variableMeanings: ['mᵢ = mass in 100 g sample', 'Aᵢ = atomic weight'],
        unitConversions: ['Mass percentages treated as grams per 100 g sample.'],
        substitution: molesList.map((m) => `n(${m.sym}) = ${m.mass}/${ATOMIC_MASS_MAP[m.sym]} = ${m.mol.toFixed(4)}`).join('\n'),
        steps: [
          `Divided by smallest mole count (${minMol.toFixed(4)}): ${ratios.map((r) => `${r.sym}=${r.ratio.toFixed(2)}`).join(', ')}`,
          `Scaled by ${bestMult} to smallest integers: ${emp}`,
        ],
        assumptions: ['Experimental mass % errors within ±0.08 mole ratio tolerance are rounded to nearest integer.'],
      };
    }

    case 'molecular-formula': {
      const emp = (inputs.empirical ?? '').trim();
      const mwP = parsePositive(inputs.molarMass, 'Experimental molar mass');
      if (!mwP.ok) return mwP;
      const empRes = computeFormulaMass(emp);
      if (!empRes) return { ok: false, error: 'Enter a valid empirical formula (e.g., CH2O).' };
      const ratio = mwP.value / empRes.mass;
      const k = Math.max(1, Math.round(ratio));
      const molFormula = Object.entries(empRes.atoms)
        .map(([el, cnt]) => {
          const total = cnt * k;
          return total === 1 ? el : `${el}${total}`;
        })
        .join('');

      return {
        ok: true,
        finalAnswer: molFormula,
        significantFigures: mwP.sf,
        given: [`Empirical formula: ${emp} (M_emp = ${empRes.mass.toFixed(3)} g/mol)`, `Experimental molar mass: ${mwP.value} g/mol`],
        required: 'Molecular formula',
        formula: 'n = round(M_experimental / M_empirical)',
        variableMeanings: ['n = integer multiplier', 'M_emp = empirical formula mass'],
        unitConversions: ['Both molar masses in g/mol'],
        substitution: `n = ${mwP.value} / ${empRes.mass.toFixed(3)} = ${ratio.toFixed(3)} ≈ ${k}`,
        steps: [`Computed empirical mass = ${empRes.mass.toFixed(3)} g/mol`, `Multiplier n = ${k}`, `Multiplied subscripts by ${k} → ${molFormula}`],
        assumptions: ['Experimental molar mass is within reasonable analytical error of an integer multiple of M_empirical.'],
      };
    }

    case 'molarity': {
      const nP = parsePositive(inputs.moles, 'Solute moles');
      const vP = parsePositive(inputs.volume, 'Solution volume');
      if (!nP.ok) return nP;
      if (!vP.ok) return vP;
      const vConv = toLiters(vP.value, units.volume ?? 'L');
      const m = nP.value / vConv.l;
      const sf = Math.min(nP.sf, vP.sf);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(m, sf)} M (mol/L)`,
        significantFigures: sf,
        given: [`Solute moles n = ${nP.value} mol`, `Solution volume V = ${vP.value} ${units.volume ?? 'L'}`],
        required: 'Molarity (M)',
        formula: 'M = n / V_solution',
        variableMeanings: ['M = molarity (mol/L)', 'n = moles of solute', 'V_solution = total volume in L'],
        unitConversions: [vConv.note],
        substitution: `M = ${nP.value} mol / ${vConv.l} L`,
        steps: [`Converted volume to liters (${vConv.l} L)`, `Divided moles by liters: ${m.toPrecision(sf)} M`],
        assumptions: ['Volume refers to total final solution at constant temperature.'],
      };
    }

    case 'molality': {
      const nP = parsePositive(inputs.moles, 'Solute moles');
      const mP = parsePositive(inputs.solventMass, 'Solvent mass');
      if (!nP.ok) return nP;
      if (!mP.ok) return mP;
      const sUnit = units.solventMass ?? 'kg';
      const kg = sUnit === 'g' ? mP.value / 1000 : mP.value;
      const b = nP.value / kg;
      const sf = Math.min(nP.sf, mP.sf);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(b, sf)} m (mol/kg)`,
        significantFigures: sf,
        given: [`Solute moles n = ${nP.value} mol`, `Solvent mass = ${mP.value} ${sUnit}`],
        required: 'Molality (b)',
        formula: 'b = n_solute / m_solvent(kg)',
        variableMeanings: ['b = molality (mol/kg)', 'n = solute moles', 'm_solvent = solvent mass in kg'],
        unitConversions: [sUnit === 'g' ? `${mP.value} g = ${kg} kg` : `${kg} kg`],
        substitution: `b = ${nP.value} mol / ${kg} kg`,
        steps: [`Divided solute moles by solvent mass in kg: ${b.toPrecision(sf)} mol/kg`],
        assumptions: ['Molality is temperature-independent because it relies on mass rather than volume.'],
      };
    }

    case 'normality': {
      const mP = parsePositive(inputs.molarity, 'Molarity (M)');
      const eqP = parsePositive(inputs.eqFactor, 'Equivalence factor (n_eq)');
      if (!mP.ok) return mP;
      if (!eqP.ok) return eqP;
      const norm = mP.value * eqP.value;
      const sf = Math.min(mP.sf, eqP.sf);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(norm, sf)} N (eq/L)`,
        significantFigures: sf,
        given: [`Molarity M = ${mP.value} mol/L`, `Equivalence factor n_eq = ${eqP.value} eq/mol`],
        required: 'Normality (N)',
        formula: 'N = M × n_eq',
        variableMeanings: ['N = normality (eq/L)', 'M = molarity', 'n_eq = H⁺/OH⁻ or e⁻ transferred per mole'],
        unitConversions: ['1 eq/L = 1 N'],
        substitution: `N = ${mP.value} × ${eqP.value}`,
        steps: [`Multiplied molarity by equivalence factor: ${norm.toPrecision(sf)} N`],
        assumptions: ['Normality depends on the specific reaction stoichiometry (e.g., H₂SO₄ has n_eq = 2 only for full diprotic neutralization).'],
      };
    }

    case 'dilution': {
      const m1P = parsePositive(inputs.m1, 'Initial molarity (M₁)');
      const m2P = parsePositive(inputs.m2, 'Final molarity (M₂)');
      const v2P = parsePositive(inputs.v2, 'Final volume (V₂)');
      if (!m1P.ok) return m1P;
      if (!m2P.ok) return m2P;
      if (!v2P.ok) return v2P;
      if (m2P.value > m1P.value) {
        return { ok: false, error: 'Target molarity M₂ cannot exceed stock molarity M₁ during dilution.' };
      }
      const v1 = (m2P.value * v2P.value) / m1P.value;
      const sf = Math.min(m1P.sf, m2P.sf, v2P.sf);
      const vUnit = units.v2 ?? 'mL';
      return {
        ok: true,
        finalAnswer: `V₁ = ${formatSigFigs(v1, sf)} ${vUnit}`,
        significantFigures: sf,
        given: [`M₁ = ${m1P.value} M`, `M₂ = ${m2P.value} M`, `V₂ = ${v2P.value} ${vUnit}`],
        required: 'Stock solution volume needed (V₁)',
        formula: 'M₁V₁ = M₂V₂  →  V₁ = (M₂V₂) / M₁',
        variableMeanings: ['M₁, V₁ = stock concentration & volume', 'M₂, V₂ = diluted concentration & final volume'],
        unitConversions: [`Volume units preserved (${vUnit})`],
        substitution: `V₁ = (${m2P.value} × ${v2P.value}) / ${m1P.value}`,
        steps: [`Computed V₁ = ${v1.toPrecision(sf)} ${vUnit}`, `Dilute ${formatSigFigs(v1, sf)} ${vUnit} stock up to ${v2P.value} ${vUnit} total volume.`],
        assumptions: ['Conserves solute moles upon adding pure solvent without chemical reaction.'],
      };
    }

    case 'solution-mixing': {
      const m1P = parsePositive(inputs.m1, 'Molarity 1 (M₁)');
      const v1P = parsePositive(inputs.v1, 'Volume 1 (V₁)');
      const m2P = parsePositive(inputs.m2, 'Molarity 2 (M₂)');
      const v2P = parsePositive(inputs.v2, 'Volume 2 (V₂)');
      if (!m1P.ok) return m1P;
      if (!v1P.ok) return v1P;
      if (!m2P.ok) return m2P;
      if (!v2P.ok) return v2P;

      const v1L = toLiters(v1P.value, units.v1 ?? 'mL');
      const v2L = toLiters(v2P.value, units.v2 ?? 'mL');
      const totalV = v1L.l + v2L.l;
      const totalMoles = m1P.value * v1L.l + m2P.value * v2L.l;
      const mMix = totalMoles / totalV;
      const sf = Math.min(m1P.sf, v1P.sf, m2P.sf, v2P.sf);

      return {
        ok: true,
        finalAnswer: `${formatSigFigs(mMix, sf)} M`,
        significantFigures: sf,
        given: [`Solution 1: ${m1P.value} M, ${v1P.value} ${units.v1 ?? 'mL'}`, `Solution 2: ${m2P.value} M, ${v2P.value} ${units.v2 ?? 'mL'}`],
        required: 'Final mixed molarity (M_mix)',
        formula: 'M_mix = (M₁V₁ + M₂V₂) / (V₁ + V₂)',
        variableMeanings: ['M₁, M₂ = molarities of same solute', 'V₁, V₂ = volumes in L'],
        unitConversions: [v1L.note, v2L.note],
        substitution: `M_mix = (${m1P.value}×${v1L.l} + ${m2P.value}×${v2L.l}) / (${v1L.l} + ${v2L.l})`,
        steps: [`Total moles = ${totalMoles.toPrecision(sf)} mol`, `Total volume = ${totalV.toPrecision(sf)} L`, `M_mix = ${mMix.toPrecision(sf)} M`],
        assumptions: ['Assumes both solutions contain the same non-reacting solute and ideal volume additivity.'],
      };
    }

    case 'ph-calculator': {
      const mode = units.acidType ?? 'strong-acid';
      const concP = parsePositive(inputs.concentration, 'Concentration (C)');
      if (!concP.ok) return concP;

      if (mode === 'strong-acid') {
        const ph = -Math.log10(concP.value);
        return {
          ok: true,
          finalAnswer: `pH = ${ph.toFixed(2)}`,
          significantFigures: concP.sf,
          given: [`Strong monoprotic acid [HA]₀ = ${concP.value} M`],
          required: 'Solution pH at 25 °C',
          formula: 'pH = −log₁₀([H⁺])',
          variableMeanings: ['[H⁺] ≈ C for strong monoprotic acid (when C ≫ 10⁻⁷ M)'],
          unitConversions: ['Concentration in mol/L (M)'],
          substitution: `pH = −log₁₀(${concP.value})`,
          steps: [`Full dissociation assumed: [H⁺] = ${concP.value} M`, `pH = ${ph.toFixed(3)}`],
          assumptions: ['Valid for strong monoprotic acids above ~10⁻⁶ M at 25 °C (water autoionization neglected).'],
        };
      }

      if (mode === 'strong-base') {
        const poh = -Math.log10(concP.value);
        const ph = 14 - poh;
        return {
          ok: true,
          finalAnswer: `pH = ${ph.toFixed(2)} (pOH = ${poh.toFixed(2)})`,
          significantFigures: concP.sf,
          given: [`Strong monobasic base [OH⁻] = ${concP.value} M`],
          required: 'Solution pH at 25 °C',
          formula: 'pOH = −log₁₀([OH⁻]);  pH = 14.00 − pOH',
          variableMeanings: ['pK_w = 14.00 at 25 °C'],
          unitConversions: ['Concentration in mol/L (M)'],
          substitution: `pOH = −log₁₀(${concP.value}) = ${poh.toFixed(3)};  pH = 14.00 − ${poh.toFixed(3)}`,
          steps: [`Computed pOH = ${poh.toFixed(3)}`, `Subtracted from pK_w (14.00) → pH = ${ph.toFixed(3)}`],
          assumptions: ['Assumes 25 °C (K_w = 1.0 × 10⁻¹⁴) and C ≫ 10⁻⁷ M.'],
        };
      }

      // Weak acid equilibrium: x^2 + Ka*x - Ka*C = 0
      const kaP = parsePositive(inputs.ka, 'Acid dissociation constant (Kₐ)');
      if (!kaP.ok) return kaP;
      const ka = kaP.value;
      const c = concP.value;
      const h = (-ka + Math.sqrt(ka * ka + 4 * ka * c)) / 2;
      const ph = -Math.log10(h);
      return {
        ok: true,
        finalAnswer: `pH = ${ph.toFixed(2)}`,
        significantFigures: Math.min(concP.sf, kaP.sf),
        given: [`Weak acid initial C = ${c} M`, `Kₐ = ${ka.toExponential(2)}`],
        required: 'Equilibrium pH',
        formula: 'x² / (C − x) = Kₐ  →  x = [−Kₐ + √(Kₐ² + 4KₐC)] / 2;  pH = −log₁₀(x)',
        variableMeanings: ['x = [H₃O⁺] at equilibrium', 'Kₐ = acid dissociation constant'],
        unitConversions: ['Exact quadratic solution avoids 5% approximation error.'],
        substitution: `x = [−${ka} + √(${ka}² + 4×${ka}×${c})] / 2 = ${h.toExponential(3)} M`,
        steps: [`Solved quadratic equilibrium for [H⁺] = ${h.toExponential(3)} M`, `pH = −log₁₀(${h.toExponential(3)}) = ${ph.toFixed(3)}`],
        assumptions: ['Activity coefficients ≈ 1; water autoionization neglected for [H⁺] ≫ 10⁻⁷ M.'],
      };
    }

    case 'poh-calculator': {
      const mode = units.baseType ?? 'strong-base';
      const concP = parsePositive(inputs.concentration, 'Concentration (C)');
      if (!concP.ok) return concP;

      if (mode === 'strong-base') {
        const poh = -Math.log10(concP.value);
        return {
          ok: true,
          finalAnswer: `pOH = ${poh.toFixed(2)} (pH = ${(14 - poh).toFixed(2)})`,
          significantFigures: concP.sf,
          given: [`Strong base [OH⁻] = ${concP.value} M`],
          required: 'Solution pOH at 25 °C',
          formula: 'pOH = −log₁₀([OH⁻])',
          variableMeanings: ['[OH⁻] = hydroxide molarity'],
          unitConversions: ['Concentration in mol/L (M)'],
          substitution: `pOH = −log₁₀(${concP.value})`,
          steps: [`Full dissociation assumed: [OH⁻] = ${concP.value} M`, `pOH = ${poh.toFixed(3)}`],
          assumptions: ['Assumes 25 °C and C ≫ 10⁻⁷ M.'],
        };
      }

      const kbP = parsePositive(inputs.kb, 'Base dissociation constant (K_b)');
      if (!kbP.ok) return kbP;
      const kb = kbP.value;
      const c = concP.value;
      const oh = (-kb + Math.sqrt(kb * kb + 4 * kb * c)) / 2;
      const poh = -Math.log10(oh);
      return {
        ok: true,
        finalAnswer: `pOH = ${poh.toFixed(2)} (pH = ${(14 - poh).toFixed(2)})`,
        significantFigures: Math.min(concP.sf, kbP.sf),
        given: [`Weak base C = ${c} M`, `K_b = ${kb.toExponential(2)}`],
        required: 'Equilibrium pOH',
        formula: 'x² / (C − x) = K_b;  pOH = −log₁₀(x)',
        variableMeanings: ['x = [OH⁻] at equilibrium'],
        unitConversions: ['Solved with exact quadratic formula'],
        substitution: `x = ${oh.toExponential(3)} M`,
        steps: [`[OH⁻] = ${oh.toExponential(3)} M`, `pOH = ${poh.toFixed(3)}`, `pH = 14.00 − ${poh.toFixed(3)} = ${(14 - poh).toFixed(3)}`],
        assumptions: ['Assumes 25 °C (pK_w = 14.00) and dilute solution behavior.'],
      };
    }

    case 'ideal-gas': {
      const pP = parsePositive(inputs.pressure, 'Pressure (P)');
      const nP = parsePositive(inputs.moles, 'Moles (n)');
      const tP = parseNumber(inputs.temperature, 'Temperature (T)');
      if (!pP.ok) return pP;
      if (!nP.ok) return nP;
      if (!tP.ok) return tP;

      const pConv = toAtm(pP.value, units.pressure ?? 'atm');
      const tConv = toKelvin(tP.value, units.temperature ?? 'K');
      if (tConv.k <= 0) return { ok: false, error: 'Absolute temperature must be > 0 K.' };

      const vol = (nP.value * R_LATM * tConv.k) / pConv.atm;
      const sf = Math.min(pP.sf, nP.sf, tP.sf);
      return {
        ok: true,
        finalAnswer: `V = ${formatSigFigs(vol, sf)} L`,
        significantFigures: sf,
        given: [`P = ${pP.value} ${units.pressure ?? 'atm'}`, `n = ${nP.value} mol`, `T = ${tP.value} ${units.temperature ?? 'K'}`],
        required: 'Gas volume (V)',
        formula: 'PV = nRT  →  V = nRT / P',
        variableMeanings: ['R = 0.082057 L·atm·mol⁻¹·K⁻¹'],
        unitConversions: [pConv.note, tConv.note],
        substitution: `V = (${nP.value} × 0.082057 × ${tConv.k.toFixed(2)}) / ${pConv.atm.toFixed(4)}`,
        steps: [`Converted to atm and K`, `Computed V = ${vol.toPrecision(sf)} L`],
        assumptions: ['Assumes ideal gas behavior (low pressure, negligible intermolecular forces).'],
      };
    }

    case 'combined-gas': {
      const p1P = parsePositive(inputs.p1, 'Initial pressure (P₁)');
      const v1P = parsePositive(inputs.v1, 'Initial volume (V₁)');
      const t1P = parsePositive(inputs.t1, 'Initial temperature (T₁ in K)');
      const p2P = parsePositive(inputs.p2, 'Final pressure (P₂)');
      const t2P = parsePositive(inputs.t2, 'Final temperature (T₂ in K)');
      if (!p1P.ok) return p1P;
      if (!v1P.ok) return v1P;
      if (!t1P.ok) return t1P;
      if (!p2P.ok) return p2P;
      if (!t2P.ok) return t2P;

      const v2 = (p1P.value * v1P.value * t2P.value) / (t1P.value * p2P.value);
      const sf = Math.min(p1P.sf, v1P.sf, t1P.sf, p2P.sf, t2P.sf);
      return {
        ok: true,
        finalAnswer: `V₂ = ${formatSigFigs(v2, sf)} ${units.v1 ?? 'L'}`,
        significantFigures: sf,
        given: [`P₁=${p1P.value}, V₁=${v1P.value}, T₁=${t1P.value} K`, `P₂=${p2P.value}, T₂=${t2P.value} K`],
        required: 'Final volume (V₂)',
        formula: '(P₁V₁) / T₁ = (P₂V₂) / T₂  →  V₂ = (P₁V₁T₂) / (T₁P₂)',
        variableMeanings: ['Temperatures must be in Kelvin (K)'],
        unitConversions: ['Consistent pressure & volume units assumed between state 1 and 2.'],
        substitution: `V₂ = (${p1P.value} × ${v1P.value} × ${t2P.value}) / (${t1P.value} × ${p2P.value})`,
        steps: [`Computed V₂ = ${v2.toPrecision(sf)} ${units.v1 ?? 'L'}`],
        assumptions: ['Fixed amount of ideal gas (n constant).'],
      };
    }

    case 'stoichiometry': {
      const nAP = parsePositive(inputs.molesA, 'Moles of Reactant A');
      const cAP = parsePositive(inputs.coeffA, 'Coefficient of A');
      const cBP = parsePositive(inputs.coeffB, 'Coefficient of Product B');
      const formulaB = (inputs.formulaB ?? '').trim();
      if (!nAP.ok) return nAP;
      if (!cAP.ok) return cAP;
      if (!cBP.ok) return cBP;
      const mwB = computeFormulaMass(formulaB);
      if (!mwB) return { ok: false, error: 'Enter a valid chemical formula for Product B.' };

      const molesB = nAP.value * (cBP.value / cAP.value);
      const massB = molesB * mwB.mass;
      const sf = Math.min(nAP.sf, 4);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(molesB, sf)} mol (${formatSigFigs(massB, sf)} g of ${formulaB})`,
        significantFigures: sf,
        given: [`n(A) = ${nAP.value} mol`, `Ratio B/A = ${cBP.value}:${cAP.value}`, `Product B = ${formulaB} (M = ${mwB.mass.toFixed(3)} g/mol)`],
        required: `Moles and theoretical mass of ${formulaB}`,
        formula: 'n(B) = n(A) × (c_B / c_A);  m(B) = n(B) × M(B)',
        variableMeanings: ['c_A, c_B = balanced stoichiometric coefficients'],
        unitConversions: ['Molar mass in g/mol'],
        substitution: `n(B) = ${nAP.value} × (${cBP.value}/${cAP.value}) = ${molesB.toFixed(4)} mol;  m(B) = ${molesB.toFixed(4)} × ${mwB.mass.toFixed(3)}`,
        steps: [`Calculated n(${formulaB}) = ${molesB.toPrecision(sf)} mol`, `Multiplied by M(${formulaB}) → ${massB.toPrecision(sf)} g`],
        assumptions: ['Assumes Reactant A is limiting and 100% conversion occurs.'],
      };
    }

    case 'limiting-reagent': {
      const nAP = parsePositive(inputs.molesA, 'Moles of A');
      const cAP = parsePositive(inputs.coeffA, 'Coefficient of A');
      const nBP = parsePositive(inputs.molesB, 'Moles of B');
      const cBP = parsePositive(inputs.coeffB, 'Coefficient of B');
      const cPP = parsePositive(inputs.coeffP, 'Product Coefficient');
      if (!nAP.ok) return nAP;
      if (!cAP.ok) return cAP;
      if (!nBP.ok) return nBP;
      if (!cBP.ok) return cBP;
      if (!cPP.ok) return cPP;

      const eqA = nAP.value / cAP.value;
      const eqB = nBP.value / cBP.value;
      const limiting = eqA <= eqB ? 'Reactant A' : 'Reactant B';
      const minEq = Math.min(eqA, eqB);
      const prodMoles = minEq * cPP.value;
      const sf = Math.min(nAP.sf, nBP.sf);

      return {
        ok: true,
        finalAnswer: `${limiting} is limiting · ${formatSigFigs(prodMoles, sf)} mol product`,
        significantFigures: sf,
        given: [`A: ${nAP.value} mol (coeff ${cAP.value})`, `B: ${nBP.value} mol (coeff ${cBP.value})`, `Product coeff: ${cPP.value}`],
        required: 'Limiting reagent & maximum moles of product',
        formula: 'Extent ξ_A = n_A / c_A;  ξ_B = n_B / c_B;  n_product = min(ξ_A, ξ_B) × c_P',
        variableMeanings: ['ξ = reaction extent per stoichiometric unit'],
        unitConversions: ['All quantities in moles'],
        substitution: `ξ_A = ${eqA.toFixed(4)}, ξ_B = ${eqB.toFixed(4)}`,
        steps: [
          `Compared extents: A = ${eqA.toFixed(4)} vs B = ${eqB.toFixed(4)}`,
          `Smaller extent is ${limiting} (${minEq.toFixed(4)})`,
          `Product formed = ${minEq.toFixed(4)} × ${cPP.value} = ${prodMoles.toPrecision(sf)} mol`,
        ],
        assumptions: ['Assumes reaction proceeds to completion until limiting reagent is exhausted.'],
      };
    }

    case 'theoretical-yield': {
      const nLimP = parsePositive(inputs.molesLim, 'Limiting reactant moles');
      const ratioP = parsePositive(inputs.ratio, 'Mole ratio (product/limiting)');
      const prodFormula = (inputs.formula ?? '').trim();
      if (!nLimP.ok) return nLimP;
      if (!ratioP.ok) return ratioP;
      const mw = computeFormulaMass(prodFormula);
      if (!mw) return { ok: false, error: 'Enter a valid product chemical formula.' };

      const theo = nLimP.value * ratioP.value * mw.mass;
      const sf = Math.min(nLimP.sf, 4);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(theo, sf)} g`,
        significantFigures: sf,
        given: [`n_limiting = ${nLimP.value} mol`, `Mole ratio = ${ratioP.value}`, `Product ${prodFormula} (M = ${mw.mass.toFixed(3)} g/mol)`],
        required: 'Theoretical yield in grams',
        formula: 'm_theoretical = n_limiting × ratio × M_product',
        variableMeanings: ['ratio = coeff_product / coeff_limiting'],
        unitConversions: ['Output in grams (g)'],
        substitution: `m_theo = ${nLimP.value} × ${ratioP.value} × ${mw.mass.toFixed(3)}`,
        steps: [`Product moles = ${(nLimP.value * ratioP.value).toPrecision(sf)} mol`, `Theoretical mass = ${theo.toPrecision(sf)} g`],
        assumptions: ['Assumes 100% conversion with zero side reactions or handling loss.'],
      };
    }

    case 'percent-yield': {
      const actP = parsePositive(inputs.actual, 'Actual yield');
      const theoP = parsePositive(inputs.theoretical, 'Theoretical yield');
      if (!actP.ok) return actP;
      if (!theoP.ok) return theoP;
      const pct = (actP.value / theoP.value) * 100;
      const sf = Math.min(actP.sf, theoP.sf);
      return {
        ok: true,
        finalAnswer: `${formatSigFigs(pct, sf)}%`,
        significantFigures: sf,
        given: [`Actual yield = ${actP.value} g`, `Theoretical yield = ${theoP.value} g`],
        required: 'Percentage yield (%)',
        formula: '%Yield = (Actual Yield / Theoretical Yield) × 100%',
        variableMeanings: ['Both yields must be in the same mass or mole unit'],
        unitConversions: ['Expressed as percentage (%)'],
        substitution: `%Yield = (${actP.value} / ${theoP.value}) × 100%`,
        steps: [`Ratio = ${(actP.value / theoP.value).toFixed(4)}`, `Multiplied by 100% → ${pct.toFixed(2)}%`],
        assumptions: ['Values > 100% typically indicate wet or impure isolated product.'],
      };
    }

    case 'gibbs-free-energy': {
      const dhP = parseNumber(inputs.dh, 'Enthalpy change (ΔH in kJ/mol)');
      const dsP = parseNumber(inputs.ds, 'Entropy change (ΔS in J/(mol·K))');
      const tP = parseNumber(inputs.temp, 'Temperature (T)');
      if (!dhP.ok) return dhP;
      if (!dsP.ok) return dsP;
      if (!tP.ok) return tP;

      const tConv = toKelvin(tP.value, units.temp ?? 'K');
      if (tConv.k <= 0) return { ok: false, error: 'Temperature must be > 0 K.' };
      const dsKj = dsP.value / 1000;
      const dg = dhP.value - tConv.k * dsKj;
      const sf = Math.min(dhP.sf, dsP.sf, tP.sf);
      const spontaneity = dg < 0 ? 'Spontaneous (exergonic)' : dg > 0 ? 'Non-spontaneous (endergonic)' : 'At equilibrium';

      return {
        ok: true,
        finalAnswer: `ΔG = ${formatSigFigs(dg, sf)} kJ/mol (${spontaneity})`,
        significantFigures: sf,
        given: [`ΔH = ${dhP.value} kJ/mol`, `ΔS = ${dsP.value} J/(mol·K)`, `T = ${tP.value} ${units.temp ?? 'K'}`],
        required: 'Gibbs free energy change (ΔG)',
        formula: 'ΔG = ΔH − TΔS',
        variableMeanings: ['ΔG < 0 indicates spontaneous process at constant T and P'],
        unitConversions: [`ΔS = ${dsP.value} J/(mol·K) = ${dsKj} kJ/(mol·K)`, tConv.note],
        substitution: `ΔG = ${dhP.value} − (${tConv.k.toFixed(2)} × ${dsKj})`,
        steps: [`Converted ΔS to kJ/(mol·K)`, `TΔS = ${(tConv.k * dsKj).toFixed(3)} kJ/mol`, `ΔG = ${dg.toFixed(3)} kJ/mol`],
        assumptions: ['Constant temperature and pressure; ΔH and ΔS assumed temperature-independent.'],
      };
    }

    case 'first-order-kinetics': {
      const a0P = parsePositive(inputs.a0, 'Initial concentration [A]₀');
      const kP = parsePositive(inputs.k, 'Rate constant (k in s⁻¹)');
      const tP = parsePositive(inputs.t, 'Time (t in s)');
      if (!a0P.ok) return a0P;
      if (!kP.ok) return kP;
      if (!tP.ok) return tP;

      const at = a0P.value * Math.exp(-kP.value * tP.value);
      const tHalf = Math.LN2 / kP.value;
      const sf = Math.min(a0P.sf, kP.sf, tP.sf);

      return {
        ok: true,
        finalAnswer: `[A]ₜ = ${formatSigFigs(at, sf)} M (t₁/₂ = ${formatSigFigs(tHalf, sf)} s)`,
        significantFigures: sf,
        given: [`[A]₀ = ${a0P.value} M`, `k = ${kP.value} s⁻¹`, `t = ${tP.value} s`],
        required: 'Concentration [A]ₜ and half-life t₁/₂',
        formula: '[A]ₜ = [A]₀ e^(−kt);  t₁/₂ = ln(2) / k',
        variableMeanings: ['k = first-order rate constant (s⁻¹)', 't = elapsed time (s)'],
        unitConversions: ['Ensure k and t share matching inverse-time units (s⁻¹ and s).'],
        substitution: `[A]ₜ = ${a0P.value} × exp(−${kP.value} × ${tP.value})`,
        steps: [`Exponent −kt = ${(-kP.value * tP.value).toFixed(4)}`, `[A]ₜ = ${at.toPrecision(sf)} M`, `t₁/₂ = 0.69315 / ${kP.value} = ${tHalf.toPrecision(sf)} s`],
        assumptions: ['Strictly valid for first-order rate law Rate = k[A] at constant temperature.'],
      };
    }

    case 'nernst-equation': {
      const e0P = parseNumber(inputs.e0, 'Standard potential (E° in V)');
      const nP = parsePositive(inputs.n, 'Electrons transferred (n)');
      const qP = parsePositive(inputs.q, 'Reaction quotient (Q)');
      const tP = parseNumber(inputs.temp, 'Temperature (T)');
      if (!e0P.ok) return e0P;
      if (!nP.ok) return nP;
      if (!qP.ok) return qP;
      if (!tP.ok) return tP;

      const tConv = toKelvin(tP.value, units.temp ?? 'K');
      if (tConv.k <= 0) return { ok: false, error: 'Absolute temperature must be > 0 K.' };
      const eCell = e0P.value - ((R_J * tConv.k) / (nP.value * FARADAY)) * Math.log(qP.value);
      const sf = Math.min(e0P.sf, qP.sf, tP.sf);

      return {
        ok: true,
        finalAnswer: `E = ${formatSigFigs(eCell, sf)} V`,
        significantFigures: sf,
        given: [`E° = ${e0P.value} V`, `n = ${nP.value} mol e⁻`, `Q = ${qP.value}`, `T = ${tP.value} ${units.temp ?? 'K'}`],
        required: 'Non-standard cell potential (E)',
        formula: 'E = E° − (RT / nF) ln Q',
        variableMeanings: ['R = 8.3145 J/(mol·K)', 'F = 96,485 C/mol', 'Q = reaction quotient'],
        unitConversions: [tConv.note],
        substitution: `E = ${e0P.value} − ((8.3145 × ${tConv.k.toFixed(2)}) / (${nP.value} × 96485)) × ln(${qP.value})`,
        steps: [`RT/(nF) = ${((R_J * tConv.k) / (nP.value * FARADAY)).toFixed(5)} V`, `ln(Q) = ${Math.log(qP.value).toFixed(4)}`, `E = ${eCell.toFixed(4)} V`],
        assumptions: ['Reversible cell; activities approximated by concentrations/pressures; zero overpotential losses.'],
      };
    }

    case 'cell-potential': {
      const catP = parseNumber(inputs.cathode, 'Cathode E°_red (V)');
      const anP = parseNumber(inputs.anode, 'Anode E°_red (V)');
      const nP = parsePositive(inputs.n, 'Electrons transferred (n)');
      if (!catP.ok) return catP;
      if (!anP.ok) return anP;
      if (!nP.ok) return nP;

      const eCell = catP.value - anP.value;
      const dg0Kj = (-nP.value * FARADAY * eCell) / 1000;
      const dir = eCell > 0 ? 'Spontaneous (Galvanic)' : eCell < 0 ? 'Non-spontaneous (Electrolytic)' : 'Equilibrium';
      const sf = Math.min(catP.sf, anP.sf);

      return {
        ok: true,
        finalAnswer: `E°_cell = ${eCell.toFixed(3)} V · ΔG° = ${dg0Kj.toFixed(1)} kJ/mol (${dir})`,
        significantFigures: sf,
        given: [`E°_cathode = ${catP.value} V`, `E°_anode = ${anP.value} V`, `n = ${nP.value}`],
        required: 'Standard cell potential (E°_cell) & ΔG°',
        formula: 'E°_cell = E°_cathode − E°_anode;  ΔG° = −nFE°_cell',
        variableMeanings: ['Both E° values are standard reduction potentials at 298 K'],
        unitConversions: ['ΔG° converted from J/mol to kJ/mol (÷ 1000)'],
        substitution: `E°_cell = ${catP.value} − (${anP.value}) = ${eCell.toFixed(3)} V`,
        steps: [`E°_cell = ${eCell.toFixed(3)} V`, `ΔG° = −(${nP.value} × 96485 × ${eCell.toFixed(3)}) / 1000 = ${dg0Kj.toFixed(2)} kJ/mol`],
        assumptions: ['Standard state: 1 M aqueous ions, 1 bar gases, 298.15 K.'],
      };
    }

    default:
      return { ok: false, error: `Calculator "${calcId}" is not registered.` };
  }
}
