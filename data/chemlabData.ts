export interface ChemistryCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  modulesCount: number;
  progress: number;
  topics: string[];
  description: string;
}

export interface ExploreFeature {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  icon: string;
  gradient: [string, string];
  highlights: string[];
}

export interface MoreItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  accent: string;
  group: 'reference' | 'discovery' | 'personal';
  sampleItems?: { label: string; value: string }[];
}

export interface RecentActivityItem {
  id: string;
  title: string;
  category: string;
  timestamp: string;
  icon: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  equation?: string;
  keyPoints?: string[];
  timestamp: string;
}

export interface TutorSession {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
  messages: TutorMessage[];
}

export const QUICK_ACCESS_ITEMS = [
  {
    id: 'qa-periodic',
    title: 'Periodic Table',
    subtitle: '118 Elements',
    icon: 'grid-outline',
    targetTab: '/explore/periodic-table',
    accentKey: 'accentViolet' as const,
  },
  {
    id: 'qa-formulas',
    title: 'Formula Library',
    subtitle: 'Laws & Constants',
    icon: 'document-text-outline',
    targetTab: '/formulas',
    accentKey: 'primary' as const,
  },
  {
    id: 'qa-molecules',
    title: 'Molecules',
    subtitle: '2D & 3D Viewer',
    icon: 'planet-outline',
    targetTab: '/explore/molecules',
    accentKey: 'secondary' as const,
  },
  {
    id: 'qa-tutor',
    title: 'AI Tutor',
    subtitle: 'Ask Anything',
    icon: 'sparkles-outline',
    targetTab: '/(tabs)/tutor',
    accentKey: 'accentBlue' as const,
  },
];

export const HOME_CATEGORIES = [
  { id: 'organic', label: 'Organic', icon: 'leaf-outline', color: '#2DD4BF' },
  { id: 'inorganic', label: 'Inorganic', icon: 'cube-outline', color: '#60A5FA' },
  { id: 'physical', label: 'Physical', icon: 'pulse-outline', color: '#A78BFA' },
  { id: 'analytical', label: 'Analytical', icon: 'flask-outline', color: '#FBBF24' },
  { id: 'biochem', label: 'Biochemistry', icon: 'git-network-outline', color: '#34D399' },
  { id: 'quantum', label: 'Quantum', icon: 'aperture-outline', color: '#22D3EE' },
];

export const FEATURED_MOLECULE = {
  id: 'caffeine',
  name: 'Caffeine',
  iupac: '1,3,7-Trimethylpurine-2,6-dione',
  formula: 'C₈H₁₀N₄O₂',
  molarMass: '194.19 g/mol',
  classification: 'Purine Alkaloid',
  geometry: 'Planar Bicyclic Heterocycle',
  summary:
    'A central nervous system stimulant featuring a fused pyrimidinedione and imidazole ring system with three methyl substituents.',
  properties: [
    { label: 'Melting Point', value: '235 °C' },
    { label: 'Dipole Moment', value: '3.64 D' },
    { label: 'Solubility', value: '2.16 g/100 mL' },
  ],
};

export const FEATURED_REACTION = {
  id: 'fischer-esterification',
  name: 'Fischer Esterification',
  type: 'Acid-Catalyzed Condensation',
  equation: 'R–COOH + R′–OH ⇌ R–COOR′ + H₂O',
  catalyst: 'H₂SO₄ (conc.) or HCl',
  conditions: 'Reflux, excess alcohol or Dean–Stark water removal',
  summary:
    'Reversible nucleophilic acyl substitution converting a carboxylic acid and an alcohol into an ester and water.',
};

export const DAILY_DISCOVERY = {
  id: 'ice-density',
  title: 'Why Ice Floats on Liquid Water',
  tag: 'Daily Chemistry Discovery',
  summary:
    'In solid ice, each water molecule forms four tetrahedral hydrogen bonds, creating an open hexagonal lattice that is ~9% less dense than liquid water.',
  takeaway: 'Maximum water density occurs at 3.98 °C (1.000 g/cm³), insulating aquatic ecosystems in winter.',
};

