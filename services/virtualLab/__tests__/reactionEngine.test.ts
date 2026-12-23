import { VERIFIED_REACTIONS } from '../../../data/virtualLab/reactionLibraryData';
import {
  computeIndicatorColor,
  evaluateContainerChemistry,
  VERIFIED_REACTION_RULES,
} from '../../reactionEngine';

function assertOk(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

export function runReactionEngineTests(): number {
  const ruleIds = new Set(VERIFIED_REACTION_RULES.map((rule) => rule.id));
  assertOk(ruleIds.size === VERIFIED_REACTION_RULES.length, 'reaction visual rules have unique IDs');
  for (const reaction of VERIFIED_REACTIONS) {
    assertOk(ruleIds.has(reaction.id), `${reaction.id} has a reaction visual rule`);
  }
  assertOk(
    VERIFIED_REACTION_RULES.length === VERIFIED_REACTIONS.length,
    'reaction visual rules exactly cover the reaction library'
  );

  const palePink = computeIndicatorColor('phenolphthalein', 8.6);
  const deepPink = computeIndicatorColor('phenolphthalein', 10.2);
  const methylOrange = computeIndicatorColor('methyl-orange', 3.8);
  assertOk(palePink.label === 'Pale Pink Endpoint', 'phenolphthalein endpoint range');
  assertOk(deepPink.label === 'Deep Pink (Overshoot)', 'phenolphthalein overshoot range');
  assertOk(methylOrange.label === 'Orange Transition', 'methyl orange transition range');

  const leadIodide = evaluateContainerChemistry([
    { chemicalId: 'pb-no3-2', amount: 10, unit: 'mL', concentrationM: 0.1 },
    { chemicalId: 'ki', amount: 10, unit: 'mL', concentrationM: 0.2 },
  ]);
  assertOk(leadIodide.precipitateColor === '#FACC15', 'lead iodide is golden yellow');

  const oxalate = evaluateContainerChemistry([
    { chemicalId: 'kmno4', amount: 10, unit: 'mL', concentrationM: 0.02 },
    { chemicalId: 'oxalic-acid', amount: 10, unit: 'mL', concentrationM: 0.1 },
    { chemicalId: 'h2so4', amount: 10, unit: 'mL', concentrationM: 0.1 },
  ]);
  assertOk(oxalate.matchedRuleId === 'rxn-kmno4-oxalic', 'permanganate reacts with oxalic acid');

  const physicalMixture = evaluateContainerChemistry([
    { chemicalId: 'nacl', amount: 5, unit: 'g' },
    { chemicalId: 'h2o', amount: 25, unit: 'mL' },
  ]);
  assertOk(physicalMixture.isPhysicalMixture, 'NaCl and water remain a physical mixture');
  assertOk(physicalMixture.effect === 'none', 'physical mixtures have no fabricated effect');

  return VERIFIED_REACTIONS.length + 7;
}
