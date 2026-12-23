import { REACTIONS, ReactionAnimationStage, ReactionRecord } from './reactionsData';
import { REFERENCE_REACTIONS, ReferenceReaction } from './reactions';

export type ReactionDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UnifiedReaction extends ReactionRecord {
  difficulty: ReactionDifficulty;
  hasCustomAnimation: boolean;
  sourceKind: 'curated' | 'reference';
}

// Reference reaction IDs that are already represented with richer data in REACTIONS
const DEDUPLICATED_REF_IDS: Record<string, string> = {
  'rxn-2': 'haber-bosch',
  'rxn-13': 'acid-base-neutralization',
  'rxn-17': 'methane-combustion',
};

const CURATED_DIFFICULTY_MAP: Record<string, ReactionDifficulty> = {
  'acid-base-neutralization': 'Beginner',
  'methane-combustion': 'Beginner',
  'haber-bosch': 'Intermediate',
  'sn2-bromomethane': 'Intermediate',
  'fischer-esterification': 'Intermediate',
};

const BEGINNER_INDUSTRIAL_IDS = new Set([
  'rxn-24', // Baking Soda Decomposition
  'rxn-25', // Bleaching Powder Formation
  'rxn-27', // Thermite Reaction
  'rxn-31', // Calcination of Zinc Carbonate
]);

const BEGINNER_ANALYTICAL_IDS = new Set([
  'rxn-194', // Bromine Water Test
  'rxn-197', // Water–Gas Shift Reaction
  'rxn-198', // Photosynthesis
  'rxn-199', // Cellular Respiration
  'rxn-200', // Fermentation of Glucose
]);

// Single-step functional-group oxidations/reductions in Oxidations & Reductions that are Intermediate
const INTERMEDIATE_OX_RED_IDS = new Set([
  'rxn-156', // Swern Oxidation
  'rxn-157', // Dess-Martin Oxidation
  'rxn-158', // PCC Oxidation
  'rxn-159', // Jones Oxidation
  'rxn-160', // Oppenauer Oxidation
  'rxn-162', // Prilezhaev Epoxidation
  'rxn-165', // Riley Oxidation
  'rxn-166', // Dakin Oxidation
  'rxn-167', // MPV Reduction
  'rxn-168', // Luche Reduction
  'rxn-169', // Lindlar Reduction
  'rxn-170', // Dissolving Metal Reduction (Alkyne)
  'rxn-171', // Bouveault-Blanc Reduction
  'rxn-175', // DIBAL-H Reduction
]);

// Simple / single-step transformations within Advanced Carbonyls or Coupling that are Intermediate
const INTERMEDIATE_FROM_ADVANCED_GROUPS = new Set([
  'rxn-108', // Ullmann Reaction
  'rxn-109', // Corey-House Synthesis
  'rxn-117', // Michael Addition
  'rxn-120', // Benzoin Condensation
  'rxn-121', // Reformatsky Reaction
  'rxn-134', // Schotten-Baumann Reaction
]);

// Complex pericyclic, sigmatropic, or multi-step rearrangements inside Amines & Pericyclic
const ADVANCED_AMINES_PERICYCLIC_IDS = new Set([
  'rxn-93', // Schmidt Reaction
  'rxn-94', // Beckmann Rearrangement
  'rxn-95', // Pinacol-Pinacolone Rearrangement
  'rxn-96', // Curtius Rearrangement
  'rxn-97', // Fries Rearrangement
  'rxn-98', // Claisen Rearrangement
  'rxn-99', // Diels-Alder Reaction
]);

export function classifyReferenceDifficulty(ref: ReferenceReaction): ReactionDifficulty {
  if (ref.type === 'Basic Inorganic') {
    // Multi-product nitrate/sulfate thermal decompositions & disproportionation are still introductory-to-simple,
    // except complex multi-step or catalytic ones if any.
    return 'Beginner';
  }

  if (ref.type === 'Industrial Inorganic') {
    return BEGINNER_INDUSTRIAL_IDS.has(ref.id) ? 'Beginner' : 'Intermediate';
  }

  if (ref.type === 'Analytical & Biochem') {
    if (BEGINNER_ANALYTICAL_IDS.has(ref.id)) return 'Beginner';
    if (ref.id === 'rxn-195' || ref.id === 'rxn-196') return 'Advanced'; // Ziegler-Natta, Fischer-Tropsch catalytic polymer/syngas
    return 'Intermediate';
  }

  if (
    ref.type === 'Hydrocarbons' ||
    ref.type === 'Haloalkanes & Alcohols' ||
    ref.type === 'Carbonyls & Acids'
  ) {
    if (ref.id === 'rxn-85') return 'Advanced'; // Wittig Reaction (ylide olefination mechanism)
    return 'Intermediate';
  }

  if (ref.type === 'Amines & Pericyclic') {
    return ADVANCED_AMINES_PERICYCLIC_IDS.has(ref.id) ? 'Advanced' : 'Intermediate';
  }

  if (ref.type === 'Oxidations & Reductions') {
    return INTERMEDIATE_OX_RED_IDS.has(ref.id) ? 'Intermediate' : 'Advanced';
  }

  if (
    ref.type === 'Coupling & Organometallics' ||
    ref.type === 'Advanced Carbonyls'
  ) {
    return INTERMEDIATE_FROM_ADVANCED_GROUPS.has(ref.id) ? 'Intermediate' : 'Advanced';
  }

  if (ref.type === 'Rearrangements' || ref.type === 'Pericyclic & Radical') {
    return 'Advanced';
  }

  return 'Intermediate';
}