export const RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 'act-1',
    title: 'Chemical Bonding & Hybridization',
    category: 'Foundations · 68% complete',
    timestamp: '2h ago',
    icon: 'layers-outline',
  },
  {
    id: 'act-2',
    title: 'Le Chatelier’s Principle',
    category: 'AI Tutor Session',
    timestamp: 'Yesterday',
    icon: 'sparkles-outline',
  },
  {
    id: 'act-3',
    title: 'Ideal Gas Law (PV = nRT)',
    category: 'Bookmarked Formula',
    timestamp: '2 days ago',
    icon: 'bookmark-outline',
  },
];

export const LEARN_BRANCHES: ChemistryCategory[] = [
  {
    id: 'foundations',
    title: 'Foundations of Chemistry',
    subtitle: 'Atomic structure, periodicity, stoichiometry & bonding',
    icon: 'planet-outline',
    accent: '#22D3EE',
    modulesCount: 8,
    progress: 0.68,
    topics: ['Atomic Orbitals', 'Periodic Trends', 'Lewis & VSEPR', 'Stoichiometry'],
    description:
      'Build rock-solid intuition for subatomic structure, mole concepts, chemical bonding, and intermolecular forces.',
  },
  {
    id: 'organic',
    title: 'Organic Chemistry',
    subtitle: 'Carbon frameworks, stereochemistry & reaction mechanisms',
    icon: 'leaf-outline',
    accent: '#2DD4BF',
    modulesCount: 12,
    progress: 0.35,
    topics: ['Functional Groups', 'Stereochemistry', 'SN1 / SN2', 'Aromaticity'],
    description:
      'Explore three-dimensional molecular geometry, electron-pushing mechanisms, and synthesis pathways.',
  },
  {
    id: 'inorganic',
    title: 'Inorganic Chemistry',
    subtitle: 'Coordination complexes, crystal fields & main-group trends',
    icon: 'cube-outline',
    accent: '#60A5FA',
    modulesCount: 9,
    progress: 0.22,
    topics: ['Coordination Geometry', 'Crystal Field Theory', 'Transition Metals', 'Solid State'],
    description:
      'Understand transition metal complexes, d-orbital splitting, lattice structures, and organometallic reactivity.',
  },
  {
    id: 'physical',
    title: 'Physical Chemistry',
    subtitle: 'Thermodynamics, kinetics, electrochemistry & quantum states',
    icon: 'pulse-outline',
    accent: '#A78BFA',
    modulesCount: 10,
    progress: 0.15,
    topics: ['Enthalpy & Entropy', 'Gibbs Free Energy', 'Rate Laws', 'Wavefunctions'],
    description:
      'Connect macroscopic energy and reaction rates to molecular motion and quantum mechanical principles.',
  },
  {
    id: 'analytical',
    title: 'Analytical Chemistry',
    subtitle: 'Spectroscopy, chromatography & quantitative instrumentation',
    icon: 'analytics-outline',
    accent: '#FBBF24',
    modulesCount: 7,
    progress: 0.1,
    topics: ['IR & NMR Spectra', 'Mass Spectrometry', 'HPLC & GC', 'Titration Curves'],
    description:
      'Master how chemists identify molecular structures and measure trace concentrations with precision.',
  },
  {
    id: 'applied',
    title: 'Applied Chemistry',
    subtitle: 'Polymers, catalysis, pharmaceuticals & materials science',
    icon: 'construct-outline',
    accent: '#FB7185',
    modulesCount: 6,
    progress: 0,
    topics: ['Polymer Synthesis', 'Industrial Catalysis', 'Battery Electrolytes', 'Drug Design'],
    description:
      'See how fundamental chemical principles power clean energy storage, medicine, and advanced materials.',
  },
  {
    id: 'environmental',
    title: 'Environmental Chemistry',
    subtitle: 'Atmospheric cycles, water chemistry & green synthesis',
    icon: 'earth-outline',
    accent: '#34D399',
    modulesCount: 6,
    progress: 0,
    topics: ['Carbonate Equilibria', 'Ozone Photochemistry', 'Green Solvents', 'Soil Remediation'],
    description:
      'Examine chemical equilibria in oceans, atmosphere, and sustainable industrial processes.',
  },
  {
    id: 'advanced',
    title: 'Advanced Chemistry',
    subtitle: 'Computational modeling, photochemistry & supramolecular systems',
    icon: 'aperture-outline',
    accent: '#38BDF8',
    modulesCount: 8,
    progress: 0,
    topics: ['Molecular Orbital Theory', 'Pericyclic Reactions', 'Photoredox Catalysis', 'DFT Basics'],
    description:
      'Dive into frontier orbital symmetry, excited-state reactivity, and modern research-level chemistry.',
  },
];

