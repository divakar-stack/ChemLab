import { getMoleculeById, MOLECULES, MoleculeRecord } from '../../data/moleculesData';
import { computeFormulaMass } from '../calculatorEngine';

export interface VirtualLabMoleculeView {
  record: MoleculeRecord;
  calculatedMass: number | null;
  provenance: string;
  conformerStatus: 'representative-3d' | 'verified-experimental';
  inchiNote: string;
}

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

export function normalizeFormulaSubscripts(formula: string): string {
  return formula.replace(/[₀-₉]/g, (ch) => {
    const idx = SUBSCRIPT_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

export function getVirtualLabMolecule(id: string): VirtualLabMoleculeView | undefined {
  const record = getMoleculeById(id);
  if (!record) return undefined;

  const massRes = computeFormulaMass(normalizeFormulaSubscripts(record.formula));
  return {
    record,
    calculatedMass: massRes ? Number(massRes.mass.toFixed(3)) : null,
    provenance: 'ChemLab Verified Local Dataset (PubChem / IUPAC aligned)',
    conformerStatus: 'representative-3d',
    inchiNote: 'InChI available via live PubChem lookup in Molecular Explorer',
  };
}

export function searchVirtualLabMolecules(query: string): MoleculeRecord[] {
  const q = normalizeFormulaSubscripts(query.trim()).toLowerCase();
  if (!q) return MOLECULES;
  return MOLECULES.filter(
    (m) =>
      m.commonName.toLowerCase().includes(q) ||
      m.iupacName.toLowerCase().includes(q) ||
      normalizeFormulaSubscripts(m.formula).toLowerCase().includes(q) ||
      m.smiles.toLowerCase().includes(q)
  );
}
