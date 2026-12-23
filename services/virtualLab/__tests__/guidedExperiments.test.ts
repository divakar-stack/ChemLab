import { GUIDED_EXPERIMENTS } from '../../../data/guidedExperiments';
import { RICH_EXPERIMENTS } from '../../../data/virtualLab/richExperimentsData';

function assertOk(condition: boolean, message: string): void {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

export function runGuidedExperimentTests(): number {
  assertOk(
    GUIDED_EXPERIMENTS.length === RICH_EXPERIMENTS.length,
    'every rich catalog experiment has a guided entry'
  );

  for (const experiment of GUIDED_EXPERIMENTS) {
    assertOk(Boolean(experiment.title && experiment.objective), `${experiment.id} needs title/objective`);
    assertOk(experiment.requiredApparatus.length > 0, `${experiment.id} needs apparatus`);
    assertOk(experiment.safetyInfo.length > 0, `${experiment.id} needs safety information`);
    assertOk(experiment.steps.length > 0, `${experiment.id} needs guided steps`);
    assertOk(Boolean(experiment.scientificExplanation && experiment.finalResult), `${experiment.id} needs explanation/result`);
    for (const step of experiment.steps) {
      assertOk(Boolean(step.instruction && step.expectedObservation), `${experiment.id} step ${step.stepNumber} incomplete`);
      assertOk(
        Boolean(step.targetApparatus && step.completionCondition.targetId && step.completionCondition.type),
        `${experiment.id} step ${step.stepNumber} lacks strict completion condition`
      );
    }
  }

  return GUIDED_EXPERIMENTS.length;
}