export const EXPLORE_FEATURES: ExploreFeature[] = [
  {
    id: 'molecular-explorer',
    title: 'Molecular Explorer',
    subtitle: 'Inspect bonding, geometry & electron density',
    description:
      'Examine 2D/3D molecular structures, hybridization states, bond angles, and partial charge distributions.',
    badge: 'Structural',
    icon: 'planet-outline',
    gradient: ['#0891B2', '#0E7490'],
    highlights: ['Ball-and-stick & skeletal views', 'VSEPR geometry & dipole vectors', 'Functional group highlighting'],
  },
  {
    id: 'reaction-studio',
    title: 'Reaction Studio',
    subtitle: 'Curated mechanisms & energy profiles',
    description:
      'Study balanced equations, reaction conditions, stereochemical outcomes, and qualitative energy diagrams.',
    badge: 'Mechanisms',
    icon: 'git-compare-outline',
    gradient: ['#0D9488', '#0F766E'],
    highlights: ['Curved-arrow mechanism steps', 'Catalyst & solvent reference', 'Thermodynamic vs kinetic control'],
  },
  {
    id: 'periodic-table',
    title: 'Interactive Periodic Table',
    subtitle: '118 elements with trends & orbital shells',
    description:
      'Browse element families, electronegativity, ionization energy, atomic radius, and electron configurations.',
    badge: 'Elements',
    icon: 'grid-outline',
    gradient: ['#6D28D9', '#4C1D95'],
    highlights: ['Color-coded block & family views', 'Periodic trend overlays', 'Isotope & oxidation state cards'],
  },
  {
    id: 'compound-database',
    title: 'Compound Database',
    subtitle: 'Searchable reference of key substances',
    description:
      'Access IUPAC names, physical constants, hazards, and real-world applications for organic & inorganic compounds.',
    badge: 'Reference',
    icon: 'library-outline',
    gradient: ['#D97706', '#B45309'],
    highlights: ['Formula & IUPAC lookup', 'Phase & solubility data', 'Safety & GHS classifications'],
  },
  {
    id: 'formula-library',
    title: 'Formula Library',
    subtitle: 'Essential equations, laws & constants',
    description:
      'Quick-reference chemistry formulas for atomic structure, stoichiometry, thermodynamics, kinetics, equilibrium, and electrochemistry.',
    badge: 'Reference',
    icon: 'document-text-outline',
    gradient: ['#0891B2', '#0E7490'],
    highlights: ['Class 11–12 and university formulas', 'Searchable syllabus categories', 'Fundamental constants & variable finder'],
  },
];