interface ParsedEquation {
  reactantsText: string;
  productsText: string;
  conditionText?: string;
  isEquilibrium: boolean;
  reactantsList: string[];
  productsList: string[];
}

function splitSpecies(side: string): string[] {
  return side
    .split(/\s+\+\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseReactionEquation(equation: string): ParsedEquation {
  const condMatch = equation.match(/^(.*?)\s*—\(([^)]+)\)→\s*(.*)$/);
  if (condMatch) {
    const reactantsText = condMatch[1].trim();
    const conditionText = condMatch[2].trim();
    const productsText = condMatch[3].trim();
    return {
      reactantsText,
      productsText,
      conditionText,
      isEquilibrium: false,
      reactantsList: splitSpecies(reactantsText),
      productsList: splitSpecies(productsText),
    };
  }

  const isEquilibrium = equation.includes('⇌');
  const arrowParts = equation.split(/\s*(?:⇌|→|->)\s*/);
  if (arrowParts.length >= 2) {
    const reactantsText = arrowParts[0].trim();
    const productsText = arrowParts.slice(1).join(' → ').trim();
    return {
      reactantsText,
      productsText,
      isEquilibrium,
      reactantsList: splitSpecies(reactantsText),
      productsList: splitSpecies(productsText),
    };
  }

  return {
    reactantsText: equation,
    productsText: equation,
    isEquilibrium: false,
    reactantsList: [equation],
    productsList: [equation],
  };
}

function buildGenericAnimationStages(ref: ReferenceReaction): ReactionAnimationStage[] {
  const parsed = parseReactionEquation(ref.equation);
  const transitionLabel = parsed.conditionText
    ? 'Activation / Condition'
    : parsed.isEquilibrium
    ? 'Equilibrium Shift'
    : 'Reaction Step';

  const transitionDisplay = parsed.conditionText
    ? `${parsed.reactantsText}  —(${parsed.conditionText})→  ...`
    : parsed.isEquilibrium
    ? `${parsed.reactantsText}  ⇌  ${parsed.productsText}`
    : `${parsed.reactantsText}  →  [Bond Reorganization]`;

  return [
    {
      label: 'Reactants',
      speciesDisplay: parsed.reactantsText,
      explanation: `Initial reactant state (${ref.type}).`,
      accent: '#22D3EE',
    },
    {
      label: transitionLabel,
      speciesDisplay: transitionDisplay,
      explanation: ref.definition,
      accent: '#F59E0B',
    },
    {
      label: 'Products',
      speciesDisplay: parsed.productsText,
      explanation: `Resulting product species formed in ${ref.name}.`,
      accent: '#10B981',
    },
  ];
}

function mapReferenceToUnified(ref: ReferenceReaction): UnifiedReaction {
  const parsed = parseReactionEquation(ref.equation);
  const difficulty = classifyReferenceDifficulty(ref);
  return {
    id: ref.id,
    name: ref.name,
    type: ref.type,
    difficulty,
    reactants: parsed.reactantsList,
    products: parsed.productsList,
    balancedEquation: ref.equation,
    unbalancedSample: ref.equation,
    explanation: ref.definition,
    conditions: parsed.conditionText
      ? `Reaction conditions: ${parsed.conditionText} (${difficulty} · ${ref.type}).`
      : `${ref.type} · ${difficulty} complexity reaction.`,
    applications: [],
    realWorldExamples: [],
    references: ['ChemLab Reference Reaction Library'],
    mechanismSupported: false,
    animationStages: buildGenericAnimationStages(ref),
    hasCustomAnimation: false,
    sourceKind: 'reference',
  };
}

const curatedUnified: UnifiedReaction[] = REACTIONS.map((rxn) => ({
  ...rxn,
  difficulty: CURATED_DIFFICULTY_MAP[rxn.id] ?? 'Intermediate',
  hasCustomAnimation: true,
  sourceKind: 'curated',
}));

const referenceUnified: UnifiedReaction[] = REFERENCE_REACTIONS.filter(
  (ref) => !DEDUPLICATED_REF_IDS[ref.id]
).map(mapReferenceToUnified);

export const ALL_REACTIONS: UnifiedReaction[] = [...curatedUnified, ...referenceUnified];

export const ANIMATED_GALLERY_REACTIONS: UnifiedReaction[] = curatedUnified;

export function getUnifiedReactionById(id: string): UnifiedReaction | undefined {
  const mappedId = DEDUPLICATED_REF_IDS[id] ?? id;
  return ALL_REACTIONS.find((r) => r.id === mappedId);
}
