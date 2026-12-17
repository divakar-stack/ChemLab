import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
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

const OFFLINE_DB_NAME = 'chemlab_offline.db';
const CACHE_DB_NAME = 'chemlab_cache.db';

let offlineDbPromise: Promise<SQLite.SQLiteDatabase | null> | null = null;
let cacheDbPromise: Promise<SQLite.SQLiteDatabase | null> | null = null;

async function getOfflineDb(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') return null;
  if (!offlineDbPromise) {
    offlineDbPromise = (async () => {
      try {
        await SQLite.importDatabaseFromAssetAsync(OFFLINE_DB_NAME, {
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          assetId: require('@/assets/database/chemlab_offline.db'),
        });
        return await SQLite.openDatabaseAsync(OFFLINE_DB_NAME);
      } catch {
        return null;
      }
    })();
  }
  return offlineDbPromise;
}

async function getCacheDb(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') return null;
  if (!cacheDbPromise) {
    cacheDbPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync(CACHE_DB_NAME);
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS cached_compounds (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cid INTEGER UNIQUE,
            name TEXT NOT NULL,
            iupac_name TEXT,
            formula TEXT NOT NULL,
            molecular_weight REAL,
            smiles TEXT,
            category TEXT NOT NULL,
            academic_level TEXT NOT NULL,
            atom_count INTEGER NOT NULL DEFAULT 0,
            sdf_3d TEXT,
            description TEXT
          );
          CREATE INDEX IF NOT EXISTS idx_cached_name ON cached_compounds(name);
          CREATE INDEX IF NOT EXISTS idx_cached_formula ON cached_compounds(formula);
        `);
        return db;
      } catch {
        return null;
      }
    })();
  }
  return cacheDbPromise;
}

export async function initOfflineCompoundDb(): Promise<{ ready: boolean; count: number }> {
  const db = await getOfflineDb();
  await getCacheDb();
  if (!db) return { ready: false, count: 0 };
  try {
    const row = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM compounds');
    return { ready: true, count: row?.cnt ?? 0 };
  } catch {
    return { ready: false, count: 0 };
  }
}

export async function searchOfflineCompounds(
  query: string,
  levelFilter: 'All' | AcademicLevel = 'All',
  categoryFilter: 'All' | string = 'All',
  limit = 60
): Promise<OfflineCompoundRecord[]> {
  const q = query.trim();
  const like = `%${q}%`;

  const results: OfflineCompoundRecord[] = [];

  const offlineDb = await getOfflineDb();
  if (offlineDb && levelFilter !== 'Online Cache') {
    try {
      const clauses: string[] = [];
      const params: (string | number)[] = [];

      if (q) {
        clauses.push('(name LIKE ? OR iupac_name LIKE ? OR formula LIKE ? OR smiles LIKE ? OR CAST(cid AS TEXT) = ?)');
        params.push(like, like, like, like, q);
      }
      if (levelFilter !== 'All') {
        clauses.push('academic_level = ?');
        params.push(levelFilter);
      }
      if (categoryFilter !== 'All') {
        clauses.push('category = ?');
        params.push(categoryFilter);
      }

      const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
      const rows = await offlineDb.getAllAsync<Omit<OfflineCompoundRecord, 'source'>>(
        `SELECT id, cid, name, iupac_name, formula, molecular_weight, smiles, category, academic_level, atom_count, sdf_3d, description
         FROM compounds ${where}
         ORDER BY name ASC
         LIMIT ?`,
        [...params, limit]
      );
      for (const r of rows) {
        results.push({ ...r, source: 'offline-bundle' });
      }
    } catch {
      // Ignore query error and continue to cache
    }
  }

  const cacheDb = await getCacheDb();
  if (cacheDb && (levelFilter === 'All' || levelFilter === 'Online Cache')) {
    try {
      const clauses: string[] = [];
      const params: (string | number)[] = [];
      if (q) {
        clauses.push('(name LIKE ? OR iupac_name LIKE ? OR formula LIKE ? OR smiles LIKE ?)');
        params.push(like, like, like, like);
      }
      if (categoryFilter !== 'All') {
        clauses.push('category = ?');
        params.push(categoryFilter);
      }
      const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
      const cachedRows = await cacheDb.getAllAsync<Omit<OfflineCompoundRecord, 'source'>>(
        `SELECT id, cid, name, iupac_name, formula, molecular_weight, smiles, category, academic_level, atom_count, sdf_3d, description
         FROM cached_compounds ${where}
         ORDER BY id DESC
         LIMIT 25`,
        params
      );
      for (const r of cachedRows) {
        results.push({ ...r, source: 'pubchem-cache' });
      }
    } catch {
      // Ignore cache query error
    }
  }

  return results;
}

export async function getOfflineCompoundByCidOrId(
  identifier: { cid?: number | null; id?: number | null; name?: string | null }
): Promise<OfflineCompoundRecord | null> {
  const offlineDb = await getOfflineDb();
  if (offlineDb) {
    try {
      if (identifier.cid) {
        const row = await offlineDb.getFirstAsync<Omit<OfflineCompoundRecord, 'source'>>(
          'SELECT * FROM compounds WHERE cid = ? LIMIT 1',
          [identifier.cid]
        );
        if (row) return { ...row, source: 'offline-bundle' };
      }
      if (identifier.id) {
        const row = await offlineDb.getFirstAsync<Omit<OfflineCompoundRecord, 'source'>>(
          'SELECT * FROM compounds WHERE id = ? LIMIT 1',
          [identifier.id]
        );
        if (row) return { ...row, source: 'offline-bundle' };
      }
      if (identifier.name) {
        const row = await offlineDb.getFirstAsync<Omit<OfflineCompoundRecord, 'source'>>(
          'SELECT * FROM compounds WHERE LOWER(name) = LOWER(?) LIMIT 1',
          [identifier.name]
        );
        if (row) return { ...row, source: 'offline-bundle' };
      }
    } catch {
      // Fall through
    }
  }

  const cacheDb = await getCacheDb();
  if (cacheDb) {
    try {
      if (identifier.cid) {
        const row = await cacheDb.getFirstAsync<Omit<OfflineCompoundRecord, 'source'>>(
          'SELECT * FROM cached_compounds WHERE cid = ? LIMIT 1',
          [identifier.cid]
        );
        if (row) return { ...row, source: 'pubchem-cache' };
      }
      if (identifier.id) {
        const row = await cacheDb.getFirstAsync<Omit<OfflineCompoundRecord, 'source'>>(
          'SELECT * FROM cached_compounds WHERE id = ? LIMIT 1',
          [identifier.id]
        );
        if (row) return { ...row, source: 'pubchem-cache' };
      }
    } catch {
      // Ignore
    }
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
  message?: string;
}

export async function fetchAndCacheOnlineCompound(
  query: string
): Promise<OfflineCompoundRecord | null> {
  const q = query.trim();
  if (!q) return null;

  const data = await hybridApiRequest<BackendPubChemResponse>(
    `/api/pubchem/search?query=${encodeURIComponent(q)}&search_type=auto`,
    {
      cacheKey: `pubchem:${q.toLowerCase()}`,
    }
  );
  if (!data.found || !data.formula) return null;

  const record: Omit<OfflineCompoundRecord, 'id' | 'source'> = {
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
    description: 'Fetched live from PubChem and cached locally for offline access.',
  };

  const cacheDb = await getCacheDb();
  let insertedId = Date.now();
  if (cacheDb) {
    try {
      await cacheDb.runAsync(
        `INSERT OR REPLACE INTO cached_compounds
         (cid, name, iupac_name, formula, molecular_weight, smiles, category, academic_level, atom_count, sdf_3d, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          record.cid,
          record.name,
          record.iupac_name,
          record.formula,
          record.molecular_weight,
          record.smiles,
          record.category,
          record.academic_level,
          record.atom_count,
          record.sdf_3d,
          record.description,
        ]
      );
      const saved = await cacheDb.getFirstAsync<{ id: number }>(
        'SELECT id FROM cached_compounds WHERE name = ? ORDER BY id DESC LIMIT 1',
        [record.name]
      );
      if (saved?.id) insertedId = saved.id;
    } catch {
      // Return transient record even if cache write fails
    }
  }

  return {
    id: insertedId,
    ...record,
    source: 'pubchem-cache',
  };
}
