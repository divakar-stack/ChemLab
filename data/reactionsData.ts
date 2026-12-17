export interface ReactionMechanismStep {
  stage: string;
  title: string;
  description: string;
  electronMovement?: string;
}

export interface ReactionAnimationStage {
  label: string;
  speciesDisplay: string;
  explanation: string;
  accent: string;
}

export interface ReactionRecord {
  id: string;
  name: string;
  type: string;
  reactants: string[];
  products: string[];
  balancedEquation: string;
  unbalancedSample: string;
  explanation: string;
  conditions: string;
  applications: string[];
  realWorldExamples: string[];
  references: string[];
  mechanismSupported: boolean;
  mechanismClassification?: string;
  mechanismSteps?: ReactionMechanismStep[];
  animationStages: ReactionAnimationStage[];
}

export const REACTIONS: ReactionRecord[] = [
  {
    id: 'acid-base-neutralization',
    name: 'Acid–Base Neutralization (HCl + NaOH)',
    type: 'Brønsted–Lowry Neutralization',
    reactants: ['Hydrochloric Acid (HCl)', 'Sodium Hydroxide (NaOH)'],
    products: ['Sodium Chloride (NaCl)', 'Water (H₂O)'],
    balancedEquation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    unbalancedSample: 'HCl + NaOH -> NaCl + H2O',
    explanation:
      'A proton (H⁺) transfers from the strong acid HCl to the hydroxide ion (OH⁻) of NaOH, forming neutral water and dissolved sodium and chloride spectator ions.',
    conditions: 'Aqueous solution at room temperature (exothermic, ΔH° ≈ −57.3 kJ/mol).',
    applications: ['Acid–base titrations', 'Wastewater pH neutralization', 'Antacid formulation'],
    realWorldExamples: ['Neutralizing gastric acidity with antacids', 'Laboratory standardization of bases'],
    references: ['OpenStax Chemistry 2e, Ch. 4', 'IUPAC Gold Book'],
    mechanismSupported: true,
    mechanismClassification: 'Concerted Proton Transfer',
    mechanismSteps: [
      {
        stage: '1. Ion Dissociation in Water',
        title: 'Hydrated Ions',
        description: 'HCl ionizes completely to H₃O⁺ and Cl⁻, while NaOH dissociates to Na⁺ and OH⁻.',
      },
      {
        stage: '2. Proton Transfer',
        title: 'Nucleophilic Attack on H₃O⁺',
        description: 'A lone pair on hydroxide oxygen forms a new O–H bond with a proton from H₃O⁺.',
        electronMovement: 'HO⁻ lone pair → H⁺ of H₃O⁺, breaking O–H bond to release H₂O.',
      },
      {
        stage: '3. Neutralized Products',
        title: 'Water & Spectator Ions',
        description: 'Two neutral H₂O molecules remain alongside solvated Na⁺ and Cl⁻ ions.',
      },
    ],
    animationStages: [
      {
        label: 'Reactants',
        speciesDisplay: 'H₃O⁺ + OH⁻  (+ Na⁺, Cl⁻)',
        explanation: 'Hydronium ion and hydroxide ion approach each other in aqueous solution.',
        accent: '#22D3EE',
      },
      {
        label: 'Proton Transfer',
        speciesDisplay: '[H₂O···H···OH]',
        explanation: 'Hydroxide lone pair captures the proton in a rapid exothermic step.',
        accent: '#FBBF24',
      },
      {
        label: 'Products',
        speciesDisplay: '2 H₂O(l) + NaCl(aq)',
        explanation: 'Neutral water forms while Na⁺ and Cl⁻ remain dissolved as spectator ions.',
        accent: '#34D399',
      },
    ],
  },
  {
    id: 'fischer-esterification',
    name: 'Fischer Esterification',
    type: 'Nucleophilic Acyl Substitution',
    reactants: ['Acetic Acid (CH₃COOH)', 'Ethanol (C₂H₅OH)'],
    products: ['Ethyl Acetate (CH₃COOC₂H₅)', 'Water (H₂O)'],
    balancedEquation: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O',
    unbalancedSample: 'C2H4O2 + C2H6O -> C4H8O2 + H2O',
    explanation:
      'Acid-catalyzed reversible condensation of a carboxylic acid with an alcohol to yield an ester and water.',
    conditions: 'Catalytic strong acid (H₂SO₄), gentle reflux, excess alcohol or water removal to shift equilibrium.',
    applications: ['Fragrance & flavor ester synthesis', 'Green solvent manufacturing (ethyl acetate)'],
    realWorldExamples: ['Fruity aroma esters in pears and bananas', 'Polyester polymer synthesis'],
    references: ['Clayden, Organic Chemistry, Ch. 10', 'PubChem CID 8857'],
    mechanismSupported: true,
    mechanismClassification: 'Acid-Catalyzed Tetrahedral Addition–Elimination',
    mechanismSteps: [
      {
        stage: '1. Carbonyl Activation',
        title: 'Protonation of C=O',
        description: 'Acid catalyst protonates the carbonyl oxygen, increasing electrophilicity of the carbonyl carbon.',
        electronMovement: 'C=O lone pair → H⁺ catalyst.',
      },
      {
        stage: '2. Nucleophilic Attack',
        title: 'Tetrahedral Intermediate',
        description: 'Ethanol oxygen attacks the activated carbonyl carbon to form a tetrahedral intermediate.',
        electronMovement: 'R–OH lone pair → carbonyl C; C=O π electrons → O.',
      },
      {
        stage: '3. Water Elimination',
        title: 'Ester Formation',
        description: 'Proton transfer converts –OH into a good leaving group (–OH₂⁺), which departs as H₂O.',
        electronMovement: 'O lone pair reforms C=O while H₂O departs.',
      },
    ],
    animationStages: [
      {
        label: 'Reactants',
        speciesDisplay: 'CH₃COOH + C₂H₅OH',
        explanation: 'Carboxylic acid and alcohol in the presence of catalytic H⁺.',
        accent: '#22D3EE',
      },
      {
        label: 'Tetrahedral Intermediate',
        speciesDisplay: 'CH₃C(OH)(OH₂⁺)(OC₂H₅)',
        explanation: 'Nucleophilic alcohol addition creates a protonated tetrahedral intermediate.',
        accent: '#A78BFA',
      },
      {
        label: 'Products',
        speciesDisplay: 'CH₃COOC₂H₅ + H₂O',
        explanation: 'Water leaves and the C=O double bond reforms, yielding ethyl acetate.',
        accent: '#2DD4BF',
      },
    ],
  },
  {
    id: 'methane-combustion',
    name: 'Complete Combustion of Methane',
    type: 'Exothermic Redox Combustion',
    reactants: ['Methane (CH₄)', 'Oxygen (O₂)'],
    products: ['Carbon Dioxide (CO₂)', 'Water (H₂O)'],
    balancedEquation: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)',
    unbalancedSample: 'CH4 + O2 -> CO2 + H2O',
    explanation:
      'Complete oxidation of methane in excess oxygen releases thermal energy (ΔH° = −890 kJ/mol) while converting carbon to CO₂ and hydrogen to H₂O.',
    conditions: 'Ignition source and sufficient oxygen (lean/stoichiometric air–fuel ratio).',
    applications: ['Heating & power generation', 'Calorimetry enthalpy standard'],
    realWorldExamples: ['Natural gas laboratory Bunsen burners', 'Combined-cycle gas turbines'],
    references: ['NIST Chemistry WebBook', 'OpenStax Chemistry 2e, Ch. 5'],
    mechanismSupported: false,
    animationStages: [
      {
        label: 'Reactants',
        speciesDisplay: 'CH₄(g) + 2 O₂(g)',
        explanation: 'One methane molecule and two dioxygen molecules prior to ignition.',
        accent: '#22D3EE',
      },
      {
        label: 'Bond Cleavage & Oxidation',
        speciesDisplay: 'C–H & O=O cleavage (ΔH < 0)',
        explanation: 'Activation energy initiates radical oxidation, breaking C–H and O=O bonds.',
        accent: '#FB7185',
      },
      {
        label: 'Products',
        speciesDisplay: 'CO₂(g) + 2 H₂O(g)',
        explanation: 'Stronger C=O and O–H bonds form, releasing net thermal energy.',
        accent: '#34D399',
      },
    ],
  },
  {
    id: 'haber-bosch',
    name: 'Haber–Bosch Ammonia Synthesis',
    type: 'Catalytic Reversible Synthesis',
    reactants: ['Nitrogen (N₂)', 'Hydrogen (H₂)'],
    products: ['Ammonia (NH₃)'],
    balancedEquation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
    unbalancedSample: 'N2 + H2 -> NH3',
    explanation:
      'Heterogeneous iron-catalyzed hydrogenation of atmospheric dinitrogen into ammonia under high pressure.',
    conditions: '400–450 °C, 150–250 bar, promoted Fe catalyst (ΔH° = −92.4 kJ/mol).',
    applications: ['Global nitrogen fertilizer production', 'Industrial chemical feedstock'],
    realWorldExamples: ['Agricultural ammonia & urea manufacturing'],
    references: ['Atkins’ Physical Chemistry', 'Nobel Prize in Chemistry 1918 (Fritz Haber)'],
    mechanismSupported: false,
    animationStages: [
      {
        label: 'Reactants',
        speciesDisplay: 'N₂(g) + 3 H₂(g)',
        explanation: 'Four gas molecules (1 N₂ + 3 H₂) adsorb onto the iron catalyst surface.',
        accent: '#60A5FA',
      },
      {
        label: 'Surface Dissociation',
        speciesDisplay: '2 N(ads) + 6 H(ads)',
        explanation: 'The catalyst weakens the strong N≡N triple bond into adsorbed atomic N and H.',
        accent: '#FBBF24',
      },
      {
        label: 'Products',
        speciesDisplay: '2 NH₃(g)',
        explanation: 'Stepwise hydrogenation forms two NH₃ molecules, decreasing total gas moles (4 → 2).',
        accent: '#2DD4BF',
      },
    ],
  },
  {
    id: 'sn2-bromomethane',
    name: 'SN2 Substitution of Bromomethane',
    type: 'Bimolecular Nucleophilic Substitution',
    reactants: ['Bromomethane (CH₃Br)', 'Hydroxide Ion (OH⁻)'],
    products: ['Methanol (CH₃OH)', 'Bromide Ion (Br⁻)'],
    balancedEquation: 'CH₃Br + OH⁻ → CH₃OH + Br⁻',
    unbalancedSample: 'CH3Br + NaOH -> CH3OH + NaBr',
    explanation:
      'A concerted single-step substitution where hydroxide attacks carbon from the side opposite the leaving bromide ion.',
    conditions: 'Polar aprotic or aqueous–organic solvent, second-order kinetics: Rate = k[CH₃Br][OH⁻].',
    applications: ['Functional group interconversion', 'Stereoselective synthesis'],
    realWorldExamples: ['Inversion of chiral centers in pharmaceutical synthesis'],
    references: ['Clayden, Organic Chemistry, Ch. 15'],
    mechanismSupported: true,
    mechanismClassification: 'Concerted SN2 Backside Attack',
    mechanismSteps: [
      {
        stage: '1. Backside Approach',
        title: 'Nucleophile Alignment',
        description: 'OH⁻ approaches carbon 180° opposite the C–Br bond.',
        electronMovement: 'HO⁻ lone pair → C–Br σ* antibonding orbital.',
      },
      {
        stage: '2. Pentacoordinate Transition State',
        title: 'Umbrella Inversion',
        description: 'Carbon passes through a trigonal bipyramidal transition state with partial C–O and C–Br bonds.',
      },
      {
        stage: '3. Leaving Group Departure',
        title: 'Product Formation',
        description: 'Bromide departs with the bonding electron pair, leaving inverted methanol.',
      },
    ],
    animationStages: [
      {
        label: 'Reactants',
        speciesDisplay: 'HO⁻  +  H₃C–Br',
        explanation: 'Hydroxide approaches carbon opposite the C–Br bond.',
        accent: '#22D3EE',
      },
      {
        label: 'Transition State',
        speciesDisplay: '[HO···CH₃···Br]⁻',
        explanation: 'Planar CH₃ umbrella inverts as C–O forms and C–Br breaks simultaneously.',
        accent: '#A78BFA',
      },
      {
        label: 'Products',
        speciesDisplay: 'HO–CH₃  +  Br⁻',
        explanation: 'Methanol is formed with inverted configuration and Br⁻ departs.',
        accent: '#34D399',
      },
    ],
  },
];

export function getReactionById(id: string): ReactionRecord | undefined {
  return REACTIONS.find((r) => r.id === id);
}
