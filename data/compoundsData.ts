export type CompoundCategoryId =
  | 'organic'
  | 'inorganic'
  | 'acids'
  | 'bases'
  | 'salts'
  | 'polymers'
  | 'biomolecules'
  | 'industrial';

export interface CompoundCategory {
  id: CompoundCategoryId;
  title: string;
  accent: string;
}

export interface CompoundRecord {
  id: string;
  categoryId: CompoundCategoryId;
  commonName: string;
  iupacName: string;
  formula: string;
  molecularWeight: string;
  structureSummary: string;
  physicalProperties: { label: string; value: string }[];
  chemicalProperties: string[];
  applications: string[];
  safetyInfo: string;
  references: string[];
  moleculeId?: string; // Links directly to Molecular Explorer
}

export const COMPOUND_CATEGORIES: CompoundCategory[] = [
  { id: 'organic', title: 'Organic', accent: '#2DD4BF' },
  { id: 'inorganic', title: 'Inorganic', accent: '#60A5FA' },
  { id: 'acids', title: 'Acids', accent: '#FB7185' },
  { id: 'bases', title: 'Bases', accent: '#A78BFA' },
  { id: 'salts', title: 'Salts', accent: '#38BDF8' },
  { id: 'polymers', title: 'Polymers', accent: '#FBBF24' },
  { id: 'biomolecules', title: 'Biomolecules', accent: '#34D399' },
  { id: 'industrial', title: 'Industrial', accent: '#F59E0B' },
];

