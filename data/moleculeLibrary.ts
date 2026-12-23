import { MOLECULES, MoleculeRecord } from './moleculesData';
import { REFERENCE_MOLECULES, ReferenceMolecule } from './molecules';

export type MoleculeDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UnifiedMolecule {
  id: string;
  name: string;
  formula: string;
  molecularWeightLabel: string;
  category: string;
  keyProperty: string;
  difficulty: MoleculeDifficulty;
  localRecord?: MoleculeRecord;
  /** True when full 2D & 3D coordinates are bundled in MOLECULES */
  hasInstantLocalModel: boolean;
}

const ATOMIC_MASSES: Record<string, number> = {
  H: 1.008,
  D: 2.014,
  He: 4.0026,
  Li: 6.94,
  Be: 9.0122,
  B: 10.81,
  C: 12.011,
  N: 14.007,
  O: 15.999,
  F: 18.998,
  Ne: 20.18,
  Na: 22.99,
  Mg: 24.305,
  Al: 26.982,
  Si: 28.085,
  P: 30.974,
  S: 32.06,
  Cl: 35.45,
  Ar: 39.948,
  K: 39.098,
  Ca: 40.078,
  Ti: 47.867,
  V: 50.942,
  Cr: 51.996,
  Mn: 54.938,
  Fe: 55.845,
  Co: 58.933,
  Ni: 58.693,
  Cu: 63.546,
  Zn: 65.38,
  Br: 79.904,
  Kr: 83.798,
  Pd: 106.42,
  Ag: 107.868,
  Sn: 118.71,
  I: 126.904,
  Xe: 131.293,
  Pt: 195.084,
  Au: 196.967,
  Hg: 200.592,
  Pb: 207.2,
};

function computeFormulaWeight(formula: string): string {
  const plain = formula
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/[⁺⁻·\s]/g, '');

  // Skip polymeric/generic formulas with n or R or brackets with charges that don't parse cleanly
  if (/[Rn]/.test(plain) && !/Rn/.test(plain)) return 'Polymer / Generic';
  if (/[^A-Za-z0-9()[\]]/.test(plain)) return 'Complex Ion';

  const stack: number[] = [0];
  let i = 0;
  while (i < plain.length) {
    const ch = plain[i];
    if (ch === '(' || ch === '[') {
      stack.push(0);
      i++;
    } else if (ch === ')' || ch === ']') {
      i++;
      let numStr = '';
      while (i < plain.length && /\d/.test(plain[i])) {
        numStr += plain[i++];
      }
      const mult = numStr ? parseInt(numStr, 10) : 1;
      const top = stack.pop() ?? 0;
      if (stack.length === 0) return '—';
      stack[stack.length - 1] += top * mult;
    } else if (/[A-Z]/.test(ch)) {
      let sym = ch;
      i++;
      if (i < plain.length && /[a-z]/.test(plain[i])) {
        sym += plain[i++];
      }
      let numStr = '';
      while (i < plain.length && /\d/.test(plain[i])) {
        numStr += plain[i++];
      }
      const count = numStr ? parseInt(numStr, 10) : 1;
      const mass = ATOMIC_MASSES[sym];
      if (!mass) return '—';
      stack[stack.length - 1] += mass * count;
    } else {
      return '—';
    }
  }

  const total = stack[0];
  if (!total || stack.length !== 1) return '—';
  return `${total.toFixed(2)} g/mol`;
}

const LOCAL_BY_NAME = new Map<string, MoleculeRecord>(
  MOLECULES.map((m) => [m.commonName.toLowerCase(), m])
);

const BEGINNER_NAMES = new Set([
  'water',
  'hydrogen peroxide',
  'heavy water',
  'ammonia',
  'carbon monoxide',
  'carbon dioxide',
  'carbon disulfide',
  'dioxygen',
  'ozone',
  'dinitrogen',
  'nitric oxide',
  'nitrogen dioxide',
  'nitrous oxide',
  'sulfur dioxide',
  'sulfur trioxide',
  'hydrogen sulfide',
  'boron trifluoride',
  'hydrogen fluoride',
  'hydrogen chloride',
  'hydrogen bromide',
  'hydrogen iodide',
  'sulfuric acid',
  'nitric acid',
  'phosphoric acid',
  'carbonic acid',
  'sodium hydroxide',
  'sodium chloride',
  'methane',
  'ethane',
  'propane',
  'ethene (ethylene)',
  'ethyne (acetylene)',
  'methanol',
  'ethanol',
  'formaldehyde',
  'acetaldehyde',
  'acetone',
  'formic acid',
  'acetic acid',
  'urea',
]);

