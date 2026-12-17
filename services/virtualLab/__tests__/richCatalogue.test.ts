import {
  getDomainCounts,
  getRichExperimentById,
  RICH_EXPERIMENTS,
  searchRichExperiments,
} from '../../../data/virtualLab/richExperimentsData';
import { getApparatusById } from '../../../data/virtualLab/apparatusData';
import { getReactionById } from '../../../data/reactionsData';
import { CHEMISTRY_DOMAINS } from '../../../types/virtualLab';
import {
  getVirtualLabMolecule,
  searchVirtualLabMolecules,
} from '../molecularDataService';

function assertOk(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

export function runRichCatalogueTests(): number {
  let checks = 0;

  // 1. All 15 Chemistry Domains must have >= 1 complete experiment
  const counts = getDomainCounts();
  for (const domain of CHEMISTRY_DOMAINS) {
    assertOk(counts[domain] >= 1, `Domain "${domain}" must have at least 1 experiment`);
    checks++;
  }

  // 2. All 3 Difficulty Levels must be represented
  const beginners = RICH_EXPERIMENTS.filter((e) => e.difficulty === 'Beginner');
  const intermediates = RICH_EXPERIMENTS.filter((e) => e.difficulty === 'Intermediate');
  const advanced = RICH_EXPERIMENTS.filter((e) => e.difficulty === 'Advanced');
  assertOk(beginners.length >= 5, 'At least 5 Beginner experiments');
  assertOk(intermediates.length >= 5, 'At least 5 Intermediate experiments');
  assertOk(advanced.length >= 5, 'At least 5 Advanced experiments');
  checks += 3;

  // 3. Validate every experiment has complete required fields & valid foreign keys
  const seenIds = new Set<string>();
  for (const exp of RICH_EXPERIMENTS) {
    assertOk(!seenIds.has(exp.id), `Duplicate experiment ID: ${exp.id}`);
    seenIds.add(exp.id);
    assertOk(exp.learningObjectives.length > 0, `${exp.id} missing objectives`);
    assertOk(exp.scientificBackground.length > 10, `${exp.id} missing background`);
    assertOk(exp.theoreticalExplanation.length > 10, `${exp.id} missing theory`);
    assertOk(exp.chemicalEquations.length > 0, `${exp.id} missing equations`);
    assertOk(exp.requiredApparatusIds.length > 0, `${exp.id} missing apparatus`);
    assertOk(exp.references.length > 0, `${exp.id} missing references`);
    assertOk(exp.safetyInfo.length > 0, `${exp.id} missing safetyInfo`);

    for (const appId of exp.requiredApparatusIds) {
      assertOk(Boolean(getApparatusById(appId)), `${exp.id} invalid apparatusId ${appId}`);
    }
    for (const molId of exp.moleculeIds) {
      assertOk(Boolean(getVirtualLabMolecule(molId)), `${exp.id} invalid moleculeId ${molId}`);
    }
    if (exp.reactionId) {
      assertOk(Boolean(getReactionById(exp.reactionId)), `${exp.id} invalid reactionId ${exp.reactionId}`);
    }
    checks++;
  }

  // 4. Search & Filtering
  assertOk(
    searchRichExperiments('Nernst').some((e) => e.id === 'daniell-galvanic-cell'),
    'Search by Nernst'
  );
  assertOk(
    searchRichExperiments('', 'Nuclear Chemistry', 'Advanced').length === 1,
    'Domain + difficulty filter'
  );
  assertOk(
    Boolean(getRichExperimentById('acid-base-titration')),
    'Lookup acid-base-titration'
  );
  checks += 3;

  // 5. Molecular Data Service
  const aspirin = getVirtualLabMolecule('aspirin');
  assertOk(Boolean(aspirin && aspirin.calculatedMass && aspirin.calculatedMass > 179), 'Aspirin molar mass');
  assertOk(searchVirtualLabMolecules('C6H6').some((m) => m.id === 'benzene'), 'Search molecule by formula');
  checks += 2;

  return checks;
}

const totalChecks = runRichCatalogueTests();
if (typeof console !== 'undefined') {
  console.log(`ALL VIRTUAL LAB PHASE 3-4 DATA TESTS PASSED (${totalChecks} checks)`);
}
