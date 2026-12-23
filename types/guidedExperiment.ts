export type GuidedActionType =
  | 'add-chemical'
  | 'select-apparatus'
  | 'measure-volume'
  | 'observe-and-confirm';

export interface GuidedCompletionCondition {
  type:
    | 'chemical-added'
    | 'apparatus-active'
    | 'volume-dispensed'
    | 'observation-confirmed';
  targetId: string;
  requiredAmount?: number;
  unit?: string;
}

export interface GuidedExperimentStep {
  stepNumber: number;
  instruction: string;
  actionType: GuidedActionType;
  targetApparatus: string;
  targetChemical?: string;
  requiredQuantityMl?: number;
  expectedObservation: string;
  completionCondition: GuidedCompletionCondition;
}

export interface GuidedExperiment {
  id: string;
  title: string;
  objective: string;
  requiredApparatus: string[];
  requiredChemicals: string[];
  safetyInfo: string[];
  steps: GuidedExperimentStep[];
  scientificExplanation: string;
  finalResult: string;
}
