import { SourcedValue } from '@/services/chemistryDataService';

export interface MoleculeAtom {
  id: number;
  element: string;
  x: number; // Normalized 2D (-1..1) or Angstrom 3D
  y: number;
  z: number;
  x2d: number; // 0..1 canvas space
  y2d: number; // 0..1 canvas space
  hybridization?: string;
}

export interface MoleculeBond {
  from: number;
  to: number;
  order: 1 | 2 | 3 | 1.5; // 1.5 = aromatic
  lengthPm?: number;
}

export interface MoleculeRecord {
  id: string;
  commonName: string;
  iupacName: string;
  formula: string;
  molecularWeight: SourcedValue<string>;
  smiles: string;
  pubchemCid: number;
  geometry: string;
  bondSummary: string;
  description: string;
  conformerNote: string;
  properties: {
    hBondDonors: SourcedValue<number>;
    hBondAcceptors: SourcedValue<number>;
    rotatableBonds: SourcedValue<number>;
    tpsa: SourcedValue<string>;
    logP: SourcedValue<number>;
    meltingPoint: SourcedValue<string>;
    boilingPoint: SourcedValue<string>;
    dipoleMoment: SourcedValue<string>;
  };
  applications: string[];
  references: string[];
  atoms: MoleculeAtom[];
  bonds: MoleculeBond[];
}

