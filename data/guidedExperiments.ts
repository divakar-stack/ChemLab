import { getChemicalsForExperiment, LAB_CHEMICALS } from './virtualLab/chemicalInventoryData';
import { RICH_EXPERIMENTS } from './virtualLab/richExperimentsData';
import { getApparatusById } from './virtualLab/apparatusData';
import { GuidedActionType, GuidedExperiment, GuidedExperimentStep } from '../types/guidedExperiment';

function normalizeFormula(value: string): string {
  return value
    .replace(/[₀-₉]/g, (digit) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)))
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
}

function getExperimentChemicals(experimentId: string): string[] {
  const experiment = RICH_EXPERIMENTS.find((item) => item.id === experimentId);
  if (!experiment) return [];

  const associated = getChemicalsForExperiment(experimentId);
  const formulas = new Set(experiment.chemicalFormulas.map(normalizeFormula));
  const formulaMatches = LAB_CHEMICALS.filter((chemical) =>
    formulas.has(normalizeFormula(chemical.formula))
  );
  return [...new Set([...associated, ...formulaMatches])].map((chemical) => chemical.id);
}

function getTargetChemical(instruction: string, chemicalIds: string[]): string | undefined {
  const normalizedInstruction = normalizeFormula(instruction);
  const formulaMatch = chemicalIds.find((id) => {
    const chemical = LAB_CHEMICALS.find((item) => item.id === id);
    return chemical
      ? normalizedInstruction.includes(normalizeFormula(chemical.formula)) ||
          normalizedInstruction.includes(normalizeFormula(chemical.name))
      : false;
  });
  if (formulaMatch) return formulaMatch;
  if (/\bacid\b/i.test(instruction)) {
    return chemicalIds.find((id) => id === 'hcl') ??
      chemicalIds.find((id) => LAB_CHEMICALS.find((item) => item.id === id)?.category === 'Acid');
  }
  return undefined;
}

function getActionType(instruction: string, targetChemical?: string): GuidedActionType {
  if (/\b(burette|stopcock|dispens|titre|titrant)\b/i.test(instruction)) {
    return 'measure-volume';
  }
  if (/\b(add|mix|dissolv|place|immerse|select|measure|transfer)\b/i.test(instruction) && targetChemical) {
    return 'add-chemical';
  }
  if (/\b(select|place|immerse|open|close|attach|clamp)\b/i.test(instruction)) {
    return 'select-apparatus';
  }
  return 'observe-and-confirm';
}

function getTargetApparatus(instruction: string, apparatusIds: string[]): string {
  const normalizedInstruction = normalizeFormula(instruction);
  return (
    apparatusIds.find((id) => {
      const apparatus = getApparatusById(id);
      return apparatus
        ? normalizedInstruction.includes(normalizeFormula(apparatus.name)) ||
            normalizedInstruction.includes(normalizeFormula(apparatus.shortLabel))
        : false;
    }) ?? apparatusIds[0] ?? 'workbench'
  );
}

function createSteps(
  experimentId: string,
  requiredApparatus: string[],
  requiredChemicals: string[]
): GuidedExperimentStep[] {
  const experiment = RICH_EXPERIMENTS.find((item) => item.id === experimentId);
  if (!experiment) return [];

  return experiment.simulationSteps.map((step) => {
    const targetChemical = getTargetChemical(step.instruction, requiredChemicals);
    const quantity = step.instruction.match(/(\d+(?:\.\d+)?)\s*mL/i);
    const requiredQuantityMl = quantity ? Number(quantity[1]) : undefined;
    const actionType = getActionType(step.instruction, targetChemical);
    const targetApparatus = getTargetApparatus(step.instruction, requiredApparatus);
    const targetChemicalData = targetChemical
      ? LAB_CHEMICALS.find((chemical) => chemical.id === targetChemical)
      : undefined;
    const completionCondition: GuidedExperimentStep['completionCondition'] =
      actionType === 'add-chemical' && targetChemical
        ? {
            type: 'chemical-added',
            targetId: targetChemical,
            requiredAmount: requiredQuantityMl ?? targetChemicalData?.defaultDoseQty,
            unit: targetChemicalData?.unit,
          }
        : actionType === 'select-apparatus'
          ? { type: 'apparatus-active', targetId: targetApparatus }
          : actionType === 'measure-volume'
            ? {
                type: 'volume-dispensed',
                targetId: 'burette',
                requiredAmount: requiredQuantityMl ?? 1,
                unit: 'mL',
              }
            : { type: 'observation-confirmed', targetId: step.instruction };
    return {
      stepNumber: step.stepNumber,
      instruction: step.instruction,
      actionType,
      targetApparatus,
      ...(targetChemical ? { targetChemical } : {}),
      ...(requiredQuantityMl !== undefined ? { requiredQuantityMl } : {}),
      expectedObservation: step.observation,
      completionCondition,
    };
  });
}

export const GUIDED_EXPERIMENTS: GuidedExperiment[] = RICH_EXPERIMENTS.map((experiment) => {
  const requiredChemicals = getExperimentChemicals(experiment.id);
  return {
    id: experiment.id,
    title: experiment.title,
    objective: experiment.learningObjectives[0] ?? experiment.overview,
    requiredApparatus: experiment.requiredApparatusIds,
    requiredChemicals,
    safetyInfo: experiment.safetyInfo,
    steps: createSteps(experiment.id, experiment.requiredApparatusIds, requiredChemicals),
    scientificExplanation: experiment.theoreticalExplanation,
    finalResult: experiment.scientificConclusion,
  };
});

export function getGuidedExperimentById(id: string): GuidedExperiment | undefined {
  return GUIDED_EXPERIMENTS.find((experiment) => experiment.id === id);
}
