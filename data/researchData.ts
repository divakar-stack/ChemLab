import { Phase4Category, Phase4Topic } from '@/data/phase4Types';

export const RESEARCH_CATEGORIES: Phase4Category[] = [
  { id: 'news', title: 'Chemistry News', accent: '#22D3EE', icon: 'newspaper-outline' },
  { id: 'papers', title: 'Research Papers', accent: '#60A5FA', icon: 'document-text-outline' },
  { id: 'nanotech', title: 'Nanotechnology', accent: '#A78BFA', icon: 'aperture-outline' },
  { id: 'biotech', title: 'Biotechnology', accent: '#34D399', icon: 'git-network-outline' },
  { id: 'green-chem', title: 'Green Chemistry', accent: '#2DD4BF', icon: 'leaf-outline' },
  { id: 'materials', title: 'Advanced Materials', accent: '#FBBF24', icon: 'cube-outline' },
];

export const RESEARCH_TOPICS: Phase4Topic[] = [
  {
    id: 'research-news-curated',
    domain: 'research',
    categoryId: 'news',
    title: 'Landmark Chemistry Breakthroughs & Live Feed Status',
    shortDescription: 'Curated Nobel-recognized discoveries; live news feed requires Phase 5 backend.',
    introduction:
      'ChemLab does not fabricate live news articles. While the live RSS/journal feed is scheduled for Phase 5 backend integration, you can explore verified landmark breakthroughs here or query the AI Research Assistant with Google Search Grounding.',
    explanation:
      'Recent Nobel-recognized chemistry advances include: (1) Computational protein design & AlphaFold protein structure prediction (2024 Nobel Prize in Chemistry), (2) Discovery and synthesis of quantum dots (2023), and (3) Click chemistry and bioorthogonal reactions (2022).',
    keyConcepts: ['Computational Protein Design', 'Quantum Dots', 'Click & Bioorthogonal Chemistry', 'Live Feed via Phase 5'],
    examples: [
      '2024 Nobel Prize in Chemistry: David Baker (computational protein design) and Demis Hassabis & John Jumper (protein structure prediction).',
    ],
    disclaimer: 'Live daily chemistry news feeds require Phase 5 backend APIs. Tap "Ask AI Tutor" to search recent chemistry updates via Gemini + Google Search Grounding.',
    references: [
      { title: 'The Nobel Prize in Chemistry 2024 — Official Press Release', url: 'https://www.nobelprize.org/prizes/chemistry/2024/summary/', date: '2024-10-09' },
      { title: 'The Nobel Prize in Chemistry 2023 (Quantum Dots)', url: 'https://www.nobelprize.org/prizes/chemistry/2023/summary/', date: '2023-10-04' },
    ],
    relatedTopicIds: ['research-paper-green-12', 'research-nanotech'],
    verificationStatus: 'requires-backend',
  },
  {
    id: 'research-paper-green-12',
    domain: 'research',
    categoryId: 'papers',
    title: 'Foundational Paper: 12 Principles of Green Chemistry',
    shortDescription: 'Anastas & Warner framework for designing safer, waste-minimized chemical syntheses.',
    introduction:
      'A foundational reference in sustainable chemical research defining 12 design principles for modern synthesis and process chemistry.',
    explanation:
      'Rather than treating hazardous waste after production, the 12 principles emphasize waste prevention, atom economy, less hazardous syntheses, safer solvents, catalysis over stoichiometric reagents, and design for degradation.',
    keyConcepts: ['Atom Economy', 'Catalysis', 'Safer Solvents', 'Design for Degradation'],
    examples: ['Replacing stoichiometric chromium oxidants with catalytic aerobic oxidation.'],
    paperMeta: {
      authors: 'Paul T. Anastas, John C. Warner',
      journal: 'Oxford University Press (Green Chemistry: Theory and Practice)',
      publishedDate: '1998',
      doiOrUrl: 'https://www.acs.org/greenchemistry/principles/12-principles-of-green-chemistry.html',
      abstract:
        'Defines twelve guiding principles for chemical design that reduce or eliminate the use and generation of hazardous substances across the lifecycle of a chemical product.',
    },
    references: [
      { title: 'ACS Green Chemistry Institute — 12 Principles', url: 'https://www.acs.org/greenchemistry/principles/12-principles-of-green-chemistry.html', date: '1998' },
    ],
    relatedTopicIds: ['research-green-chem', 'env-sustainable-chemistry'],
    verificationStatus: 'verified',
  },
  {
    id: 'research-paper-crispr',
    domain: 'research',
    categoryId: 'papers',
    title: 'Foundational Paper: Programmable CRISPR–Cas9 Endonuclease',
    shortDescription: 'RNA-guided DNA cleavage mechanism (Jinek et al., Science 2012).',
    introduction:
      'Demonstrated that bacterial Cas9 protein guided by a synthetic single-guide RNA (sgRNA) can cleave target DNA sequences at programmable sites.',
    explanation:
      'By fusing crRNA and tracrRNA into a chimeric single-guide RNA, the Cas9 endonuclease can be directed to cut double-stranded DNA adjacent to a PAM sequence, transforming molecular biology and gene-editing research.',
    keyConcepts: ['RNA-Guided Endonuclease', 'PAM Sequence', 'Double-Strand Break', 'Biochemistry'],
    examples: ['Targeted genome editing in model organisms and therapeutic research.'],
    paperMeta: {
      authors: 'M. Jinek, K. Chylinski, I. Fonfara, M. Hauer, J. A. Doudna, E. Charpentier',
      journal: 'Science',
      publishedDate: '2012-08-17',
      doiOrUrl: 'https://doi.org/10.1126/science.1225829',
      abstract:
        'A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity that can be engineered with a single-guide RNA for site-specific DNA cleavage.',
    },
    references: [
      { title: 'Science DOI: 10.1126/science.1225829', url: 'https://doi.org/10.1126/science.1225829', date: '2012-08-17' },
    ],
    relatedTopicIds: ['research-biotech'],
    verificationStatus: 'verified',
  },
  {
    id: 'research-nanotech',
    domain: 'research',
    categoryId: 'nanotech',
    title: 'Nanomaterials, Quantum Dots & Surface-to-Volume Effects',
    shortDescription: 'How 1–100 nm confinement alters optical, catalytic, and electronic properties.',
    introduction:
      'At the nanoscale (1–100 nm), quantum confinement and high surface-area-to-volume ratios give materials properties distinct from bulk solids.',
    explanation:
      'In semiconductor nanocrystals (quantum dots), shrinking particle radius widens the electronic bandgap, shifting fluorescence from red to blue. High surface area also boosts heterogeneous catalyst activity, though nanoparticle aggregation and environmental fate remain active research challenges.',
    keyConcepts: ['Quantum Confinement', 'Surface-to-Volume Ratio', 'Nanocatalysis', 'Nanotoxicology'],
    examples: ['QLED displays using size-tuned CdSe or InP quantum dots.', 'Lipid nanoparticles (LNPs) protecting mRNA therapeutics.'],
    limitationsOrMitigations: ['Long-term biological clearance and environmental persistence of engineered nanoparticles require careful study.'],
    references: [{ title: 'NIST Nanotechnology & Quantum Dot Overview' }],
    relatedTopicIds: ['research-advanced-materials'],
    verificationStatus: 'verified',
  },
  {
    id: 'research-biotech',
    domain: 'research',
    categoryId: 'biotech',
    title: 'Biotechnology: Enzyme Catalysis & Bioplastics',
    shortDescription: 'Biocatalysis, directed evolution, and microbial synthesis of biodegradable polymers.',
    introduction:
      'Industrial biotechnology harnesses engineered enzymes and microbes to run selective reactions under mild aqueous conditions.',
    explanation:
      'Enzymes achieve remarkable stereoselectivity at ambient temperature and neutral pH. Directed evolution iteratively mutates and screens enzymes for industrial substrates, while microbial fermentation produces bioplastics like polyhydroxyalkanoates (PHAs) from renewable sugars.',
    keyConcepts: ['Biocatalysis', 'Directed Evolution', 'Stereoselectivity', 'PHA Bioplastics'],
    examples: ['Lipase-catalyzed chiral resolution in pharmaceutical synthesis.', 'PETase enzyme research for enzymatic plastic depolymerization.'],
    references: [{ title: 'Nobel Prize in Chemistry 2018 (Directed Evolution of Enzymes)' }],
    relatedTopicIds: ['research-paper-crispr', 'research-green-chem'],
    verificationStatus: 'verified',
  },
  {
    id: 'research-green-chem',
    domain: 'research',
    categoryId: 'green-chem',
    title: 'Green Chemistry: Renewable Feedstocks & Catalysis',
    shortDescription: 'Minimizing E-factor, bio-derived monomers, and solvent-free synthesis.',
    introduction:
      'Green chemistry optimizes synthetic routes for efficiency, safety, and minimal environmental footprint.',
    explanation:
      'Using catalytic rather than stoichiometric reagents lowers waste (E-factor = kg waste / kg product). Replacing petroleum-derived solvents with water, ethanol, or supercritical CO₂ reduces volatile organic compound (VOC) emissions and flammability.',
    keyConcepts: ['E-Factor', 'Atom Economy', 'Green Solvents', 'Bio-Based Feedstocks'],
    examples: ['Catalytic hydrogenation replacing metal-hydride reductions in fine chemical synthesis.'],
    references: [{ title: 'ACS Green Chemistry Institute' }],
    relatedTopicIds: ['research-paper-green-12', 'env-sustainable-chemistry'],
    verificationStatus: 'verified',
  },
  {
    id: 'research-advanced-materials',
    domain: 'research',
    categoryId: 'materials',
    title: 'Advanced Materials: Graphene, MOFs & Solid-State Batteries',
    shortDescription: '2D sp² carbon sheets, porous metal-organic frameworks, and next-gen electrolytes.',
    introduction:
      'Materials chemistry designs atomic-scale architectures for energy storage, gas separation, and flexible electronics.',
    explanation:
      'Graphene is a single-atom-thick 2D honeycomb lattice of sp² carbon with exceptional electrical conductivity and tensile strength. Metal–Organic Frameworks (MOFs) link metal nodes with organic struts into crystalline sponges with massive internal surface area (>5000 m²/g) for gas storage and separations.',
    keyConcepts: ['2D Graphene', 'Metal–Organic Frameworks (MOFs)', 'Solid-State Li-Ion Electrolytes', 'Smart Polymers'],
    examples: ['Solid ceramic/sulfide electrolytes aimed at replacing flammable liquid carbonate electrolytes in Li-ion batteries.'],
    limitationsOrMitigations: ['Scalable defect-free manufacturing and interfacial stability remain active engineering hurdles.'],
    references: [{ title: 'IUPAC / Nature Materials Educational Reviews' }],
    relatedTopicIds: ['research-nanotech'],
    verificationStatus: 'verified',
  },
];
