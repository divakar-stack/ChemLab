export type ApparatusCategory =
  | 'furniture'
  | 'glassware'
  | 'measurement'
  | 'heating'
  | 'storage'
  | 'support'
  | 'safety';

export interface LabApparatus {
  id: string;
  name: string;
  category: ApparatusCategory;
  shortLabel: string;
  scientificPurpose: string;
  educationalUse: string;
  safetyInfo: string;
  specifications: string[];
  accentColor: string;
  supported2D?: boolean;
  supported3D?: boolean;
  compatibleExperimentIds?: string[];
  interactionState?: 'idle' | 'active' | 'measuring' | 'heating' | 'stirring';
  benchToolId?: string;
}

export interface LabExperimentCatalogueItem {
  id: string;
  title: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'catalogue-phase-1' | 'interactive-phase-2';
  estimatedMinutes: number;
  summary: string;
  learningObjectives: string[];
  requiredApparatusIds: string[];
  safetyNotes: string[];
  simulationNote: string;
}

export type LabSimulationMode =
  | 'explore'
  | 'acid-base-titration'
  | 'ph-measurement'
  | 'solubility'
  | 'galvanic-cell';

export interface TitrationPreset {
  id: string;
  title: string;
  analyteName: string;
  analyteFormula: string;
  analyteType: 'strong-acid' | 'weak-acid';
  ka?: number;
  analyteConcentrationM: number;
  analyteVolumeMl: number;
  titrantName: string;
  titrantFormula: string;
  titrantConcentrationM: number;
  indicatorName: string;
  indicatorRange: [number, number];
  maxBuretteMl: number;
  equivalenceVolumeMl: number;
  equivalencePh: number;
  description: string;
  assumptions: string[];
}

export type TitrationStage =
  | 'initial'
  | 'before-equivalence'
  | 'near-endpoint'
  | 'at-equivalence'
  | 'past-equivalence';

export interface TitrationPoint {
  volumeMl: number;
  ph: number;
  stage: TitrationStage;
  indicatorColorHex: string;
  indicatorLabel: string;
  explanation: string;
}

export type PhClassification = 'Acidic' | 'Neutral' | 'Alkaline';

export interface PhSampleProfile {
  id: string;
  name: string;
  formulaOrSource: string;
  mode: 'strong-acid' | 'weak-acid' | 'strong-base' | 'neutral';
  concentrationM?: number;
  ka?: number;
  sampleColorHex: string;
  description: string;
  safetyNote: string;
}

export interface PhMeasurementResult {
  ph: number;
  poh: number;
  hydrogenIonM: number;
  hydroxideIonM: number;
  classification: PhClassification;
  formula: string;
  explanation: string;
  assumptions: string[];
}

export type ChemistryDomain =
  | 'Physical Chemistry'
  | 'Organic Chemistry'
  | 'Inorganic Chemistry'
  | 'Analytical Chemistry'
  | 'Environmental Chemistry'
  | 'Biochemistry'
  | 'Industrial Chemistry'
  | 'Electrochemistry'
  | 'Materials Chemistry'
  | 'Nuclear Chemistry'
  | 'Coordination Chemistry'
  | 'Polymer Chemistry'
  | 'Surface Chemistry'
  | 'Pharmaceutical Chemistry'
  | 'Green Chemistry';

export const CHEMISTRY_DOMAINS: ChemistryDomain[] = [
  'Physical Chemistry',
  'Organic Chemistry',
  'Inorganic Chemistry',
  'Analytical Chemistry',
  'Environmental Chemistry',
  'Biochemistry',
  'Industrial Chemistry',
  'Electrochemistry',
  'Materials Chemistry',
  'Nuclear Chemistry',
  'Coordination Chemistry',
  'Polymer Chemistry',
  'Surface Chemistry',
  'Pharmaceutical Chemistry',
  'Green Chemistry',
];

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type GraphKind =
  | 'titration'
  | 'ph'
  | 'kinetics'
  | 'concentration'
  | 'temperature'
  | 'electrochemical';

export interface GraphDataset {
  kind: GraphKind;
  title: string;
  xLabel: string;
  xUnit: string;
  yLabel: string;
  yUnit: string;
  series: { x: number; y: number }[];
  highlightX?: number;
  highlightLabel?: string;
}

export interface ExperimentPropertyItem {
  label: string;
  value: string;
  status: 'verified' | 'estimated' | 'simulated';
}

export interface ExperimentSimulationStep {
  stepNumber: number;
  title: string;
  instruction: string;
  observation: string;
  liquidLevel?: number;
  liquidColor?: string;
}

