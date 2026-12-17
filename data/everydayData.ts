import { Phase4Category, Phase4Topic } from '@/data/phase4Types';

export const EVERYDAY_CATEGORIES: Phase4Category[] = [
  { id: 'food', title: 'Food Chemistry', accent: '#FBBF24', icon: 'restaurant-outline' },
  { id: 'household', title: 'Household Chemistry', accent: '#22D3EE', icon: 'home-outline' },
  { id: 'cosmetics', title: 'Cosmetics Chemistry', accent: '#F472B6', icon: 'water-outline' },
  { id: 'medicine', title: 'Medicine Chemistry', accent: '#34D399', icon: 'medkit-outline' },
  { id: 'agriculture', title: 'Agricultural Chemistry', accent: '#2DD4BF', icon: 'leaf-outline' },
  { id: 'materials', title: 'Materials & Polymers', accent: '#A78BFA', icon: 'layers-outline' },
];

export const EVERYDAY_TOPICS: Phase4Topic[] = [
  {
    id: 'everyday-food-macronutrients',
    domain: 'everyday',
    categoryId: 'food',
    title: 'Food Composition, Fermentation & Preservation',
    shortDescription: 'Proteins, carbohydrates, lipids, pH control, and fermentation biochemistry.',
    introduction:
      'Foods are complex aqueous mixtures of macronutrients (carbohydrates, proteins, lipids), micronutrients, and organic acids whose stability depends on water activity, pH, and temperature.',
    explanation:
      'Proteins are polymers of amino acids linked by peptide bonds; heat or acid denatures their 3D folding. Carbohydrates range from monosaccharides (glucose) to polysaccharides (starch). Preservation slows microbial spoilage by lowering pH (pickling), reducing water activity (drying, salting), or anaerobic lactic acid fermentation.',
    keyConcepts: ['Macronutrients', 'Water Activity (a_w)', 'Lactic Acid Fermentation', 'Food Additives & Buffers'],
    formulasOrReactions: [
      'C₆H₁₂O₆ → 2 CH₃CH(OH)COOH  (Lactic acid fermentation)',
      'C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂  (Yeast ethanol fermentation)',
    ],
    examples: [
      'Citric acid in citrus fruits and ascorbic acid (Vitamin C) as an antioxidant.',
      'Yogurt production via Lactobacillus converting lactose into lactic acid, lowering pH to ~4.5.',
    ],
    advantagesOrImpacts: ['Extends shelf life safely and improves digestibility of fermented foods.'],
    limitationsOrMitigations: ['Excessive heat or oxidation degrades heat-sensitive vitamins (e.g., Vitamin C).'],
    safetyNotes: ['Improperly sealed low-acid canned foods can harbor anaerobic spoilage organisms; follow tested food safety guidelines.'],
    references: [
      { title: 'OpenStax Chemistry 2e — Biomolecules & Food Acids' },
      { title: 'USDA / FDA Food Additive Educational Overview' },
    ],
    relatedTopicIds: ['everyday-household-soaps', 'everyday-materials-polymers'],
    verificationStatus: 'verified',
  },
  {
    id: 'everyday-household-soaps',
    domain: 'everyday',
    categoryId: 'household',
    title: 'Soaps, Detergents, Hard Water & Cooking Chemistry',
    shortDescription: 'Micelle formation, surfactant action, Ca²⁺/Mg²⁺ hardness, and Maillard browning.',
    introduction:
      'Everyday cleaning and cooking rely on intermolecular forces, surfactant self-assembly, and thermally driven organic reactions.',
    explanation:
      'Soaps are sodium/potassium salts of long-chain fatty acids with a hydrophobic hydrocarbon tail and a hydrophilic carboxylate head, forming micelles that trap nonpolar grease in water. Hard water contains Ca²⁺ and Mg²⁺ ions that precipitate traditional soap as scum; synthetic detergents (sulfonates) resist precipitation. In cooking, the Maillard reaction (>140 °C) condenses reducing sugars with amino acids to create browned flavors.',
    keyConcepts: ['Amphiphilic Surfactants', 'Micelles', 'Water Hardness (Ca²⁺/Mg²⁺)', 'Maillard Reaction'],
    formulasOrReactions: [
      '2 RCOO⁻Na⁺ + Ca²⁺ → (RCOO)₂Ca(s) + 2 Na⁺  (Soap scum in hard water)',
    ],
    examples: [
      'Dishwashing liquid emulsifying cooking oil into rinseable micelles.',
      'Baking soda (NaHCO₃) neutralizing acidic odors and releasing CO₂ in baking.',
    ],
    advantagesOrImpacts: ['Synthetic surfactants work effectively even in hard water.'],
    limitationsOrMitigations: ['Non-biodegradable surfactants can harm aquatic life; modern formulations use biodegradable linear alkylbenzene sulfonates.'],
    safetyNotes: ['Never mix household bleach (NaClO) with ammonia or acidic cleaners—this releases toxic chloramine or chlorine gas.'],
    references: [{ title: 'IUPAC Compendium — Surfactants & Micelles' }],
    relatedTopicIds: ['everyday-cosmetics-emulsions', 'everyday-food-macronutrients'],
    verificationStatus: 'verified',
  },
  {
    id: 'everyday-cosmetics-emulsions',
    domain: 'everyday',
    categoryId: 'cosmetics',
    title: 'Cosmetic Formulation, Emulsions & Skin pH',
    shortDescription: 'Oil-in-water emulsions, emulsifiers, humectants, and skin acid-mantle pH.',
    introduction:
      'Creams, lotions, and cleansers are engineered colloidal systems designed to remain stable and compatible with skin physiology.',
    explanation:
      'Oil and water are immiscible, so cosmetic chemists use amphiphilic emulsifiers to stabilize oil-in-water (O/W) or water-in-oil (W/O) emulsions against phase separation (creaming or coalescence). Healthy human skin has an acidic surface ("acid mantle") around pH 4.5–5.5, so leave-on skincare products are buffered near this range.',
    keyConcepts: ['O/W & W/O Emulsions', 'HLB Surfactant Balance', 'Humectants (Glycerin)', 'Skin pH (~4.5–5.5)'],
    formulasOrReactions: ['pH = pKₐ + log₁₀([A⁻]/[HA])  (Buffer control in formulations)'],
    examples: [
      'Glycerin (propane-1,2,3-triol) attracting moisture via three –OH hydrogen-bonding groups.',
      'Zinc oxide (ZnO) and titanium dioxide (TiO₂) acting as mineral UV filters.',
    ],
    advantagesOrImpacts: ['Controlled emulsions deliver hydration and UV protection evenly.'],
    limitationsOrMitigations: ['Emulsions can destabilize under extreme temperature cycles; preservatives prevent microbial growth in water-based products.'],
    safetyNotes: ['Cosmetic ingredients undergo safety/allergen assessment; patch testing is standard for sensitive skin.'],
    references: [{ title: 'FDA Cosmetics Science & Ingredients Reference' }],
    relatedTopicIds: ['everyday-household-soaps'],
    verificationStatus: 'educational',
  },
  {
    id: 'everyday-medicine-pharma',
    domain: 'everyday',
    categoryId: 'medicine',
    title: 'Pharmaceutical Chemistry, APIs & Dosage Forms',
    shortDescription: 'Active pharmaceutical ingredients, solubility, ionization, and drug delivery.',
    introduction:
      'Medicinal chemistry links molecular structure to biological activity, absorption, and stability inside the human body.',
    explanation:
      'An Active Pharmaceutical Ingredient (API) provides the therapeutic effect, while excipients control tablet compression, dissolution rate, and shelf stability. Drug absorption across lipid cell membranes depends on lipophilicity (LogP) and ionization state (pKₐ vs. local GI pH): unionized molecules cross membranes more readily, while ionized salts dissolve better in water.',
    keyConcepts: ['Active Pharmaceutical Ingredient (API)', 'Excipients', 'Aqueous Solubility & LogP', 'pH-Dependent Ionization'],
    formulasOrReactions: ['% Ionized depends on pH − pKₐ (Henderson–Hasselbalch)'],
    examples: [
      'Aspirin (acetylsalicylic acid, pKₐ ≈ 3.5) remains mostly unionized in acidic stomach fluid (pH ~1.5–2).',
      'Enteric-coated tablets resist stomach acid and dissolve in the higher pH of the small intestine.',
    ],
    advantagesOrImpacts: ['Formulation design improves bioavailability and reduces stomach irritation.'],
    limitationsOrMitigations: ['Poorly water-soluble APIs require salt formation, co-crystals, or particle size reduction.'],
    disclaimer: 'Educational chemistry content only — this is NOT medical advice. Always consult qualified healthcare professionals for medical decisions.',
    references: [{ title: 'PubChem & WHO Model List of Essential Medicines' }],
    relatedTopicIds: ['everyday-cosmetics-emulsions'],
    verificationStatus: 'verified',
  },
  {
    id: 'everyday-agriculture-soil',
    domain: 'everyday',
    categoryId: 'agriculture',
    title: 'Agricultural Chemistry, Soil pH & Fertilizers',
    shortDescription: 'NPK plant nutrients, Haber–Bosch ammonia, soil pH, and sustainable practices.',
    introduction:
      'Plant growth depends on bioavailable forms of nitrogen, phosphorus, potassium (NPK), and micronutrients governed by soil pH.',
    explanation:
      'Plants absorb nitrogen primarily as nitrate (NO₃⁻) and ammonium (NH₄⁺), phosphorus as H₂PO₄⁻/HPO₄²⁻, and potassium as K⁺. Soil pH (typically optimal around 6.0–7.0 for many crops) strongly controls nutrient solubility; acidic soils may be treated with agricultural lime (CaCO₃) to raise pH.',
    keyConcepts: ['NPK Macronutrients', 'Nitrogen Fixation', 'Soil pH Buffering', 'Controlled-Release Fertilizers'],
    formulasOrReactions: [
      'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)  (Haber–Bosch nitrogen fixation)',
      'CaCO₃(s) + 2 H⁺(aq) → Ca²⁺(aq) + H₂O(l) + CO₂(g)  (Liming acidic soil)',
    ],
    examples: ['Urea (CO(NH₂)₂) as a high-nitrogen solid fertilizer (46% N by mass).'],
    advantagesOrImpacts: ['Balanced fertilization supports global food production.'],
    limitationsOrMitigations: ['Excess fertilizer runoff causes aquatic eutrophication; precision application and buffer strips mitigate runoff.'],
    references: [{ title: 'FAO Soil pH & Plant Nutrient Availability Guidelines' }],
    relatedTopicIds: ['env-soil-chemistry', 'env-water-pollution'],
    verificationStatus: 'verified',
  },
  {
    id: 'everyday-materials-polymers',
    domain: 'everyday',
    categoryId: 'materials',
    title: 'Natural & Synthetic Polymers, Plastics & Fibers',
    shortDescription: 'Addition vs condensation polymerization, elastomers, and biodegradable polyesters.',
    introduction:
      'Polymers are macromolecules built from repeating monomer units whose chain architecture dictates strength, elasticity, and recyclability.',
    explanation:
      'Addition polymers (polyethylene, polypropylene, PTFE) form by opening carbon–carbon double bonds without byproducts. Condensation polymers (nylon, PET, polypeptides) form with elimination of small molecules like H₂O. Cross-linked elastomers (vulcanized rubber) stretch and recover elastically, while biodegradable polyesters such as PLA (polylactic acid) can hydrolyze under industrial composting conditions.',
    keyConcepts: ['Monomers & Polymerization', 'Thermoplastics vs Thermosets', 'Vulcanized Rubber', 'Biodegradable Polymers (PLA)'],
    formulasOrReactions: ['n CH₂=CH₂ → −(CH₂−CH₂)ₙ−  (Ethylene addition polymerization)'],
    examples: [
      'Cellulose and natural rubber (polyisoprene) as natural polymers.',
      'PET (polyethylene terephthalate) in beverage bottles and polyester textiles.',
    ],
    advantagesOrImpacts: ['Lightweight, durable, and tailored for medical, packaging, and structural uses.'],
    limitationsOrMitigations: ['Conventional plastics persist in landfills and oceans; mechanical/chemical recycling and bio-based polymers address waste.'],
    references: [{ title: 'IUPAC Polymer Division Nomenclature & Basics' }],
    relatedTopicIds: ['env-waste-management'],
    verificationStatus: 'verified',
  },
];
