import { LabExperimentCatalogueItem } from '@/types/virtualLab';

export const LAB_EXPERIMENTS: LabExperimentCatalogueItem[] = [
  {
    id: 'acid-base-titration',
    title: 'Acid–Base Titration',
    category: 'Analytical & Volumetric',
    difficulty: 'Beginner',
    status: 'interactive-phase-2',
    estimatedMinutes: 15,
    summary:
      'Determine the unknown concentration of an aqueous acid by controlled dropwise addition of standardized base from a burette.',
    learningObjectives: [
      'Understand burette reading at the bottom of the meniscus.',
      'Identify the indicator endpoint vs stoichiometric equivalence point.',
    ],
    requiredApparatusIds: ['burette', 'conical-flask', 'pipette', 'beaker'],
    safetyNotes: [
      'Wear chemical splash goggles and a buttoned lab coat.',
      'Fill the burette below eye level using a funnel.',
    ],
    simulationNote:
      'Interactive Phase 2 simulation ready. Launch in the 3D Lab Room to control the stopcock, observe indicator color transitions, and plot the pH titration curve.',
  },
  {
    id: 'ph-measurement',
    title: 'pH Measurement of Solutions',
    category: 'Acids & Bases',
    difficulty: 'Beginner',
    status: 'interactive-phase-2',
    estimatedMinutes: 10,
    summary:
      'Compare the pH of common acidic, neutral, and basic aqueous solutions using a calibrated digital pH meter and test tubes.',
    learningObjectives: [
      'Relate pH values (0–14) to [H₃O⁺] concentration.',
      'Practice rinsing and calibrating a pH electrode between samples.',
    ],
    requiredApparatusIds: ['ph-meter', 'beaker', 'test-tube-rack'],
    safetyNotes: [
      'Rinse the glass pH probe gently with distilled water; do not wipe dry vigorously.',
    ],
    simulationNote:
      'Interactive Phase 2 simulation ready. Launch in the 3D Lab Room to immerse the glass electrode into educational samples and inspect [H⁺], [OH⁻], and pH classification.',
  },
  {
    id: 'solubility-investigation',
    title: 'Solubility & Temperature Investigation',
    category: 'Solutions',
    difficulty: 'Beginner',
    status: 'catalogue-phase-1',
    estimatedMinutes: 12,
    summary:
      'Explore how temperature affects the dissolution of benign ionic salts such as NaCl or KNO₃ in water.',
    learningObjectives: [
      'Measure solute mass using a tared digital balance.',
      'Correlate temperature changes with saturation limits.',
    ],
    requiredApparatusIds: ['balance', 'beaker', 'measuring-cylinder', 'thermometer'],
    safetyNotes: [
      'Never use a thermometer as a stirring rod.',
      'Keep dry reagents away from the balance electronics.',
    ],
    simulationNote:
      'Catalogue preview (Virtual Lab Phase 1). Interactive dissolution & solubility curves are planned for Virtual Lab Phase 2.',
  },
  {
    id: 'reaction-observation',
    title: 'Qualitative Reaction Observation',
    category: 'Inorganic & Reactions',
    difficulty: 'Intermediate',
    status: 'catalogue-phase-1',
    estimatedMinutes: 12,
    summary:
      'Observe safe simulated indicators of chemical change: color shifts, harmless gas evolution, and precipitation.',
    learningObjectives: [
      'Distinguish physical changes from chemical reactions.',
      'Record systematic qualitative observations.',
    ],
    requiredApparatusIds: ['test-tube-rack', 'pipette', 'thermometer'],
    safetyNotes: [
      'Always follow institutional SDS procedures; never mix unknown reagents.',
    ],
    simulationNote:
      'Catalogue preview (Virtual Lab Phase 1). Guided safe reaction animations are planned for Virtual Lab Phase 2.',
  },
  {
    id: 'molecular-interaction',
    title: 'Molecular Interaction Visualization',
    category: 'Physical Chemistry',
    difficulty: 'Intermediate',
    status: 'catalogue-phase-1',
    estimatedMinutes: 10,
    summary:
      'Connect macroscopic lab observations (miscibility, boiling point, polarity) to microscopic hydrogen bonding and dipole interactions.',
    learningObjectives: [
      'Relate molecular polarity to aqueous miscibility.',
      'Connect macroscopic lab tools to Molecular Explorer 3D structures.',
    ],
    requiredApparatusIds: ['beaker', 'measuring-cylinder', 'display-board'],
    safetyNotes: [
      'Simulated educational model — not a real-time molecular dynamics engine.',
    ],
    simulationNote:
      'Catalogue preview (Virtual Lab Phase 1). Interactive micro-to-macro overlays are planned for Virtual Lab Phase 2.',
  },
];

export function getExperimentById(id: string): LabExperimentCatalogueItem | undefined {
  return LAB_EXPERIMENTS.find((e) => e.id === id);
}