export const MORE_ITEMS: MoreItem[] = [
  {
    id: 'formula-library',
    title: 'Formula Library',
    subtitle: 'Thermodynamics, kinetics, gas laws & constants',
    description: 'Quick-reference sheet of essential equations and SI physical constants.',
    icon: 'document-text-outline',
    accent: '#22D3EE',
    group: 'reference',
    sampleItems: [
      { label: 'Ideal Gas Law', value: 'PV = nRT' },
      { label: 'Gibbs Free Energy', value: 'ΔG = ΔH − TΔS' },
      { label: 'Nernst Equation', value: 'E = E° − (RT / nF) ln Q' },
    ],
  },
  {
    id: 'chemistry-toolkit',
    title: 'Chemistry Toolkit',
    subtitle: 'Unit references, glassware guide & SI prefixes',
    description: 'Essential laboratory reference tables, unit conversions, and standard conditions.',
    icon: 'briefcase-outline',
    accent: '#60A5FA',
    group: 'reference',
    sampleItems: [
      { label: 'STP (IUPAC)', value: '273.15 K, 100 kPa' },
      { label: 'Avogadro Constant', value: '6.022 × 10²³ mol⁻¹' },
      { label: 'Gas Constant (R)', value: '8.314 J·mol⁻¹·K⁻¹' },
    ],
  },
  {
    id: 'virtual-lab',
    title: 'Virtual Chemistry Lab',
    subtitle: '3D workbench, apparatus inspection & catalogue',
    description: 'Explore an interactive 3D chemistry laboratory, inspect 12 essential apparatus, and preview upcoming experiments.',
    icon: 'beaker-outline',
    accent: '#22D3EE',
    group: 'discovery',
    sampleItems: [
      { label: '3D Environment', value: '12 interactive lab instruments' },
      { label: 'Phase 1', value: 'Apparatus inspection & safety orientation' },
    ],
  },
  {
    id: 'everyday-chemistry',
    title: 'Everyday Chemistry',
    subtitle: 'Cooking, batteries, soaps & atmospheric science',
    description: 'Discover the molecular mechanisms behind everyday phenomena and household materials.',
    icon: 'sunny-outline',
    accent: '#FBBF24',
    group: 'discovery',
    sampleItems: [
      { label: 'Maillard Reaction', value: 'Amino acids + reducing sugars at >140 °C' },
      { label: 'Micelle Formation', value: 'Amphiphilic surfactants in aqueous media' },
    ],
  },
  {
    id: 'research-innovation',
    title: 'Research & Innovation',
    subtitle: 'CRISPR, MOFs, solid-state batteries & catalysis',
    description: 'Curated summaries of Nobel-winning breakthroughs and frontier chemical research.',
    icon: 'telescope-outline',
    accent: '#A78BFA',
    group: 'discovery',
    sampleItems: [
      { label: 'Click Chemistry', value: 'Modular bioorthogonal bond formation' },
      { label: 'Metal-Organic Frameworks', value: 'Porous crystalline gas-capture lattices' },
    ],
  },
  {
    id: 'environmental-chemistry',
    title: 'Environmental Chemistry',
    subtitle: 'Ocean pH, carbon capture & green metrics',
    description: 'Reference guides on planetary chemical cycles and sustainable atom economy.',
    icon: 'leaf-outline',
    accent: '#34D399',
    group: 'discovery',
    sampleItems: [
      { label: 'Carbonate Buffer', value: 'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻' },
      { label: 'Atom Economy', value: '(MW desired / MW reactants) × 100%' },
    ],
  },
  {
    id: 'chemical-safety',
    title: 'Chemical Safety',
    subtitle: 'GHS pictograms, PPE & incompatibility guide',
    description: 'Standard laboratory hazard symbols, storage rules, and first-aid awareness.',
    icon: 'shield-checkmark-outline',
    accent: '#FB7185',
    group: 'reference',
    sampleItems: [
      { label: 'Acid Dilution Rule', value: 'Always add acid slowly to water' },
      { label: 'GHS02 / GHS05', value: 'Flammable & Corrosive hazard classes' },
    ],
  },
  {
    id: 'bookmarks',
    title: 'Bookmarks',
    subtitle: 'Saved molecules, reactions & formulas',
    description: 'Your personal collection of starred chemistry topics for rapid review.',
    icon: 'bookmark-outline',
    accent: '#2DD4BF',
    group: 'personal',
  },
  {
    id: 'profile-settings',
    title: 'Profile & Settings',
    subtitle: 'Theme, accessibility & app preferences',
    description: 'Customize dark/light mode, haptic feedback, and review ChemLab app details.',
    icon: 'settings-outline',
    accent: '#94A3B8',
    group: 'personal',
  },
];

export const SUGGESTED_TUTOR_QUESTIONS = [
  'Why is sp³ hybridization tetrahedral?',
  'Explain Le Chatelier’s Principle with an equation',
  'Difference between SN1 and SN2 reactions',
  'What does ΔG < 0 tell us about spontaneity?',
];

