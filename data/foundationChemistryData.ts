import type { Chapter } from './learningData';

const pdfSource = 'Chemistry Foundation: Complete Data Reference';

export const FOUNDATION_CHEMISTRY_CHAPTERS: Chapter[] = [
  // UNIT 1: BASICS OF MATTER & ATOMIC STRUCTURE (CHAPTERS 1–10)
  {
    id: 'foundation-ch01-introduction-to-chemistry',
    categoryId: 'chemistry-foundations',
    order: 4,
    title: 'Ch. 1: Introduction to Chemistry',
    subtitle: 'Scope of chemistry, major branches & everyday applications',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Chemistry is the central science that studies the composition, structure, properties, and transformations of matter, along with the energy changes accompanying these transformations.',
    learningObjectives: [
      'Define chemistry and explain why it is called the central science.',
      'Identify the five major branches of chemistry and their focus areas.',
      'Recognize everyday chemical substances and applications.',
    ],
    sections: [
      {
        heading: '1.1 What Is Chemistry?',
        explanation:
          'Chemistry investigates what matter is made of, how its particles are arranged, how substances behave, and how one substance transforms into another while absorbing or releasing energy.',
        distinctionNote:
          'Common Mistake: Thinking "chemicals" are only dangerous factory substances—in reality, water (H₂O), oxygen (O₂), and table salt (NaCl) are all chemicals.',
      },
      {
        heading: '1.2 Major Branches of Chemistry',
        explanation:
          'Chemistry is organized into five core branches: (1) Physical Chemistry (energy, reaction rates, equilibrium), (2) Organic Chemistry (carbon-containing compounds), (3) Inorganic Chemistry (minerals, metals, salts), (4) Analytical Chemistry (identification and measurement), and (5) Biochemistry (chemical processes in living organisms).',
      },
    ],
    definitions: [
      {
        term: 'Chemistry',
        definition:
          'The branch of science that studies the composition, structure, properties, and transformations of matter, along with accompanying energy changes.',
      },
      {
        term: 'Organic Chemistry',
        definition:
          'The branch of chemistry dealing with carbon and its compounds (excluding simple oxides like CO₂ and carbonates).',
      },
      {
        term: 'Analytical Chemistry',
        definition:
          'The branch focused on identifying substances (qualitative analysis) and measuring their amounts (quantitative analysis).',
      },
    ],
    equations: [
      {
        label: 'Everyday Chemical Examples',
        expression: 'Water: H₂O  |  Oxygen: O₂  |  Common Salt: NaCl',
        note: 'All pure substances in daily life are chemicals with definite composition.',
      },
    ],
    formulas: [],
    workedExample: {
      problem:
        'Classify the following tasks into the appropriate branch of chemistry: (a) measuring lead concentration in drinking water, (b) studying how enzymes digest starch, (c) synthesizing a new carbon-based medicine.',
      steps: [
        'Measuring lead concentration involves identification and quantitative measurement → Analytical Chemistry.',
        'Studying enzyme action in living organisms → Biochemistry.',
        'Synthesizing a carbon-based medicine → Organic Chemistry.',
      ],
      answer: '(a) Analytical Chemistry, (b) Biochemistry, (c) Organic Chemistry.',
    },
    applications: [
      'Soaps, detergents, and cooking transformations rely on chemical reactions.',
      'Medicines (such as paracetamol), fertilizers (such as urea), batteries, and purified drinking water are products of applied chemistry.',
    ],
    importantNotes: [
      'Key Point: Chemistry is called the central science because it bridges physics, biology, geology, and medicine.',
      'Every material object—natural or synthetic—is composed of chemicals.',
    ],
    practiceQuestions: [
      {
        question: 'Why is chemistry known as the central science?',
        answer: 'Because it connects physics, biology, geology, and medicine through the study of matter and its transformations.',
      },
      {
        question: 'Name two everyday chemicals that are essential for human life.',
        answer: 'Water (H₂O) and oxygen (O₂) (also common salt, NaCl).',
      },
    ],
    mcqs: [
      {
        question: 'Which branch of chemistry deals primarily with carbon-containing compounds?',
        options: ['(A) Inorganic', '(B) Organic', '(C) Analytical', '(D) Nuclear'],
        answer: '(B) Organic',
        explanation:
          'Organic chemistry focuses on carbon and its compounds (except simple oxides and carbonates).',
      },
      {
        question: 'Which branch of chemistry studies energy changes, reaction rates, and chemical equilibrium?',
        options: ['(A) Biochemistry', '(B) Inorganic Chemistry', '(C) Physical Chemistry', '(D) Analytical Chemistry'],
        answer: '(C) Physical Chemistry',
        explanation:
          'Physical chemistry applies physical principles to study energy, reaction rates, and equilibrium in chemical systems.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 1).',
    sources: [{ title: pdfSource, reference: 'Page 1, Chapter 1' }],
  },
  {
    id: 'foundation-ch02-matter-and-classification',
    categoryId: 'chemistry-foundations',
    order: 5,
    title: 'Ch. 2: Matter and Its Classification',
    subtitle: 'Pure substances vs. homogeneous and heterogeneous mixtures',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Matter is anything that has mass and occupies space (volume). Chemists classify matter into pure substances and mixtures based on composition uniformity.',
    learningObjectives: [
      'Define matter and distinguish it from non-matter forms of energy.',
      'Differentiate between pure substances and mixtures.',
      'Compare homogeneous (solutions) and heterogeneous mixtures with examples.',
    ],
    sections: [
      {
        heading: '2.1 What Counts as Matter?',
        explanation:
          'Air, water, iron, and wood all have mass and occupy volume, so they are matter. Light, heat, and sound are not matter because they have no mass.',
      },
      {
        heading: '2.2 Pure Substances vs. Mixtures',
        explanation:
          'Pure substances (elements and compounds) have a fixed composition and uniform properties throughout, such as iron (Fe), water (H₂O), and sugar. Mixtures combine two or more substances physically: homogeneous mixtures (solutions) like saltwater, air, and brass alloy have uniform composition with no visible boundary, whereas heterogeneous mixtures like sand + water, oil + water, and soil have non-uniform composition and visible separate phases.',
        distinctionNote:
          'Common Mistake: Calling milk a pure substance—milk is actually a heterogeneous colloid mixture of water, fats, and proteins.',
      },
    ],
    definitions: [
      { term: 'Matter', definition: 'Anything that has mass and occupies space (volume).' },
      {
        term: 'Pure Substance',
        definition: 'Matter with a fixed composition and uniform properties throughout (an element or a compound).',
      },
      {
        term: 'Homogeneous Mixture',
        definition: 'A mixture with uniform composition throughout and no visible phase boundaries (e.g., a solution).',
      },
      {
        term: 'Heterogeneous Mixture',
        definition: 'A mixture with non-uniform composition and visibly separate phases.',
      },
    ],
    equations: [
      {
        label: 'Classification Hierarchy',
        expression: 'Matter → Pure Substances (Elements, Compounds)  |  Mixtures (Homogeneous, Heterogeneous)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Classify air, distilled water, milk, and brass as a pure substance, homogeneous mixture, or heterogeneous mixture.',
      steps: [
        'Distilled water (H₂O) has a fixed composition → Pure substance (compound).',
        'Air (uniform blend of N₂, O₂, Ar, CO₂) and brass (uniform alloy of Cu and Zn) have no visible boundaries → Homogeneous mixtures.',
        'Milk contains dispersed fat globules and proteins in water → Heterogeneous colloid mixture.',
      ],
      answer: 'Distilled water: pure substance; Air & brass: homogeneous mixtures; Milk: heterogeneous mixture.',
    },
    applications: [
      'Air quality monitoring treats air as a homogeneous gas mixture.',
      'Alloys such as brass are engineered homogeneous mixtures used in hardware and instruments.',
    ],
    importantNotes: [
      'Light, heat, and sound are forms of energy, not matter.',
      'Alloys like brass are solid homogeneous mixtures (solid solutions).',
    ],
    practiceQuestions: [
      {
        question: 'Why is light not considered matter?',
        answer: 'Because light has no mass and does not occupy volume.',
      },
      {
        question: 'Why is milk classified as a mixture rather than a pure substance?',
        answer: 'Milk is a heterogeneous colloid mixture of water, fats, and proteins with variable composition.',
      },
    ],
    mcqs: [
      {
        question: 'Which of the following is a homogeneous mixture?',
        options: ['(A) Soil', '(B) Sugar dissolved in water', '(C) Oil and water', '(D) Chalk powder in water'],
        answer: '(B) Sugar dissolved in water',
        explanation:
          'Sugar dissolved in water forms a true solution with uniform composition throughout and no visible boundary.',
      },
      {
        question: 'Which of the following is NOT matter?',
        options: ['(A) Air', '(B) Water', '(C) Heat', '(D) Iron'],
        answer: '(C) Heat',
        explanation:
          'Heat is a form of energy and has no mass, whereas air, water, and iron all have mass and occupy space.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 2).',
    sources: [{ title: pdfSource, reference: 'Page 2, Chapter 2' }],
  },
  {
    id: 'foundation-ch03-elements-compounds-mixtures',
    categoryId: 'chemistry-foundations',
    order: 6,
    title: 'Ch. 3: Elements, Compounds, and Mixtures',
    subtitle: 'Fixed mass ratios, properties & separation methods',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'Pure substances are divided into elements and compounds, while physical blends form mixtures. Their differences determine how they behave and how they can be separated.',
    learningObjectives: [
      'Define elements, compounds, and mixtures with examples.',
      'Compare compounds and mixtures by combination, properties, and separation.',
      'Select appropriate physical separation methods for common mixtures.',
    ],
    sections: [
      {
        heading: '3.1 Elements vs. Compounds vs. Mixtures',
        explanation:
          'An element contains only one type of atom (e.g., H, O, Fe). A compound forms when two or more elements combine chemically in a fixed ratio by mass (e.g., H₂O always has a 1:8 mass ratio of H:O) and shows brand-new properties. A mixture is a physical blend in any ratio that retains the properties of its individual components.',
      },
      {
        heading: '3.2 Separation Methods',
        explanation:
          'Compounds can only be separated by chemical or electrochemical methods (such as electrolysis of water). Mixtures are separated by simple physical methods: Filtration (insoluble solid from liquid), Evaporation (soluble solid from liquid), Distillation (miscible liquids with different boiling points), and Magnetic Separation (iron filings from sulfur).',
      },
    ],
    definitions: [
      { term: 'Element', definition: 'A pure substance made of only one type of atom (e.g., H, O, Fe).' },
      {
        term: 'Compound',
        definition: 'A pure substance formed when two or more elements combine chemically in a fixed ratio by mass.',
      },
      { term: 'Mixture', definition: 'A physical blend of two or more substances in any ratio.' },
    ],
    equations: [
      {
        label: 'Fixed Mass Ratio in Water',
        expression: 'H₂O mass ratio (H : O) = 2 : 16 = 1 : 8',
        note: 'Always constant regardless of the source of pure water.',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'How would you separate a mixture of iron filings, sand, and common salt in water?',
      steps: [
        'Use a magnet to remove iron filings (magnetic separation).',
        'Filter the remaining mixture to separate insoluble sand from the salt solution (filtration).',
        'Evaporate the water from the filtrate to recover solid salt (evaporation).',
      ],
      answer: 'Magnetic separation → Filtration → Evaporation.',
    },
    applications: [
      'Distillation is used to purify drinking water and separate crude oil fractions.',
      'Filtration is used in water treatment plants and coffee brewing.',
    ],
    importantNotes: [
      'Compounds have properties completely different from their constituent elements (e.g., H₂ and O₂ are gases, but H₂O is a liquid).',
      'Mixtures do not have a fixed chemical formula.',
    ],
    practiceQuestions: [
      {
        question: 'Which separation technique separates two miscible liquids with different boiling points?',
        answer: 'Distillation.',
      },
      {
        question: 'Can water (H₂O) be separated into hydrogen and oxygen by filtration?',
        answer: 'No; water is a compound and requires chemical or electrochemical methods (such as electrolysis).',
      },
    ],
    mcqs: [
      {
        question: 'Which statement is true about a compound such as H₂O?',
        options: [
          '(A) Its components can be mixed in any ratio',
          '(B) It retains the exact properties of hydrogen and oxygen gases',
          '(C) Its elements are chemically combined in a fixed ratio by mass',
          '(D) It can be separated by simple filtration',
        ],
        answer: '(C) Its elements are chemically combined in a fixed ratio by mass',
        explanation:
          'A compound is formed by chemical combination in a fixed mass ratio (1:8 for H:O in water) and has new properties.',
      },
      {
        question: 'Which method is best for separating iron filings from sulfur powder?',
        options: ['(A) Evaporation', '(B) Magnetic separation', '(C) Filtration', '(D) Distillation'],
        answer: '(B) Magnetic separation',
        explanation:
          'Iron is magnetic while sulfur is non-magnetic, so a magnet cleanly separates the iron filings.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 3).',
    sources: [{ title: pdfSource, reference: 'Page 2, Chapter 3' }],
  },
  {
    id: 'foundation-ch04-physical-and-chemical-changes',
    categoryId: 'chemistry-foundations',
    order: 7,
    title: 'Ch. 4: Physical and Chemical Changes',
    subtitle: 'Reversible state/form changes vs. new substance formation',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'Matter undergoes two fundamental types of changes: physical changes that alter form or state without forming new substances, and chemical changes that create entirely new substances.',
    learningObjectives: [
      'Define physical change and chemical change.',
      'Identify everyday examples of each type of change.',
      'Explain why chemical changes produce new properties.',
    ],
    sections: [
      {
        heading: '4.1 Physical Changes',
        explanation:
          'A physical change alters only the form, size, or state of a substance without creating a new chemical substance. Examples include melting of ice, boiling of water, tearing paper, and dissolving sugar in water. Most physical changes are easily reversible.',
      },
      {
        heading: '4.2 Chemical Changes',
        explanation:
          'A chemical change produces one or more entirely new substances with different chemical properties and is usually irreversible. Examples include rusting of iron, burning of wood, digestion of food, and curdling of milk.',
      },
    ],
    definitions: [
      {
        term: 'Physical Change',
        definition: 'A change in form, size, or state of a substance without creating a new chemical substance (usually reversible).',
      },
      {
        term: 'Chemical Change',
        definition: 'A transformation that produces one or more new substances with different chemical properties (usually irreversible).',
      },
    ],
    equations: [
      {
        label: 'Burning Magnesium (Chemical Change)',
        expression: '2 Mg(s) + O₂(g) → 2 MgO(s)',
        note: 'Magnesium oxide (MgO) is a brand-new white solid substance.',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Classify each process as physical or chemical: (a) dissolving salt in water, (b) rusting of an iron gate.',
      steps: [
        'Dissolving salt in water does not form a new substance; evaporating the water recovers the salt → Physical change.',
        'Rusting converts iron into iron(III) oxide, a new substance with different properties → Chemical change.',
      ],
      answer: '(a) Physical change, (b) Chemical change.',
    },
    applications: [
      'Cooking and food digestion involve chemical changes that transform nutrients.',
      'Ice melting and water boiling are physical changes used in refrigeration and steam power.',
    ],
    importantNotes: [
      'Look for new substance formation—not just a change in appearance—when identifying a chemical change.',
    ],
    practiceQuestions: [
      {
        question: 'Give two examples of physical changes and two examples of chemical changes.',
        answer: 'Physical: melting of ice, dissolving sugar in water. Chemical: rusting of iron, burning of wood.',
      },
      {
        question: 'Why is boiling water a physical change even though bubbles form?',
        answer: 'The bubbles are water vapor (H₂O gas), the same chemical substance as liquid water.',
      },
    ],
    mcqs: [
      {
        question: 'Which of the following is a chemical change?',
        options: ['(A) Melting butter', '(B) Boiling ethanol', '(C) Burning magnesium ribbon', '(D) Cutting glass'],
        answer: '(C) Burning magnesium ribbon',
        explanation: 'Burning forms magnesium oxide (MgO), a brand-new substance.',
      },
      {
        question: 'Which process is usually reversible and produces no new chemical substance?',
        options: ['(A) Curdling of milk', '(B) Digestion of food', '(C) Dissolving sugar in water', '(D) Rusting of iron'],
        answer: '(C) Dissolving sugar in water',
        explanation: 'Dissolving sugar in water is a physical change; sugar can be recovered by evaporating the water.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 4).',
    sources: [{ title: pdfSource, reference: 'Page 2, Chapter 4' }],
  },
  {
    id: 'foundation-ch05-atom-and-molecule',
    categoryId: 'chemistry-foundations',
    order: 8,
    title: 'Ch. 5: Atom and Molecule',
    subtitle: 'Smallest reactive particles, molecules & atomicity',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Atoms are the fundamental building blocks of elements, while molecules are stable bonded groups of two or more atoms capable of independent existence.',
    learningObjectives: [
      'Distinguish between an atom and a molecule.',
      'Define atomicity and classify elements as monoatomic, diatomic, triatomic, tetra-atomic, or polyatomic.',
      'Avoid confusing coefficients (2O) with subscripts (O₂).',
    ],
    sections: [
      {
        heading: '5.1 Atoms vs. Molecules',
        explanation:
          'An atom is the smallest particle of an element that takes part in a chemical reaction. A molecule is the smallest particle of an element or compound capable of independent existence, formed by two or more atoms bonded together.',
        distinctionNote:
          'Common Mistake: Confusing 2O (two separate oxygen atoms) with O₂ (one molecule of oxygen gas containing two bonded atoms).',
      },
      {
        heading: '5.2 Atomicity of Elements',
        explanation:
          'Atomicity is the number of atoms present in one molecule of an element: Monoatomic (1): He, Ne, Ar, Na, Fe; Diatomic (2): H₂, O₂, N₂, Cl₂; Triatomic (3): O₃ (ozone); Tetra-atomic (4): P₄; Polyatomic (8): S₈.',
      },
    ],
    definitions: [
      { term: 'Atom', definition: 'The smallest particle of an element that takes part in a chemical reaction.' },
      {
        term: 'Molecule',
        definition: 'The smallest particle of an element or compound capable of independent existence, formed by bonded atoms.',
      },
      { term: 'Atomicity', definition: 'The number of atoms present in one molecule of an element.' },
    ],
    equations: [
      {
        label: 'Diatomic vs. Triatomic Oxygen',
        expression: 'O₂ (atomicity = 2, oxygen gas)  |  O₃ (atomicity = 3, ozone)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'State the atomicity of each species: (a) Ar, (b) Cl₂, (c) P₄, (d) S₈.',
      steps: [
        'Argon (Ar) exists as single unbonded atoms → atomicity 1 (monoatomic).',
        'Chlorine (Cl₂) has 2 bonded atoms per molecule → atomicity 2 (diatomic).',
        'White phosphorus (P₄) has 4 atoms per molecule → atomicity 4 (tetra-atomic).',
        'Sulfur (S₈) has 8 atoms per molecule → atomicity 8 (polyatomic).',
      ],
      answer: 'Ar: 1, Cl₂: 2, P₄: 4, S₈: 8.',
    },
    applications: [
      'O₂ supports respiration, while triatomic O₃ in the stratosphere shields Earth from UV radiation.',
    ],
    importantNotes: [
      'A coefficient in front (e.g., 2O) counts separate atoms; a subscript (e.g., O₂) shows bonded atoms in one molecule.',
    ],
    practiceQuestions: [
      {
        question: 'What is the difference between 2O and O₂?',
        answer: '2O represents two separate unbonded oxygen atoms, whereas O₂ represents one molecule of oxygen containing two bonded atoms.',
      },
      {
        question: 'Give one example each of a monoatomic and a tetra-atomic element.',
        answer: 'Monoatomic: He (or Ne, Ar, Na, Fe). Tetra-atomic: P₄.',
      },
    ],
    mcqs: [
      {
        question: 'Which element is triatomic (atomicity = 3)?',
        options: ['(A) Oxygen gas (O₂)', '(B) Ozone (O₃)', '(C) Phosphorus (P₄)', '(D) Helium (He)'],
        answer: '(B) Ozone (O₃)',
        explanation: 'Each ozone molecule consists of three bonded oxygen atoms, giving it an atomicity of 3.',
      },
      {
        question: 'What does the notation 2H represent?',
        options: [
          '(A) One hydrogen molecule',
          '(B) Two separate hydrogen atoms',
          '(C) A hydrogen ion',
          '(D) Two hydrogen molecules',
        ],
        answer: '(B) Two separate hydrogen atoms',
        explanation: 'A coefficient before an element symbol indicates separate atoms; one hydrogen molecule is written H₂.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 5).',
    sources: [{ title: pdfSource, reference: 'Page 3, Chapter 5' }],
  },
  {
    id: 'foundation-ch06-structure-of-atom',
    categoryId: 'chemistry-foundations',
    order: 9,
    title: 'Ch. 6: Structure of Atom',
    subtitle: 'Discoveries & evolution from Thomson to the Quantum Model',
    level: 'Beginner',
    estimatedMinutes: 12,
    status: 'available',
    introduction:
      'Our understanding of atomic structure evolved through landmark experiments—from the discovery of subatomic particles to the modern quantum mechanical model.',
    learningObjectives: [
      'Identify the discoverers of the electron, proton, and neutron.',
      'Compare Thomson’s, Rutherford’s, Bohr’s, and the Modern Quantum atomic models.',
      'Explain what the gold-foil experiment revealed about the nucleus.',
    ],
    sections: [
      {
        heading: '6.1 Discovery of Subatomic Particles',
        explanation:
          'The electron was discovered by J.J. Thomson (1897) using cathode ray tubes. The proton was identified by E. Goldstein and Ernest Rutherford. The neutron was discovered by James Chadwick (1932).',
      },
      {
        heading: '6.2 Evolution of Atomic Models',
        explanation:
          'Thomson’s Plum Pudding Model (1897) pictured a positively charged sphere with embedded electrons like seeds in a watermelon. Rutherford’s Nuclear Model (1911) used gold-foil alpha-particle scattering to show that most of the atom is empty space, with mass and positive charge concentrated in a tiny dense central nucleus. Bohr’s Model (1913) placed electrons in fixed discrete energy levels (shells: K, L, M, N) without radiating energy. The Modern Quantum Model describes electrons occupying 3D probability regions called orbitals rather than flat circular paths.',
      },
    ],
    definitions: [
      { term: 'Nucleus', definition: 'The tiny, dense, positively charged center of an atom containing protons and neutrons.' },
      { term: 'Energy Level (Shell)', definition: 'Discrete quantized orbit (K, L, M, N) in Bohr’s model where electrons revolve without radiating energy.' },
      { term: 'Orbital', definition: 'A 3D region of high probability for finding an electron in the modern quantum model.' },
    ],
    equations: [
      {
        label: 'Bohr Shell Sequence',
        expression: 'n = 1 (K)  →  n = 2 (L)  →  n = 3 (M)  →  n = 4 (N)',
      },
    ],
    formulas: [],
    diagram: {
      title: 'Atomic Shell & Orbital Concept',
      caption: 'Central nucleus surrounded by quantized electron energy levels.',
      kind: 'orbital',
    },
    workedExample: {
      problem: 'In Rutherford’s gold-foil experiment, why did most alpha particles pass straight through while a tiny fraction bounced back?',
      steps: [
        'Most alpha particles passed straight through undeflected because most of the atom is empty space.',
        'A tiny fraction deflected at large angles or bounced back because they collided with or passed near a tiny, dense, positively charged nucleus.',
      ],
      answer: 'The atom is mostly empty space with its mass and positive charge concentrated in a tiny central nucleus.',
    },
    applications: [
      'Cathode ray principles led to early television screens and electron microscopes.',
      'Quantum orbital models underpin modern semiconductor and laser design.',
    ],
    importantNotes: [
      'Bohr’s shells explain discrete atomic spectra, while the modern quantum model replaces flat orbits with 3D orbitals.',
    ],
    practiceQuestions: [
      {
        question: 'Who discovered the neutron and in what year?',
        answer: 'James Chadwick in 1932.',
      },
      {
        question: 'How does the Modern Quantum Model differ from Bohr’s Model?',
        answer: 'Electrons occupy 3D probability regions called orbitals rather than flat circular paths.',
      },
    ],
    mcqs: [
      {
        question: 'Which experiment proved that an atom has a tiny, dense, positively charged nucleus?',
        options: [
          '(A) Cathode ray tube experiment',
          '(B) Gold-foil alpha-particle scattering experiment',
          '(C) Oil-drop experiment',
          '(D) Electrolysis of water',
        ],
        answer: '(B) Gold-foil alpha-particle scattering experiment',
        explanation:
          'Rutherford’s 1911 gold-foil scattering experiment showed that most of the atom is empty space around a tiny dense nucleus.',
      },
      {
        question: 'Who discovered the electron in 1897?',
        options: ['(A) James Chadwick', '(B) Niels Bohr', '(C) J.J. Thomson', '(D) Ernest Rutherford'],
        answer: '(C) J.J. Thomson',
        explanation: 'J.J. Thomson discovered the electron in 1897 through cathode ray tube experiments.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 6).',
    sources: [{ title: pdfSource, reference: 'Page 3, Chapter 6' }],
  },
  {
    id: 'foundation-ch07-subatomic-particles',
    categoryId: 'chemistry-foundations',
    order: 10,
    title: 'Ch. 7: Subatomic Particles',
    subtitle: 'Protons, neutrons & electrons: symbols, charges, masses & locations',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'Atoms are built from three fundamental subatomic particles: protons, neutrons, and electrons. Their charges, masses, and locations govern atomic identity and reactivity.',
    learningObjectives: [
      'State the symbol, relative charge, relative mass, and location of protons, neutrons, and electrons.',
      'Explain why nearly all atomic mass is concentrated in the nucleus.',
    ],
    sections: [
      {
        heading: '7.1 Properties of Protons, Neutrons, and Electrons',
        explanation:
          'Proton (p⁺): relative charge +1, relative mass 1 u (1.673 × 10⁻²⁷ kg), located inside the nucleus. Neutron (n⁰): relative charge 0 (neutral), relative mass 1 u (1.675 × 10⁻²⁷ kg), located inside the nucleus. Electron (e⁻): relative charge −1, relative mass ~1/1840 u (negligible), located in shells outside the nucleus.',
      },
      {
        heading: '7.2 Electrical Neutrality',
        explanation:
          'Because a proton carries +1 charge and an electron carries −1 charge, a neutral atom must have equal numbers of protons and electrons.',
      },
    ],
    definitions: [
      { term: 'Proton (p⁺)', definition: 'Positively charged (+1) subatomic particle in the nucleus with mass ≈ 1 u (1.673 × 10⁻²⁷ kg).' },
      { term: 'Neutron (n⁰)', definition: 'Neutral (0) subatomic particle in the nucleus with mass ≈ 1 u (1.675 × 10⁻²⁷ kg).' },
      { term: 'Electron (e⁻)', definition: 'Negatively charged (−1) subatomic particle in shells outside the nucleus with negligible mass (~1/1840 u).' },
    ],
    equations: [
      {
        label: 'Proton & Neutron Mass',
        expression: 'm(p⁺) = 1.673 × 10⁻²⁷ kg  |  m(n⁰) = 1.675 × 10⁻²⁷ kg  |  m(e⁻) ≈ 1/1840 u',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Why is the mass of an atom almost entirely due to its nucleus?',
      steps: [
        'Protons and neutrons inside the nucleus each have a relative mass of 1 u.',
        'Electrons outside the nucleus have a relative mass of only ~1/1840 u, which is negligible compared to nucleons.',
      ],
      answer: 'Because protons and neutrons (~1 u each) reside in the nucleus, while electrons (~1/1840 u) contribute negligible mass.',
    },
    applications: [
      'Mass spectrometry separates ions based on their mass-to-charge ratio.',
    ],
    importantNotes: [
      'Neutrons are slightly heavier than protons (1.675 × 10⁻²⁷ kg vs. 1.673 × 10⁻²⁷ kg).',
      'Electrons determine chemical bonding, while protons determine element identity.',
    ],
    practiceQuestions: [
      {
        question: 'Which subatomic particle has no electrical charge?',
        answer: 'The neutron (n⁰).',
      },
      {
        question: 'Where are electrons located in an atom, and what is their relative mass?',
        answer: 'In shells outside the nucleus, with a relative mass of ~1/1840 u (negligible).',
      },
    ],
    mcqs: [
      {
        question: 'Which subatomic particle has a relative mass of approximately 1/1840 u?',
        options: ['(A) Proton', '(B) Neutron', '(C) Electron', '(D) Alpha particle'],
        answer: '(C) Electron',
        explanation: 'An electron has a relative charge of −1 and a negligible relative mass of about 1/1840 u.',
      },
      {
        question: 'Which two particles are found inside the atomic nucleus?',
        options: [
          '(A) Protons and electrons',
          '(B) Protons and neutrons',
          '(C) Neutrons and electrons',
          '(D) Electrons and positrons',
        ],
        answer: '(B) Protons and neutrons',
        explanation: 'Protons (p⁺) and neutrons (n⁰) reside inside the nucleus; electrons occupy shells outside.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 7).',
    sources: [{ title: pdfSource, reference: 'Page 3, Chapter 7' }],
  },
  {
    id: 'foundation-ch08-atomic-and-mass-number',
    categoryId: 'chemistry-foundations',
    order: 11,
    title: 'Ch. 8: Atomic Number and Mass Number',
    subtitle: 'Calculating protons, neutrons & electrons using Z and A',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Every nuclide is characterized by its atomic number (Z) and mass number (A), allowing us to determine its exact count of protons, neutrons, and electrons.',
    learningObjectives: [
      'Define Atomic Number (Z) and Mass Number (A).',
      'Use A = Z + N and N = A − Z to find subatomic particle counts.',
      'Interpret nuclide notation such as ²³₁₁Na.',
    ],
    sections: [
      {
        heading: '8.1 Atomic Number (Z) and Mass Number (A)',
        explanation:
          'Atomic Number (Z) is the number of protons in the nucleus (which equals the number of electrons in a neutral atom). Mass Number (A) is the total number of protons and neutrons (nucleons) in the nucleus.',
      },
      {
        heading: '8.2 Nuclide Notation',
        explanation:
          'In nuclide notation ᴬ_Z X, the superscript A is the mass number and the subscript Z is the atomic number. Subtracting Z from A gives the neutron count N.',
      },
    ],
    definitions: [
      {
        term: 'Atomic Number (Z)',
        definition: 'Number of protons in the nucleus of an atom; equals the number of electrons in a neutral atom.',
      },
      {
        term: 'Mass Number (A)',
        definition: 'Total number of protons and neutrons (nucleons) in the nucleus: A = Z + N.',
      },
      { term: 'Nucleons', definition: 'Collective name for protons and neutrons located in the nucleus.' },
    ],
    equations: [
      { label: 'Atomic & Mass Relations', expression: 'Z = Number of Protons  |  A = Z + N  |  N = A − Z' },
    ],
    formulas: [
      { name: 'Mass Number Formula', expression: 'A = Z + N' },
      { name: 'Neutron Count Formula', expression: 'N = A − Z' },
    ],
    workedExample: {
      problem: 'Determine the number of protons, electrons, and neutrons in a neutral atom of Sodium (²³₁₁Na).',
      steps: [
        'From the notation ²³₁₁Na, Z = 11 and A = 23.',
        'Protons = Z = 11.',
        'Electrons (neutral atom) = Z = 11.',
        'Neutrons = A − Z = 23 − 11 = 12.',
      ],
      answer: 'Protons = 11, Electrons = 11, Neutrons = 12.',
    },
    applications: [
      'Nuclide notation is used in nuclear medicine, radiometric dating, and periodic table indexing.',
    ],
    importantNotes: [
      'In a neutral atom, electrons = Z. For ions, adjust electrons according to the net charge.',
    ],
    practiceQuestions: [
      {
        question: 'An atom has Z = 17 and A = 35. How many neutrons does it contain?',
        answer: 'N = A − Z = 35 − 17 = 18 neutrons.',
      },
      {
        question: 'What is the mass number of an atom with 6 protons and 8 neutrons?',
        answer: 'A = Z + N = 6 + 8 = 14.',
      },
    ],
    mcqs: [
      {
        question: 'How many neutrons are present in an atom of ²³₁₁Na?',
        options: ['(A) 11', '(B) 12', '(C) 23', '(D) 34'],
        answer: '(B) 12',
        explanation: 'Neutrons N = A − Z = 23 − 11 = 12.',
      },
      {
        question: 'Which quantity uniquely identifies an element?',
        options: ['(A) Mass number (A)', '(B) Neutron number (N)', '(C) Atomic number (Z)', '(D) Valency'],
        answer: '(C) Atomic number (Z)',
        explanation: 'Atomic number Z equals the number of protons and uniquely defines the element.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 8).',
    sources: [{ title: pdfSource, reference: 'Page 3, Chapter 8' }],
  },
  {
    id: 'foundation-ch09-isotopes-and-isobars',
    categoryId: 'chemistry-foundations',
    order: 12,
    title: 'Ch. 9: Isotopes and Isobars',
    subtitle: 'Same Z vs. same A, examples & nuclear/medical applications',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Atoms can share the same atomic number with different masses (isotopes) or share the same mass number while belonging to different elements (isobars).',
    learningObjectives: [
      'Define isotopes and give examples such as hydrogen isotopes and carbon isotopes.',
      'Define isobars with examples like Argon-40 and Calcium-40.',
      'List practical applications of radioisotopes in energy, medicine, and archaeology.',
    ],
    sections: [
      {
        heading: '9.1 Isotopes',
        explanation:
          'Isotopes are atoms of the same element having the same atomic number (Z) but different mass numbers (A) due to different numbers of neutrons. Examples: Protium (¹₁H), Deuterium (²₁H), Tritium (³₁H); Carbon-12 and Carbon-14.',
      },
      {
        heading: '9.2 Applications of Isotopes & Isobars',
        explanation:
          'Key isotope applications: U-235 (nuclear fuel), Co-60 (cancer treatment), I-131 (thyroid disorder), and C-14 (fossil dating). Isobars are atoms of different elements having the same mass number (A) but different atomic numbers (Z), such as Argon (⁴⁰₁₈Ar) and Calcium (⁴⁰₂₀Ca).',
      },
    ],
    definitions: [
      {
        term: 'Isotopes',
        definition: 'Atoms of the same element with the same atomic number (Z) but different mass numbers (A) due to different neutron counts.',
      },
      {
        term: 'Isobars',
        definition: 'Atoms of different elements with the same mass number (A) but different atomic numbers (Z).',
      },
    ],
    equations: [
      {
        label: 'Isotopes of Hydrogen',
        expression: '¹₁H (Protium)  |  ²₁H (Deuterium)  |  ³₁H (Tritium)',
        note: 'All have Z = 1 (1 proton) but 0, 1, and 2 neutrons respectively.',
      },
      {
        label: 'Isobar Pair',
        expression: '⁴⁰₁₈Ar  and  ⁴⁰₂₀Ca',
        note: 'Same mass number A = 40, different atomic numbers (18 vs. 20).',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Identify whether the pair (¹²₆C, ¹⁴₆C) and the pair (⁴⁰₁₈Ar, ⁴⁰₂₀Ca) are isotopes or isobars.',
      steps: [
        '¹²₆C and ¹⁴₆C both have Z = 6 (same element, Carbon) but different A (12 vs. 14) → Isotopes.',
        '⁴⁰₁₈Ar and ⁴⁰₂₀Ca have the same A = 40 but different Z (18 vs. 20) → Isobars.',
      ],
      answer: '(¹²₆C, ¹⁴₆C) are isotopes; (⁴⁰₁₈Ar, ⁴⁰₂₀Ca) are isobars.',
    },
    applications: [
      'U-235 is used as nuclear fuel; Co-60 is used in cancer radiotherapy.',
      'I-131 treats thyroid disorders; C-14 is used for fossil and archaeological dating.',
    ],
    importantNotes: [
      'Isotopes have identical chemical properties because they have the same number of protons and electrons, though their physical masses differ.',
    ],
    practiceQuestions: [
      {
        question: 'Which isotope is used for dating ancient fossils?',
        answer: 'Carbon-14 (C-14).',
      },
      {
        question: 'Why do Argon-40 and Calcium-40 qualify as isobars?',
        answer: 'They are different elements (Z = 18 and Z = 20) that share the same mass number (A = 40).',
      },
    ],
    mcqs: [
      {
        question: 'Which isotope is commonly used in the treatment of thyroid disorders?',
        options: ['(A) U-235', '(B) Co-60', '(C) I-131', '(D) C-14'],
        answer: '(C) I-131',
        explanation: 'Iodine-131 (I-131) is used in medicine for diagnosing and treating thyroid disorders.',
      },
      {
        question: 'Isotopes of an element differ in their number of:',
        options: ['(A) Protons', '(B) Electrons in a neutral atom', '(C) Neutrons', '(D) Valence shells'],
        answer: '(C) Neutrons',
        explanation: 'Isotopes have the same atomic number (protons) but different mass numbers because their neutron counts differ.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 9).',
    sources: [{ title: pdfSource, reference: 'Page 4, Chapter 9' }],
  },
  {
    id: 'foundation-ch10-electronic-configuration',
    categoryId: 'chemistry-foundations',
    order: 13,
    title: 'Ch. 10: Electronic Configuration Basics',
    subtitle: '2n² shell filling rule & K, L, M, N configurations (Z = 1–20)',
    level: 'Beginner',
    estimatedMinutes: 12,
    status: 'available',
    introduction:
      'Electrons are arranged around the nucleus in concentric shells (K, L, M, N) following the 2n² rule and the outermost-shell octet stability limit.',
    learningObjectives: [
      'Apply the 2n² rule to find the maximum electron capacity of K, L, M, and N shells.',
      'Write K, L, M, N electronic configurations for elements from Z = 1 to 20.',
      'Explain why Potassium (Z = 19) and Calcium (Z = 20) start filling the N-shell before the M-shell reaches 18.',
    ],
    sections: [
      {
        heading: '10.1 The 2n² Rule and Shell Capacities',
        explanation:
          'Electrons fill shells around the nucleus following the 2n² rule: K-shell (n=1): max 2 e⁻; L-shell (n=2): max 8 e⁻; M-shell (n=3): max 18 e⁻ (however, the outermost shell holds at most 8 electrons for stability); N-shell (n=4): max 32 e⁻.',
      },
      {
        heading: '10.2 Key Configurations (Z = 1 to 20)',
        explanation:
          'Examples: H (Z=1): 1; He (2): 2; Li (3): 2, 1; C (6): 2, 4; N (7): 2, 5; O (8): 2, 6; Ne (10): 2, 8; Na (11): 2, 8, 1; Mg (12): 2, 8, 2; Al (13): 2, 8, 3; S (16): 2, 8, 6; Cl (17): 2, 8, 7; Ar (18): 2, 8, 8; Ca (20): 2, 8, 8, 2.',
      },
    ],
    definitions: [
      {
        term: 'Electronic Configuration',
        definition: 'The distribution of electrons of an atom into shells (K, L, M, N) around the nucleus.',
      },
      {
        term: '2n² Rule (Bohr–Bury Rule)',
        definition: 'Formula giving the maximum number of electrons in shell n as 2n².',
      },
    ],
    equations: [
      {
        label: 'Maximum Electrons per Shell',
        expression: 'Max e⁻ = 2n²  (K=2, L=8, M=18, N=32)',
        note: 'Outermost shell cannot hold more than 8 electrons for stability.',
      },
    ],
    formulas: [{ name: 'Maximum Shell Capacity', expression: 'Max e⁻ = 2n²' }],
    workedExample: {
      problem: 'Write the K, L, M, N electronic configuration of Calcium (Z = 20).',
      steps: [
        'Place 2 electrons in K-shell (n = 1): remaining = 18.',
        'Place 8 electrons in L-shell (n = 2): remaining = 10.',
        'Since the outermost shell holds at most 8 electrons, place 8 in M-shell (n = 3): remaining = 2.',
        'Place the final 2 electrons in N-shell (n = 4).',
      ],
      answer: '2, 8, 8, 2.',
    },
    applications: [
      'Electronic configurations predict valency, metallic vs. non-metallic behavior, and periodic table group placement.',
    ],
    importantNotes: [
      'Even though the M-shell (n = 3) has a 2n² capacity of 18, after Argon (2, 8, 8) the next electrons enter the N-shell because an outermost shell holds at most 8 electrons.',
    ],
    practiceQuestions: [
      {
        question: 'Write the K, L, M electronic configuration of Sulfur (Z = 16).',
        answer: '2, 8, 6.',
      },
      {
        question: 'What is the maximum number of electrons that the L-shell (n = 2) can hold?',
        answer: '2(2)² = 8 electrons.',
      },
    ],
    mcqs: [
      {
        question: 'What is the correct K, L, M, N electronic configuration of Calcium (Z = 20)?',
        options: ['(A) 2, 8, 10', '(B) 2, 8, 8, 2', '(C) 2, 8, 9, 1', '(D) 2, 10, 8'],
        answer: '(B) 2, 8, 8, 2',
        explanation: 'The outermost shell holds at most 8 electrons for stability, so after 2, 8, 8 (18 e⁻), the last 2 electrons enter the N-shell.',
      },
      {
        question: 'According to the 2n² rule, what is the maximum electron capacity of the M-shell (n = 3)?',
        options: ['(A) 8', '(B) 18', '(C) 32', '(D) 2'],
        answer: '(B) 18',
        explanation: 'For n = 3, 2n² = 2 × 3² = 18 electrons.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 1, Chapter 10).',
    sources: [{ title: pdfSource, reference: 'Page 4, Chapter 10' }],
  },
  // UNIT 2: SYMBOLS, FORMULAE, REACTIONS & PERIODIC TABLE (CHAPTERS 11–24)
  {
    id: 'foundation-ch11-chemical-symbols',
    categoryId: 'chemistry-foundations',
    order: 14,
    title: 'Ch. 11: Chemical Symbols',
    subtitle: 'Berzelius notation rules & Latin-derived element symbols',
    level: 'Beginner',
    estimatedMinutes: 8,
    status: 'available',
    introduction:
      'A chemical symbol is a standardized 1- or 2-letter shorthand representing one atom of an element, first proposed by Jöns Jacob Berzelius.',
    learningObjectives: [
      'Apply capitalization rules when writing 1- and 2-letter chemical symbols.',
      'Distinguish between element symbols like Co and compound formulas like CO.',
      'Recall common element symbols derived from Latin names.',
    ],
    sections: [
      {
        heading: '11.1 Rules for Chemical Symbols',
        explanation:
          'Proposed by Berzelius, a chemical symbol uses 1 or 2 letters. The first letter is ALWAYS uppercase, and the second letter (if any) is ALWAYS lowercase. For example, Co is Cobalt, whereas CO is carbon monoxide (a compound of carbon and oxygen).',
      },
      {
        heading: '11.2 Symbols Derived from Latin Names',
        explanation:
          'Several common elements take their symbols from Latin names: Sodium (Na, Natrium), Potassium (K, Kalium), Iron (Fe, Ferrum), Gold (Au, Aurum), Silver (Ag, Argentum), and Copper (Cu, Cuprum).',
      },
    ],
    definitions: [
      {
        term: 'Chemical Symbol',
        definition: 'A 1- or 2-letter shorthand representing one atom of an element (proposed by Berzelius).',
      },
    ],
    equations: [
      {
        label: 'Latin-Derived Symbols',
        expression: 'Na (Natrium) | K (Kalium) | Fe (Ferrum) | Au (Aurum) | Ag (Argentum) | Cu (Cuprum)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Explain the difference between "Co" and "CO" in chemical notation.',
      steps: [
        '"Co" has an uppercase C followed by a lowercase o, so it represents one atom of the element Cobalt.',
        '"CO" has two uppercase letters, so it represents a molecule of the compound carbon monoxide (1 C atom + 1 O atom).',
      ],
      answer: 'Co = Cobalt (element); CO = Carbon monoxide (compound).',
    },
    applications: [
      'International chemical symbols allow scientists worldwide to read formulas and equations unambiguously.',
    ],
    importantNotes: [
      'Never capitalize the second letter of an element symbol—Co and CO mean completely different substances.',
    ],
    practiceQuestions: [
      {
        question: 'Write the Latin names for the symbols Na, K, and Fe.',
        answer: 'Na: Natrium (Sodium), K: Kalium (Potassium), Fe: Ferrum (Iron).',
      },
      {
        question: 'Who proposed the modern letter-based system of chemical symbols?',
        answer: 'Berzelius.',
      },
    ],
    mcqs: [
      {
        question: 'Which element symbol is derived from the Latin word "Kalium"?',
        options: ['(A) Sodium', '(B) Potassium', '(C) Iron', '(D) Copper'],
        answer: '(B) Potassium',
        explanation: 'Potassium has the symbol K, derived from its Latin name Kalium.',
      },
      {
        question: 'Which notation correctly represents one atom of Cobalt?',
        options: ['(A) CO', '(B) co', '(C) Co', '(D) cO'],
        answer: '(C) Co',
        explanation: 'The first letter of a chemical symbol is always uppercase and the second letter is always lowercase.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 11).',
    sources: [{ title: pdfSource, reference: 'Page 4, Chapter 11' }],
  },
  {
    id: 'foundation-ch12-chemical-formulae',
    categoryId: 'chemistry-foundations',
    order: 15,
    title: 'Ch. 12: Chemical Formulae',
    subtitle: 'Molecular formula vs. empirical formula',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'A chemical formula shows the exact types and numbers of atoms present in a molecule or formula unit, expressed as molecular or empirical formulas.',
    learningObjectives: [
      'Interpret the information conveyed by a chemical formula.',
      'Distinguish between a molecular formula and an empirical formula.',
      'Convert a molecular formula into its simplest empirical formula.',
    ],
    sections: [
      {
        heading: '12.1 Molecular vs. Empirical Formula',
        explanation:
          'A molecular formula shows the actual number of atoms of each element in a molecule (for example, Glucose is C₆H₁₂O₆). An empirical formula shows the simplest whole-number ratio of atoms in the compound (for Glucose, dividing 6:12:6 by 6 gives CH₂O).',
      },
    ],
    definitions: [
      {
        term: 'Chemical Formula',
        definition: 'Symbolic representation showing the exact types and numbers of atoms in a molecule or formula unit.',
      },
      {
        term: 'Molecular Formula',
        definition: 'Formula showing the actual number of atoms of each element in one molecule (e.g., C₆H₁₂O₆).',
      },
      {
        term: 'Empirical Formula',
        definition: 'Formula showing the simplest whole-number ratio of atoms in a compound (e.g., CH₂O for glucose).',
      },
    ],
    equations: [
      {
        label: 'Glucose Formulas',
        expression: 'Molecular: C₆H₁₂O₆  →  Empirical (÷6): CH₂O',
      },
    ],
    formulas: [{ name: 'Empirical-to-Molecular Ratio', expression: 'n = Molecular Mass / Empirical Formula Mass' }],
    workedExample: {
      problem: 'Find the empirical formula of hydrogen peroxide (H₂O₂) and benzene (C₆H₆).',
      steps: [
        'For H₂O₂, the ratio of H:O is 2:2; dividing by 2 gives 1:1 → HO.',
        'For C₆H₆, the ratio of C:H is 6:6; dividing by 6 gives 1:1 → CH.',
      ],
      answer: 'H₂O₂ → HO; C₆H₆ → CH.',
    },
    applications: [
      'Elemental combustion analysis first determines a compound’s empirical formula before molar mass reveals the molecular formula.',
    ],
    importantNotes: [
      'Different compounds can share the same empirical formula (e.g., CH₂O is the empirical formula for both formaldehyde CH₂O and glucose C₆H₁₂O₆).',
    ],
    practiceQuestions: [
      {
        question: 'What is the empirical formula of glucose (C₆H₁₂O₆)?',
        answer: 'CH₂O.',
      },
      {
        question: 'What is the difference between a molecular formula and an empirical formula?',
        answer: 'A molecular formula shows the actual atom counts in a molecule, whereas an empirical formula shows only the simplest whole-number ratio.',
      },
    ],
    mcqs: [
      {
        question: 'If a compound has the molecular formula C₆H₁₂O₆, what is its empirical formula?',
        options: ['(A) C₃H₆O₃', '(B) CH₂O', '(C) C₂H₄O₂', '(D) CHO'],
        answer: '(B) CH₂O',
        explanation: 'Dividing the subscripts 6, 12, and 6 by their greatest common divisor (6) gives CH₂O.',
      },
      {
        question: 'Which of the following formulas represents the actual number of atoms in one molecule?',
        options: ['(A) Empirical formula', '(B) Molecular formula', '(C) Structural ratio', '(D) Valency formula'],
        answer: '(B) Molecular formula',
        explanation: 'The molecular formula gives the exact count of each type of atom in a single molecule.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 12).',
    sources: [{ title: pdfSource, reference: 'Page 4, Chapter 12' }],
  },
  {
    id: 'foundation-ch13-valency',
    categoryId: 'chemistry-foundations',
    order: 16,
    title: 'Ch. 13: Valency',
    subtitle: 'Combining capacity of elements & common valency reference',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Valency is the combining capacity of an element—equal to the number of electrons an atom loses, gains, or shares to achieve a stable octet (or duplet).',
    learningObjectives: [
      'Define valency in terms of electron loss, gain, or sharing.',
      'Recall common valencies of key elements and polyatomic ions from Appendix B.',
      'Predict valency from valence-shell electron counts.',
    ],
    sections: [
      {
        heading: '13.1 Meaning of Valency',
        explanation:
          'Atoms react to attain a stable noble-gas configuration (8 valence electrons, or 2 for H/He). Metals typically lose 1–3 valence electrons, non-metals gain or share electrons to complete an octet, and carbon/silicon share 4 electrons.',
      },
      {
        heading: '13.2 Common Valencies (Chapter 13 & Appendix B)',
        explanation:
          'Valency 1: H, Li, Na, K, Ag, F, Cl, Br, I, OH⁻, NO₃⁻. Valency 2: Mg, Ca, Zn, Ba, Cu, O, S, CO₃²⁻, SO₄²⁻. Valency 3: Al, Fe(III), N, P, PO₄³⁻. Valency 4: C, Si.',
      },
    ],
    definitions: [
      {
        term: 'Valency',
        definition: 'The combining capacity of an element—equal to the number of electrons an atom loses, gains, or shares to achieve a stable octet (or duplet).',
      },
      {
        term: 'Valence Electrons',
        definition: 'Outermost shell electrons participating in chemical bonding (Appendix C).',
      },
    ],
    equations: [
      {
        label: 'Valency from Valence Electrons (v)',
        expression: 'For v = 1–4: Valency = v  |  For v = 5–8: Valency = 8 − v',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Find the valency of Magnesium (Z = 12) and Oxygen (Z = 8) from their electronic configurations.',
      steps: [
        'Magnesium (Z = 12) has configuration 2, 8, 2 → 2 valence electrons → loses 2 e⁻ → Valency = 2.',
        'Oxygen (Z = 8) has configuration 2, 6 → 6 valence electrons → gains/shares 8 − 6 = 2 e⁻ → Valency = 2.',
      ],
      answer: 'Magnesium: 2; Oxygen: 2.',
    },
    applications: [
      'Valency tables allow rapid prediction of ionic and covalent compound formulas without memorizing every compound.',
    ],
    importantNotes: [
      'Some transition metals like Iron can show multiple valencies (e.g., Fe(II) and Fe(III)).',
    ],
    practiceQuestions: [
      {
        question: 'What are the valencies of Aluminium (Al), Carbon (C), and Chlorine (Cl)?',
        answer: 'Al = 3, C = 4, Cl = 1.',
      },
      {
        question: 'Name two polyatomic ions with a valency of 2.',
        answer: 'Carbonate (CO₃²⁻) and Sulfate (SO₄²⁻).',
      },
    ],
    mcqs: [
      {
        question: 'What is the valency of Nitrogen (Z = 7, configuration 2, 5)?',
        options: ['(A) 1', '(B) 2', '(C) 3', '(D) 5'],
        answer: '(C) 3',
        explanation: 'Nitrogen has 5 valence electrons and needs 8 − 5 = 3 electrons to complete its octet.',
      },
      {
        question: 'Which group of species all have a valency of 1?',
        options: [
          '(A) Na, Mg, Al',
          '(B) H, Na, K, Cl, OH⁻',
          '(C) O, S, Ca, Zn',
          '(D) C, Si, N, P',
        ],
        answer: '(B) H, Na, K, Cl, OH⁻',
        explanation: 'H, Na, K, Cl, and OH⁻ each have a combining capacity (valency) of 1.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 13 & Appendix B).',
    sources: [{ title: pdfSource, reference: 'Page 4 & Page 8, Chapter 13 & Appendix B' }],
  },
  {
    id: 'foundation-ch14-writing-chemical-formulae',
    categoryId: 'chemistry-foundations',
    order: 17,
    title: 'Ch. 14: Writing Chemical Formulae',
    subtitle: 'Step-by-step Criss-Cross method for ionic & polyatomic compounds',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'The Criss-Cross method provides a systematic three-step procedure to write electrically neutral chemical formulas from cation and anion valencies.',
    learningObjectives: [
      'Write the cation on the left and anion on the right.',
      'Criss-cross valency numbers as subscripts and omit the number 1.',
      'Simplify divisible subscript ratios and use parentheses for polyatomic ions when needed.',
    ],
    sections: [
      {
        heading: '14.1 The Criss-Cross Method (3 Steps)',
        explanation:
          '1. Write the symbols of the cation (positive) on the left and anion (negative) on the right. 2. Write their valencies below each symbol. 3. Criss-cross the valency numbers as subscripts (omit the number 1; simplify ratios if divisible).',
      },
      {
        heading: '14.2 Handling Polyatomic Ions',
        explanation:
          'When a polyatomic ion (such as CO₃²⁻, SO₄²⁻, OH⁻, or NO₃⁻) needs a subscript greater than 1, enclose it in parentheses, e.g., Ca(OH)₂. When valencies are equal (such as 2 and 2 in CaCO₃), simplify the ratio to 1:1.',
      },
    ],
    definitions: [
      { term: 'Cation', definition: 'A positively charged ion, written on the left side of an ionic formula.' },
      { term: 'Anion', definition: 'A negatively charged ion, written on the right side of an ionic formula.' },
      { term: 'Criss-Cross Method', definition: 'Exchanging the numerical valencies of cation and anion to become subscripts in a neutral formula.' },
    ],
    equations: [
      { label: 'Magnesium Chloride', expression: 'Mg²⁺ + Cl⁻  →  MgCl₂' },
      { label: 'Aluminium Oxide', expression: 'Al³⁺ + O²⁻  →  Al₂O₃' },
      { label: 'Calcium Carbonate', expression: 'Ca²⁺ + CO₃²⁻  →  Ca₂(CO₃)₂  →  CaCO₃ (simplified 2:2 to 1:1)' },
    ],
    formulas: [],
    workedExample: {
      problem: 'Write the chemical formula of Aluminium Oxide using the Criss-Cross method.',
      steps: [
        'Write cation on left and anion on right: Al and O.',
        'Write valencies below: Al (3) and O (2).',
        'Criss-cross valencies as subscripts: Al gets 2, O gets 3 → Al₂O₃.',
      ],
      answer: 'Al₂O₃.',
    },
    applications: [
      'Used universally to write formulas of salts, minerals, fertilizers, and laboratory reagents.',
    ],
    importantNotes: [
      'Always omit the subscript 1 (write MgCl₂, not Mg₁Cl₂).',
      'Always simplify divisible subscript ratios in ionic formulas (Ca²⁺ and CO₃²⁻ → CaCO₃).',
    ],
    practiceQuestions: [
      {
        question: 'Write the formula of Magnesium Chloride using the Criss-Cross method.',
        answer: 'Mg²⁺ and Cl⁻ → criss-cross → MgCl₂.',
      },
      {
        question: 'Why is Calcium Carbonate written as CaCO₃ instead of Ca₂(CO₃)₂?',
        answer: 'Because the 2:2 valency ratio is divisible by 2 and must be simplified to 1:1.',
      },
    ],
    mcqs: [
      {
        question: 'What is the correct chemical formula for Aluminium Oxide formed from Al³⁺ and O²⁻?',
        options: ['(A) AlO', '(B) Al₃O₂', '(C) Al₂O₃', '(D) Al₂O'],
        answer: '(C) Al₂O₃',
        explanation: 'Criss-crossing the valencies 3 (Al) and 2 (O) gives Al₂O₃.',
      },
      {
        question: 'Which rule is applied when writing the formula of Calcium Carbonate from Ca²⁺ and CO₃²⁻?',
        options: [
          '(A) Keep subscript 2 on both ions',
          '(B) Simplify the 2:2 ratio to 1:1',
          '(C) Write the anion on the left',
          '(D) Multiply both subscripts by 2',
        ],
        answer: '(B) Simplify the 2:2 ratio to 1:1',
        explanation: 'Divisible valency ratios are simplified to the lowest whole-number ratio, yielding CaCO₃.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 14).',
    sources: [{ title: pdfSource, reference: 'Page 5, Chapter 14' }],
  },
  {
    id: 'foundation-ch15-oxidation-number-basics',
    categoryId: 'chemistry-foundations',
    order: 18,
    title: 'Ch. 15: Oxidation Number Basics',
    subtitle: 'Assignment rules & calculating oxidation states in compounds',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'Oxidation number (oxidation state) is the hypothetical charge an atom would carry if all bonds in a compound were purely ionic.',
    learningObjectives: [
      'Define oxidation number (oxidation state).',
      'Apply standard rules for free elements, Group 1/2 metals, hydrogen, and oxygen.',
      'Calculate an unknown oxidation number in a neutral compound.',
    ],
    sections: [
      {
        heading: '15.1 Core Oxidation Number Rules',
        explanation:
          'Free elements = 0; Group 1 metals = +1; Group 2 metals = +2; Hydrogen = +1 (except −1 in metal hydrides); Oxygen = −2 (except −1 in peroxides). The sum of oxidation numbers in a neutral compound equals 0.',
      },
      {
        heading: '15.2 Solving for an Unknown Oxidation State',
        explanation:
          'Set up an algebraic sum where each atom’s count is multiplied by its oxidation number and the total equals the overall charge (0 for neutral molecules).',
      },
    ],
    definitions: [
      {
        term: 'Oxidation Number (State)',
        definition: 'The hypothetical charge an atom would carry if all bonds were purely ionic.',
      },
    ],
    equations: [
      {
        label: 'Sulfur in H₂SO₄',
        expression: '2(+1) + x + 4(−2) = 0  ⇒  x − 6 = 0  ⇒  S = +6',
      },
    ],
    formulas: [{ name: 'Neutral Compound Sum Rule', expression: 'Σ (atom count × oxidation number) = 0' }],
    workedExample: {
      problem: 'Find the oxidation number of Sulfur (S) in sulfuric acid (H₂SO₄).',
      steps: [
        'H has oxidation number +1 and O has oxidation number −2.',
        'Let the oxidation number of S be x.',
        'Sum = 0: 2(+1) + x + 4(−2) = 0.',
        '2 + x − 8 = 0 ⇒ x − 6 = 0 ⇒ x = +6.',
      ],
      answer: 'Oxidation number of S in H₂SO₄ is +6.',
    },
    applications: [
      'Oxidation numbers identify which species is oxidized and which is reduced in redox reactions and batteries.',
    ],
    importantNotes: [
      'Hydrogen is +1 with non-metals but −1 in metal hydrides (e.g., NaH).',
      'Oxygen is −2 in most compounds but −1 in peroxides (e.g., H₂O₂).',
    ],
    practiceQuestions: [
      {
        question: 'What is the oxidation number of an element in its free, uncombined state (such as O₂ or Fe)?',
        answer: '0.',
      },
      {
        question: 'Find the oxidation number of Carbon in CO₂.',
        answer: 'x + 2(−2) = 0 ⇒ x = +4.',
      },
    ],
    mcqs: [
      {
        question: 'What is the oxidation number of Sulfur (S) in H₂SO₄?',
        options: ['(A) +2', '(B) +4', '(C) +6', '(D) −2'],
        answer: '(C) +6',
        explanation: '2(+1) + x + 4(−2) = 0 gives x = +6.',
      },
      {
        question: 'What is the oxidation number of Oxygen in peroxides such as H₂O₂?',
        options: ['(A) −2', '(B) −1', '(C) 0', '(D) +2'],
        answer: '(B) −1',
        explanation: 'Oxygen normally has an oxidation number of −2, except in peroxides where it is −1.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 15).',
    sources: [{ title: pdfSource, reference: 'Page 5, Chapter 15' }],
  },
  {
    id: 'foundation-ch16-intro-to-chemical-reactions',
    categoryId: 'chemistry-foundations',
    order: 19,
    title: 'Ch. 16: Introduction to Chemical Reactions',
    subtitle: 'Reactants, products & observable signs of a chemical reaction',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'A chemical reaction rearranges atoms to convert starting substances (reactants) into new substances (products), often accompanied by observable laboratory signs.',
    learningObjectives: [
      'Identify reactants and products in a chemical reaction.',
      'List the five common observable signs of a chemical reaction.',
      'Distinguish exothermic and endothermic temperature changes.',
    ],
    sections: [
      {
        heading: '16.1 Reactants and Products',
        explanation:
          'In a chemical reaction, chemical bonds break and new bonds form as atoms rearrange. Reactants are written on the left side and products are written on the right side.',
      },
      {
        heading: '16.2 Five Signs of a Chemical Reaction',
        explanation:
          'Common observable indicators include: (1) change in color, (2) evolution of gas (bubbles), (3) formation of a precipitate (insoluble solid), (4) change in temperature (exothermic or endothermic), and (5) change in odor.',
      },
    ],
    definitions: [
      { term: 'Reactants', definition: 'Starting substances on the left side of a chemical reaction.' },
      { term: 'Products', definition: 'New substances formed on the right side of a chemical reaction.' },
      { term: 'Precipitate', definition: 'An insoluble solid formed in a liquid reaction (Appendix C).' },
      { term: 'Exothermic / Endothermic', definition: 'Exothermic releases heat energy; endothermic absorbs heat energy (Appendix C).' },
    ],
    equations: [
      {
        label: 'General Reaction Representation',
        expression: 'Reactants (left side)  →  Products (right side)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'When aqueous AgNO₃ is mixed with aqueous NaCl, a white solid settles out. Identify the sign of reaction and name the solid type.',
      steps: [
        'Two clear solutions produce an insoluble white solid (AgCl↓).',
        'Formation of an insoluble solid in a liquid reaction is called precipitation.',
      ],
      answer: 'Formation of a precipitate (insoluble solid).',
    },
    applications: [
      'Precipitation tests detect dissolved ions in water quality labs.',
      'Exothermic reactions power hand warmers and combustion engines.',
    ],
    importantNotes: [
      'Atoms are rearranged—never created or destroyed—during a chemical reaction.',
    ],
    practiceQuestions: [
      {
        question: 'Name four observable signs that a chemical reaction has occurred.',
        answer: 'Change in color, evolution of gas (bubbles), formation of a precipitate, and change in temperature (or change in odor).',
      },
      {
        question: 'What is the difference between an exothermic and an endothermic reaction?',
        answer: 'An exothermic reaction releases heat energy, while an endothermic reaction absorbs heat energy.',
      },
    ],
    mcqs: [
      {
        question: 'What is an insoluble solid formed when two solutions react called?',
        options: ['(A) Solute', '(B) Catalyst', '(C) Precipitate', '(D) Solvent'],
        answer: '(C) Precipitate',
        explanation: 'A precipitate is an insoluble solid formed in a liquid reaction.',
      },
      {
        question: 'Which term describes a reaction that releases heat energy to its surroundings?',
        options: ['(A) Endothermic', '(B) Exothermic', '(C) Sublimation', '(D) Filtration'],
        answer: '(B) Exothermic',
        explanation: 'Exothermic processes release heat energy, raising the temperature of the surroundings.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 16 & Appendix C).',
    sources: [{ title: pdfSource, reference: 'Page 5 & Page 8, Chapter 16 & Appendix C' }],
  },
  {
    id: 'foundation-ch17-types-of-chemical-reactions',
    categoryId: 'chemistry-foundations',
    order: 20,
    title: 'Ch. 17: Types of Chemical Reactions',
    subtitle: 'Combination, decomposition, displacement, double displacement, neutralization & redox',
    level: 'Beginner',
    estimatedMinutes: 13,
    status: 'available',
    introduction:
      'Chemical reactions follow recognizable patterns. Classifying reactions into six core types helps predict products and understand reactivity.',
    learningObjectives: [
      'Recognize the general pattern for each of the six reaction types.',
      'Match balanced chemical equations to Combination, Decomposition, Displacement, Double Displacement, Neutralization, and Redox reactions.',
    ],
    sections: [
      {
        heading: '17.1 Combination, Decomposition & Displacement',
        explanation:
          'Combination (A + B → AB): two or more substances form one product (2 Mg + O₂ → 2 MgO). Decomposition (AB → A + B): one compound breaks into simpler substances (CaCO₃ → CaO + CO₂ with heat). Displacement (A + BC → AC + B): a more reactive element displaces another (Zn + CuSO₄ → ZnSO₄ + Cu).',
      },
      {
        heading: '17.2 Double Displacement, Neutralization & Redox',
        explanation:
          'Double Displacement (AB + CD → AD + CB): ions exchange partners (AgNO₃ + NaCl → AgCl↓ + NaNO₃). Neutralization (Acid + Base → Salt + Water): HCl + NaOH → NaCl + H₂O. Redox: simultaneous oxidation and reduction (CuO + H₂ → Cu + H₂O).',
      },
    ],
    definitions: [
      { term: 'Combination Reaction', definition: 'Reaction where two or more reactants combine to form a single product (A + B → AB).' },
      { term: 'Decomposition Reaction', definition: 'Reaction where a single compound breaks down into two or more simpler substances (AB → A + B).' },
      { term: 'Neutralization', definition: 'Reaction of an acid with a base to produce a salt and water.' },
      { term: 'Redox Reaction', definition: 'A reaction involving simultaneous oxidation and reduction.' },
    ],
    equations: [
      { label: 'Combination', expression: '2 Mg + O₂ → 2 MgO' },
      { label: 'Decomposition', expression: 'CaCO₃ → CaO + CO₂  (heat)' },
      { label: 'Displacement', expression: 'Zn + CuSO₄ → ZnSO₄ + Cu' },
      { label: 'Double Displacement', expression: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃' },
      { label: 'Neutralization', expression: 'HCl + NaOH → NaCl + H₂O' },
      { label: 'Redox', expression: 'CuO + H₂ → Cu + H₂O' },
    ],
    formulas: [],
    workedExample: {
      problem: 'Classify each reaction: (a) CaCO₃ → CaO + CO₂, (b) Zn + CuSO₄ → ZnSO₄ + Cu, (c) HCl + NaOH → NaCl + H₂O.',
      steps: [
        'One reactant (CaCO₃) breaks into two products → Decomposition.',
        'Zinc displaces copper from CuSO₄ → Displacement.',
        'Acid (HCl) reacts with base (NaOH) to form salt and water → Neutralization.',
      ],
      answer: '(a) Decomposition, (b) Displacement, (c) Neutralization.',
    },
    applications: [
      'Thermal decomposition of limestone (CaCO₃) produces quicklime (CaO) for cement.',
      'Neutralization is used in antacids and wastewater pH treatment.',
    ],
    importantNotes: [
      'Neutralization is a special case of double displacement between an acid and a base.',
      'In CuO + H₂ → Cu + H₂O, CuO is reduced to Cu while H₂ is oxidized to H₂O.',
    ],
    practiceQuestions: [
      {
        question: 'Write a balanced equation for a double displacement reaction that forms a precipitate.',
        answer: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃.',
      },
      {
        question: 'What is the general pattern of a displacement reaction?',
        answer: 'A + BC → AC + B.',
      },
    ],
    mcqs: [
      {
        question: 'Which reaction is an example of a decomposition reaction?',
        options: [
          '(A) 2 Mg + O₂ → 2 MgO',
          '(B) CaCO₃ → CaO + CO₂',
          '(C) Zn + CuSO₄ → ZnSO₄ + Cu',
          '(D) HCl + NaOH → NaCl + H₂O',
        ],
        answer: '(B) CaCO₃ → CaO + CO₂',
        explanation: 'A single compound (CaCO₃) breaks down into two simpler substances (CaO and CO₂).',
      },
      {
        question: 'In the reaction CuO + H₂ → Cu + H₂O, which type of reaction occurs?',
        options: ['(A) Combination', '(B) Decomposition', '(C) Redox', '(D) Precipitation'],
        answer: '(C) Redox',
        explanation: 'CuO loses oxygen (reduction) while H₂ gains oxygen (oxidation) simultaneously.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 17).',
    sources: [{ title: pdfSource, reference: 'Page 5, Chapter 17' }],
  },
  {
    id: 'foundation-ch18-chemical-equations',
    categoryId: 'chemistry-foundations',
    order: 21,
    title: 'Ch. 18: Chemical Equations',
    subtitle: 'Word equations, skeletal equations & physical state symbols',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'Chemical equations provide a concise symbolic way to represent chemical reactions, progressing from word equations to skeletal and balanced equations with state symbols.',
    learningObjectives: [
      'Convert a word equation into a skeletal chemical equation.',
      'Use physical state symbols: (s), (l), (g), and (aq).',
      'Explain why skeletal equations must be balanced.',
    ],
    sections: [
      {
        heading: '18.1 From Word Equation to Skeletal Equation',
        explanation:
          'A word equation names the substances (Magnesium + Oxygen → Magnesium Oxide). Replacing names with chemical formulas gives the skeletal equation (Mg + O₂ → MgO), which shows identities but not yet equal atom counts.',
      },
      {
        heading: '18.2 Physical State Symbols',
        explanation:
          'To make an equation informative, state symbols are added after each formula: (s) solid, (l) liquid, (g) gas, and (aq) aqueous (dissolved in water).',
      },
    ],
    definitions: [
      { term: 'Word Equation', definition: 'A reaction written using the full names of reactants and products.' },
      { term: 'Skeletal Equation', definition: 'An unbalanced chemical equation written using chemical formulas.' },
      { term: 'Aqueous (aq)', definition: 'A substance dissolved in water (Appendix C).' },
    ],
    equations: [
      { label: 'Word Equation', expression: 'Magnesium + Oxygen → Magnesium Oxide' },
      { label: 'Skeletal Equation', expression: 'Mg + O₂ → MgO' },
      { label: 'Complete Balanced Equation', expression: '2 Mg(s) + O₂(g) → 2 MgO(s)' },
    ],
    formulas: [],
    workedExample: {
      problem: 'Write the skeletal equation with state symbols for solid iron reacting with steam to form solid iron(II,III) oxide (Fe₃O₄) and hydrogen gas.',
      steps: [
        'Identify reactants: solid iron = Fe(s), steam = H₂O(g).',
        'Identify products: iron(II,III) oxide = Fe₃O₄(s), hydrogen gas = H₂(g).',
        'Combine into skeletal equation: Fe(s) + H₂O(g) → Fe₃O₄(s) + H₂(g).',
      ],
      answer: 'Fe(s) + H₂O(g) → Fe₃O₄(s) + H₂(g).',
    },
    applications: [
      'State symbols tell engineers and chemists whether gases evolve, solids precipitate, or solutions are used.',
    ],
    importantNotes: [
      'Steam is water in the gas phase, so it is written H₂O(g), whereas liquid water is H₂O(l).',
    ],
    practiceQuestions: [
      {
        question: 'What do the state symbols (s), (l), (g), and (aq) stand for?',
        answer: '(s) solid, (l) liquid, (g) gas, (aq) aqueous (dissolved in water).',
      },
      {
        question: 'What is a skeletal chemical equation?',
        answer: 'An unbalanced chemical equation written with chemical formulas.',
      },
    ],
    mcqs: [
      {
        question: 'Which state symbol indicates that a substance is dissolved in water?',
        options: ['(A) (l)', '(B) (s)', '(C) (aq)', '(D) (g)'],
        answer: '(C) (aq)',
        explanation: 'The symbol (aq) stands for aqueous, meaning dissolved in water.',
      },
      {
        question: 'Which equation is the skeletal equation for burning magnesium in oxygen?',
        options: [
          '(A) Magnesium + Oxygen → Magnesium Oxide',
          '(B) Mg + O₂ → MgO',
          '(C) 2 Mg(s) + O₂(g) → 2 MgO(s)',
          '(D) Mg + O → MgO',
        ],
        answer: '(B) Mg + O₂ → MgO',
        explanation: 'Mg + O₂ → MgO uses chemical formulas before balancing coefficients are added.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 18 & Appendix C).',
    sources: [{ title: pdfSource, reference: 'Page 5 & Page 8, Chapter 18 & Appendix C' }],
  },
  {
    id: 'foundation-ch19-balancing-equations',
    categoryId: 'chemistry-foundations',
    order: 22,
    title: 'Ch. 19: Balancing Chemical Equations',
    subtitle: 'Adjusting coefficients step-by-step without altering subscripts',
    level: 'Beginner',
    estimatedMinutes: 12,
    status: 'available',
    introduction:
      'Balancing a chemical equation ensures that the number of atoms of each element is identical on both the reactant and product sides, obeying conservation of mass.',
    learningObjectives: [
      'Balance chemical equations step-by-step by adjusting stoichiometric coefficients.',
      'Explain why subscripts inside chemical formulas must never be changed.',
      'Verify atom counts on both sides of a balanced equation.',
    ],
    sections: [
      {
        heading: '19.1 Step-by-Step Balancing Strategy',
        explanation:
          'Start with the compound containing the largest number of atoms or the least common element. Balance metals and non-metals before balancing hydrogen and oxygen, then add physical state symbols.',
        distinctionNote:
          'Common Mistake: NEVER change the subscripts inside a formula (e.g., changing H₂O to H₂O₂) when balancing—only adjust the coefficients in front of the formula.',
      },
    ],
    definitions: [
      {
        term: 'Balanced Chemical Equation',
        definition: 'An equation with equal numbers of atoms of each element on the reactant and product sides.',
      },
      {
        term: 'Stoichiometric Coefficient',
        definition: 'A whole number placed in front of a formula to balance the number of atoms.',
      },
    ],
    equations: [
      {
        label: 'Balanced Iron + Steam Equation',
        expression: '3 Fe(s) + 4 H₂O(g) → Fe₃O₄(s) + 4 H₂(g)',
        note: 'Both sides have 3 Fe, 8 H, and 4 O atoms.',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Balance the equation: Fe + H₂O → Fe₃O₄ + H₂.',
      steps: [
        'Balance Fe (3 on right): 3 Fe + H₂O → Fe₃O₄ + H₂.',
        'Balance O (4 on right): 3 Fe + 4 H₂O → Fe₃O₄ + H₂.',
        'Balance H (8 on left): 3 Fe(s) + 4 H₂O(g) → Fe₃O₄(s) + 4 H₂(g).',
        'Verify: 3 Fe, 8 H, 4 O on both sides → Balanced!',
      ],
      answer: '3 Fe(s) + 4 H₂O(g) → Fe₃O₄(s) + 4 H₂(g).',
    },
    applications: [
      'Balanced equations are required before calculating reactant masses or product yields in industrial chemistry.',
    ],
    importantNotes: [
      'Changing a subscript changes the chemical identity of the substance (H₂O is water; H₂O₂ is hydrogen peroxide).',
    ],
    practiceQuestions: [
      {
        question: 'Balance: Mg + O₂ → MgO.',
        answer: '2 Mg + O₂ → 2 MgO.',
      },
      {
        question: 'Why must you never change subscripts when balancing a chemical equation?',
        answer: 'Changing subscripts alters the chemical formula and turns it into a completely different substance.',
      },
    ],
    mcqs: [
      {
        question: 'What are the coefficients in the balanced equation: _ Fe + _ H₂O → _ Fe₃O₄ + _ H₂?',
        options: ['(A) 3, 4, 1, 4', '(B) 1, 4, 1, 2', '(C) 3, 2, 1, 2', '(D) 2, 4, 1, 4'],
        answer: '(A) 3, 4, 1, 4',
        explanation: '3 Fe(s) + 4 H₂O(g) → Fe₃O₄(s) + 4 H₂(g) balances 3 Fe, 8 H, and 4 O on both sides.',
      },
      {
        question: 'When balancing H₂ + O₂ → H₂O, why is writing H₂ + O₂ → H₂O₂ incorrect?',
        options: [
          '(A) It uses too few oxygen atoms',
          '(B) It changes the subscript and creates a different compound',
          '(C) It violates state symbols',
          '(D) It removes hydrogen atoms',
        ],
        answer: '(B) It changes the subscript and creates a different compound',
        explanation: 'Only coefficients in front of formulas may be changed; changing subscripts alters the substance itself.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapters 18–19).',
    sources: [{ title: pdfSource, reference: 'Pages 5–6, Chapters 18–19' }],
  },
  {
    id: 'foundation-ch20-laws-of-chemical-combination',
    categoryId: 'chemistry-foundations',
    order: 23,
    title: 'Ch. 20: Laws of Chemical Combination',
    subtitle: 'Conservation of Mass, Definite Proportions & Multiple Proportions',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'Three foundational quantitative laws govern how elements combine by mass to form compounds and undergo chemical reactions.',
    learningObjectives: [
      'State and apply the Law of Conservation of Mass (Lavoisier).',
      'State the Law of Definite Proportions (Proust) with the example of water.',
      'State the Law of Multiple Proportions (Dalton) using CO and CO₂.',
    ],
    sections: [
      {
        heading: '20.1 Conservation of Mass & Definite Proportions',
        explanation:
          'Law of Conservation of Mass (Lavoisier): Mass can neither be created nor destroyed in a chemical reaction (total reactant mass = total product mass). Law of Definite Proportions (Proust): A pure chemical compound always contains the same elements in the exact same fixed proportion by mass (e.g., water always contains 1 g H per 8 g O).',
      },
      {
        heading: '20.2 Law of Multiple Proportions (Dalton)',
        explanation:
          'When two elements form more than one compound (e.g., CO and CO₂), the masses of one element combining with a fixed mass of the other bear a small whole-number ratio (for 12 g C, oxygen masses are 16 g and 32 g, giving 16:32 = 1:2).',
      },
    ],
    definitions: [
      {
        term: 'Law of Conservation of Mass (Lavoisier)',
        definition: 'Mass can neither be created nor destroyed in a chemical reaction; total reactant mass equals total product mass.',
      },
      {
        term: 'Law of Definite Proportions (Proust)',
        definition: 'A pure chemical compound always contains the same elements in the exact same fixed proportion by mass.',
      },
      {
        term: 'Law of Multiple Proportions (Dalton)',
        definition: 'When two elements form more than one compound, the masses of one element combining with a fixed mass of the other bear a small whole-number ratio.',
      },
    ],
    equations: [
      { label: 'Conservation of Mass', expression: 'Total Mass of Reactants = Total Mass of Products' },
      { label: 'Multiple Proportions (CO vs. CO₂)', expression: 'Mass of O per 12 g C: 16 g : 32 g = 1 : 2' },
    ],
    formulas: [],
    workedExample: {
      problem: 'If 10.0 g of CaCO₃ decomposes upon heating to produce 5.6 g of CaO, how many grams of CO₂ gas are formed?',
      steps: [
        'Apply Law of Conservation of Mass: mass(CaCO₃) = mass(CaO) + mass(CO₂).',
        'mass(CO₂) = 10.0 g − 5.6 g = 4.4 g.',
      ],
      answer: '4.4 g of CO₂.',
    },
    applications: [
      'Conservation of mass underpins chemical engineering mass balances and stoichiometric yield checks.',
    ],
    importantNotes: [
      'In open vessels where gases escape, mass appears to decrease unless the escaping gas is captured and weighed.',
    ],
    practiceQuestions: [
      {
        question: 'In pure water, how many grams of oxygen combine with 2 g of hydrogen?',
        answer: '16 g of oxygen (since the fixed H:O mass ratio is 1:8).',
      },
      {
        question: 'Which two compounds illustrate Dalton’s Law of Multiple Proportions with a 1:2 oxygen mass ratio?',
        answer: 'Carbon monoxide (CO) and carbon dioxide (CO₂).',
      },
    ],
    mcqs: [
      {
        question: 'Who formulated the Law of Conservation of Mass?',
        options: ['(A) John Dalton', '(B) Joseph Proust', '(C) Antoine Lavoisier', '(D) Henry Moseley'],
        answer: '(C) Antoine Lavoisier',
        explanation: 'Lavoisier established that total mass of reactants equals total mass of products in a chemical reaction.',
      },
      {
        question: 'Pure water always contains hydrogen and oxygen in a 1:8 mass ratio. Which law does this illustrate?',
        options: [
          '(A) Law of Definite Proportions',
          '(B) Law of Multiple Proportions',
          '(C) Modern Periodic Law',
          '(D) Avogadro’s Law',
        ],
        answer: '(A) Law of Definite Proportions',
        explanation: 'Proust’s Law of Definite Proportions states that a pure compound always has the same fixed mass ratio of elements.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapter 20).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapter 20' }],
  },
  {
    id: 'foundation-ch21-intro-to-periodic-table',
    categoryId: 'chemistry-foundations',
    order: 24,
    title: 'Ch. 21: Introduction to the Periodic Table',
    subtitle: 'Modern Periodic Law (Moseley) & s, p, d, f block organization',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'The Modern Periodic Table organizes all known elements by increasing atomic number, revealing repeating patterns in electronic structure and chemical properties.',
    learningObjectives: [
      'State Moseley’s Modern Periodic Law.',
      'Identify the 7 horizontal periods, 18 vertical groups, and s, p, d, f blocks.',
      'Explain why atomic number (Z) rather than atomic mass is the organizing principle.',
    ],
    sections: [
      {
        heading: '21.1 Modern Periodic Law (Moseley)',
        explanation:
          'Henry Moseley showed that the properties of elements are periodic functions of their atomic numbers (Z), not their atomic masses.',
      },
      {
        heading: '21.2 Layout: Periods, Groups, and Blocks',
        explanation:
          'The modern periodic table consists of 7 horizontal periods and 18 vertical groups, divided into four blocks (s, p, d, and f) according to the subshell receiving the last electron.',
      },
    ],
    definitions: [
      {
        term: 'Modern Periodic Law',
        definition: 'The physical and chemical properties of elements are periodic functions of their atomic numbers (Moseley).',
      },
      {
        term: 'Periodic Table Blocks',
        definition: 'The s, p, d, and f divisions of the periodic table based on the subshell of the differentiating electron.',
      },
    ],
    equations: [
      {
        label: 'Modern Periodic Table Structure',
        expression: '7 Horizontal Periods  ×  18 Vertical Groups  |  4 Blocks: s, p, d, f',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Why did Moseley’s Modern Periodic Law resolve anomalies in earlier mass-based tables?',
      steps: [
        'Earlier tables ordered elements by atomic mass, which placed some elements in the wrong chemical family.',
        'Ordering by atomic number Z (proton count) directly reflects electron configuration and chemical behavior.',
      ],
      answer: 'Chemical properties depend on electron configuration, which is governed by atomic number Z.',
    },
    applications: [
      'The periodic table lets chemists predict properties of newly discovered or unstudied elements from their position.',
    ],
    importantNotes: [
      'There are 7 periods (rows) and 18 groups (columns) in the modern long-form periodic table.',
    ],
    practiceQuestions: [
      {
        question: 'How many horizontal periods and vertical groups are in the Modern Periodic Table?',
        answer: '7 horizontal periods and 18 vertical groups.',
      },
      {
        question: 'Name the four blocks of the Modern Periodic Table.',
        answer: 's, p, d, and f blocks.',
      },
    ],
    mcqs: [
      {
        question: 'According to Moseley’s Modern Periodic Law, properties of elements are periodic functions of their:',
        options: ['(A) Atomic mass', '(B) Neutron number', '(C) Atomic number', '(D) Density'],
        answer: '(C) Atomic number',
        explanation: 'Moseley established that element properties repeat periodically with atomic number (Z).',
      },
      {
        question: 'How many vertical groups are present in the Modern Periodic Table?',
        options: ['(A) 7', '(B) 8', '(C) 18', '(D) 32'],
        answer: '(C) 18',
        explanation: 'The modern periodic table has 18 vertical groups and 7 horizontal periods.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapters 21–24).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapters 21–24' }],
  },
  {
    id: 'foundation-ch22-groups-and-periods',
    categoryId: 'chemistry-foundations',
    order: 25,
    title: 'Ch. 22: Groups and Periods',
    subtitle: 'Vertical chemical families vs. horizontal electron-shell rows',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Understanding the difference between vertical groups and horizontal periods connects an element’s electronic configuration directly to its position in the periodic table.',
    learningObjectives: [
      'Relate period number to the number of occupied electron shells.',
      'Explain why elements in the same group have similar chemical properties and constant valency.',
    ],
    sections: [
      {
        heading: '22.1 Horizontal Periods',
        explanation:
          'Each of the 7 horizontal periods corresponds to a new principal electron shell being filled. Moving left to right across a period, electrons are added to the same outermost shell while nuclear charge increases.',
      },
      {
        heading: '22.2 Vertical Groups',
        explanation:
          'Elements in the same vertical group (1 to 18) share the same number of valence electrons, so they exhibit similar chemical properties and constant valency from top to bottom.',
      },
    ],
    definitions: [
      { term: 'Period', definition: 'A horizontal row (1–7) in the periodic table; corresponds to the number of occupied electron shells.' },
      { term: 'Group', definition: 'A vertical column (1–18) of elements sharing the same valence electron count and similar chemical behavior.' },
    ],
    equations: [
      {
        label: 'Configuration to Position',
        expression: 'Period = Number of occupied shells  |  Group (s/p) relates to valence e⁻',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Sodium (Na, 2, 8, 1) and Chlorine (Cl, 2, 8, 7) both have three occupied shells. Are they in the same period or the same group?',
      steps: [
        'Both Na and Cl have 3 occupied shells (K, L, M), so both belong to Period 3.',
        'Na has 1 valence electron (Group 1) while Cl has 7 valence electrons (Group 17), so they are in different groups.',
      ],
      answer: 'Same period (Period 3), different groups (Group 1 vs. Group 17).',
    },
    applications: [
      'Elements in Group 18 (noble gases: He, Ne, Ar) have full valence shells and are chemically inert, making them useful in lighting and welding.',
    ],
    importantNotes: [
      'Valency remains constant down a group because the number of valence electrons does not change.',
    ],
    practiceQuestions: [
      {
        question: 'Why do elements in the same group have similar chemical properties?',
        answer: 'Because they have the same number of valence electrons.',
      },
      {
        question: 'Which period does Calcium (configuration 2, 8, 8, 2) belong to?',
        answer: 'Period 4, because it has 4 occupied electron shells (K, L, M, N).',
      },
    ],
    mcqs: [
      {
        question: 'Moving from top to bottom down a vertical group, what happens to the valency of elements?',
        options: ['(A) Increases steadily', '(B) Decreases steadily', '(C) Remains constant', '(D) Becomes zero'],
        answer: '(C) Remains constant',
        explanation: 'Elements in the same group have the same number of valence electrons, so their valency remains constant.',
      },
      {
        question: 'What does the period number of an element indicate?',
        options: [
          '(A) Number of neutrons',
          '(B) Number of occupied electron shells',
          '(C) Atomic mass',
          '(D) Number of isotopes',
        ],
        answer: '(B) Number of occupied electron shells',
        explanation: 'Each horizontal period corresponds to the outermost occupied principal shell.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapters 21–24).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapters 21–24' }],
  },
  {
    id: 'foundation-ch23-metals-nonmetals-metalloids',
    categoryId: 'chemistry-foundations',
    order: 26,
    title: 'Ch. 23: Metals, Non-metals, and Metalloids',
    subtitle: 'Periodic distribution & metallic character transitions',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Elements in the periodic table are broadly classified into metals, non-metals, and metalloids, with metallic character changing predictably across periods and down groups.',
    learningObjectives: [
      'Locate metals, non-metals, and metalloids on the periodic table.',
      'Explain how metallic character changes from left to right and top to bottom.',
      'Contrast electron-losing metals with electron-gaining/sharing non-metals.',
    ],
    sections: [
      {
        heading: '23.1 Metals, Non-metals, and Metalloids',
        explanation:
          'Metals occupy the left and center of the periodic table and tend to lose valence electrons to form positive ions (cations). Non-metals occupy the upper right and tend to gain or share electrons to form negative ions (anions) or covalent bonds. Metalloids lie along the boundary between metals and non-metals and show intermediate properties.',
      },
      {
        heading: '23.2 Metallic Character Trend',
        explanation:
          'Across a period (Left → Right), metallic character decreases (transitioning from Metal → Non-metal) as electronegativity rises and atoms hold electrons more tightly. Down a group (Top → Bottom), metallic character increases as atomic size increases and outer electrons are lost more easily.',
      },
    ],
    definitions: [
      { term: 'Metals', definition: 'Elements on the left/center of the periodic table that tend to lose electrons to form cations.' },
      { term: 'Non-metals', definition: 'Elements on the upper right of the periodic table that tend to gain or share electrons.' },
      { term: 'Metalloids', definition: 'Borderline elements exhibiting properties intermediate between metals and non-metals.' },
    ],
    equations: [
      {
        label: 'Metallic Character Trend',
        expression: 'Left → Right (Period): Decreases (Metal → Non-metal)  |  Top → Bottom (Group): Increases',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'In Period 3, arrange Sodium (Na), Silicon (Si), and Chlorine (Cl) from most metallic to most non-metallic.',
      steps: [
        'Na (Group 1) is on the far left → most metallic.',
        'Si (Group 14) is in the middle → metalloid.',
        'Cl (Group 17) is on the right → non-metal.',
      ],
      answer: 'Na > Si > Cl (metallic character decreases from left to right).',
    },
    applications: [
      'Metals conduct electricity in wiring, non-metals serve as insulators, and metalloids like silicon power semiconductor chips.',
    ],
    importantNotes: [
      'Metallic character moves opposite to electronegativity across both periods and groups.',
    ],
    practiceQuestions: [
      {
        question: 'How does metallic character change as you move from left to right across a period?',
        answer: 'It decreases (shifting from metal to non-metal).',
      },
      {
        question: 'How does metallic character change as you move down a group?',
        answer: 'It increases.',
      },
    ],
    mcqs: [
      {
        question: 'Across a period from left to right, metallic character:',
        options: [
          '(A) Increases',
          '(B) Decreases (Metal → Non-metal)',
          '(C) Remains constant',
          '(D) First decreases then increases',
        ],
        answer: '(B) Decreases (Metal → Non-metal)',
        explanation: 'Moving left to right across a period, atoms attract electrons more strongly and metallic character decreases.',
      },
      {
        question: 'Where do metalloids sit in the periodic table?',
        options: [
          '(A) Only in Group 1',
          '(B) Only in Group 18',
          '(C) Along the boundary between metals and non-metals',
          '(D) At the bottom of the f-block only',
        ],
        answer: '(C) Along the boundary between metals and non-metals',
        explanation: 'Metalloids form the diagonal boundary separating metals on the left from non-metals on the right.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapters 21–24).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapters 21–24' }],
  },
  {
    id: 'foundation-ch24-basic-periodic-trends',
    categoryId: 'chemistry-foundations',
    order: 27,
    title: 'Ch. 24: Basic Periodic Trends',
    subtitle: 'Atomic size, metallic character, electronegativity & valency trends',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'Four core periodic properties—atomic size, metallic character, electronegativity, and valency—vary systematically across periods and down groups.',
    learningObjectives: [
      'Predict trends in atomic size, metallic character, and electronegativity across a period and down a group.',
      'Describe how valency varies across a period (1 → 4 → 0) and remains constant down a group.',
    ],
    sections: [
      {
        heading: '24.1 Period Trends (Left → Right)',
        explanation:
          'Moving left to right across a period: Atomic Size decreases; Metallic Character decreases (Metal → Non-metal); Electronegativity increases; Valency increases 1 → 4, then decreases 3 → 0.',
      },
      {
        heading: '24.2 Group Trends (Top → Bottom)',
        explanation:
          'Moving top to bottom down a group: Atomic Size increases (more shells); Metallic Character increases; Electronegativity decreases; Valency remains constant.',
      },
    ],
    definitions: [
      { term: 'Atomic Size', definition: 'Distance from the center of the nucleus to the outermost electron shell.' },
      { term: 'Electronegativity', definition: 'Tendency of an atom in a chemical bond to attract shared electrons.' },
    ],
    equations: [
      { label: 'Atomic Size', expression: 'Period (L→R): Decreases  |  Group (T→B): Increases' },
      { label: 'Electronegativity', expression: 'Period (L→R): Increases  |  Group (T→B): Decreases' },
      { label: 'Valency', expression: 'Period (L→R): 1 → 4, then 3 → 0  |  Group (T→B): Remains constant' },
    ],
    formulas: [],
    workedExample: {
      problem: 'Compare the atomic size and electronegativity of Lithium (Li, Period 2, Group 1) and Fluorine (F, Period 2, Group 17).',
      steps: [
        'Both Li and F are in Period 2, with F to the right of Li.',
        'Across a period (L → R), atomic size decreases → F is smaller than Li.',
        'Across a period (L → R), electronegativity increases → F is much more electronegative than Li.',
      ],
      answer: 'F has a smaller atomic size and higher electronegativity than Li.',
    },
    applications: [
      'Periodic trends explain why Group 1 metals get more reactive down the group while Group 17 halogens get less reactive down the group.',
    ],
    importantNotes: [
      'Across a period, valency rises from 1 to 4 (Groups 1, 2, 13, 14) and then falls 3, 2, 1, 0 (Groups 15, 16, 17, 18).',
    ],
    practiceQuestions: [
      {
        question: 'How does atomic size change down a group from top to bottom?',
        answer: 'It increases because new electron shells are added.',
      },
      {
        question: 'Describe the pattern of valency from left to right across a period.',
        answer: 'It increases from 1 to 4, then decreases from 3 to 0.',
      },
    ],
    mcqs: [
      {
        question: 'Which property decreases from left to right across a period?',
        options: [
          '(A) Electronegativity',
          '(B) Atomic size',
          '(C) Nuclear charge',
          '(D) Non-metallic character',
        ],
        answer: '(B) Atomic size',
        explanation: 'Increased nuclear charge pulls the same shell of electrons closer, so atomic size decreases left to right.',
      },
      {
        question: 'Moving top to bottom down a group, electronegativity:',
        options: ['(A) Increases', '(B) Decreases', '(C) Remains constant', '(D) Doubles'],
        answer: '(B) Decreases',
        explanation: 'As atomic size increases down a group, the nucleus attracts bonding electrons less strongly, so electronegativity decreases.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 2, Chapters 21–24).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapters 21–24' }],
  },
  // UNIT 3: BONDING, STATES, MOLE CONCEPT, ACIDS & LAB SAFETY (CHAPTERS 25–36)
  {
    id: 'foundation-ch25-why-atoms-form-bonds',
    categoryId: 'chemistry-foundations',
    order: 28,
    title: 'Ch. 25: Why Atoms Form Bonds',
    subtitle: 'Octet & duplet rules and achieving noble-gas stability',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'Most atoms are unstable with incomplete valence shells. They form chemical bonds to achieve a stable noble-gas electron configuration.',
    learningObjectives: [
      'State the Octet Rule and the Duplet Rule.',
      'Explain why noble gases are chemically unreactive.',
      'Identify the two main ways atoms achieve stability (electron transfer vs. electron sharing).',
    ],
    sections: [
      {
        heading: '25.1 The Octet and Duplet Rules',
        explanation:
          'Atoms form chemical bonds to achieve a stable noble-gas configuration of 8 valence electrons (Octet Rule) or 2 valence electrons in the K-shell for Hydrogen and Helium (Duplet Rule).',
      },
      {
        heading: '25.2 Paths to Stability',
        explanation:
          'Atoms reach a filled valence shell either by complete transfer of electrons from a metal to a non-metal (ionic bonding) or by mutual sharing of electron pairs between non-metals (covalent bonding).',
      },
    ],
    definitions: [
      {
        term: 'Octet Rule',
        definition: 'Tendency of atoms to attain a stable valence shell of 8 electrons like noble gases.',
      },
      {
        term: 'Duplet Rule',
        definition: 'Tendency of light atoms (H, He, Li) to attain 2 electrons in the K-shell.',
      },
      {
        term: 'Valence Electrons',
        definition: 'Outermost shell electrons participating in chemical bonding.',
      },
    ],
    equations: [
      {
        label: 'Noble-Gas Stability Targets',
        expression: 'He: 2 (duplet)  |  Ne: 2, 8 (octet)  |  Ar: 2, 8, 8 (octet)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Explain how Hydrogen (Z = 1) and Oxygen (Z = 8) achieve noble-gas configurations when forming H₂O.',
      steps: [
        'Each H atom has 1 electron and needs 1 more to complete a duplet (2 e⁻, like He).',
        'Oxygen has configuration 2, 6 (6 valence electrons) and needs 2 more to complete an octet (8 e⁻, like Ne).',
        'Oxygen shares one electron pair with each of two H atoms, giving O an octet and each H a duplet.',
      ],
      answer: 'Each H attains a stable duplet (2 e⁻) and O attains a stable octet (8 e⁻) by sharing electron pairs.',
    },
    applications: [
      'The octet and duplet rules explain why noble gases (He, Ne, Ar) exist as monoatomic gases while H, O, and Cl form molecules or compounds.',
    ],
    importantNotes: [
      'Only outermost (valence) electrons participate in ordinary chemical bonding.',
    ],
    practiceQuestions: [
      {
        question: 'Which two elements follow the duplet rule rather than the octet rule?',
        answer: 'Hydrogen (H) and Helium (He).',
      },
      {
        question: 'How many valence electrons represent a stable octet?',
        answer: '8 valence electrons.',
      },
    ],
    mcqs: [
      {
        question: 'Why do atoms form chemical bonds?',
        options: [
          '(A) To increase their mass number',
          '(B) To achieve a stable noble-gas electron configuration (octet or duplet)',
          '(C) To gain extra protons',
          '(D) To become radioactive',
        ],
        answer: '(B) To achieve a stable noble-gas electron configuration (octet or duplet)',
        explanation: 'Atoms bond by transferring or sharing valence electrons to reach a stable 8-electron octet (or 2-electron duplet for H/He).',
      },
      {
        question: 'Which shell electrons participate in chemical bonding?',
        options: [
          '(A) Innermost K-shell electrons only',
          '(B) Outermost (valence) shell electrons',
          '(C) Nuclear protons',
          '(D) Neutrons',
        ],
        answer: '(B) Outermost (valence) shell electrons',
        explanation: 'Valence electrons in the outermost shell are involved in forming chemical bonds.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 25–27 & Appendix C).',
    sources: [{ title: pdfSource, reference: 'Page 6 & Page 8, Chapters 25–27 & Appendix C' }],
  },
  {
    id: 'foundation-ch26-ionic-bond',
    categoryId: 'chemistry-foundations',
    order: 29,
    title: 'Ch. 26: Ionic Bond',
    subtitle: 'Electron transfer from metal to non-metal & ionic properties',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'An ionic (electrovalent) bond forms through the complete transfer of one or more electrons from a metal atom to a non-metal atom, creating oppositely charged ions held by electrostatic attraction.',
    learningObjectives: [
      'Describe electron transfer in the formation of NaCl.',
      'List the characteristic physical properties of ionic compounds.',
      'Explain why ionic solids conduct electricity when molten or aqueous, but not as dry solids.',
    ],
    sections: [
      {
        heading: '26.1 Formation of Ionic Bonds (Electrovalent)',
        explanation:
          'A metal atom loses valence electrons to become a positively charged cation (e.g., Na → Na⁺ + e⁻), and a non-metal atom gains those electrons to become a negatively charged anion (e.g., Cl + e⁻ → Cl⁻). Opposite charges attract strongly to form an ionic crystal lattice (NaCl).',
      },
      {
        heading: '26.2 Properties of Ionic Compounds',
        explanation:
          'Ionic compounds are crystalline solids with high melting points due to strong electrostatic forces. They conduct electricity when molten or dissolved in water (aqueous), because ions are free to move.',
      },
    ],
    definitions: [
      {
        term: 'Ionic (Electrovalent) Bond',
        definition: 'A chemical bond formed by the complete transfer of electrons from a metal to a non-metal, creating oppositely charged ions.',
      },
    ],
    equations: [
      { label: 'Sodium Ionization', expression: 'Na → Na⁺ + e⁻' },
      { label: 'Chloride Formation', expression: 'Cl + e⁻ → Cl⁻' },
      { label: 'Overall NaCl Formation', expression: 'Na⁺ + Cl⁻ → NaCl' },
    ],
    formulas: [],
    workedExample: {
      problem: 'Show how Magnesium (Z = 12) and Chlorine (Z = 17) form an ionic compound.',
      steps: [
        'Mg (2, 8, 2) loses 2 valence electrons: Mg → Mg²⁺ + 2 e⁻.',
        'Each Cl (2, 8, 7) gains 1 electron: 2 Cl + 2 e⁻ → 2 Cl⁻.',
        'Electrostatic attraction combines 1 Mg²⁺ and 2 Cl⁻ to form MgCl₂.',
      ],
      answer: 'MgCl₂ (ionic crystal formed by complete transfer of 2 electrons from Mg to two Cl atoms).',
    },
    applications: [
      'Table salt (NaCl), fluorides in toothpaste, and electrolytes in sports drinks and batteries are ionic compounds.',
    ],
    importantNotes: [
      'Ionic compounds are generally hard, brittle crystalline solids with high melting and boiling points.',
    ],
    practiceQuestions: [
      {
        question: 'Under what conditions do ionic compounds conduct electricity?',
        answer: 'When molten (melted) or dissolved in water (aqueous solution), where ions are free to move.',
      },
      {
        question: 'How does a sodium atom become a sodium ion (Na⁺)?',
        answer: 'By losing one valence electron: Na → Na⁺ + e⁻.',
      },
    ],
    mcqs: [
      {
        question: 'An ionic bond is formed by:',
        options: [
          '(A) Mutual sharing of electrons between two non-metals',
          '(B) Complete transfer of electrons from a metal to a non-metal',
          '(C) Sharing of protons between nuclei',
          '(D) Transfer of neutrons',
        ],
        answer: '(B) Complete transfer of electrons from a metal to a non-metal',
        explanation: 'Metals transfer electrons to non-metals, forming cations and anions held together by electrostatic attraction.',
      },
      {
        question: 'Which set of properties is typical of ionic compounds like NaCl?',
        options: [
          '(A) Low melting point, poor conductor in water',
          '(B) High melting point, crystalline solid, conducts electricity when molten or aqueous',
          '(C) Gas at room temperature, non-conductive',
          '(D) Soft wax, insoluble in water',
        ],
        answer: '(B) High melting point, crystalline solid, conducts electricity when molten or aqueous',
        explanation: 'Strong ionic lattices yield high melting points and free-moving ions in molten or aqueous states.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 25–27).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapters 25–27' }],
  },
  {
    id: 'foundation-ch27-covalent-bond',
    categoryId: 'chemistry-foundations',
    order: 30,
    title: 'Ch. 27: Covalent Bond',
    subtitle: 'Mutual sharing of electron pairs: single, double & triple bonds',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'When non-metal atoms combine, they share electron pairs mutually rather than transferring electrons, forming covalent molecules with single, double, or triple bonds.',
    learningObjectives: [
      'Define covalent bonding as mutual sharing of electron pairs between non-metals.',
      'Distinguish single, double, and triple covalent bonds with examples.',
      'Summarize the typical melting points and electrical conductivity of covalent compounds.',
    ],
    sections: [
      {
        heading: '27.1 Single, Double, and Triple Covalent Bonds',
        explanation:
          'A single covalent bond shares one pair of electrons (e.g., H−H, CH₄). A double bond shares two pairs of electrons (e.g., O=O). A triple bond shares three pairs of electrons (e.g., N≡N).',
      },
      {
        heading: '27.2 Properties of Covalent Compounds',
        explanation:
          'Molecular covalent compounds typically have low-to-moderate melting points (due to weaker intermolecular forces between molecules) and are generally poor electrical conductors because they lack free-moving ions.',
      },
    ],
    definitions: [
      {
        term: 'Covalent Bond',
        definition: 'A chemical bond formed by mutual sharing of one or more electron pairs between non-metal atoms.',
      },
    ],
    equations: [
      { label: 'Single Bond (1 shared pair)', expression: 'H−H  |  CH₄' },
      { label: 'Double Bond (2 shared pairs)', expression: 'O=O' },
      { label: 'Triple Bond (3 shared pairs)', expression: 'N≡N' },
    ],
    formulas: [],
    diagram: {
      title: 'Covalent Molecular Framework',
      caption: 'Shared electron pairs form directional covalent bonds between non-metal atoms.',
      kind: 'molecule',
    },
    workedExample: {
      problem: 'Explain why N₂ has a triple bond (N≡N) while O₂ has a double bond (O=O).',
      steps: [
        'Nitrogen (2, 5) has 5 valence electrons and needs 3 more to reach an octet → shares 3 pairs → triple bond (N≡N).',
        'Oxygen (2, 6) has 6 valence electrons and needs 2 more to reach an octet → shares 2 pairs → double bond (O=O).',
      ],
      answer: 'N₂ shares 3 electron pairs (triple bond) and O₂ shares 2 electron pairs (double bond).',
    },
    applications: [
      'Water (H₂O), methane (CH₄), plastics, and organic biomolecules are held together by covalent bonds.',
    ],
    importantNotes: [
      'Unlike ionic solids, molecular covalent substances generally do not conduct electricity in liquid or dissolved states.',
    ],
    practiceQuestions: [
      {
        question: 'Give one example each of a single, double, and triple covalent bond.',
        answer: 'Single: H−H (or CH₄); Double: O=O; Triple: N≡N.',
      },
      {
        question: 'Why are covalent compounds generally poor conductors of electricity?',
        answer: 'They consist of neutral molecules without free-moving ions.',
      },
    ],
    mcqs: [
      {
        question: 'Which molecule contains a triple covalent bond?',
        options: ['(A) H₂', '(B) CH₄', '(C) O₂', '(D) N₂'],
        answer: '(D) N₂',
        explanation: 'Two nitrogen atoms share three pairs of electrons (N≡N) to each complete an octet.',
      },
      {
        question: 'Covalent bonds typically form between:',
        options: [
          '(A) A reactive metal and a noble gas',
          '(B) Two non-metal atoms',
          '(C) Two alkali metals',
          '(D) Protons and neutrons',
        ],
        answer: '(B) Two non-metal atoms',
        explanation: 'Non-metals have similar tendencies to attract electrons, so they mutually share electron pairs.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 25–27).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapters 25–27' }],
  },
  {
    id: 'foundation-ch28-states-of-matter',
    categoryId: 'chemistry-foundations',
    order: 31,
    title: 'Ch. 28: States of Matter',
    subtitle: 'Solids, liquids, gases & phase transitions including sublimation',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Matter commonly exists in three physical states—solid, liquid, and gas—determined by particle packing and motion, and can interconvert through phase changes.',
    learningObjectives: [
      'Compare solids, liquids, and gases by shape, volume, compressibility, and particle motion.',
      'Name the five key state changes: melting, freezing, evaporation, condensation, and sublimation.',
    ],
    sections: [
      {
        heading: '28.1 Solids, Liquids, and Gases',
        explanation:
          'Solid: fixed shape and volume; tightly packed particles vibrating in place. Liquid: fixed volume, takes container shape; particles slide past each other. Gas: no fixed shape or volume; compressible, with particles moving freely.',
      },
      {
        heading: '28.2 Changes of State',
        explanation:
          'Melting (solid → liquid), Freezing (liquid → solid), Evaporation (liquid → gas), Condensation (gas → liquid), and Sublimation (solid → gas directly without passing through the liquid state, e.g., camphor and dry ice).',
      },
    ],
    definitions: [
      { term: 'Sublimation', definition: 'Direct transition of a solid to a gas without becoming a liquid (e.g., camphor, dry ice).' },
      { term: 'Condensation', definition: 'Transition of a gas into a liquid upon cooling or compression.' },
      { term: 'Evaporation', definition: 'Transition of a liquid into a gas.' },
    ],
    equations: [
      {
        label: 'Phase Transitions',
        expression: 'Solid ⇌ (Melting / Freezing) ⇌ Liquid ⇌ (Evaporation / Condensation) ⇌ Gas  |  Solid → Gas (Sublimation)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Why can a gas be compressed easily into a cylinder while a solid or liquid cannot?',
      steps: [
        'In solids and liquids, particles are closely packed with very little empty space between them.',
        'In gases, particles are far apart with large empty spaces and move freely, allowing them to be pushed closer together.',
      ],
      answer: 'Gases have large intermolecular spaces between freely moving particles, making them highly compressible.',
    },
    applications: [
      'Dry ice (solid CO₂) sublimes to keep shipped food cold without leaving liquid water.',
      'Compressed gases such as LPG and oxygen cylinders rely on gas compressibility.',
    ],
    importantNotes: [
      'State changes are physical changes—the chemical identity of the substance remains unchanged.',
    ],
    practiceQuestions: [
      {
        question: 'Give two examples of substances that undergo sublimation.',
        answer: 'Camphor and dry ice (solid CO₂).',
      },
      {
        question: 'How do particles move in a solid compared to a liquid?',
        answer: 'In a solid, tightly packed particles vibrate in fixed positions; in a liquid, particles slide past each other.',
      },
    ],
    mcqs: [
      {
        question: 'What is the direct conversion of a solid into a gas without passing through the liquid state called?',
        options: ['(A) Condensation', '(B) Evaporation', '(C) Sublimation', '(D) Freezing'],
        answer: '(C) Sublimation',
        explanation: 'Sublimation is the direct solid-to-gas transition seen in camphor and dry ice.',
      },
      {
        question: 'Which state of matter has a fixed volume but takes the shape of its container?',
        options: ['(A) Solid', '(B) Liquid', '(C) Gas', '(D) Plasma'],
        answer: '(B) Liquid',
        explanation: 'Liquids have a definite volume while their particles slide past one another to adopt the container shape.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapter 28).',
    sources: [{ title: pdfSource, reference: 'Page 6, Chapter 28' }],
  },
  {
    id: 'foundation-ch29-mole-concept-introduction',
    categoryId: 'chemistry-foundations',
    order: 32,
    title: 'Ch. 29: Mole Concept Introduction',
    subtitle: 'Avogadro’s constant (6.022 × 10²³) & particle-to-mole conversions',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'The mole is the chemist’s counting unit, linking the microscopic world of atoms and molecules to laboratory-scale quantities using Avogadro’s constant.',
    learningObjectives: [
      'Define the mole and state Avogadro’s constant (Nₐ = 6.022 × 10²³).',
      'Convert between number of moles (n) and number of particles (N) using n = N / Nₐ.',
    ],
    sections: [
      {
        heading: '29.1 The Mole and Avogadro’s Constant',
        explanation:
          'A mole is the amount of substance containing 6.022 × 10²³ particles (atoms, molecules, or ions). This number is called Avogadro’s constant (Nₐ).',
      },
      {
        heading: '29.2 Converting Between Moles and Particles',
        explanation:
          'To find moles from particle count, divide by Avogadro’s constant: n = N / Nₐ. Conversely, to find the number of particles from moles, multiply: N = n × Nₐ.',
      },
    ],
    definitions: [
      {
        term: 'Mole (mol)',
        definition: 'Amount of substance containing 6.022 × 10²³ particles (Avogadro’s constant, Nₐ).',
      },
      {
        term: 'Avogadro’s Constant (Nₐ)',
        definition: 'The number of elementary particles in one mole: 6.022 × 10²³ mol⁻¹.',
      },
    ],
    equations: [{ label: 'Mole–Particle Relation', expression: 'n = N / Nₐ   |   N = n × Nₐ' }],
    formulas: [{ formulaId: 'avogadro-particles', name: 'Avogadro Particle Relation', expression: 'n = N / Nₐ' }],
    workedExample: {
      problem: 'How many molecules are present in 0.5 mol of H₂SO₄?',
      steps: [
        'Use N = n × Nₐ.',
        'Substitute n = 0.5 mol and Nₐ = 6.022 × 10²³ mol⁻¹.',
        'N = 0.5 × 6.022 × 10²³ = 3.011 × 10²³ molecules.',
      ],
      answer: '3.011 × 10²³ molecules of H₂SO₄.',
    },
    applications: [
      'Counting atoms in moles lets chemists mix reactants in exact particle ratios.',
    ],
    importantNotes: [
      'One mole of any substance—whether He atoms, H₂O molecules, or Na⁺ ions—contains 6.022 × 10²³ entities.',
    ],
    practiceQuestions: [
      {
        question: 'What is the numerical value of Avogadro’s constant (Nₐ)?',
        answer: '6.022 × 10²³ mol⁻¹.',
      },
      {
        question: 'How many moles correspond to 1.2044 × 10²⁴ atoms of carbon?',
        answer: 'n = (1.2044 × 10²⁴) / (6.022 × 10²³) = 2.0 mol.',
      },
    ],
    mcqs: [
      {
        question: 'How many particles are contained in 1 mole of any substance?',
        options: ['(A) 6.022 × 10²²', '(B) 6.022 × 10²³', '(C) 3.011 × 10²³', '(D) 1.673 × 10²⁷'],
        answer: '(B) 6.022 × 10²³',
        explanation: 'Avogadro’s constant Nₐ is 6.022 × 10²³ particles per mole.',
      },
      {
        question: 'Which formula correctly relates number of moles (n) to number of particles (N)?',
        options: ['(A) n = N × Nₐ', '(B) n = N / Nₐ', '(C) n = Nₐ / N', '(D) n = N + Nₐ'],
        answer: '(B) n = N / Nₐ',
        explanation: 'Dividing the particle count N by Avogadro’s constant Nₐ gives the number of moles n.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 29–30 & Appendix A).',
    sources: [{ title: pdfSource, reference: 'Pages 6–8, Chapters 29–30 & Appendix A' }],
  },
  {
    id: 'foundation-ch30-atomic-and-molecular-mass',
    categoryId: 'chemistry-foundations',
    order: 33,
    title: 'Ch. 30: Atomic & Molecular Mass',
    subtitle: 'Calculating molecular mass, molar mass (g/mol) & n = m / M',
    level: 'Beginner',
    estimatedMinutes: 12,
    status: 'available',
    introduction:
      'Molecular mass sums the atomic masses of all atoms in a molecule, while molar mass (M) gives the mass of one mole in grams per mole (g/mol).',
    learningObjectives: [
      'Calculate molecular mass from atomic masses in unified atomic mass units (u).',
      'Relate molecular mass (u) to molar mass (g/mol).',
      'Use n = m / M to convert between mass in grams and moles.',
    ],
    sections: [
      {
        heading: '30.1 Molecular Mass and Molar Mass',
        explanation:
          'Molecular mass is the sum of atomic masses of all atoms in a molecule (in u). Molar Mass (M) is the mass of 1 mole of a substance in grams per mole (g/mol), which is numerically equal to the atomic or molecular mass.',
      },
      {
        heading: '30.2 Mass-to-Mole Conversion',
        explanation:
          'Using n = m / M, where m is the given mass in grams and M is the molar mass in g/mol, we can calculate the number of moles in any weighed sample.',
      },
    ],
    definitions: [
      {
        term: 'Molar Mass (M)',
        definition: 'Mass of 1 mole of a substance in grams per mole (g/mol).',
      },
    ],
    equations: [{ label: 'Moles from Mass', expression: 'n = m / M' }],
    formulas: [{ formulaId: 'molar-mass-moles', name: 'Amount of Substance', expression: 'n = m / M' }],
    workedExample: {
      problem: 'Calculate the molecular mass of H₂SO₄ (H = 1, S = 32, O = 16) and find how many moles are in 49 g of H₂SO₄.',
      steps: [
        'Molecular mass of H₂SO₄ = 2(1) + 32 + 4(16) = 2 + 32 + 64 = 98 u (M = 98 g/mol).',
        'Use n = m / M with m = 49 g and M = 98 g/mol.',
        'n = 49 / 98 = 0.5 mol.',
      ],
      answer: 'Molecular mass = 98 u; Moles in 49 g = 0.5 mol.',
    },
    applications: [
      'Laboratory balances measure grams, so n = m / M is used in virtually every quantitative preparation.',
    ],
    importantNotes: [
      'Always sum atomic masses multiplied by each element’s subscript in the formula.',
    ],
    practiceQuestions: [
      {
        question: 'Calculate the molecular mass of H₂O (H = 1, O = 16).',
        answer: '2(1) + 16 = 18 u (molar mass 18 g/mol).',
      },
      {
        question: 'How many moles are present in 44 g of CO₂ (C = 12, O = 16)?',
        answer: 'M(CO₂) = 12 + 2(16) = 44 g/mol; n = 44 / 44 = 1.0 mol.',
      },
    ],
    mcqs: [
      {
        question: 'What is the molecular mass of H₂SO₄ (H = 1, S = 32, O = 16)?',
        options: ['(A) 49 u', '(B) 64 u', '(C) 98 u', '(D) 100 u'],
        answer: '(C) 98 u',
        explanation: '2(1) + 32 + 4(16) = 2 + 32 + 64 = 98 u.',
      },
      {
        question: 'How many moles are in 49 g of H₂SO₄ (M = 98 g/mol)?',
        options: ['(A) 0.25 mol', '(B) 0.5 mol', '(C) 1.0 mol', '(D) 2.0 mol'],
        answer: '(B) 0.5 mol',
        explanation: 'n = m / M = 49 / 98 = 0.5 mol.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 29–30).',
    sources: [{ title: pdfSource, reference: 'Pages 6–7, Chapters 29–30' }],
  },
  {
    id: 'foundation-ch31-solutions-and-concentration',
    categoryId: 'chemistry-foundations',
    order: 34,
    title: 'Ch. 31: Solutions and Concentration',
    subtitle: 'Solute, solvent, Mass % and Molarity (M) calculations',
    level: 'Beginner',
    estimatedMinutes: 12,
    status: 'available',
    introduction:
      'A solution is a homogeneous mixture of a solute and a solvent. Concentration quantifies how much solute is dissolved in a given amount of solution.',
    learningObjectives: [
      'Identify the solute and solvent in a solution.',
      'Calculate Mass Percentage using (Mass of solute / Mass of solution) × 100.',
      'Calculate Molarity (M) in mol/L using M = n / V(L).',
    ],
    sections: [
      {
        heading: '31.1 Components of a Solution',
        explanation:
          'A solution is a homogeneous mixture consisting of a solute (the substance dissolved) and a solvent (the dissolving medium, usually water).',
      },
      {
        heading: '31.2 Concentration Formulas: Mass % and Molarity',
        explanation:
          'Mass % = (Mass of solute / Mass of solution) × 100, where Mass of solution = Mass of solute + Mass of solvent. Molarity (M) = Moles of solute / Volume of solution (in Litres), with units mol/L or M.',
      },
    ],
    definitions: [
      { term: 'Solution', definition: 'A homogeneous mixture of a solute dissolved in a solvent.' },
      { term: 'Solute', definition: 'The substance that is dissolved in a solution.' },
      { term: 'Solvent', definition: 'The dissolving medium in a solution (usually water).' },
      { term: 'Molarity (M)', definition: 'Moles of solute per litre of solution (unit: mol/L or M).' },
    ],
    equations: [
      { label: 'Mass Percentage', expression: 'Mass % = (Mass of solute / Mass of solution) × 100' },
      { label: 'Molarity', expression: 'M = Moles of solute / Volume of solution (in Litres)' },
    ],
    formulas: [
      { formulaId: 'molarity-formula', name: 'Molarity (M)', expression: 'M = n / V(L)' },
      { name: 'Mass Percentage', expression: 'Mass % = (m_solute / m_solution) × 100' },
    ],
    workedExample: {
      problem: '20 g of salt is dissolved in 80 g of water. Calculate the Mass % of the salt solution.',
      steps: [
        'Mass of solute (salt) = 20 g; Mass of solvent (water) = 80 g.',
        'Total mass of solution = 20 g + 80 g = 100 g.',
        'Mass % = (20 / 100) × 100 = 20%.',
      ],
      answer: '20%.',
    },
    applications: [
      'IV saline drips, laboratory reagents, and beverage formulations require exact concentration control.',
    ],
    importantNotes: [
      'In Mass %, the denominator is the total mass of the solution (solute + solvent), not just the solvent mass.',
      'In Molarity, volume must be converted to Litres (1 L = 1000 mL).',
    ],
    practiceQuestions: [
      {
        question: 'In a saltwater solution, which component is the solute and which is the solvent?',
        answer: 'Salt is the solute and water is the solvent.',
      },
      {
        question: 'What is the molarity of a solution containing 2.0 mol of NaCl in 0.50 L of solution?',
        answer: 'M = 2.0 mol / 0.50 L = 4.0 M.',
      },
    ],
    mcqs: [
      {
        question: 'If 20 g of salt is dissolved in 80 g of water, what is the Mass % of salt in the solution?',
        options: ['(A) 25%', '(B) 20%', '(C) 80%', '(D) 16%'],
        answer: '(B) 20%',
        explanation: 'Total solution mass = 20 + 80 = 100 g, so Mass % = (20 / 100) × 100 = 20%.',
      },
      {
        question: 'What is the unit of Molarity (M)?',
        options: ['(A) g/L', '(B) mol/L', '(C) kg/m³', '(D) mol/kg'],
        answer: '(B) mol/L',
        explanation: 'Molarity is defined as moles of solute divided by volume of solution in Litres (mol/L).',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapter 31 & Appendix A).',
    sources: [{ title: pdfSource, reference: 'Page 7 & Page 8, Chapter 31 & Appendix A' }],
  },
  {
    id: 'foundation-ch32-acids-bases-salts',
    categoryId: 'chemistry-foundations',
    order: 35,
    title: 'Ch. 32: Acids, Bases, and Salts',
    subtitle: 'Properties, litmus tests, H⁺/OH⁻ ions & salt formation',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Acids and bases are opposing classes of electrolytes that release H⁺ and OH⁻ ions in water and react together to form salts and water.',
    learningObjectives: [
      'Compare the taste, feel, litmus indicator behavior, and aqueous ions of acids and bases.',
      'Identify common laboratory acids and bases.',
      'Write a neutralization equation forming a salt and water.',
    ],
    sections: [
      {
        heading: '32.1 Acids and Bases',
        explanation:
          'Acids have a sour taste, turn blue litmus red, and release H⁺ ions in water (e.g., HCl, H₂SO₄, CH₃COOH). Bases have a bitter taste, soapy feel, turn red litmus blue, and release OH⁻ ions in water (e.g., NaOH, KOH, Ca(OH)₂).',
      },
      {
        heading: '32.2 Salt Formation (Neutralization)',
        explanation:
          'When an acid reacts with a base, H⁺ and OH⁻ combine to form water while the remaining cation and anion form an ionic salt (e.g., HCl + NaOH → NaCl + H₂O).',
      },
    ],
    definitions: [
      { term: 'Acid', definition: 'Substance that releases H⁺ ions in water, tastes sour, and turns blue litmus red.' },
      { term: 'Base', definition: 'Substance that releases OH⁻ ions in water, tastes bitter, feels soapy, and turns red litmus blue.' },
    ],
    equations: [
      { label: 'Acid-Base Neutralization', expression: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)' },
    ],
    formulas: [],
    workedExample: {
      problem: 'A solution turns red litmus paper blue and feels soapy. Is it an acid or a base, and what ion does it release in water?',
      steps: [
        'Turning red litmus blue and having a soapy feel are characteristic properties of bases.',
        'Bases release hydroxide ions (OH⁻) in aqueous solution.',
      ],
      answer: 'It is a base and releases OH⁻ ions in water.',
    },
    applications: [
      'Vinegar (CH₃COOH) and citric acid are everyday weak acids; soaps and antacids contain bases.',
    ],
    importantNotes: [
      'Never taste laboratory acids or bases—use indicators such as litmus paper or pH meters instead.',
    ],
    practiceQuestions: [
      {
        question: 'What color change occurs when blue litmus paper is dipped into HCl(aq)?',
        answer: 'Blue litmus turns red.',
      },
      {
        question: 'Name two common bases and the ion they release in water.',
        answer: 'NaOH and KOH (also Ca(OH)₂); they release OH⁻ ions in water.',
      },
    ],
    mcqs: [
      {
        question: 'Which ions do acids release when dissolved in water?',
        options: ['(A) OH⁻', '(B) H⁺', '(C) Na⁺', '(D) Cl⁻'],
        answer: '(B) H⁺',
        explanation: 'Acids release hydrogen ions (H⁺) in aqueous solution and turn blue litmus red.',
      },
      {
        question: 'Which of the following is an example of a base?',
        options: ['(A) HCl', '(B) H₂SO₄', '(C) NaOH', '(D) CH₃COOH'],
        answer: '(C) NaOH',
        explanation: 'Sodium hydroxide (NaOH) is a base that releases OH⁻ ions in water.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 32–33).',
    sources: [{ title: pdfSource, reference: 'Page 7, Chapters 32–33' }],
  },
  {
    id: 'foundation-ch33-ph-introduction',
    categoryId: 'chemistry-foundations',
    order: 36,
    title: 'Ch. 33: pH Introduction',
    subtitle: 'The 0–14 pH scale for acidic, neutral & basic solutions',
    level: 'Beginner',
    estimatedMinutes: 9,
    status: 'available',
    introduction:
      'The pH scale (0–14) measures how acidic or basic an aqueous solution is, providing a simple numerical scale from strongly acidic to strongly basic.',
    learningObjectives: [
      'Interpret pH values on the 0–14 scale as acidic, neutral, or basic.',
      'Recall representative pH values for lemon juice, pure water, and soap.',
    ],
    sections: [
      {
        heading: '33.1 The pH Scale (0–14)',
        explanation:
          'pH < 7 indicates an acidic solution (e.g., lemon juice ~2.2). pH = 7 indicates a neutral solution (pure water). pH > 7 indicates a basic (alkaline) solution (e.g., soap ~9–10).',
      },
      {
        heading: '33.2 Strength Direction on the Scale',
        explanation:
          'Lower pH values (closer to 0) mean stronger acidity (higher H⁺ concentration), whereas higher pH values (closer to 14) mean stronger basicity.',
      },
    ],
    definitions: [
      { term: 'pH Scale', definition: 'A 0–14 scale measuring acidity (pH < 7), neutrality (pH = 7), and basicity (pH > 7) of aqueous solutions.' },
      { term: 'Neutral Solution', definition: 'A solution with pH = 7, such as pure water.' },
    ],
    equations: [
      { label: 'pH Classification', expression: 'pH < 7: Acidic  |  pH = 7: Neutral  |  pH > 7: Basic' },
    ],
    formulas: [],
    workedExample: {
      problem: 'Classify three solutions with pH 2.2 (lemon juice), pH 7.0 (pure water), and pH 9.5 (soap solution).',
      steps: [
        'pH 2.2 < 7 → Acidic.',
        'pH 7.0 = 7 → Neutral.',
        'pH 9.5 > 7 → Basic.',
      ],
      answer: 'Lemon juice: acidic; Pure water: neutral; Soap solution: basic.',
    },
    applications: [
      'pH testing is essential in agriculture (soil pH), swimming pool maintenance, aquariums, and human blood regulation.',
    ],
    importantNotes: [
      'A solution with pH 2 is more strongly acidic than a solution with pH 5.',
    ],
    practiceQuestions: [
      {
        question: 'What is the pH of pure water, and what does it represent?',
        answer: 'pH = 7, which represents a neutral solution.',
      },
      {
        question: 'Is a soap solution of pH ~9–10 acidic or basic?',
        answer: 'Basic (since pH > 7).',
      },
    ],
    mcqs: [
      {
        question: 'On the 0–14 pH scale, a solution with pH < 7 is:',
        options: ['(A) Basic', '(B) Neutral', '(C) Acidic', '(D) Saturated'],
        answer: '(C) Acidic',
        explanation: 'Values below 7 are acidic (e.g., lemon juice ~2.2), 7 is neutral, and above 7 is basic.',
      },
      {
        question: 'Which substance has a pH of approximately 7?',
        options: ['(A) Lemon juice', '(B) Pure water', '(C) Soap solution', '(D) Hydrochloric acid'],
        answer: '(B) Pure water',
        explanation: 'Pure water is neutral with pH = 7.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapters 32–33).',
    sources: [{ title: pdfSource, reference: 'Page 7, Chapters 32–33' }],
  },
  {
    id: 'foundation-ch34-laboratory-apparatus',
    categoryId: 'chemistry-foundations',
    order: 37,
    title: 'Ch. 34: Laboratory Apparatus Introduction',
    subtitle: 'Functions of glassware & tools for mixing, heating & titration',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Choosing the right laboratory glassware ensures accurate measurements, safe heating, and clean separations during experiments.',
    learningObjectives: [
      'Match eight essential laboratory apparatus items to their primary functions.',
      'Distinguish approximate volume glassware (beaker, measuring cylinder) from precision titration glassware (burette, pipette).',
    ],
    sections: [
      {
        heading: '34.1 General Glassware & Heating Tools',
        explanation:
          'Beaker: holding, mixing, and heating liquids. Test Tube: small-scale reactions and heating. Funnel: filtering and pouring without spills. Crucible / Glass Rod: high-heat solids (crucible) and stirring (glass rod).',
      },
      {
        heading: '34.2 Volumetric & Titration Apparatus',
        explanation:
          'Measuring Cylinder: approximate liquid volume. Conical Flask: swirling liquids safely in titrations without splashing. Burette: precise dropwise titration delivery. Pipette: transferring an exact fixed volume.',
      },
    ],
    definitions: [
      { term: 'Burette', definition: 'Graduated glass tube with a stopcock for precise dropwise titration delivery.' },
      { term: 'Pipette', definition: 'Volumetric glassware designed for transferring an exact fixed volume of liquid.' },
      { term: 'Conical Flask', definition: 'Tapered-neck flask used for swirling liquids safely during titrations.' },
    ],
    equations: [
      {
        label: 'Titration Setup',
        expression: 'Burette (dropwise titrant)  +  Pipette (exact analyte volume)  +  Conical Flask (swirling)',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'Which apparatus should you choose to (a) transfer exactly 25.0 mL of NaOH into a flask, and (b) deliver HCl dropwise during a titration?',
      steps: [
        'Transferring an exact fixed volume requires a Pipette.',
        'Delivering liquid dropwise with precise volume reading requires a Burette.',
      ],
      answer: '(a) Pipette; (b) Burette.',
    },
    applications: [
      'Acid-base titrations in quality-control labs rely on pipettes, burettes, and conical flasks.',
    ],
    importantNotes: [
      'Beakers and measuring cylinders give approximate volumes; use a pipette or burette when high precision is required.',
    ],
    practiceQuestions: [
      {
        question: 'Why is a conical flask preferred over a beaker for swirling liquids during a titration?',
        answer: 'Its narrow tapered neck allows safe swirling without spilling or splashing.',
      },
      {
        question: 'What is a crucible used for in the chemistry laboratory?',
        answer: 'Heating solids to high temperatures.',
      },
    ],
    mcqs: [
      {
        question: 'Which apparatus is designed for precise dropwise delivery during a titration?',
        options: ['(A) Beaker', '(B) Measuring Cylinder', '(C) Burette', '(D) Funnel'],
        answer: '(C) Burette',
        explanation: 'A burette has fine graduations and a stopcock for precise dropwise titration delivery.',
      },
      {
        question: 'Which piece of glassware is used to transfer an exact fixed volume of liquid?',
        options: ['(A) Test tube', '(B) Pipette', '(C) Conical flask', '(D) Glass rod'],
        answer: '(B) Pipette',
        explanation: 'A pipette is calibrated to transfer an exact fixed volume.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapter 34).',
    sources: [{ title: pdfSource, reference: 'Page 7, Chapter 34' }],
  },
  {
    id: 'foundation-ch35-lab-safety-and-hazard-symbols',
    categoryId: 'chemistry-foundations',
    order: 38,
    title: 'Ch. 35: Laboratory Safety & Hazard Symbols',
    subtitle: 'Essential lab rules, acid dilution & GHS hazard pictograms',
    level: 'Beginner',
    estimatedMinutes: 10,
    status: 'available',
    introduction:
      'Safe laboratory practice protects you and everyone around you. Knowing core safety rules and GHS hazard symbols prevents chemical burns, fires, and toxic exposure.',
    learningObjectives: [
      'Follow core laboratory safety rules including PPE, wafting, and acid-to-water dilution.',
      'Identify the six GHS hazard symbols and their meanings.',
    ],
    sections: [
      {
        heading: '35.1 Core Laboratory Safety Rules',
        explanation:
          'Always wear safety goggles and a lab coat; never taste or directly inhale chemicals (waft gently toward your nose); always add acid to water slowly while stirring (never water to acid!); tie back long hair; know the eyewash station and fire extinguisher locations.',
      },
      {
        heading: '35.2 GHS Hazard Symbols',
        explanation:
          'Corrosive (burns skin/eyes, e.g., conc. H₂SO₄); Flammable (catches fire easily, e.g., ethanol); Toxic (poisonous if swallowed or inhaled); Oxidizing (intensifies fires, e.g., KMnO₄); Explosive (detonates under shock or heat); Environmental Hazard (harmful to aquatic life).',
      },
    ],
    definitions: [
      { term: 'Corrosive Hazard', definition: 'Substances that burn skin or eyes and damage materials (e.g., concentrated H₂SO₄).' },
      { term: 'Oxidizing Hazard', definition: 'Substances that supply oxygen and intensify fires (e.g., KMnO₄).' },
      { term: 'Wafting', definition: 'Gently waving vapors toward the nose with a hand rather than inhaling directly.' },
    ],
    equations: [
      {
        label: 'Safe Acid Dilution Rule',
        expression: 'Add Acid → Water (slowly with stirring)  |  NEVER Water → Acid',
        note: 'Diluting concentrated acid is strongly exothermic; adding water to acid can cause violent splattering.',
      },
    ],
    formulas: [],
    workedExample: {
      problem: 'A reagent bottle of KMnO₄ displays the flame-over-circle GHS pictogram, while ethanol displays a flame. Identify each hazard.',
      steps: [
        'KMnO₄ intensifies fires by supplying oxygen → Oxidizing hazard.',
        'Ethanol catches fire easily → Flammable hazard.',
      ],
      answer: 'KMnO₄: Oxidizing; Ethanol: Flammable.',
    },
    applications: [
      'GHS hazard symbols are standardized globally on laboratory reagents, cleaning products, and industrial chemical drums.',
    ],
    importantNotes: [
      'Always wear safety goggles and a lab coat before handling any reagents.',
    ],
    practiceQuestions: [
      {
        question: 'How should you safely dilute a concentrated acid with water?',
        answer: 'Always add acid to water slowly while stirring (never add water to acid).',
      },
      {
        question: 'How should you check the odor of a chemical in the lab if instructed?',
        answer: 'Waft the vapor gently toward your nose rather than inhaling directly.',
      },
    ],
    mcqs: [
      {
        question: 'Which GHS hazard symbol applies to concentrated H₂SO₄ because it burns skin and eyes?',
        options: ['(A) Flammable', '(B) Corrosive', '(C) Explosive', '(D) Environmental Hazard'],
        answer: '(B) Corrosive',
        explanation: 'Concentrated sulfuric acid is corrosive and causes severe chemical burns to skin and eyes.',
      },
      {
        question: 'What is the correct safety rule when diluting concentrated acid?',
        options: [
          '(A) Pour water quickly into concentrated acid',
          '(B) Add acid to water slowly while stirring',
          '(C) Heat the acid before adding water',
          '(D) Shake the sealed bottle',
        ],
        answer: '(B) Add acid to water slowly while stirring',
        explanation: 'Adding acid slowly to water disperses the heat safely and prevents dangerous splattering.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapter 35).',
    sources: [{ title: pdfSource, reference: 'Page 7, Chapter 35' }],
  },
  {
    id: 'foundation-ch36-measurement-and-si-units',
    categoryId: 'chemistry-foundations',
    order: 39,
    title: 'Ch. 36: Measurement and SI Units',
    subtitle: 'SI base & derived units, temperature Kelvin conversion & density',
    level: 'Beginner',
    estimatedMinutes: 11,
    status: 'available',
    introduction:
      'Accurate scientific communication relies on International System (SI) units for length, mass, temperature, volume, and density, along with standard unit conversions.',
    learningObjectives: [
      'State the SI units and symbols for length, mass, temperature, volume, and density.',
      'Convert temperatures between Celsius (°C) and Kelvin (K).',
      'Convert volumes between L, mL, and cm³ and calculate density (ρ = m / V).',
    ],
    sections: [
      {
        heading: '36.1 Core SI Units and Conversions',
        explanation:
          'Length: Metre (m), 1 m = 100 cm = 1000 mm. Mass: Kilogram (kg), 1 kg = 1000 g. Temperature: Kelvin (K), K = °C + 273.15. Volume: Cubic metre (m³), 1 L = 1000 mL = 1000 cm³.',
      },
      {
        heading: '36.2 Density',
        explanation:
          'Density (ρ) has SI unit kg/m³ (commonly g/cm³ in the lab) and is calculated as Density = Mass / Volume (ρ = m / V).',
      },
    ],
    definitions: [
      { term: 'Kelvin (K)', definition: 'The SI unit of temperature, related to Celsius by K = °C + 273.15.' },
      { term: 'Density (ρ)', definition: 'Mass per unit volume of a substance: ρ = m / V (SI unit: kg/m³ or g/cm³).' },
    ],
    equations: [
      { label: 'Temperature Conversion', expression: 'K = °C + 273.15' },
      { label: 'Volume Conversion', expression: '1 L = 1000 mL = 1000 cm³' },
      { label: 'Density Formula', expression: 'ρ = m / V' },
    ],
    formulas: [
      { formulaId: 'density-formula', name: 'Density', expression: 'ρ = m / V' },
      { name: 'Celsius to Kelvin', expression: 'K = °C + 273.15' },
    ],
    workedExample: {
      problem: 'Convert 25 °C to Kelvin, and find the density of a 50 g block with volume 20 cm³.',
      steps: [
        'Temperature: K = 25 + 273.15 = 298.15 K.',
        'Density: ρ = m / V = 50 g / 20 cm³ = 2.5 g/cm³.',
      ],
      answer: '298.15 K; Density = 2.5 g/cm³.',
    },
    applications: [
      'Gas laws and thermodynamics require absolute temperature in Kelvin, while density identifies unknown metals and liquids.',
    ],
    importantNotes: [
      'Note that 1 mL is exactly equal to 1 cm³.',
    ],
    practiceQuestions: [
      {
        question: 'Convert 100 °C to Kelvin (K).',
        answer: '100 + 273.15 = 373.15 K.',
      },
      {
        question: 'How many millilitres (mL) and cubic centimetres (cm³) are in 1 Litre (L)?',
        answer: '1000 mL and 1000 cm³.',
      },
    ],
    mcqs: [
      {
        question: 'What is the SI unit of temperature?',
        options: ['(A) Degree Celsius (°C)', '(B) Kelvin (K)', '(C) Degree Fahrenheit (°F)', '(D) Calorie'],
        answer: '(B) Kelvin (K)',
        explanation: 'The SI base unit for thermodynamic temperature is the Kelvin (K), where K = °C + 273.15.',
      },
      {
        question: 'Which relation is correct for 1 Litre (L)?',
        options: [
          '(A) 1 L = 100 mL = 100 cm³',
          '(B) 1 L = 1000 mL = 1000 cm³',
          '(C) 1 L = 1000 m³',
          '(D) 1 L = 10 cm³',
        ],
        answer: '(B) 1 L = 1000 mL = 1000 cm³',
        explanation: 'One litre equals 1000 millilitres, and 1 mL = 1 cm³.',
      },
    ],
    verificationNote: 'Verified against Chemistry Foundation: Complete Data Reference (Unit 3, Chapter 36 & Appendix A).',
    sources: [{ title: pdfSource, reference: 'Pages 7–8, Chapter 36 & Appendix A' }],
  },
];
