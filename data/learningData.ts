export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type LearningCategoryId =
  | 'chemistry-foundations'
  | 'inorganic-chemistry'
  | 'organic-chemistry'
  | 'physical-chemistry'
  | 'analytical-chemistry'
  | 'applied-chemistry'
  | 'environmental-chemistry'
  | 'advanced-chemistry';

export interface LearningCategory {
  id: LearningCategoryId;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  accent: string;
  levelRange: string;
  syllabusNotice: string;
}

export interface ChapterSection {
  heading: string;
  explanation: string;
  distinctionNote?: string;
}

export interface ChapterDefinition {
  term: string;
  definition: string;
}

export interface ChapterEquation {
  label: string;
  expression: string;
  note?: string;
}

export interface ChapterFormulaRef {
  formulaId?: string;
  name: string;
  expression: string;
}

export interface Chapter {
  id: string;
  categoryId: LearningCategoryId;
  order: number;
  title: string;
  subtitle: string;
  level: LearningLevel;
  estimatedMinutes: number;
  status: 'available' | 'coming-soon';
  introduction: string;
  learningObjectives: string[];
  sections: ChapterSection[];
  definitions: ChapterDefinition[];
  equations: ChapterEquation[];
  formulas: ChapterFormulaRef[];
  diagram?: {
    title: string;
    caption: string;
    kind: 'orbital' | 'molecule';
  };
  workedExample: {
    problem: string;
    steps: string[];
    answer: string;
  };
  applications: string[];
  importantNotes: string[];
  verificationNote: string;
  sources: { title: string; reference: string }[];
}

export const LEARNING_CATEGORIES: LearningCategory[] = [
  {
    id: 'chemistry-foundations',
    title: 'Chemistry Foundations',
    subtitle: 'Atomic structure, mole concept, stoichiometry & bonding',
    description:
      'Essential building blocks of chemistry: subatomic particles, electron configurations, the mole, and how atoms form chemical bonds.',
    icon: 'planet-outline',
    accent: '#22D3EE',
    levelRange: 'Beginner',
    syllabusNotice: '3 foundational chapters published; additional stoichiometry modules in preparation.',
  },
  {
    id: 'inorganic-chemistry',
    title: 'Inorganic Chemistry',
    subtitle: 'Periodicity, coordination complexes & transition metals',
    description:
      'Explore periodic trends across the s, p, d, and f blocks, coordination geometry, and ligand field interactions.',
    icon: 'cube-outline',
    accent: '#60A5FA',
    levelRange: 'Beginner → Intermediate',
    syllabusNotice: '2 core chapters published; solid-state & organometallic chapters in preparation.',
  },
  {
    id: 'organic-chemistry',
    title: 'Organic Chemistry',
    subtitle: 'Carbon skeletons, functional groups & reaction mechanisms',
    description:
      'Understand hybridization, functional group reactivity, stereochemistry, and nucleophilic substitution mechanisms.',
    icon: 'leaf-outline',
    accent: '#2DD4BF',
    levelRange: 'Intermediate',
    syllabusNotice: '2 core chapters published; carbonyl & pericyclic chapters in preparation.',
  },
  {
    id: 'physical-chemistry',
    title: 'Physical Chemistry',
    subtitle: 'Thermodynamics, chemical kinetics & equilibrium',
    description:
      'Connect energy, entropy, Gibbs free energy, and reaction rates to molecular-level behavior.',
    icon: 'pulse-outline',
    accent: '#A78BFA',
    levelRange: 'Intermediate → Advanced',
    syllabusNotice: '2 core chapters published; quantum spectroscopy & statistical mechanics in preparation.',
  },
  {
    id: 'analytical-chemistry',
    title: 'Analytical Chemistry',
    subtitle: 'Acid-base equilibria, spectroscopy & quantitative analysis',
    description:
      'Learn how chemists measure concentrations, interpret spectra, and validate experimental precision.',
    icon: 'analytics-outline',
    accent: '#FBBF24',
    levelRange: 'Intermediate',
    syllabusNotice: '1 core chapter published; chromatography & NMR modules in preparation.',
  },
  {
    id: 'applied-chemistry',
    title: 'Applied Chemistry',
    subtitle: 'Electrochemical cells, polymers & energy materials',
    description:
      'See how redox chemistry, polymer architecture, and catalysis power modern batteries and pharmaceuticals.',
    icon: 'construct-outline',
    accent: '#FB7185',
    levelRange: 'Intermediate → Advanced',
    syllabusNotice: '1 core chapter published; industrial catalysis & polymer modules in preparation.',
  },
  {
    id: 'environmental-chemistry',
    title: 'Environmental Chemistry',
    subtitle: 'Carbonate equilibria, atmospheric chemistry & green metrics',
    description:
      'Examine chemical cycles in oceans and the atmosphere, plus atom economy in sustainable synthesis.',
    icon: 'earth-outline',
    accent: '#34D399',
    levelRange: 'Beginner → Intermediate',
    syllabusNotice: '1 core chapter published; atmospheric photochemistry in preparation.',
  },
  {
    id: 'advanced-chemistry',
    title: 'Advanced Chemistry',
    subtitle: 'Molecular orbital theory & frontier orbital symmetry',
    description:
      'Deepen your understanding with quantum wavefunctions, bonding/antibonding orbitals, and molecular magnetism.',
    icon: 'aperture-outline',
    accent: '#38BDF8',
    levelRange: 'Advanced',
    syllabusNotice: '1 core chapter published; computational DFT & photoredox modules in preparation.',
  },
];

