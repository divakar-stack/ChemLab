import {
  getChemicalsForExperiment,
  LAB_CHEMICALS,
  searchChemicals,
} from '../../../data/virtualLab/chemicalInventoryData';
import {
  getApparatusById,
  LAB_APPARATUS,
  searchApparatus,
} from '../../../data/virtualLab/apparatusData';
import {
  getReactionLibraryById,
  searchReactionLibrary,
  VERIFIED_REACTIONS,
} from '../../../data/virtualLab/reactionLibraryData';

function assertOk(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

export function runInventoryAndReactionTests(): number {
  let checks = 0;

  // 1. Chemical Inventory validation
  assertOk(LAB_CHEMICALS.length >= 25, 'At least 25 structured chemicals');
  const seenChemIds = new Set<string>();
  for (const chem of LAB_CHEMICALS) {
    assertOk(!seenChemIds.has(chem.id), `Duplicate chemical id: ${chem.id}`);
    seenChemIds.add(chem.id);
    assertOk(chem.formula.length > 0, `${chem.id} missing formula`);
    assertOk(chem.initialInventoryQty > 0, `${chem.id} invalid initial qty`);
    assertOk(chem.safetyInfo.length > 5, `${chem.id} missing safetyInfo`);
    checks++;
  }
  assertOk(searchChemicals('HCl').some((c) => c.id === 'hcl'), 'Search chemical by formula');
  assertOk(searchChemicals('', 'Indicator').length >= 3, 'Filter chemical by category');
  assertOk(
    getChemicalsForExperiment('acid-base-titration').some((c) => c.id === 'naoh'),
    'Experiment-linked chemicals'
  );
  checks += 3;

  // 2. Expanded Apparatus Inventory validation
  assertOk(LAB_APPARATUS.length >= 20, 'At least 20 structured apparatus');
  const requiredTypes = [
    'beaker',
    'test-tube-rack',
    'conical-flask',
    'volumetric-flask',
    'measuring-cylinder',
    'pipette',
    'burette',
    'funnel',
    'retort-stand',
    'clamp',
    'thermometer',
    'balance',
    'ph-meter',
    'magnetic-stirrer',
    'condenser',
    'wash-bottle',
    'dropper',
    'safety-goggles',
  ];
  for (const id of requiredTypes) {
    assertOk(Boolean(getApparatusById(id)), `Missing apparatus: ${id}`);
    checks++;
  }
  assertOk(searchApparatus('Condenser').length >= 1, 'Search apparatus');
  checks++;

  // 3. Verified Reaction Library validation (no duplicates, valid foreign keys)
  assertOk(VERIFIED_REACTIONS.length >= 20, 'At least 20 verified reactions');
  const seenRxnIds = new Set<string>();
  const seenEquations = new Set<string>();
  for (const rxn of VERIFIED_REACTIONS) {
    assertOk(!seenRxnIds.has(rxn.id), `Duplicate reaction id: ${rxn.id}`);
    seenRxnIds.add(rxn.id);
    assertOk(!seenEquations.has(rxn.balancedEquation), `Duplicate equation: ${rxn.balancedEquation}`);
    seenEquations.add(rxn.balancedEquation);
    assertOk(rxn.verificationStatus === 'verified', `${rxn.id} must be verified`);
    for (const appId of rxn.requiredApparatusIds) {
      assertOk(Boolean(getApparatusById(appId)), `${rxn.id} invalid apparatus ${appId}`);
    }
    for (const chemId of rxn.requiredChemicalIds) {
      assertOk(seenChemIds.has(chemId), `${rxn.id} invalid chemical ${chemId}`);
    }
    checks++;
  }
  assertOk(Boolean(getReactionLibraryById('rxn-hcl-naoh')), 'Lookup rxn-hcl-naoh');
  assertOk(
    searchReactionLibrary('', 'All', 'Virtual-Only (Hazardous)').length >= 2,
    'Filter virtual-only hazardous reactions'
  );
  checks += 2;

  return checks;
}

const total = runInventoryAndReactionTests();
if (typeof console !== 'undefined') {
  console.log(`ALL INVENTORY & REACTION LIBRARY TESTS PASSED (${total} checks)`);
}