export const COMPOUNDS: CompoundRecord[] = [
  {
    id: 'comp-ethanol',
    categoryId: 'organic',
    commonName: 'Ethanol',
    iupacName: 'Ethanol',
    formula: 'C₂H₅OH',
    molecularWeight: '46.069 g/mol',
    structureSummary: 'Two-carbon ethyl chain bonded to a polar hydroxyl (–OH) group.',
    physicalProperties: [
      { label: 'Appearance', value: 'Colorless volatile liquid' },
      { label: 'Melting Point', value: '−114.1 °C' },
      { label: 'Boiling Point', value: '78.37 °C' },
      { label: 'Density (20 °C)', value: '0.789 g/cm³' },
    ],
    chemicalProperties: [
      'Miscible with water in all proportions via hydrogen bonding.',
      'Oxidizes to acetaldehyde and acetic acid; undergoes esterification with carboxylic acids.',
    ],
    applications: ['Laboratory & pharmaceutical solvent', 'Antiseptic', 'Renewable biofuel'],
    safetyInfo: 'GHS02 Flammable liquid and vapor; keep away from open flames and sparks.',
    references: ['PubChem CID 702', 'NIST Chemistry WebBook'],
    moleculeId: 'ethanol',
  },
  {
    id: 'comp-benzene',
    categoryId: 'organic',
    commonName: 'Benzene',
    iupacName: 'Benzene',
    formula: 'C₆H₆',
    molecularWeight: '78.114 g/mol',
    structureSummary: 'Planar 6-carbon aromatic ring with delocalized π electron cloud.',
    physicalProperties: [
      { label: 'Appearance', value: 'Clear colorless liquid' },
      { label: 'Melting Point', value: '5.5 °C' },
      { label: 'Boiling Point', value: '80.1 °C' },
    ],
    chemicalProperties: [
      'Undergoes electrophilic aromatic substitution rather than addition.',
      'Immiscible with water; nonpolar aromatic solvent.',
    ],
    applications: ['Industrial precursor for styrene, cumene, and cyclohexane'],
    safetyInfo: 'GHS02 Flammable, GHS08 Known human carcinogen; handle only in certified fume hoods.',
    references: ['PubChem CID 241', 'IARC Monograph'],
    moleculeId: 'benzene',
  },
  {
    id: 'comp-water',
    categoryId: 'inorganic',
    commonName: 'Water',
    iupacName: 'Oxidane',
    formula: 'H₂O',
    molecularWeight: '18.015 g/mol',
    structureSummary: 'Bent polar triatomic molecule (104.5°) with extensive 3D hydrogen-bond network.',
    physicalProperties: [
      { label: 'Melting Point', value: '0.0 °C' },
      { label: 'Boiling Point', value: '100.0 °C' },
      { label: 'Density (4 °C)', value: '1.000 g/cm³' },
    ],
    chemicalProperties: [
      'Amphoteric: acts as both Brønsted acid and base (K_w = 1.0 × 10⁻¹⁴ at 25 °C).',
      'High dielectric constant (78.4 at 25 °C) dissolves ionic salts.',
    ],
    applications: ['Universal aqueous solvent', 'Coolant & steam power', 'Biological medium'],
    safetyInfo: 'Non-hazardous; reacts vigorously with alkali metals and water-reactive halides.',
    references: ['PubChem CID 962', 'NIST Chemistry WebBook'],
    moleculeId: 'water',
  },
  {
    id: 'comp-ammonia',
    categoryId: 'inorganic',
    commonName: 'Ammonia',
    iupacName: 'Azane',
    formula: 'NH₃',
    molecularWeight: '17.031 g/mol',
    structureSummary: 'Trigonal pyramidal molecule with one lone pair on nitrogen.',
    physicalProperties: [
      { label: 'Appearance', value: 'Colorless pungent gas' },
      { label: 'Boiling Point', value: '−33.3 °C' },
    ],
    chemicalProperties: [
      'Weak base in water (pK_b = 4.75), forming NH₄⁺ and OH⁻.',
      'Acts as a neutral σ-donor ligand in transition-metal complexes.',
    ],
    applications: ['Fertilizer production', 'Refrigerant (R-717)', 'Nitric acid feedstock'],
    safetyInfo: 'GHS05 Corrosive, GHS06 Toxic if inhaled; avoid mixing with hypochlorite bleach.',
    references: ['PubChem CID 222', 'NIOSH Pocket Guide'],
    moleculeId: 'ammonia',
  },
  {
    id: 'comp-sulfuric-acid',
    categoryId: 'acids',
    commonName: 'Sulfuric Acid',
    iupacName: 'Sulfuric acid',
    formula: 'H₂SO₄',
    molecularWeight: '98.079 g/mol',
    structureSummary: 'Tetrahedral sulfur(VI) center bonded to two =O and two –OH groups.',
    physicalProperties: [
      { label: 'Appearance', value: 'Dense oily colorless liquid' },
      { label: 'Boiling Point', value: '337 °C (decomposes)' },
      { label: 'Density', value: '1.83 g/cm³' },
    ],
    chemicalProperties: [
      'Strong diprotic mineral acid (first dissociation complete in water).',
      'Concentrated acid is a strong dehydrating and oxidizing agent.',
    ],
    applications: ['Phosphate fertilizer manufacturing', 'Lead-acid batteries', 'Catalyst in esterification'],
    safetyInfo: 'GHS05 Severely corrosive; always add acid slowly to water with PPE in a lab.',
    references: ['PubChem CID 1118', 'CRC Handbook'],
  },
  {
    id: 'comp-acetic-acid',
    categoryId: 'acids',
    commonName: 'Acetic Acid',
    iupacName: 'Acetic acid',
    formula: 'CH₃COOH',
    molecularWeight: '60.052 g/mol',
    structureSummary: 'Methyl group attached to a planar carboxylic acid functional group.',
    physicalProperties: [
      { label: 'Melting Point', value: '16.6 °C (glacial)' },
      { label: 'Boiling Point', value: '117.9 °C' },
    ],
    chemicalProperties: [
      'Weak monoprotic organic acid (pKₐ = 4.76 at 25 °C).',
      'Forms acetate buffers and reacts with alcohols to yield esters.',
    ],
    applications: ['Vinegar (4–8% aqueous)', 'Polymer & solvent synthesis', 'Analytical buffers'],
    safetyInfo: 'Glacial (>99%) acetic acid is GHS02 Flammable and GHS05 Corrosive.',
    references: ['PubChem CID 176', 'NIST Chemistry WebBook'],
    moleculeId: 'acetic-acid',
  },
  {
    id: 'comp-naoh',
    categoryId: 'bases',
    commonName: 'Sodium Hydroxide',
    iupacName: 'Sodium hydroxide',
    formula: 'NaOH',
    molecularWeight: '39.997 g/mol',
    structureSummary: 'Ionic lattice of Na⁺ cations and OH⁻ hydroxide anions.',
    physicalProperties: [
      { label: 'Appearance', value: 'White hygroscopic pellets/flakes' },
      { label: 'Melting Point', value: '323 °C' },
    ],
    chemicalProperties: [
      'Strong Arrhenius & Brønsted base; dissociates completely in water (exothermic).',
      'Absorbs atmospheric CO₂ to form sodium carbonate.',
    ],
    applications: ['Pulp & paper processing', 'Soap saponification', 'Acid–base titrations'],
    safetyInfo: 'GHS05 Corrosive; causes severe skin/eye burns; store in airtight containers.',
    references: ['PubChem CID 14798', 'Merck Index'],
  },
  {
    id: 'comp-caoh2',
    categoryId: 'bases',
    commonName: 'Calcium Hydroxide',
    iupacName: 'Calcium dihydroxide',
    formula: 'Ca(OH)₂',
    molecularWeight: '74.093 g/mol',
    structureSummary: 'Layered ionic crystal containing Ca²⁺ and OH⁻ ions.',
    physicalProperties: [
      { label: 'Appearance', value: 'White powder (slaked lime)' },
      { label: 'Solubility (20 °C)', value: '1.73 g/L (limewater)' },
    ],
    chemicalProperties: [
      'Moderately soluble strong base; aqueous solution turns milky with CO₂ (precipitates CaCO₃).',
    ],
    applications: ['Mortar & plaster', 'Water treatment pH adjustment', 'CO₂ qualitative test'],
    safetyInfo: 'GHS05 Serious eye damage and skin irritation; wear dust mask and goggles.',
    references: ['PubChem CID 6093208'],
  },
  {
    id: 'comp-nacl',
    categoryId: 'salts',
    commonName: 'Sodium Chloride',
    iupacName: 'Sodium chloride',
    formula: 'NaCl',
    molecularWeight: '58.44 g/mol',
    structureSummary: 'Face-centered cubic (rock-salt) crystal lattice with 6:6 coordination.',
    physicalProperties: [
      { label: 'Melting Point', value: '801 °C' },
      { label: 'Boiling Point', value: '1465 °C' },
      { label: 'Solubility (25 °C)', value: '360 g/L in water' },
    ],
    chemicalProperties: [
      'Neutral ionic salt; aqueous solutions conduct electricity as strong electrolytes.',
    ],
    applications: ['Physiological saline (0.9%)', 'Chlor-alkali electrolysis', 'Food seasoning'],
    safetyInfo: 'Generally non-hazardous at normal handling levels.',
    references: ['PubChem CID 5234', 'NIST Chemistry WebBook'],
  },
  {
    id: 'comp-cuso4',
    categoryId: 'salts',
    commonName: 'Copper(II) Sulfate Pentahydrate',
    iupacName: 'Copper(2+) sulfate pentahydrate',
    formula: 'CuSO₄·5H₂O',
    molecularWeight: '249.68 g/mol',
    structureSummary: 'Triclinic blue crystals with [Cu(H₂O)₄]²⁺ coordination and lattice water.',
    physicalProperties: [
      { label: 'Appearance', value: 'Bright blue crystalline solid' },
      { label: 'Dehydration', value: 'Loses H₂O above 110 °C → white anhydrous CuSO₄' },
    ],
    chemicalProperties: [
      'Aqueous solutions are mildly acidic due to hydrolysis of [Cu(H₂O)₆]²⁺.',
      'Reacts with NH₃ to form deep-blue [Cu(NH₃)₄(H₂O)₂]²⁺.',
    ],
    applications: ['Electroplating', 'Fungicide (Bordeaux mixture)', 'Coordination chemistry'],
    safetyInfo: 'GHS07 Harmful if swallowed; GHS09 Very toxic to aquatic life.',
    references: ['PubChem CID 24463'],
  },
  {
    id: 'comp-polyethylene',
    categoryId: 'polymers',
    commonName: 'Polyethylene (HDPE/LDPE)',
    iupacName: 'Poly(methylene)',
    formula: '(C₂H₄)ₙ',
    molecularWeight: 'Variable (10⁴–10⁶ g/mol)',
    structureSummary: 'Long saturated hydrocarbon chains formed by addition polymerization of ethylene.',
    physicalProperties: [
      { label: 'Melting Range', value: '115–135 °C (density-dependent)' },
      { label: 'Density', value: '0.91–0.97 g/cm³' },
    ],
    chemicalProperties: [
      'Chemically inert to most aqueous acids, bases, and polar solvents at room temperature.',
    ],
    applications: ['Laboratory wash bottles', 'Packaging films', 'Piping & medical implants (UHMWPE)'],
    safetyInfo: 'Non-toxic solid polymer; avoid burning (releases irritating fumes).',
    references: ['IUPAC Polymer Nomenclature'],
  },
  {
    id: 'comp-ptfe',
    categoryId: 'polymers',
    commonName: 'PTFE (Teflon)',
    iupacName: 'Poly(1,1,2,2-tetrafluoroethylene)',
    formula: '(C₂F₄)ₙ',
    molecularWeight: 'Variable (>10⁵ g/mol)',
    structureSummary: 'Fluorocarbon backbone shielded by strong, polar C–F bonds.',
    physicalProperties: [
      { label: 'Melting Point', value: '327 °C' },
      { label: 'Density', value: '2.20 g/cm³' },
    ],
    chemicalProperties: [
      'Exceptional chemical resistance and low coefficient of friction.',
    ],
    applications: ['Chemical-resistant labware & stir bars', 'Non-stick coatings', 'Gaskets'],
    safetyInfo: 'Inert below 260 °C; thermal decomposition above 350 °C releases toxic fluoropolymer fumes.',
    references: ['PubChem CID 9855644'],
  },
  {
    id: 'comp-caffeine',
    categoryId: 'biomolecules',
    commonName: 'Caffeine',
    iupacName: '1,3,7-Trimethylpurine-2,6-dione',
    formula: 'C₈H₁₀N₄O₂',
    molecularWeight: '194.19 g/mol',
    structureSummary: 'Planar bicyclic purine alkaloid with three N-methyl substituents.',
    physicalProperties: [
      { label: 'Appearance', value: 'White crystalline needles/powder' },
      { label: 'Melting Point', value: '235 °C' },
    ],
    chemicalProperties: [
      'Very weak base; soluble in hot water and moderately polar organic solvents.',
    ],
    applications: ['CNS stimulant', 'Pharmaceutical formulation'],
    safetyInfo: 'GHS06/GHS07 Harmful or toxic in concentrated pure doses; keep pure powder out of reach.',
    references: ['PubChem CID 2519', 'DrugBank DB00201'],
    moleculeId: 'caffeine',
  },
  {
    id: 'comp-glucose',
    categoryId: 'biomolecules',
    commonName: 'D-Glucose',
    iupacName: '(2R,3S,4R,5R)-2,3,4,5,6-Pentahydroxyhexanal',
    formula: 'C₆H₁₂O₆',
    molecularWeight: '180.156 g/mol',
    structureSummary: 'Aldohexose monosaccharide existing predominantly as cyclic α/β-glucopyranose rings in water.',
    physicalProperties: [
      { label: 'Appearance', value: 'White crystalline solid' },
      { label: 'Melting Point', value: '146 °C (α-D-glucose)' },
    ],
    chemicalProperties: [
      'Reducing sugar (gives positive Benedict’s / Tollens’ test via open-chain aldehyde).',
      'Primary cellular energy substrate in glycolysis.',
    ],
    applications: ['Intravenous dextrose solutions', 'Fermentation feedstock', 'Biochemical energy'],
    safetyInfo: 'Non-hazardous nutrient carbohydrate.',
    references: ['PubChem CID 5793'],
  },
  {
    id: 'comp-na2co3',
    categoryId: 'industrial',
    commonName: 'Sodium Carbonate (Soda Ash)',
    iupacName: 'Disodium carbonate',
    formula: 'Na₂CO₃',
    molecularWeight: '105.99 g/mol',
    structureSummary: 'Ionic compound of Na⁺ cations and trigonal planar CO₃²⁻ anions.',
    physicalProperties: [
      { label: 'Melting Point', value: '851 °C' },
      { label: 'Appearance', value: 'White hygroscopic powder' },
    ],
    chemicalProperties: [
      'Moderately strong alkaline salt (aqueous pH ~11.5); reacts with acids to evolve CO₂.',
    ],
    applications: ['Glass manufacturing (lowers silica melting point)', 'Water softening', 'Detergents'],
    safetyInfo: 'GHS07 Causes serious eye irritation.',
    references: ['PubChem CID 10340'],
  },
  {
    id: 'comp-aspirin',
    categoryId: 'industrial',
    commonName: 'Aspirin',
    iupacName: '2-Acetoxybenzoic acid',
    formula: 'C₉H₈O₄',
    molecularWeight: '180.158 g/mol',
    structureSummary: 'Benzoic acid ring ortho-substituted with an acetate ester group.',
    physicalProperties: [
      { label: 'Melting Point', value: '135 °C' },
      { label: 'Appearance', value: 'White crystalline powder' },
    ],
    chemicalProperties: [
      'Hydrolyzes slowly in moist air to salicylic acid and acetic acid.',
    ],
    applications: ['Analgesic, antipyretic & antiplatelet pharmaceutical'],
    safetyInfo: 'GHS07 Harmful if swallowed in excess; pharmaceutical dosing guidance applies.',
    references: ['PubChem CID 2244'],
    moleculeId: 'aspirin',
  },
];

export function getCompoundById(id: string): CompoundRecord | undefined {
  return COMPOUNDS.find((c) => c.id === id);
}