export const MOLECULES: MoleculeRecord[] = [
  {
    id: 'water',
    commonName: 'Water',
    iupacName: 'Oxidane',
    formula: 'H₂O',
    molecularWeight: { value: '18.015 g/mol', provenance: 'verified', source: 'PubChem CID 962' },
    smiles: 'O',
    pubchemCid: 962,
    geometry: 'Bent (104.5°)',
    bondSummary: '2 polar covalent O–H single bonds; sp³ oxygen with 2 lone pairs',
    description:
      'Universal polar solvent essential to biochemical systems, featuring strong intermolecular hydrogen bonding.',
    conformerNote: 'Educational 3D geometry based on standard gas-phase bond angle (104.5°) and O–H length (0.96 Å).',
    properties: {
      hBondDonors: { value: 1, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 1, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '1.0 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: -0.7, provenance: 'estimated', source: 'XLogP3' },
      meltingPoint: { value: '0.0 °C (273.15 K)', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '100.0 °C (373.15 K)', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '1.85 D', provenance: 'verified', source: 'CRC Handbook' },
    },
    applications: ['Universal aqueous solvent', 'Thermal heat-transfer medium', 'Biological hydration & reactions'],
    references: ['PubChem CID 962', 'NIST Chemistry WebBook'],
    atoms: [
      { id: 0, element: 'O', x: 0, y: 0.12, z: 0, x2d: 0.5, y2d: 0.42, hybridization: 'sp³' },
      { id: 1, element: 'H', x: -0.76, y: -0.47, z: 0, x2d: 0.28, y2d: 0.68, hybridization: '1s' },
      { id: 2, element: 'H', x: 0.76, y: -0.47, z: 0, x2d: 0.72, y2d: 0.68, hybridization: '1s' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1, lengthPm: 96 },
      { from: 0, to: 2, order: 1, lengthPm: 96 },
    ],
  },
  {
    id: 'methane',
    commonName: 'Methane',
    iupacName: 'Methane',
    formula: 'CH₄',
    molecularWeight: { value: '16.043 g/mol', provenance: 'verified', source: 'PubChem CID 297' },
    smiles: 'C',
    pubchemCid: 297,
    geometry: 'Tetrahedral (109.5°)',
    bondSummary: '4 equivalent nonpolar C–H σ bonds around sp³ carbon',
    description:
      'Simplest alkane and primary component of natural gas; classic example of symmetric tetrahedral geometry.',
    conformerNote: 'Educational 3D tetrahedral conformer (C–H = 1.09 Å).',
    properties: {
      hBondDonors: { value: 0, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 0, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '0 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: 1.09, provenance: 'verified', source: 'Hansch' },
      meltingPoint: { value: '−182.5 °C', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '−161.5 °C', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '0.0 D (nonpolar)', provenance: 'verified', source: 'Symmetry' },
    },
    applications: ['Natural gas fuel', 'Steam reforming feedstock for H₂', 'Precursor to methanol'],
    references: ['PubChem CID 297', 'NIST Chemistry WebBook'],
    atoms: [
      { id: 0, element: 'C', x: 0, y: 0, z: 0, x2d: 0.5, y2d: 0.5, hybridization: 'sp³' },
      { id: 1, element: 'H', x: 0, y: 1.09, z: 0, x2d: 0.5, y2d: 0.2, hybridization: '1s' },
      { id: 2, element: 'H', x: 1.03, y: -0.36, z: 0, x2d: 0.78, y2d: 0.62, hybridization: '1s' },
      { id: 3, element: 'H', x: -0.51, y: -0.36, z: 0.89, x2d: 0.3, y2d: 0.72, hybridization: '1s' },
      { id: 4, element: 'H', x: -0.51, y: -0.36, z: -0.89, x2d: 0.24, y2d: 0.42, hybridization: '1s' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1, lengthPm: 109 },
      { from: 0, to: 2, order: 1, lengthPm: 109 },
      { from: 0, to: 3, order: 1, lengthPm: 109 },
      { from: 0, to: 4, order: 1, lengthPm: 109 },
    ],
  },
  {
    id: 'ammonia',
    commonName: 'Ammonia',
    iupacName: 'Azane',
    formula: 'NH₃',
    molecularWeight: { value: '17.031 g/mol', provenance: 'verified', source: 'PubChem CID 222' },
    smiles: 'N',
    pubchemCid: 222,
    geometry: 'Trigonal Pyramidal (107°)',
    bondSummary: '3 polar N–H σ bonds + 1 lone pair on sp³ nitrogen',
    description:
      'Weak Brønsted base and key industrial nitrogen carrier produced via the Haber–Bosch process.',
    conformerNote: 'Educational 3D trigonal pyramidal conformer (N–H = 1.01 Å).',
    properties: {
      hBondDonors: { value: 1, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 1, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '1.0 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: -0.64, provenance: 'estimated', source: 'XLogP3' },
      meltingPoint: { value: '−77.7 °C', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '−33.3 °C', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '1.47 D', provenance: 'verified', source: 'CRC Handbook' },
    },
    applications: ['Nitrogen fertilizers', 'Industrial refrigeration', 'Nitric acid production'],
    references: ['PubChem CID 222', 'NIST Chemistry WebBook'],
    atoms: [
      { id: 0, element: 'N', x: 0, y: 0.35, z: 0, x2d: 0.5, y2d: 0.36, hybridization: 'sp³' },
      { id: 1, element: 'H', x: 0.94, y: -0.25, z: 0, x2d: 0.76, y2d: 0.65, hybridization: '1s' },
      { id: 2, element: 'H', x: -0.47, y: -0.25, z: 0.81, x2d: 0.24, y2d: 0.65, hybridization: '1s' },
      { id: 3, element: 'H', x: -0.47, y: -0.25, z: -0.81, x2d: 0.5, y2d: 0.76, hybridization: '1s' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1, lengthPm: 101 },
      { from: 0, to: 2, order: 1, lengthPm: 101 },
      { from: 0, to: 3, order: 1, lengthPm: 101 },
    ],
  },
  {
    id: 'carbon-dioxide',
    commonName: 'Carbon Dioxide',
    iupacName: 'Carbon dioxide',
    formula: 'CO₂',
    molecularWeight: { value: '44.009 g/mol', provenance: 'verified', source: 'PubChem CID 280' },
    smiles: 'O=C=O',
    pubchemCid: 280,
    geometry: 'Linear (180°)',
    bondSummary: '2 cumulated C=O double bonds (sp carbon)',
    description:
      'Linear greenhouse gas and key participant in photosynthesis and ocean carbonate equilibria; bond dipoles cancel by symmetry.',
    conformerNote: 'Educational 3D linear geometry (C=O = 1.16 Å).',
    properties: {
      hBondDonors: { value: 0, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 2, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '34.1 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: 0.83, provenance: 'estimated', source: 'XLogP3' },
      meltingPoint: { value: '−56.6 °C (5.1 atm)', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '−78.5 °C (sublimes)', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '0.0 D (linear)', provenance: 'verified', source: 'Symmetry' },
    },
    applications: ['Supercritical CO₂ extraction', 'Carbonated beverages', 'Fire suppression'],
    references: ['PubChem CID 280', 'NIST Chemistry WebBook'],
    atoms: [
      { id: 0, element: 'O', x: -1.16, y: 0, z: 0, x2d: 0.22, y2d: 0.5, hybridization: 'sp²' },
      { id: 1, element: 'C', x: 0, y: 0, z: 0, x2d: 0.5, y2d: 0.5, hybridization: 'sp' },
      { id: 2, element: 'O', x: 1.16, y: 0, z: 0, x2d: 0.78, y2d: 0.5, hybridization: 'sp²' },
    ],
    bonds: [
      { from: 0, to: 1, order: 2, lengthPm: 116 },
      { from: 1, to: 2, order: 2, lengthPm: 116 },
    ],
  },
  {
    id: 'ethanol',
    commonName: 'Ethanol',
    iupacName: 'Ethanol',
    formula: 'C₂H₆O',
    molecularWeight: { value: '46.069 g/mol', provenance: 'verified', source: 'PubChem CID 702' },
    smiles: 'CCO',
    pubchemCid: 702,
    geometry: 'Tetrahedral at C₁/C₂, Bent at O',
    bondSummary: 'C–C, C–O, O–H, and 5 C–H single σ bonds',
    description:
      'Primary alcohol miscible with water due to its polar hydroxyl (–OH) group capable of hydrogen bonding.',
    conformerNote: 'Educational 3D staggered conformer.',
    properties: {
      hBondDonors: { value: 1, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 1, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '20.2 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: -0.31, provenance: 'verified', source: 'Experimental' },
      meltingPoint: { value: '−114.1 °C', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '78.37 °C', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '1.69 D', provenance: 'verified', source: 'CRC Handbook' },
    },
    applications: ['Laboratory & industrial solvent', 'Antiseptic disinfectant', 'Biofuel additive'],
    references: ['PubChem CID 702', 'NIST Chemistry WebBook'],
    atoms: [
      { id: 0, element: 'C', x: -1.18, y: -0.2, z: 0, x2d: 0.26, y2d: 0.56, hybridization: 'sp³' },
      { id: 1, element: 'C', x: 0.25, y: 0.3, z: 0, x2d: 0.5, y2d: 0.42, hybridization: 'sp³' },
      { id: 2, element: 'O', x: 1.18, y: -0.75, z: 0, x2d: 0.72, y2d: 0.56, hybridization: 'sp³' },
      { id: 3, element: 'H', x: 2.06, y: -0.35, z: 0, x2d: 0.86, y2d: 0.44, hybridization: '1s' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1, lengthPm: 151 },
      { from: 1, to: 2, order: 1, lengthPm: 143 },
      { from: 2, to: 3, order: 1, lengthPm: 96 },
    ],
  },
  {
    id: 'benzene',
    commonName: 'Benzene',
    iupacName: 'Benzene',
    formula: 'C₆H₆',
    molecularWeight: { value: '78.114 g/mol', provenance: 'verified', source: 'PubChem CID 241' },
    smiles: 'c1ccccc1',
    pubchemCid: 241,
    geometry: 'Planar Hexagon (120°)',
    bondSummary: '6 equal aromatic C–C bonds (bond order 1.5, 139 pm)',
    description:
      'Archetypal aromatic hydrocarbon stabilized by 6 delocalized π electrons (Hückel 4n+2 rule, n = 1).',
    conformerNote: 'Educational planar hexagonal ring (C–C = 1.39 Å).',
    properties: {
      hBondDonors: { value: 0, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 0, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '0 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: 2.13, provenance: 'verified', source: 'Experimental' },
      meltingPoint: { value: '5.5 °C', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '80.1 °C', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '0.0 D', provenance: 'verified', source: 'Symmetry' },
    },
    applications: ['Precursor to styrene, phenol & nylon intermediates', 'Aromaticity benchmark'],
    references: ['PubChem CID 241', 'IUPAC Gold Book'],
    atoms: [
      { id: 0, element: 'C', x: 1.39, y: 0, z: 0, x2d: 0.74, y2d: 0.5, hybridization: 'sp²' },
      { id: 1, element: 'C', x: 0.695, y: 1.2, z: 0, x2d: 0.62, y2d: 0.25, hybridization: 'sp²' },
      { id: 2, element: 'C', x: -0.695, y: 1.2, z: 0, x2d: 0.38, y2d: 0.25, hybridization: 'sp²' },
      { id: 3, element: 'C', x: -1.39, y: 0, z: 0, x2d: 0.26, y2d: 0.5, hybridization: 'sp²' },
      { id: 4, element: 'C', x: -0.695, y: -1.2, z: 0, x2d: 0.38, y2d: 0.75, hybridization: 'sp²' },
      { id: 5, element: 'C', x: 0.695, y: -1.2, z: 0, x2d: 0.62, y2d: 0.75, hybridization: 'sp²' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1.5, lengthPm: 139 },
      { from: 1, to: 2, order: 1.5, lengthPm: 139 },
      { from: 2, to: 3, order: 1.5, lengthPm: 139 },
      { from: 3, to: 4, order: 1.5, lengthPm: 139 },
      { from: 4, to: 5, order: 1.5, lengthPm: 139 },
      { from: 5, to: 0, order: 1.5, lengthPm: 139 },
    ],
  },
  {
    id: 'acetic-acid',
    commonName: 'Acetic Acid',
    iupacName: 'Acetic acid',
    formula: 'CH₃COOH',
    molecularWeight: { value: '60.052 g/mol', provenance: 'verified', source: 'PubChem CID 176' },
    smiles: 'CC(=O)O',
    pubchemCid: 176,
    geometry: 'Planar Carboxyl (sp²) + Tetrahedral Methyl (sp³)',
    bondSummary: 'C–C, C=O, C–O, O–H, and 3 C–H bonds',
    description:
      'Weak carboxylic acid (pKₐ = 4.76) responsible for the sour taste of vinegar and widely used in esterification and buffer systems.',
    conformerNote: 'Educational 3D conformer.',
    properties: {
      hBondDonors: { value: 1, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 2, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '37.3 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: -0.17, provenance: 'verified', source: 'Experimental' },
      meltingPoint: { value: '16.6 °C', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: '117.9 °C', provenance: 'verified', source: 'NIST' },
      dipoleMoment: { value: '1.74 D', provenance: 'verified', source: 'CRC Handbook' },
    },
    applications: ['Acetate buffers', 'Vinyl acetate & PET polymer production', 'Food preservation (vinegar)'],
    references: ['PubChem CID 176', 'NIST Chemistry WebBook'],
    atoms: [
      { id: 0, element: 'C', x: -1.2, y: 0, z: 0, x2d: 0.24, y2d: 0.55, hybridization: 'sp³' },
      { id: 1, element: 'C', x: 0.28, y: 0.1, z: 0, x2d: 0.5, y2d: 0.5, hybridization: 'sp²' },
      { id: 2, element: 'O', x: 0.95, y: 1.15, z: 0, x2d: 0.62, y2d: 0.24, hybridization: 'sp²' },
      { id: 3, element: 'O', x: 0.95, y: -1.05, z: 0, x2d: 0.7, y2d: 0.68, hybridization: 'sp³' },
      { id: 4, element: 'H', x: 1.9, y: -0.95, z: 0, x2d: 0.84, y2d: 0.64, hybridization: '1s' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1, lengthPm: 150 },
      { from: 1, to: 2, order: 2, lengthPm: 121 },
      { from: 1, to: 3, order: 1, lengthPm: 136 },
      { from: 3, to: 4, order: 1, lengthPm: 97 },
    ],
  },
  {
    id: 'caffeine',
    commonName: 'Caffeine',
    iupacName: '1,3,7-Trimethylpurine-2,6-dione',
    formula: 'C₈H₁₀N₄O₂',
    molecularWeight: { value: '194.19 g/mol', provenance: 'verified', source: 'PubChem CID 2519' },
    smiles: 'CN1C=NC2=C1C(=O)N(C(=O)N2C)C',
    pubchemCid: 2519,
    geometry: 'Planar Bicyclic Purine Ring',
    bondSummary: 'Fused pyrimidinedione & imidazole rings with 3 methyl groups and 2 carbonyls',
    description:
      'Natural methylxanthine alkaloid that acts as an adenosine receptor antagonist in the central nervous system.',
    conformerNote: 'Educational 3D planar purine conformer (not X-ray crystal coordinates).',
    properties: {
      hBondDonors: { value: 0, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 3, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 0, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '58.4 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: -0.07, provenance: 'verified', source: 'Experimental' },
      meltingPoint: { value: '235 °C', provenance: 'verified', source: 'Merck Index' },
      boilingPoint: { value: null, provenance: 'unavailable', source: 'Sublimes before boiling at 1 atm' },
      dipoleMoment: { value: '3.64 D', provenance: 'verified', source: 'Literature' },
    },
    applications: ['Central nervous system stimulant', 'Pharmaceutical analgesic adjuvant', 'Alkaloid spectroscopy standard'],
    references: ['PubChem CID 2519', 'DrugBank DB00201'],
    atoms: [
      { id: 0, element: 'N', x: -1.2, y: 0.6, z: 0, x2d: 0.26, y2d: 0.42, hybridization: 'sp²' },
      { id: 1, element: 'C', x: -1.2, y: -0.7, z: 0, x2d: 0.26, y2d: 0.66, hybridization: 'sp²' },
      { id: 2, element: 'N', x: 0, y: -1.35, z: 0, x2d: 0.43, y2d: 0.78, hybridization: 'sp²' },
      { id: 3, element: 'C', x: 1.15, y: -0.7, z: 0, x2d: 0.59, y2d: 0.66, hybridization: 'sp²' },
      { id: 4, element: 'C', x: 1.15, y: 0.65, z: 0, x2d: 0.59, y2d: 0.42, hybridization: 'sp²' },
      { id: 5, element: 'C', x: 0, y: 1.3, z: 0, x2d: 0.43, y2d: 0.3, hybridization: 'sp²' },
      { id: 6, element: 'N', x: 2.35, y: 1.0, z: 0, x2d: 0.76, y2d: 0.35, hybridization: 'sp²' },
      { id: 7, element: 'C', x: 3.1, y: 0, z: 0, x2d: 0.87, y2d: 0.54, hybridization: 'sp²' },
      { id: 8, element: 'N', x: 2.35, y: -1.0, z: 0, x2d: 0.76, y2d: 0.73, hybridization: 'sp²' },
      { id: 9, element: 'O', x: -2.25, y: -1.35, z: 0, x2d: 0.12, y2d: 0.78, hybridization: 'sp²' },
      { id: 10, element: 'O', x: 0, y: 2.5, z: 0, x2d: 0.43, y2d: 0.12, hybridization: 'sp²' },
      { id: 11, element: 'C', x: -2.35, y: 1.3, z: 0, x2d: 0.12, y2d: 0.3, hybridization: 'sp³' },
      { id: 12, element: 'C', x: 0, y: -2.75, z: 0, x2d: 0.43, y2d: 0.92, hybridization: 'sp³' },
      { id: 13, element: 'C', x: 2.85, y: 2.3, z: 0, x2d: 0.82, y2d: 0.17, hybridization: 'sp³' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 1, to: 2, order: 1 },
      { from: 2, to: 3, order: 1 },
      { from: 3, to: 4, order: 2 },
      { from: 4, to: 5, order: 1 },
      { from: 5, to: 0, order: 1 },
      { from: 4, to: 6, order: 1 },
      { from: 6, to: 7, order: 1 },
      { from: 7, to: 8, order: 2 },
      { from: 8, to: 3, order: 1 },
      { from: 1, to: 9, order: 2 },
      { from: 5, to: 10, order: 2 },
      { from: 0, to: 11, order: 1 },
      { from: 2, to: 12, order: 1 },
      { from: 6, to: 13, order: 1 },
    ],
  },
  {
    id: 'aspirin',
    commonName: 'Aspirin',
    iupacName: '2-Acetoxybenzoic acid',
    formula: 'C₉H₈O₄',
    molecularWeight: { value: '180.158 g/mol', provenance: 'verified', source: 'PubChem CID 2244' },
    smiles: 'CC(=O)OC1=CC=CC=C1C(=O)O',
    pubchemCid: 2244,
    geometry: 'Planar Aromatic Core with Ester & Carboxyl Substituents',
    bondSummary: 'Aromatic benzene ring ortho-substituted with carboxylic acid and acetate ester',
    description:
      'Nonsteroidal anti-inflammatory drug (NSAID) that irreversibly acetylates cyclooxygenase (COX) enzymes.',
    conformerNote: 'Educational 3D conformer.',
    properties: {
      hBondDonors: { value: 1, provenance: 'verified', source: 'PubChem' },
      hBondAcceptors: { value: 4, provenance: 'verified', source: 'PubChem' },
      rotatableBonds: { value: 3, provenance: 'verified', source: 'PubChem' },
      tpsa: { value: '63.6 Å²', provenance: 'estimated', source: 'Computed descriptor' },
      logP: { value: 1.19, provenance: 'verified', source: 'Experimental' },
      meltingPoint: { value: '135 °C', provenance: 'verified', source: 'NIST' },
      boilingPoint: { value: null, provenance: 'unavailable', source: 'Decomposes above 140 °C' },
      dipoleMoment: { value: null, provenance: 'unavailable', source: 'Conformer-dependent' },
    },
    applications: ['Analgesic & antipyretic medicine', 'Antiplatelet cardiovascular therapy'],
    references: ['PubChem CID 2244', 'WHO Essential Medicines'],
    atoms: [
      { id: 0, element: 'C', x: 0, y: 1.2, z: 0, x2d: 0.42, y2d: 0.28, hybridization: 'sp²' },
      { id: 1, element: 'C', x: 1.05, y: 0.6, z: 0, x2d: 0.56, y2d: 0.4, hybridization: 'sp²' },
      { id: 2, element: 'C', x: 1.05, y: -0.6, z: 0, x2d: 0.56, y2d: 0.62, hybridization: 'sp²' },
      { id: 3, element: 'C', x: 0, y: -1.2, z: 0, x2d: 0.42, y2d: 0.74, hybridization: 'sp²' },
      { id: 4, element: 'C', x: -1.05, y: -0.6, z: 0, x2d: 0.28, y2d: 0.62, hybridization: 'sp²' },
      { id: 5, element: 'C', x: -1.05, y: 0.6, z: 0, x2d: 0.28, y2d: 0.4, hybridization: 'sp²' },
      { id: 6, element: 'C', x: 2.2, y: 1.3, z: 0, x2d: 0.74, y2d: 0.28, hybridization: 'sp²' },
      { id: 7, element: 'O', x: 2.2, y: 2.5, z: 0, x2d: 0.74, y2d: 0.12, hybridization: 'sp²' },
      { id: 8, element: 'O', x: 3.3, y: 0.7, z: 0, x2d: 0.88, y2d: 0.4, hybridization: 'sp³' },
      { id: 9, element: 'O', x: 2.2, y: -1.3, z: 0.4, x2d: 0.74, y2d: 0.72, hybridization: 'sp³' },
      { id: 10, element: 'C', x: 3.3, y: -1.9, z: 0.4, x2d: 0.88, y2d: 0.82, hybridization: 'sp²' },
    ],
    bonds: [
      { from: 0, to: 1, order: 1.5 },
      { from: 1, to: 2, order: 1.5 },
      { from: 2, to: 3, order: 1.5 },
      { from: 3, to: 4, order: 1.5 },
      { from: 4, to: 5, order: 1.5 },
      { from: 5, to: 0, order: 1.5 },
      { from: 1, to: 6, order: 1 },
      { from: 6, to: 7, order: 2 },
      { from: 6, to: 8, order: 1 },
      { from: 2, to: 9, order: 1 },
      { from: 9, to: 10, order: 1 },
    ],
  },
];

export function getMoleculeById(id: string): MoleculeRecord | undefined {
  return MOLECULES.find((m) => m.id === id);
}
