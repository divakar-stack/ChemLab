import { COMPOUNDS } from '@/data/compoundsData';
import { MOLECULES } from '@/data/moleculesData';
import { hybridApiRequest } from '@/services/hybridApiClient';

export type AcademicLevel = 'School (11-12)' | 'B.Sc.' | 'M.Sc.' | 'Online Cache';

export type OfflineCompoundCategory =
  | 'Inorganic'
  | 'Organic'
  | 'Biomolecule'
  | 'Coordination / Organometallic'
  | 'Everyday / Drug';

export interface OfflineCompoundRecord {
  id: number;
  cid: number | null;
  name: string;
  iupac_name: string | null;
  formula: string;
  molecular_weight: number | null;
  smiles: string | null;
  category: string;
  academic_level: string;
  atom_count: number;
  sdf_3d: string | null;
  description: string | null;
  source: 'offline-bundle' | 'pubchem-cache';
}

const WEB_CACHE_KEY = 'chemlab_web_compound_cache_v1';

const CATEGORY_TO_LEVEL: Record<string, AcademicLevel> = {
  acids: 'School (11-12)',
  bases: 'School (11-12)',
  salts: 'School (11-12)',
  inorganic: 'School (11-12)',
  organic: 'B.Sc.',
  polymers: 'B.Sc.',
  biomolecules: 'B.Sc.',
  industrial: 'M.Sc.',
};

const CATEGORY_MAP: Record<string, OfflineCompoundCategory> = {
  acids: 'Inorganic',
  bases: 'Inorganic',
  salts: 'Inorganic',
  inorganic: 'Inorganic',
  organic: 'Organic',
  polymers: 'Organic',
  biomolecules: 'Biomolecule',
  industrial: 'Everyday / Drug',
};

const WEB_SEED_RECORDS: OfflineCompoundRecord[] = COMPOUNDS.map((c, idx) => {
  const matchedMol = c.moleculeId
    ? MOLECULES.find((m) => m.id === c.moleculeId)
    : undefined;
  const mwNum = parseFloat(c.molecularWeight);
  return {
    id: idx + 1,
    cid: matchedMol?.pubchemCid ?? null,
    name: c.commonName,
    iupac_name: c.iupacName,
    formula: c.formula,
    molecular_weight: Number.isFinite(mwNum) ? mwNum : null,
    smiles: matchedMol?.smiles ?? null,
    category: CATEGORY_MAP[c.categoryId] ?? 'Inorganic',
    academic_level: CATEGORY_TO_LEVEL[c.categoryId] ?? 'School (11-12)',
    atom_count: matchedMol?.atoms.length ?? 0,
    sdf_3d: null,
    description: c.applications[0] ?? c.physicalProperties[0] ?? null,
    source: 'offline-bundle',
  };
});

function readWebCache(): OfflineCompoundRecord[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(WEB_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWebCache(items: OfflineCompoundRecord[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(WEB_CACHE_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function initOfflineCompoundDb(): Promise<{ ready: boolean; count: number }> {
  return { ready: true, count: WEB_SEED_RECORDS.length };
}

export async function searchOfflineCompounds(
  query: string,
  levelFilter: 'All' | AcademicLevel = 'All',
  categoryFilter: 'All' | string = 'All',
  limit = 60
): Promise<OfflineCompoundRecord[]> {
  const q = query.trim().toLowerCase();
  const cached = readWebCache();
  const pool =
    levelFilter === 'Online Cache'
      ? cached
      : levelFilter === 'All'
        ? [...cached, ...WEB_SEED_RECORDS]
        : WEB_SEED_RECORDS;

  return pool
    .filter((item) => {
      if (levelFilter !== 'All' && item.academic_level !== levelFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.iupac_name?.toLowerCase().includes(q) ?? false) ||
        item.formula.toLowerCase().includes(q) ||
        (item.smiles?.toLowerCase().includes(q) ?? false) ||
        (item.cid !== null && String(item.cid) === q)
      );
    })
    .slice(0, limit);
}

export async function getOfflineCompoundByCidOrId(identifier: {
  cid?: number | null;
  id?: number | null;
  name?: string | null;
}): Promise<OfflineCompoundRecord | null> {
  const all = [...readWebCache(), ...WEB_SEED_RECORDS];
  if (identifier.cid) {
    const hit = all.find((x) => x.cid === identifier.cid);
    if (hit) return hit;
  }
  if (identifier.id) {
    const hit = all.find((x) => x.id === identifier.id);
    if (hit) return hit;
  }
  if (identifier.name) {
    const target = identifier.name.toLowerCase();
    const hit = all.find((x) => x.name.toLowerCase() === target);
    if (hit) return hit;
  }
  return null;
}

interface BackendPubChemResponse {
  found: boolean;
  pubchem_cid?: number;
  common_name?: string;
  iupac_name?: string;
  formula?: string;
  molecular_weight?: number;
  canonical_smiles?: string;
  sdf_3d?: string;
}

export async function fetchAndCacheOnlineCompound(
  query: string
): Promise<OfflineCompoundRecord | null> {
  const q = query.trim();
  if (!q) return null;

  const data = await hybridApiRequest<BackendPubChemResponse>(
    `/api/pubchem/search?query=${encodeURIComponent(q)}&search_type=auto`,
    { cacheKey: `pubchem:${q.toLowerCase()}` }
  );
  if (!data.found || !data.formula) return null;

  const record: OfflineCompoundRecord = {
    id: Date.now(),
    cid: data.pubchem_cid ?? null,
    name: data.common_name || q,
    iupac_name: data.iupac_name ?? null,
    formula: data.formula,
    molecular_weight: data.molecular_weight ?? null,
    smiles: data.canonical_smiles ?? null,
    category: 'Online Lookup',
    academic_level: 'Online Cache',
    atom_count: 0,
    sdf_3d: data.sdf_3d ?? null,
    description: 'Fetched live from PubChem and cached in browser storage.',
    source: 'pubchem-cache',
  };

  const existing = readWebCache().filter((x) => x.name.toLowerCase() !== record.name.toLowerCase());
  writeWebCache([record, ...existing]);
  return record;
}
