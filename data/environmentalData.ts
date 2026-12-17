import { Phase4Category, Phase4Topic } from '@/data/phase4Types';

export const ENVIRONMENTAL_CATEGORIES: Phase4Category[] = [
  { id: 'air', title: 'Air Pollution', accent: '#60A5FA', icon: 'cloud-outline' },
  { id: 'water', title: 'Water Pollution', accent: '#22D3EE', icon: 'water-outline' },
  { id: 'soil', title: 'Soil Chemistry', accent: '#2DD4BF', icon: 'layers-outline' },
  { id: 'climate', title: 'Climate Change', accent: '#FB7185', icon: 'thermometer-outline' },
  { id: 'waste', title: 'Waste Management', accent: '#FBBF24', icon: 'refresh-outline' },
  { id: 'sustainable', title: 'Sustainable Chemistry', accent: '#34D399', icon: 'earth-outline' },
];

export const ENVIRONMENTAL_TOPICS: Phase4Topic[] = [
  {
    id: 'env-air-pollution',
    domain: 'environmental',
    categoryId: 'air',
    title: 'Air Pollutants, NOₓ, SO₂ & Ozone Chemistry',
    shortDescription: 'Particulate matter (PM₂.₅), acid rain precursors, and stratospheric vs tropospheric O₃.',
    introduction:
      'Atmospheric chemistry governs air quality, photochemical smog, acid deposition, and the protective stratospheric ozone layer.',
    explanation:
      'Nitrogen oxides (NOₓ) and sulfur dioxide (SO₂) from combustion react with atmospheric moisture and oxidants to form nitric acid (HNO₃) and sulfuric acid (H₂SO₄), causing acid rain. Ozone (O₃) is beneficial in the stratosphere (absorbing UV-B radiation) but acts as a respiratory irritant in the troposphere when formed from NOₓ + VOCs + sunlight.',
    keyConcepts: ['PM₂.₅ & PM₁₀', 'NOₓ & SO₂ Acid Rain', 'Stratospheric Ozone (Good)', 'Tropospheric Smog Ozone (Harmful)'],
    formulasOrReactions: [
      'SO₂(g) + ½ O₂(g) + H₂O(l) → H₂SO₄(aq)',
      'O₃ + hν (UV) → O₂ + O  (Stratospheric UV absorption)',
    ],
    examples: ['Three-way catalytic converters reducing NOₓ to N₂ and oxidizing CO to CO₂ in vehicles.'],
    advantagesOrImpacts: ['Flue-gas desulfurization (scrubbers) dramatically lowers SO₂ emissions.'],
    limitationsOrMitigations: ['Transitioning to clean electricity and particulate filtration reduces urban PM₂.₅.'],
    references: [{ title: 'U.S. EPA Criteria Air Pollutants & Ozone Science' }, { title: 'WHO Global Air Quality Guidelines' }],
    relatedTopicIds: ['env-climate-change'],
    verificationStatus: 'verified',
  },
  {
    id: 'env-water-pollution',
    domain: 'environmental',
    categoryId: 'water',
    title: 'Water Contaminants, BOD/COD & Treatment',
    shortDescription: 'Heavy metals, dissolved oxygen demand, coagulation, filtration, and disinfection.',
    introduction:
      'Safe drinking water and healthy aquatic ecosystems depend on controlling organic load, pathogens, nutrients, and toxic heavy metals.',
    explanation:
      'Biochemical Oxygen Demand (BOD) measures oxygen consumed by microbes decomposing organic waste, while Chemical Oxygen Demand (COD) measures total chemically oxidizable matter—high BOD/COD depletes dissolved O₂ needed by fish. Municipal water treatment uses coagulation/flocculation, sedimentation, sand/activated-carbon filtration, and controlled disinfection.',
    keyConcepts: ['BOD vs COD', 'Heavy Metal Chelation/Precipitation', 'Coagulation & Flocculation', 'Disinfection'],
    formulasOrReactions: ['Al³⁺(aq) + 3 H₂O(l) → Al(OH)₃(s) + 3 H⁺(aq)  (Alum floc formation)'],
    examples: ['Activated carbon adsorbing trace organic contaminants and taste/odor compounds.'],
    limitationsOrMitigations: ['Strict industrial effluent limits prevent Pb²⁺, Hg²⁺, and Cr(VI) discharge.'],
    diagramType: 'water-treatment',
    references: [{ title: 'WHO Guidelines for Drinking-water Quality' }],
    relatedTopicIds: ['env-waste-management'],
    verificationStatus: 'verified',
  },
  {
    id: 'env-soil-chemistry',
    domain: 'environmental',
    categoryId: 'soil',
    title: 'Soil Composition, Contamination & Remediation',
    shortDescription: 'Mineral/humus fractions, cation exchange capacity, and phytoremediation.',
    introduction:
      'Soil is a heterogeneous matrix of weathered minerals, organic humus, pore water, and air that buffers ecosystems and supports agriculture.',
    explanation:
      'Negatively charged clay minerals and humus bind nutrient cations (Ca²⁺, Mg²⁺, K⁺, NH₄⁺) via Cation Exchange Capacity (CEC). Industrial spills or mining can introduce persistent heavy metals or hydrocarbons; remediation methods include phytoremediation (metal-accumulating plants), bioremediation (microbial degradation), and chemical immobilization.',
    keyConcepts: ['Cation Exchange Capacity', 'Soil Organic Matter', 'Heavy Metal Mobility', 'Bioremediation'],
    examples: ['Using compost amendments to increase soil CEC and immobilize trace metal ions.'],
    limitationsOrMitigations: ['Soil remediation is slow; preventing contamination at the source is far more effective.'],
    references: [{ title: 'EPA Soil Remediation & Environmental Chemistry Reference' }],
    relatedTopicIds: ['everyday-agriculture-soil'],
    verificationStatus: 'verified',
  },
  {
    id: 'env-climate-change',
    domain: 'environmental',
    categoryId: 'climate',
    title: 'Greenhouse Gases, Carbon Cycle & Ocean Acidification',
    shortDescription: 'IR absorption by CO₂/CH₄/N₂O, global carbon reservoirs, and seawater pH shift.',
    introduction:
      'Greenhouse gases trap outgoing infrared radiation in Earth’s atmosphere, while excess CO₂ simultaneously alters ocean carbonate chemistry.',
    explanation:
      'Asymmetrical vibrational modes in CO₂, CH₄, H₂O, and N₂O absorb outgoing terrestrial infrared radiation, warming the lower atmosphere. Roughly a quarter of anthropogenic CO₂ dissolves in the oceans, forming carbonic acid and lowering surface seawater pH (ocean acidification), which reduces carbonate ion (CO₃²⁻) saturation needed by calcifying marine organisms.',
    keyConcepts: ['Infrared Vibrational Absorption', 'Global Carbon Cycle', 'Global Warming Potential (GWP)', 'Ocean Acidification'],
    formulasOrReactions: ['CO₂(aq) + H₂O(l) ⇌ H₂CO₃(aq) ⇌ H⁺(aq) + HCO₃⁻(aq)'],
    examples: ['Methane (CH₄) has a much higher 100-year GWP (~27–30× CO₂ per IPCC AR6) despite a shorter atmospheric lifetime (~12 years).'],
    diagramType: 'greenhouse',
    references: [{ title: 'IPCC AR6 Working Group I — Physical Science Basis' }, { title: 'NOAA Ocean Acidification Chemistry' }],
    relatedTopicIds: ['env-sustainable-chemistry', 'env-air-pollution'],
    verificationStatus: 'verified',
  },
  {
    id: 'env-waste-management',
    domain: 'environmental',
    categoryId: 'waste',
    title: 'Plastic Recycling, Wastewater & Circular Waste',
    shortDescription: 'Mechanical vs chemical recycling, polymer sorting codes, and waste-to-resource.',
    introduction:
      'Modern waste management applies polymer chemistry and separation science to recover materials and minimize persistent environmental pollution.',
    explanation:
      'Thermoplastics (PET #1, HDPE #2, PP #5) can be mechanically remelted or chemically depolymerized back into monomers (e.g., PET glycolysis/methanolysis). Mixed or contaminated plastics often lose mechanical strength during remelting, making clean sorting and chemical recycling active research areas.',
    keyConcepts: ['Resin Identification Codes', 'Mechanical vs Chemical Recycling', 'Depolymerization', 'Sludge Treatment'],
    examples: ['Converting sorted PET bottles into recycled polyester fibers and food-grade packaging.'],
    limitationsOrMitigations: ['Reducing single-use packaging remains more effective than recycling alone.'],
    diagramType: 'carbon-cycle',
    references: [{ title: 'EPA Sustainable Materials Management' }],
    relatedTopicIds: ['everyday-materials-polymers', 'env-sustainable-chemistry'],
    verificationStatus: 'verified',
  },
  {
    id: 'env-sustainable-chemistry',
    domain: 'environmental',
    categoryId: 'sustainable',
    title: 'Sustainable Chemistry, Atom Economy & Carbon Capture',
    shortDescription: 'Designing safer syntheses, renewable feedstocks, and amine/MOF CO₂ capture.',
    introduction:
      'Sustainable chemistry shifts focus from treating pollution after it is created to designing reactions that avoid waste and hazardous reagents.',
    explanation:
      'High atom economy ensures most reactant atoms end up in the target product. Carbon capture technologies use reversible chemical absorption (e.g., aqueous amines forming carbamates) or porous solid sorbents (zeolites, MOFs) to separate CO₂ from flue gas or air for geological storage or utilization.',
    keyConcepts: ['12 Principles of Green Chemistry', 'Atom Economy', 'Renewable Feedstocks', 'CO₂ Capture Sorbents'],
    formulasOrReactions: ['Atom Economy (%) = (MW desired product / Σ MW reactants) × 100%'],
    examples: ['Supercritical CO₂ replacing chlorinated organic solvents in decaffeination and extraction.'],
    references: [{ title: 'IUPAC & ACS Green Chemistry Institute' }],
    relatedTopicIds: ['research-green-chem'],
    verificationStatus: 'verified',
  },
];