export const CHAPTERS: Chapter[] = [
  {
    id: 'foundations-atomic-structure',
    categoryId: 'chemistry-foundations',
    order: 1,
    title: 'Atomic Structure & Orbitals',
    subtitle: 'Subatomic particles, quantum numbers & electron shells',
    level: 'Beginner',
    estimatedMinutes: 12,
    status: 'available',
    introduction:
      'Every element is defined by the number of protons in its nucleus (atomic number Z), while its chemical behavior is governed by how electrons occupy quantized orbitals.',
    learningObjectives: [
      'Identify protons, neutrons, and electrons and their relative charges and masses.',
      'Distinguish between the Bohr shell picture and quantum mechanical orbitals.',
      'Write ground-state electron configurations using the Aufbau principle and Hund’s rule.',
    ],
    sections: [
      {
        heading: '1. The Nuclear Atom',
        explanation:
          'An atom consists of a dense positively charged nucleus (protons and neutrons) surrounded by electrons. Neutral atoms have equal numbers of protons and electrons.',
        distinctionNote:
          'Simplified vs. Exact: Introductory diagrams show electrons on circular rings, whereas quantum mechanics describes electrons as 3D probability density distributions (orbitals).',
      },
      {
        heading: '2. Quantum Numbers & Subshells',
        explanation:
          'Each orbital is indexed by principal (n), angular momentum (l: s, p, d, f), and magnetic (m_l) quantum numbers. By the Pauli Exclusion Principle, each orbital holds at most two electrons with opposite spins.',
      },
    ],
    definitions: [
      { term: 'Atomic Number (Z)', definition: 'Number of protons in the nucleus of an atom; uniquely identifies the element.' },
      { term: 'Isotopes', definition: 'Atoms of the same element (same Z) with different numbers of neutrons.' },
      { term: 'Atomic Orbital', definition: 'A one-electron wavefunction describing the spatial region of high electron probability.' },
    ],
    equations: [
      { label: 'Mass Number', expression: 'A = Z + N', note: 'Sum of protons (Z) and neutrons (N).' },
      { label: 'Carbon-12 Ground State', expression: '1s² 2s² 2p²', note: 'Four valence electrons in n = 2.' },
    ],
    formulas: [
      { formulaId: 'planck-einstein', name: 'Planck–Einstein Photon Energy', expression: 'E = hν = hc / λ' },
      { formulaId: 'de-broglie-wavelength', name: 'de Broglie Wavelength', expression: 'λ = h / (mv)' },
    ],
    diagram: {
      title: 'Quantized Electron Probability Model',
      caption: 'Conceptual orbital rings around a central nucleus (not drawn to nuclear scale).',
      kind: 'orbital',
    },
    workedExample: {
      problem: 'Determine the number of protons, neutrons, and electrons in a neutral oxygen-16 atom (Z = 8, A = 16).',
      steps: [
        'Protons = Z = 8.',
        'Neutral atom electrons = Z = 8.',
        'Neutrons = A − Z = 16 − 8 = 8.',
      ],
      answer: '8 protons, 8 neutrons, and 8 electrons.',
    },
    applications: [
      'Flame emission spectroscopy and LEDs rely on quantized electron transitions.',
      'Isotope ratios (such as ¹³C/¹²C) are used in radiocarbon dating and geochemistry.',
    ],
    importantNotes: [
      'For transition metals, 4s electrons are removed before 3d electrons upon ionization.',
    ],
    verificationNote: 'Introductory quantum model; relativistic effects in heavy elements are omitted at this level.',
    sources: [
      { title: 'OpenStax Chemistry 2e', reference: 'Chapter 6: Electronic Structure and Periodic Properties' },
      { title: 'IUPAC Gold Book', reference: 'Atomic orbital & Atomic number definitions' },
    ],
  },
  {
    id: 'foundations-mole-stoichiometry',
    categoryId: 'chemistry-foundations',
    order: 2,
    title: 'The Mole & Stoichiometry',
    subtitle: 'Connecting atomic mass to macroscopic laboratory quantities',
    level: 'Beginner',
    estimatedMinutes: 14,
    status: 'available',
    introduction:
      'Because individual atoms are extraordinarily small, chemists count entities in moles—bridging balanced chemical equations with measurable masses in grams.',
    learningObjectives: [
      'Convert between mass, moles, and number of particles using molar mass and Nₐ.',
      'Use stoichiometric coefficients to determine limiting reactants.',
    ],
    sections: [
      {
        heading: '1. Why the Mole Exists',
        explanation:
          'One mole contains exactly 6.02214076 × 10²³ elementary entities. The molar mass of an element in g·mol⁻¹ is numerically equal to its relative atomic mass.',
      },
      {
        heading: '2. Balanced Equations & Limiting Reactant',
        explanation:
          'A balanced chemical equation conserves atoms of each element. The reactant that runs out first (limiting reactant) caps the theoretical yield of products.',
      },
    ],
    definitions: [
      { term: 'Mole (mol)', definition: 'SI unit of amount of substance containing 6.02214076 × 10²³ specified entities.' },
      { term: 'Limiting Reactant', definition: 'The reactant completely consumed first, determining maximum product formation.' },
    ],
    equations: [
      { label: 'Combustion of Methane', expression: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)' },
    ],
    formulas: [
      { formulaId: 'molar-mass-moles', name: 'Amount of Substance', expression: 'n = m / M' },
      { formulaId: 'avogadro-particles', name: 'Avogadro Particle Relation', expression: 'N = n · Nₐ' },
    ],
    workedExample: {
      problem: 'How many moles of H₂O form when 3.0 mol of H₂ react completely with excess O₂ according to 2H₂ + O₂ → 2H₂O?',
      steps: [
        'Mole ratio H₂ : H₂O is 2 : 2 = 1 : 1.',
        'n(H₂O) = 3.0 mol × (2 / 2) = 3.0 mol.',
      ],
      answer: '3.0 mol of H₂O',
    },
    applications: [
      'Pharmaceutical dosing and industrial synthesis rely on exact stoichiometric ratios to minimize waste.',
    ],
    importantNotes: [
      'Never compare reactants directly by mass in grams—always convert to moles first.',
    ],
    verificationNote: 'Standard stoichiometric treatment assuming 100% yield unless stated otherwise.',
    sources: [
      { title: 'OpenStax Chemistry 2e', reference: 'Chapter 4: Stoichiometry of Chemical Reactions' },
      { title: 'BIPM SI Brochure (9th ed.)', reference: 'Definition of the Mole' },
    ],
  },
  {
    id: 'foundations-chemical-bonding',
    categoryId: 'chemistry-foundations',
    order: 3,
    title: 'Chemical Bonding & VSEPR',
    subtitle: 'Ionic, covalent, polar bonds & 3D molecular geometry',
    level: 'Beginner',
    estimatedMinutes: 15,
    status: 'available',
    introduction:
      'Atoms bond to lower their potential energy. The distribution of valence electrons determines both bond polarity and 3D molecular shape.',
    learningObjectives: [
      'Distinguish ionic, nonpolar covalent, and polar covalent bonding.',
      'Predict 3D molecular geometry from electron domains using VSEPR theory.',
    ],
    sections: [
      {
        heading: '1. Electronegativity & Bond Polarity',
        explanation:
          'When two atoms share electrons unequally due to an electronegativity difference, the bond is polar covalent, creating partial charges (δ⁺ and δ⁻).',
        distinctionNote:
          'Simplified vs. Exact: Bonding is a continuous spectrum from covalent to ionic rather than a rigid binary boundary.',
      },
      {
        heading: '2. VSEPR Molecular Shapes',
        explanation:
          'Electron domains (bonding pairs and lone pairs) around a central atom repel one another to maximize separation—giving linear (180°), trigonal planar (120°), or tetrahedral (109.5°) geometries.',
      },
    ],
    definitions: [
      { term: 'Electronegativity', definition: 'Tendency of an atom in a molecule to attract shared electrons toward itself.' },
      { term: 'VSEPR Theory', definition: 'Valence Shell Electron Pair Repulsion model for predicting molecular geometry.' },
    ],
    equations: [
      { label: 'Water Dipole', expression: 'H₂O: Bent (~104.5°), sp³ oxygen with 2 lone pairs' },
    ],
    formulas: [
      { formulaId: 'formal-charge', name: 'Formal Charge', expression: 'FC = V − N − (B / 2)' },
    ],
    diagram: {
      title: 'Purine Ring Resonance Framework (Caffeine)',
      caption: 'Planar sp²-hybridized heterocyclic skeleton rendered with Skia.',
      kind: 'molecule',
    },
    workedExample: {
      problem: 'Predict the electron geometry and molecular shape of NH₃.',
      steps: [
        'Nitrogen has 5 valence electrons + 3 from H = 8 electrons (4 pairs).',
        '3 bonding pairs + 1 lone pair = 4 electron domains (tetrahedral electron geometry).',
      ],
      answer: 'Trigonal pyramidal molecular shape (~107° H–N–H bond angle).',
    },
    applications: [
      'Drug–receptor binding depends directly on 3D molecular shape and hydrogen-bond polarity.',
    ],
    importantNotes: [
      'Lone-pair repulsion is stronger than bonding-pair repulsion, compressing adjacent bond angles.',
    ],
    verificationNote: 'VSEPR is a qualitative valence model; exact bond angles are determined by spectroscopy or quantum calculations.',
    sources: [
      { title: 'OpenStax Chemistry 2e', reference: 'Chapter 7: Chemical Bonding and Molecular Geometry' },
    ],
  },
  {
    id: 'inorganic-periodic-trends',
    categoryId: 'inorganic-chemistry',
    order: 1,
    title: 'Periodic Trends & Effective Nuclear Charge',
    subtitle: 'Atomic radius, ionization energy & electronegativity',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'The periodic table organizes elements by recurring valence electron configurations, producing predictable trends in size and reactivity.',
    learningObjectives: [
      'Explain atomic radius and ionization energy trends using effective nuclear charge (Z_eff).',
      'Identify exceptions caused by subshell stability.',
    ],
    sections: [
      {
        heading: '1. Effective Nuclear Charge (Z_eff)',
        explanation:
          'Core electrons shield outer valence electrons from the full nuclear charge. Moving left to right across a period, Z_eff increases, pulling valence shells closer.',
      },
    ],
    definitions: [
      { term: 'First Ionization Energy', definition: 'Minimum energy required to remove one mole of electrons from gaseous neutral atoms.' },
    ],
    equations: [
      { label: 'Ionization Process', expression: 'X(g) → X⁺(g) + e⁻   (IE₁ > 0)' },
    ],
    formulas: [
      { formulaId: 'planck-einstein', name: 'Photon Energy', expression: 'E = hν = hc / λ' },
    ],
    workedExample: {
      problem: 'Which has a larger atomic radius: Na (Z = 11) or Cl (Z = 17)?',
      steps: [
        'Both Na and Cl are in Period 3 (same principal shell n = 3).',
        'Cl has higher Z_eff, pulling its n = 3 electrons closer to the nucleus.',
      ],
      answer: 'Na has the larger atomic radius.',
    },
    applications: [
      'Semiconductor doping (Group 13 and 15 elements in silicon) relies on valence electron counts and atomic sizes.',
    ],
    importantNotes: [
      'Ionization energy generally increases across a period, with small dips at Group 13 (p¹) and Group 16 (paired p⁴).',
    ],
    verificationNote: 'Qualitative Slater shielding rules give approximate Z_eff values.',
    sources: [
      { title: 'Housecroft & Sharpe', reference: 'Inorganic Chemistry, Chapter 1 & 9' },
    ],
  },
  {
    id: 'inorganic-coordination-complexes',
    categoryId: 'inorganic-chemistry',
    order: 2,
    title: 'Coordination Complexes & Crystal Field Theory',
    subtitle: 'Transition metal ions, ligands & d-orbital splitting',
    level: 'Intermediate',
    estimatedMinutes: 14,
    status: 'available',
    introduction:
      'Transition metals form coordination complexes by accepting electron pairs from surrounding ligands, giving rise to vivid colors and magnetic properties.',
    learningObjectives: [
      'Identify coordination number, ligand denticity, and metal oxidation state.',
      'Describe octahedral d-orbital splitting (t₂g and e_g).',
    ],
    sections: [
      {
        heading: '1. Octahedral Crystal Field Splitting',
        explanation:
          'In an octahedral field, six ligands approach along the ±x, ±y, ±z axes, raising the energy of the d_{z²} and d_{x²−y²} (e_g) orbitals relative to the d_{xy}, d_{xz}, d_{yz} (t₂g) orbitals by Δ_oct.',
        distinctionNote:
          'Simplified vs. Exact: Crystal Field Theory treats ligands as point charges; Ligand Field Theory incorporates covalent orbital overlap.',
      },
    ],
    definitions: [
      { term: 'Ligand', definition: 'An ion or molecule that donates a lone pair to a central metal atom/ion.' },
    ],
    equations: [
      { label: 'Hexaaquacopper(II)', expression: '[Cu(H₂O)₆]²⁺  (Octahedral, d⁹)' },
    ],
    formulas: [
      { formulaId: 'planck-einstein', name: 'd–d Transition Energy', expression: 'Δ_oct = hc / λ_absorbed' },
    ],
    workedExample: {
      problem: 'Determine the oxidation state of iron in [Fe(CN)₆]³⁻.',
      steps: [
        'Each CN⁻ ligand carries a −1 charge (6 × −1 = −6).',
        'Total complex charge is −3: x + (−6) = −3 → x = +3.',
      ],
      answer: 'Fe(III) (+3 oxidation state).',
    },
    applications: [
      'Hemoglobin uses an Fe(II)-porphyrin coordination site for reversible O₂ transport.',
    ],
    importantNotes: [
      'Strong-field ligands (e.g. CN⁻) produce large Δ_oct and favor low-spin complexes.',
    ],
    verificationNote: 'Introductory crystal field splitting model.',
    sources: [
      { title: 'Miessler, Fischer & Tarr', reference: 'Inorganic Chemistry, Chapter 9–10' },
    ],
  },
  {
    id: 'organic-functional-groups',
    categoryId: 'organic-chemistry',
    order: 1,
    title: 'Hybridization & Functional Groups',
    subtitle: 'sp³, sp², sp carbon frameworks & reactivity patterns',
    level: 'Intermediate',
    estimatedMinutes: 13,
    status: 'available',
    introduction:
      'Organic chemistry centers on carbon’s ability to form stable chains, rings, and multiple bonds, with reactivity organized around functional groups.',
    learningObjectives: [
      'Assign sp³, sp², or sp hybridization to carbon atoms.',
      'Recognize alcohols, carbonyls, carboxylic acids, esters, and amines.',
    ],
    sections: [
      {
        heading: '1. Carbon Hybridization & Geometry',
        explanation:
          'Four single bonds give tetrahedral sp³ carbon (109.5°); one double bond gives trigonal planar sp² carbon (120°); one triple bond gives linear sp carbon (180°).',
      },
    ],
    definitions: [
      { term: 'Functional Group', definition: 'A specific atom or group of atoms within a molecule that imparts characteristic chemical reactivity.' },
    ],
    equations: [
      { label: 'Fischer Esterification', expression: 'R–COOH + R′–OH ⇌ R–COOR′ + H₂O' },
    ],
    formulas: [
      { formulaId: 'degree-of-unsaturation', name: 'Index of Hydrogen Deficiency', expression: 'IHD = (2C + 2 + N − X − H) / 2' },
    ],
    workedExample: {
      problem: 'Calculate the IHD of acetic acid (C₂H₄O₂).',
      steps: ['O is omitted in IHD.', 'IHD = (2(2) + 2 − 4) / 2 = 2 / 2 = 1.'],
      answer: 'IHD = 1 (corresponding to the C=O double bond).',
    },
    applications: [
      'Esters provide characteristic fruit aromas and are foundational in biodegradable polyesters.',
    ],
    importantNotes: [
      'Always verify carbon’s valence of 4 when drawing skeletal line-angle structures.',
    ],
    verificationNote: 'Standard introductory organic structure representation.',
    sources: [
      { title: 'Clayden, Greeves & Warren', reference: 'Organic Chemistry (2nd ed.), Chapter 2–4' },
    ],
  },
  {
    id: 'organic-sn1-sn2',
    categoryId: 'organic-chemistry',
    order: 2,
    title: 'Nucleophilic Substitution: SN1 vs SN2',
    subtitle: 'Concerted backside attack vs carbocation intermediates',
    level: 'Intermediate',
    estimatedMinutes: 15,
    status: 'available',
    introduction:
      'Nucleophilic substitution at saturated carbon proceeds via two competing limiting mechanisms with distinct kinetics and stereochemical outcomes.',
    learningObjectives: [
      'Compare the rate laws and stereochemistry of SN1 and SN2 reactions.',
      'Predict mechanism preference from substrate, nucleophile, and solvent.',
    ],
    sections: [
      {
        heading: '1. SN2 (Bimolecular) vs SN1 (Unimolecular)',
        explanation:
          'SN2 occurs in one concerted step with backside attack, causing inversion of stereochemistry. SN1 forms a planar carbocation intermediate in the slow step, leading to racemization.',
      },
    ],
    definitions: [
      { term: 'Nucleophile', definition: 'An electron-rich species that donates an electron pair to form a new covalent bond.' },
    ],
    equations: [
      { label: 'SN2 Rate Law', expression: 'Rate = k[R–X][Nu⁻]' },
      { label: 'SN1 Rate Law', expression: 'Rate = k[R–X]' },
    ],
    formulas: [
      { formulaId: 'first-order-kinetics', name: 'First-Order Rate Law', expression: 'ln[A]ₜ = ln[A]₀ − kt' },
    ],
    workedExample: {
      problem: 'Will 1-bromopropane react with NaCN in DMSO predominantly via SN1 or SN2?',
      steps: [
        '1-bromopropane is a primary alkyl halide (low steric hindrance).',
        'CN⁻ is a strong nucleophile and DMSO is polar aprotic.',
      ],
      answer: 'Predominantly SN2.',
    },
    applications: [
      'Stereoselective SN2 displacements are widely used in synthesizing chiral pharmaceuticals.',
    ],
    importantNotes: [
      'Tertiary halides do not undergo SN2 due to severe steric hindrance.',
    ],
    verificationNote: 'Competing elimination (E1/E2) pathways can occur with strong bases or heat.',
    sources: [
      { title: 'Clayden, Greeves & Warren', reference: 'Organic Chemistry, Chapter 15' },
    ],
  },
  {
    id: 'physical-thermodynamics',
    categoryId: 'physical-chemistry',
    order: 1,
    title: 'Thermodynamics & Gibbs Free Energy',
    subtitle: 'Enthalpy, entropy, spontaneity & temperature dependence',
    level: 'Intermediate',
    estimatedMinutes: 14,
    status: 'available',
    introduction:
      'Chemical thermodynamics determines whether a process is energetically favorable under given temperature and pressure conditions.',
    learningObjectives: [
      'Relate ΔH, ΔS, and T to ΔG.',
      'Predict how temperature shifts spontaneity.',
    ],
    sections: [
      {
        heading: '1. Spontaneity Criterion',
        explanation:
          'At constant temperature and pressure, a reaction is spontaneous when ΔG < 0. An endothermic reaction (ΔH > 0) can still be spontaneous at high temperature if ΔS > 0.',
      },
    ],
    definitions: [
      { term: 'Entropy (S)', definition: 'A measure of energy dispersal across accessible microstates of a system.' },
    ],
    equations: [
      { label: 'Standard Free Energy & Equilibrium', expression: 'ΔG° = −RT ln K' },
    ],
    formulas: [
      { formulaId: 'gibbs-free-energy', name: 'Gibbs Free Energy', expression: 'ΔG = ΔH − TΔS' },
      { formulaId: 'equilibrium-constant-kc', name: 'Equilibrium Constant', expression: 'K_c = ([C]^c [D]^d) / ([A]^a [B]^b)' },
    ],
    workedExample: {
      problem: 'Is a reaction with ΔH > 0 and ΔS < 0 spontaneous at any temperature?',
      steps: ['ΔG = (+) − T(−) = (+) + (+) > 0 for all T > 0 K.'],
      answer: 'No, it is non-spontaneous at all temperatures.',
    },
    applications: [
      'Guides industrial ammonia synthesis (Haber–Bosch) temperature and pressure optimization.',
    ],
    importantNotes: [
      'Thermodynamics tells us whether a reaction can proceed, not how fast it occurs (kinetics).',
    ],
    verificationNote: 'Assumes ΔH and ΔS are approximately constant over modest temperature intervals.',
    sources: [
      { title: 'Atkins & de Paula', reference: 'Atkins’ Physical Chemistry, Chapter 3' },
    ],
  },
  {
    id: 'physical-kinetics',
    categoryId: 'physical-chemistry',
    order: 2,
    title: 'Chemical Kinetics & Reaction Rates',
    subtitle: 'Rate laws, half-life & activation energy',
    level: 'Intermediate',
    estimatedMinutes: 13,
    status: 'available',
    introduction:
      'Chemical kinetics measures how rapidly reactants convert to products and reveals the elementary steps of a reaction mechanism.',
    learningObjectives: [
      'Distinguish reaction order from stoichiometric coefficients.',
      'Apply the first-order integrated rate law.',
    ],
    sections: [
      {
        heading: '1. Empirical Rate Laws',
        explanation:
          'Rate laws must be determined experimentally; exponents in Rate = k[A]^m[B]^n do not automatically equal balanced equation coefficients unless the step is elementary.',
      },
    ],
    definitions: [
      { term: 'Activation Energy (E_a)', definition: 'Minimum energy barrier colliding molecules must overcome to react.' },
    ],
    equations: [
      { label: 'First-Order Half-Life', expression: 't₁/₂ = ln(2) / k ≈ 0.693 / k' },
    ],
    formulas: [
      { formulaId: 'first-order-kinetics', name: 'First-Order Integrated Rate Law', expression: 'ln[A]ₜ = ln[A]₀ − kt' },
    ],
    workedExample: {
      problem: 'A first-order decay has k = 0.10 min⁻¹. What is its half-life?',
      steps: ['t₁/₂ = 0.6931 / 0.10 min⁻¹'],
      answer: 't₁/₂ = 6.93 min',
    },
    applications: [
      'Pharmacokinetics uses first-order half-lives to schedule medication dosing intervals.',
    ],
    importantNotes: [
      'Catalysts lower E_a and increase k without altering ΔG° or equilibrium position.',
    ],
    verificationNote: 'Elementary-step kinetics model.',
    sources: [
      { title: 'Atkins & de Paula', reference: 'Atkins’ Physical Chemistry, Chapter 17' },
    ],
  },
  {
    id: 'analytical-acid-base-buffers',
    categoryId: 'analytical-chemistry',
    order: 1,
    title: 'Acid–Base Equilibria & Buffer Systems',
    subtitle: 'pH, pKₐ, conjugate pairs & buffer capacity',
    level: 'Intermediate',
    estimatedMinutes: 13,
    status: 'available',
    introduction:
      'Controlling pH with conjugate acid–base buffers is essential across analytical titrations, biochemistry, and water quality testing.',
    learningObjectives: [
      'Calculate buffer pH using the Henderson–Hasselbalch equation.',
      'Identify the effective buffering range (pKₐ ± 1).',
    ],
    sections: [
      {
        heading: '1. How Buffers Resist pH Change',
        explanation:
          'A buffer pairs a weak acid with its conjugate base. Small additions of strong acid are neutralized by the conjugate base, while strong base is neutralized by the weak acid.',
      },
    ],
    definitions: [
      { term: 'Buffer Capacity', definition: 'Amount of strong acid or base a buffer can absorb before a significant pH shift occurs.' },
    ],
    equations: [
      { label: 'Acetic Acid Dissociation', expression: 'CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺' },
    ],
    formulas: [
      { formulaId: 'henderson-hasselbalch', name: 'Henderson–Hasselbalch Equation', expression: 'pH = pKₐ + log₁₀([A⁻] / [HA])' },
      { formulaId: 'molarity-formula', name: 'Molarity', expression: 'M = n / V_solution' },
    ],
    workedExample: {
      problem: 'What is the pH of a buffer where [A⁻] = [HA] and pKₐ = 4.76?',
      steps: ['log₁₀(1) = 0', 'pH = 4.76 + 0 = 4.76'],
      answer: 'pH = 4.76 (at the half-equivalence point, pH = pKₐ).',
    },
    applications: [
      'Human blood is buffered near pH 7.40 primarily by the carbonic acid / bicarbonate system.',
    ],
    importantNotes: [
      'Laboratory acid-base work requires appropriate eye protection and standard lab supervision.',
    ],
    verificationNote: 'Uses concentrations in place of activities; accurate for dilute solutions.',
    sources: [
      { title: 'Harris, D. C.', reference: 'Quantitative Chemical Analysis, Chapter 8–9' },
    ],
  },
  {
    id: 'applied-electrochemistry',
    categoryId: 'applied-chemistry',
    order: 1,
    title: 'Electrochemical Cells & Batteries',
    subtitle: 'Galvanic cells, standard potentials & the Nernst equation',
    level: 'Intermediate',
    estimatedMinutes: 14,
    status: 'available',
    introduction:
      'Electrochemical cells convert chemical energy from spontaneous redox reactions directly into electrical work.',
    learningObjectives: [
      'Distinguish anode (oxidation) from cathode (reduction).',
      'Calculate non-standard cell potentials with the Nernst equation.',
    ],
    sections: [
      {
        heading: '1. Galvanic Cell Architecture',
        explanation:
          'Electrons flow through an external circuit from anode to cathode while a salt bridge or separator maintains electrical neutrality by ion migration.',
      },
    ],
    definitions: [
      { term: 'Standard Cell Potential (E°)', definition: 'Voltage between half-cells under standard 1 M / 1 bar / 298 K conditions.' },
    ],
    equations: [
      { label: 'Daniell Cell', expression: 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)   E° = +1.10 V' },
    ],
    formulas: [
      { formulaId: 'nernst-equation', name: 'Nernst Equation', expression: 'E = E° − (RT / nF) ln Q' },
      { formulaId: 'gibbs-free-energy', name: 'Gibbs Free Energy', expression: 'ΔG = ΔH − TΔS' },
    ],
    workedExample: {
      problem: 'In the Daniell cell, which electrode is the anode?',
      steps: ['Zn is oxidized to Zn²⁺ (loses electrons).'],
      answer: 'Zinc (Zn) is the anode.',
    },
    applications: [
      'Lithium-ion batteries use reversible intercalation redox reactions to store portable energy.',
    ],
    importantNotes: [
      'Do not short-circuit or disassemble commercial batteries; thermal runaway poses fire hazards.',
    ],
    verificationNote: 'Idealized Nernstian behavior without overpotential losses.',
    sources: [
      { title: 'OpenStax Chemistry 2e', reference: 'Chapter 17: Electrochemistry' },
    ],
  },
  {
    id: 'environmental-ocean-carbon',
    categoryId: 'environmental-chemistry',
    order: 1,
    title: 'Ocean Carbonate Equilibria & Green Metrics',
    subtitle: 'Atmospheric CO₂ dissolution & atom economy',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'Environmental chemistry tracks how gases, ions, and pollutants partition across air, water, and soil, and how green chemistry reduces waste at the source.',
    learningObjectives: [
      'Trace the equilibrium steps of CO₂ dissolving in seawater.',
      'Understand atom economy as a sustainability metric.',
    ],
    sections: [
      {
        heading: '1. Ocean Acidification Chemistry',
        explanation:
          'Rising atmospheric CO₂ shifts the aqueous carbonate equilibrium toward H⁺ formation, lowering ocean pH and reducing carbonate ion (CO₃²⁻) availability for marine shells.',
      },
    ],
    definitions: [
      { term: 'Atom Economy', definition: 'Percentage of reactant mass that ends up in the desired product rather than byproducts.' },
    ],
    equations: [
      { label: 'Carbonate System', expression: 'CO₂(aq) + H₂O(l) ⇌ H₂CO₃(aq) ⇌ H⁺(aq) + HCO₃⁻(aq)' },
    ],
    formulas: [
      { formulaId: 'equilibrium-constant-kc', name: 'Equilibrium Constant', expression: 'K_c = ([C]^c [D]^d) / ([A]^a [B]^b)' },
    ],
    workedExample: {
      problem: 'Why does adding CO₂ to water decrease pH?',
      steps: ['CO₂ reacts with H₂O to form H₂CO₃, which ionizes to release H⁺ (H₃O⁺).'],
      answer: 'Increased [H₃O⁺] lowers pH.',
    },
    applications: [
      'Guides carbon capture research and greener catalytic synthesis routes.',
    ],
    importantNotes: [
      'Seawater has high ionic strength, so activity coefficients must be used in research models.',
    ],
    verificationNote: 'Introductory environmental equilibrium overview.',
    sources: [
      { title: 'Manahan, S. E.', reference: 'Environmental Chemistry, Chapter 3' },
    ],
  },
  {
    id: 'advanced-mo-theory',
    categoryId: 'advanced-chemistry',
    order: 1,
    title: 'Molecular Orbital (MO) Theory',
    subtitle: 'LCAO wavefunctions, HOMO/LUMO & paramagnetism',
    level: 'Advanced',
    estimatedMinutes: 16,
    status: 'available',
    introduction:
      'Unlike localized Lewis structures, Molecular Orbital theory combines atomic orbitals across an entire molecule to explain bond order, spectra, and magnetism.',
    learningObjectives: [
      'Distinguish bonding (σ, π) and antibonding (σ*, π*) orbitals.',
      'Explain why O₂ is paramagnetic using MO occupancy.',
    ],
    sections: [
      {
        heading: '1. Linear Combination of Atomic Orbitals (LCAO)',
        explanation:
          'In-phase overlap creates lower-energy bonding MOs with electron density between nuclei; out-of-phase overlap creates higher-energy antibonding MOs with a nodal plane.',
      },
    ],
    definitions: [
      { term: 'HOMO / LUMO', definition: 'Highest Occupied Molecular Orbital and Lowest Unoccupied Molecular Orbital (frontier orbitals).' },
    ],
    equations: [
      { label: 'Dioxygen Valence MO', expression: '(σ₂s)²(σ*₂s)²(σ₂p)²(π₂p)⁴(π*₂p)²  →  2 unpaired e⁻' },
    ],
    formulas: [
      { formulaId: 'bond-order', name: 'Molecular Orbital Bond Order', expression: 'BO = (N_b − N_a) / 2' },
    ],
    workedExample: {
      problem: 'Calculate the bond order of N₂ (8 bonding, 2 antibonding valence MO electrons).',
      steps: ['BO = (8 − 2) / 2 = 3'],
      answer: 'BO = 3 (triple bond, diamagnetic).',
    },
    applications: [
      'Frontier MO gaps govern organic electronics, OLED emitters, and photochemical reactions.',
    ],
    importantNotes: [
      'For B₂, C₂, and N₂, s–p mixing places π₂p below σ₂p in energy.',
    ],
    verificationNote: 'Qualitative LCAO-MO model for homonuclear diatomics.',
    sources: [
      { title: 'Atkins & de Paula', reference: 'Atkins’ Physical Chemistry, Chapter 9' },
    ],
  },
  {
    id: 'organic-stereochemistry-upcoming',
    categoryId: 'organic-chemistry',
    order: 3,
    title: 'Chirality & Stereochemistry',
    subtitle: 'Enantiomers, R/S configuration & optical activity',
    level: 'Intermediate',
    estimatedMinutes: 14,
    status: 'coming-soon',
    introduction: 'Detailed chapter on Cahn–Ingold–Prelog (R/S) priorities and diastereomers is currently in preparation.',
    learningObjectives: [],
    sections: [],
    definitions: [],
    equations: [],
    formulas: [],
    workedExample: { problem: '', steps: [], answer: '' },
    applications: [],
    importantNotes: [],
    verificationNote: 'Planned syllabus module — content not yet published.',
    sources: [],
  },
  {
    id: 'analytical-nmr-upcoming',
    categoryId: 'analytical-chemistry',
    order: 2,
    title: 'IR & ¹H NMR Spectroscopy',
    subtitle: 'Functional group vibrations & chemical shifts',
    level: 'Advanced',
    estimatedMinutes: 15,
    status: 'coming-soon',
    introduction: 'Spectroscopy interpretation guide is currently in preparation.',
    learningObjectives: [],
    sections: [],
    definitions: [],
    equations: [],
    formulas: [],
    workedExample: { problem: '', steps: [], answer: '' },
    applications: [],
    importantNotes: [],
    verificationNote: 'Planned syllabus module — content not yet published.',
    sources: [],
  },
];

export function getCategoryById(id: string): LearningCategory | undefined {
  return LEARNING_CATEGORIES.find((c) => c.id === id);
}

export function getChaptersByCategory(categoryId: string): Chapter[] {
  return CHAPTERS.filter((ch) => ch.categoryId === categoryId).sort((a, b) => a.order - b.order);
}

export function getChapterById(id: string): Chapter | undefined {
  return CHAPTERS.find((ch) => ch.id === id);
}