export const INITIAL_TUTOR_SESSIONS: TutorSession[] = [
  {
    id: 'session-current',
    title: 'Chemical Equilibrium & Bonding',
    preview: 'Welcome to ChemLab AI Tutor',
    updatedAt: 'Just now',
    messages: [
      {
        id: 'm-welcome',
        role: 'assistant',
        content:
          'Hello! I am ChemLab AI Tutor. Ask me about molecular geometry, reaction mechanisms, thermodynamics, or spectroscopy.',
        equation: 'ΔG° = ΔH° − TΔS° = −RT ln K',
        keyPoints: [
          'Tap any suggested question below to explore an explanation',
          'Supports balanced equations, thermodynamic relations, and clear step-by-step concepts',
        ],
        timestamp: 'Just now',
      },
    ],
  },
  {
    id: 'session-vsepr',
    title: 'VSEPR Geometry & Lone Pairs',
    preview: 'Why does NH₃ have a 107° bond angle?',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'm-v1',
        role: 'user',
        content: 'Why does NH₃ have a 107° bond angle instead of 109.5°?',
        timestamp: 'Yesterday',
      },
      {
        id: 'm-v2',
        role: 'assistant',
        content:
          'Ammonia (NH₃) has 4 electron domains around nitrogen (3 bonding pairs + 1 lone pair), giving a tetrahedral electron geometry and trigonal pyramidal molecular shape.',
        equation: 'LP–BP repulsion > BP–BP repulsion',
        keyPoints: [
          'The lone pair occupies more angular volume near the nitrogen nucleus',
          'It compresses the H–N–H bond angles from 109.5° down to ~107°',
        ],
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'session-buffers',
    title: 'Buffer Solutions & Henderson–Hasselbalch',
    preview: 'How does an acetate buffer resist pH change?',
    updatedAt: '3 days ago',
    messages: [
      {
        id: 'm-b1',
        role: 'user',
        content: 'How does an acetate buffer resist pH change?',
        timestamp: '3 days ago',
      },
      {
        id: 'm-b2',
        role: 'assistant',
        content:
          'An acetate buffer pairs a weak acid (CH₃COOH) with its conjugate base (CH₃COO⁻) in comparable concentrations, neutralizing small additions of strong acid or base.',
        equation: 'pH = pKₐ + log([CH₃COO⁻] / [CH₃COOH])',
        keyPoints: [
          'Added H₃O⁺ is consumed by CH₃COO⁻ to form CH₃COOH',
          'Added OH⁻ is neutralized by CH₃COOH to form CH₃COO⁻ + H₂O',
        ],
        timestamp: '3 days ago',
      },
    ],
  },
];

export const TUTOR_CANNED_RESPONSES: Record<
  string,
  { content: string; equation?: string; keyPoints: string[] }
> = {
  'Why is sp³ hybridization tetrahedral?': {
    content:
      'In sp³ hybridization, one s orbital and three p orbitals mix to form four equivalent hybrid orbitals directed toward the corners of a regular tetrahedron to minimize electron-pair repulsion.',
    equation: '1×(2s) + 3×(2p) → 4×(sp³)  |  θ = 109.5°',
    keyPoints: [
      'Each sp³ orbital has 25% s-character and 75% p-character',
      'Classic examples include CH₄ (109.5°), NH₃ (107°), and H₂O (104.5°)',
    ],
  },
  'Explain Le Chatelier’s Principle with an equation': {
    content:
      'When a dynamic equilibrium is disturbed by changing concentration, pressure, or temperature, the system shifts in the direction that counteracts the disturbance.',
    equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)   ΔH = −92.4 kJ/mol',
    keyPoints: [
      'Increasing pressure shifts equilibrium toward fewer gas moles (right, 4 → 2)',
      'Decreasing temperature favors the exothermic forward reaction',
    ],
  },
  'Difference between SN1 and SN2 reactions': {
    content:
      'SN2 is a concerted, single-step bimolecular substitution with backside attack and inversion of configuration. SN1 proceeds in two steps via a planar carbocation intermediate, leading to racemization.',
    equation: 'Rate(SN2) = k[R–X][Nu⁻]   |   Rate(SN1) = k[R–X]',
    keyPoints: [
      'SN2 favors methyl/primary substrates and strong nucleophiles in polar aprotic solvents',
      'SN1 favors tertiary substrates and polar protic solvents that stabilize ions',
    ],
  },
  'What does ΔG < 0 tell us about spontaneity?': {
    content:
      'At constant temperature and pressure, a negative Gibbs free energy change (ΔG < 0) indicates a thermodynamically spontaneous (exergonic) process that can do useful work.',
    equation: 'ΔG = ΔH − TΔS < 0',
    keyPoints: [
      'Thermodynamic spontaneity does NOT guarantee a fast reaction rate (kinetics)',
      'If ΔG = 0, the system is at chemical equilibrium',
    ],
  },
};