export interface ExperimentReading {
  label: string;
  value: string;
  unit: string;
  note: string;
}

export interface ExperimentReference {
  title: string;
  source: string;
  url?: string;
}

export interface RichVirtualLabExperiment {
  id: string;
  title: string;
  domain: ChemistryDomain;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  interactiveSimulationId?:
    | 'acid-base-titration'
    | 'ph-measurement'
    | 'solubility'
    | 'galvanic-cell';
  learningObjectives: string[];
  scientificBackground: string;
  theoreticalExplanation: string;
  chemicalEquations: string[];
  chemicalFormulas: string[];
  requiredApparatusIds: string[];
  chemicalProperties: ExperimentPropertyItem[];
  overview: string;
  simulationSteps: ExperimentSimulationStep[];
  expectedObservations: string[];
  numericalReadings: ExperimentReading[];
  calculationMethod: string;
  calculatorId?: string;
  graphData?: GraphDataset;
  resultsAndInterpretation: string;
  scientificConclusion: string;
  commonMistakes: string[];
  safetyInfo: string[];
  references: ExperimentReference[];
  moleculeIds: string[];
  reactionId?: string;
  supported2D: {
    available: boolean;
    modes: ('molecule' | 'reaction' | 'apparatus' | 'graph')[];
    reasonIfUnavailable?: string;
  };
  supported3D: {
    available: boolean;
    modes: ('molecule' | 'reaction' | 'lab')[];
    reasonIfUnavailable?: string;
  };
}

export interface SolubilitySolute {
  id: string;
  name: string;
  formula: string;
  solutionColorHex: string;
  crystalColorHex: string;
  enthalpyNote: string;
  reference: string;
  points: { tempC: number; solubilityGPer100g: number }[];
}

export interface SolubilityResult {
  tempC: number;
  addedMassG: number;
  maxSolubilityG: number;
  dissolvedG: number;
  precipitateG: number;
  saturationState: 'Unsaturated' | 'Saturated' | 'Precipitate Present';
  massPercent: number;
  explanation: string;
  assumptions: string[];
}

export interface ElectrodeHalfCell {
  id: string;
  label: string;
  metalSymbol: string;
  ionFormula: string;
  halfReaction: string;
  e0RedV: number;
  nElectrons: number;
  metalColorHex: string;
  solutionColorHex: string;
}

export interface GalvanicCellResult {
  anode: ElectrodeHalfCell;
  cathode: ElectrodeHalfCell;
  anodeSide: 'left' | 'right' | 'none';
  e0CellV: number;
  eCellV: number;
  deltaG0KjMol: number;
  nTransferred: number;
  reactionQuotientQ: number;
  isStandardState: boolean;
  overallEquation: string;
  electronFlowDirection: 'left-to-right' | 'right-to-left' | 'none';
  explanation: string;
  assumptions: string[];
}

export type ChemicalCategory =
  | 'Acid'
  | 'Base'
  | 'Salt'
  | 'Indicator'
  | 'Metal'
  | 'Solvent'
  | 'Organic'
  | 'Oxidizer / Reducer'
  | 'Buffer';

export interface LabChemical {
  id: string;
  name: string;
  formula: string;
  category: ChemicalCategory;
  state: 'aq' | 'l' | 's' | 'g';
  molarMassGPerMol: number;
  defaultConcentrationM?: number;
  phEstimate?: number;
  colorHex: string;
  initialInventoryQty: number;
  defaultDoseQty: number;
  unit: 'mL' | 'g' | 'drops';
  associatedExperimentIds: string[];
  incompatibleWith: string[];
  compatibilityNote: string;
  safetyInfo: string;
  hazardLevel: 'Low' | 'Moderate' | 'High (Virtual Only)';
  benchReagentId?: string;
}

export type ReactionSimulationType =
  | 'titration'
  | 'exothermic'
  | 'precipitation'
  | 'ph-measurement'
  | 'galvanic-cell'
  | 'solubility'
  | 'kinetics'
  | 'virtual-observation';

export type ReactionSafetyClassification =
  | 'Standard Lab'
  | 'Caution / PPE Required'
  | 'Virtual-Only (Hazardous)';

export interface LabReactionEntry {
  id: string;
  name: string;
  domain: ChemistryDomain;
  reactants: string[];
  products: string[];
  balancedEquation: string;
  classification: string;
  requiredApparatusIds: string[];
  requiredChemicalIds: string[];
  theory: string;
  expectedObservations: string[];
  simulationType: ReactionSimulationType;
  difficulty: DifficultyLevel;
  safetyClassification: ReactionSafetyClassification;
  safetyWarning: string;
  verificationStatus: 'verified';
  source: string;
}



