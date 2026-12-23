function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}
import { runChemistryCalculation, computeFormulaMass } from '../calculatorEngine';
import { balanceChemicalEquation } from '../equationBalancer';
import { sanitizeChemAIText } from '../geminiService';
import { UNIFIED_MOLECULES } from '../../data/moleculeLibrary';
import { ALL_REACTIONS } from '../../data/reactionLibrary';

// 1. Molar Mass & Formula Parsing
const h2so4 = computeFormulaMass('H2SO4');
assert(h2so4 && Math.abs(h2so4.mass - 98.079) < 0.05, 'H2SO4 molar mass ~98.08');

const caoh2 = runChemistryCalculation('molar-mass', { formula: 'Ca(OH)2' }, {});
assert(caoh2.ok && caoh2.finalAnswer.includes('74.09'), 'Ca(OH)2 molar mass ~74.09');

const badFormula = runChemistryCalculation('molar-mass', { formula: 'Xx99' }, {});
assert(!badFormula.ok, 'Invalid element formula rejected');

// 2. Mole, Molarity, Dilution, pH Edge Cases
const moles = runChemistryCalculation('mole-calculator', { formula: 'H2O', mass: '36.03' }, { mass: 'g' });
assert(moles.ok && moles.finalAnswer.startsWith('2'), '36.03 g H2O = 2.00 mol');

const zeroMass = runChemistryCalculation('mole-calculator', { formula: 'H2O', mass: '0' }, { mass: 'g' });
assert(!zeroMass.ok, 'Zero mass rejected');

const dilutionBad = runChemistryCalculation('dilution', { m1: '1', m2: '2', v2: '100' }, { v2: 'mL' });
assert(!dilutionBad.ok, 'Target molarity > stock molarity rejected');

const phStrong = runChemistryCalculation('ph-calculator', { concentration: '0.01' }, { acidType: 'strong-acid' });
assert(phStrong.ok && phStrong.finalAnswer === 'pH = 2.00', '0.01 M strong acid pH = 2.00');

const phWeak = runChemistryCalculation(
  'ph-calculator',
  { concentration: '0.1', ka: '1.8e-5' },
  { acidType: 'weak-acid' }
);
assert(phWeak.ok && phWeak.finalAnswer.includes('2.88'), '0.1 M acetic acid exact quadratic pH = 2.88');

// 3. Equation Balancer (Simple, Polyatomic, Ionic Charge, Invalid)
const b1 = balanceChemicalEquation('Fe + O2 -> Fe2O3');
assert(b1.ok && b1.balancedEquation === '4Fe + 3O2 → 2Fe2O3', 'Simple redox balanced');

const b2 = balanceChemicalEquation('Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O');
assert(b2.ok && b2.balancedEquation === '3Ca(OH)2 + 2H3PO4 → Ca3(PO4)2 + 6H2O', 'Polyatomic balanced');

const bIonic = balanceChemicalEquation('Fe2+ + MnO4- + H+ -> Fe3+ + Mn2+ + H2O');
assert(bIonic.ok && bIonic.chargeCheck && bIonic.chargeCheck.lhs === bIonic.chargeCheck.rhs, 'Ionic redox atom & charge conserved');
if (bIonic.ok) {
  assert(bIonic.reactants[0].coefficient === 5 && bIonic.reactants[1].coefficient === 1, '5 Fe2+ + 1 MnO4-');
}

const bInvalid = balanceChemicalEquation('H2 + O2 -> CO2');
assert(!bInvalid.ok, 'Mass conservation violation rejected');

// 4. Unified Libraries & Difficulty Classification
assert(UNIFIED_MOLECULES.length === 200, `Expected 200 molecules, got ${UNIFIED_MOLECULES.length}`);
assert(ALL_REACTIONS.length === 202, `Expected 202 reactions, got ${ALL_REACTIONS.length}`);
assert(
  ALL_REACTIONS.every((r) => r.animationStages && r.animationStages.length >= 3),
  'Every reaction has >= 3 animation stages'
);

// 5. AI Tutor Sanitizer
const dirty = '```json\n{"text": "### Acid-Base\\n$\\\\ce{HCl} + \\\\ce{NaOH} \\\\rightarrow \\\\ce{NaCl} + \\\\ce{H2O}$"}\n```';
const cleaned = sanitizeChemAIText(dirty);
assert(!cleaned.includes('```') && !cleaned.includes('###') && cleaned.includes('→'), 'Sanitizer cleans markdown/JSON and preserves arrows');

console.log('ALL_CHEMISTRY_CORE_TESTS_PASSED');