const ADVANCED_KEYWORDS = [
  'ferrocene',
  'cisplatin',
  'wilkinson',
  'grubbs',
  'zeise',
  'carbonyl',
  'complex',
  'chelate',
  'crown',
  'cryptand',
  'fullerene',
  'buckminsterfullerene',
  'graphene',
  'nanotube',
  'borazine',
  'diborane',
  'porphyrin',
  'heme',
  'chlorophyll',
  'hemoglobin',
  'taxol',
  'paclitaxel',
  'morphine',
  'quinine',
  'strychnine',
  'cholesterol',
  'testosterone',
  'estradiol',
  'atp',
  'adenosine triphosphate',
  'nad',
  'dna',
  'rna',
  'kevlar',
  'nylon',
  'teflon',
  'bakelite',
  'silicone',
  'metallocene',
  'organometallic',
  'ylide',
  'carbene',
  'diazonium',
  'grignard',
  'gilman',
  'lithium aluminum',
  'sodium borohydride',
  'dibal',
  'dess–martin',
  'm-cpba',
  'osmium',
  'palladium',
];

export function classifyMoleculeDifficulty(mol: {
  name: string;
  formula: string;
  category: string;
  keyProperty: string;
}): MoleculeDifficulty {
  const lowerName = mol.name.toLowerCase();
  const lowerProp = mol.keyProperty.toLowerCase();

  if (BEGINNER_NAMES.has(lowerName)) {
    return 'Beginner';
  }

  if (
    mol.category === 'Organometallics & Coordination' ||
    ADVANCED_KEYWORDS.some((kw) => lowerName.includes(kw) || lowerProp.includes(kw))
  ) {
    return 'Advanced';
  }

  if (
    mol.category === 'Biomolecules' &&
    (lowerName.includes('vitamin') ||
      lowerName.includes('penicillin') ||
      lowerName.includes('insulin') ||
      lowerName.includes('dopamine') ||
      lowerName.includes('serotonin') ||
      lowerName.includes('adrenaline'))
  ) {
    return 'Advanced';
  }

  return 'Intermediate';
}

function mapReferenceMolecule(ref: ReferenceMolecule): UnifiedMolecule {
  const local = LOCAL_BY_NAME.get(ref.name.toLowerCase());
  return {
    id: ref.id,
    name: ref.name,
    formula: ref.formula,
    molecularWeightLabel:
      local?.molecularWeight.value ?? computeFormulaWeight(ref.formula),
    category: ref.category,
    keyProperty: ref.keyProperty,
    difficulty: classifyMoleculeDifficulty(ref),
    localRecord: local,
    hasInstantLocalModel: Boolean(local),
  };
}

const unifiedRef: UnifiedMolecule[] = REFERENCE_MOLECULES.map(mapReferenceMolecule);

// Preserve any local MOLECULES not present by exact name in REFERENCE_MOLECULES (e.g. Sodium Chloride)
const refNamesLower = new Set(REFERENCE_MOLECULES.map((r) => r.name.toLowerCase()));
const extraLocal: UnifiedMolecule[] = MOLECULES.filter(
  (m) => !refNamesLower.has(m.commonName.toLowerCase())
).map((m) => ({
  id: m.id,
  name: m.commonName,
  formula: m.formula,
  molecularWeightLabel: m.molecularWeight.value ?? computeFormulaWeight(m.formula),
  category: 'Inorganic & Bonding',
  keyProperty: `${m.geometry} · ${m.bondSummary}`,
  difficulty: classifyMoleculeDifficulty({
    name: m.commonName,
    formula: m.formula,
    category: 'Inorganic & Bonding',
    keyProperty: m.description,
  }),
  localRecord: m,
  hasInstantLocalModel: true,
}));

export const UNIFIED_MOLECULES: UnifiedMolecule[] = [...unifiedRef, ...extraLocal];

export function getUnifiedMoleculeById(id: string): UnifiedMolecule | undefined {
  return (
    UNIFIED_MOLECULES.find((m) => m.id === id) ??
    UNIFIED_MOLECULES.find((m) => m.localRecord?.id === id)
  );
}
