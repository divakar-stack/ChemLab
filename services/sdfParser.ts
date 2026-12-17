import { MoleculeAtom, MoleculeBond } from '@/data/moleculesData';

export interface ParsedSdfStructure {
  atoms: MoleculeAtom[];
  bonds: MoleculeBond[];
  is3D: boolean;
}

/**
 * Parse a V2000 SDF/Molfile block (from PubChem 3D or 2D SDF) into
 * Molecule2DViewer / Molecule3DViewer compatible atom & bond arrays.
 */
export function parseSdfToStructure(sdfText: string | null | undefined): ParsedSdfStructure | null {
  if (!sdfText || !sdfText.includes('V2000')) return null;
  const lines = sdfText.split(/\r?\n/);
  const v2000Idx = lines.findIndex((l) => l.includes('V2000'));
  if (v2000Idx < 0) return null;

  const countsLine = lines[v2000Idx];
  const numAtoms = parseInt(countsLine.slice(0, 3).trim(), 10);
  const numBonds = parseInt(countsLine.slice(3, 6).trim(), 10);
  if (!Number.isFinite(numAtoms) || numAtoms <= 0) return null;

  const rawAtoms: { element: string; x: number; y: number; z: number }[] = [];
  for (let i = 0; i < numAtoms; i++) {
    const line = lines[v2000Idx + 1 + i];
    if (!line) break;
    const x = parseFloat(line.slice(0, 10).trim());
    const y = parseFloat(line.slice(10, 20).trim());
    const z = parseFloat(line.slice(20, 30).trim());
    const element = line.slice(31, 34).trim() || 'C';
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue;
    rawAtoms.push({ element, x, y, z });
  }

  if (rawAtoms.length === 0) return null;

  const cx = rawAtoms.reduce((s, a) => s + a.x, 0) / rawAtoms.length;
  const cy = rawAtoms.reduce((s, a) => s + a.y, 0) / rawAtoms.length;
  const cz = rawAtoms.reduce((s, a) => s + a.z, 0) / rawAtoms.length;

  let maxSpan2D = 0;
  let hasZ = false;
  for (const a of rawAtoms) {
    maxSpan2D = Math.max(maxSpan2D, Math.abs(a.x - cx), Math.abs(a.y - cy));
    if (Math.abs(a.z - cz) > 0.01) hasZ = true;
  }
  const denom2D = maxSpan2D > 0 ? maxSpan2D * 2.4 : 1;

  const atoms: MoleculeAtom[] = rawAtoms.map((a, idx) => ({
    id: idx + 1,
    element: a.element,
    x: Number((a.x - cx).toFixed(3)),
    y: Number((a.y - cy).toFixed(3)),
    z: Number((a.z - cz).toFixed(3)),
    x2d: Number(Math.max(0.08, Math.min(0.92, 0.5 + (a.x - cx) / denom2D)).toFixed(3)),
    y2d: Number(Math.max(0.08, Math.min(0.92, 0.5 - (a.y - cy) / denom2D)).toFixed(3)),
  }));

  const bonds: MoleculeBond[] = [];
  const bondStart = v2000Idx + 1 + numAtoms;
  if (Number.isFinite(numBonds) && numBonds > 0) {
    for (let j = 0; j < numBonds; j++) {
      const line = lines[bondStart + j];
      if (!line) break;
      const a1 = parseInt(line.slice(0, 3).trim(), 10);
      const a2 = parseInt(line.slice(3, 6).trim(), 10);
      const btype = parseInt(line.slice(6, 9).trim(), 10);
      if (!Number.isFinite(a1) || !Number.isFinite(a2)) continue;
      if (a1 < 1 || a1 > atoms.length || a2 < 1 || a2 > atoms.length) continue;
      const order: 1 | 2 | 3 | 1.5 =
        btype === 2 ? 2 : btype === 3 ? 3 : btype === 4 ? 1.5 : 1;
      bonds.push({
        from: a1,
        to: a2,
        order,
      });
    }
  }

  return { atoms, bonds, is3D: hasZ };
}
