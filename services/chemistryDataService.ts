import AsyncStorage from '@react-native-async-storage/async-storage';

export type DataProvenance = 'verified' | 'estimated' | 'unavailable';

export interface SourcedValue<T> {
  value: T | null;
  provenance: DataProvenance;
  source?: string;
}

const RECENT_SEARCH_KEYS = {
  molecules: '@chemlab/recent_molecule_searches',
  reactions: '@chemlab/recent_reaction_searches',
} as const;

export async function getRecentSearches(
  domain: keyof typeof RECENT_SEARCH_KEYS
): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENT_SEARCH_KEYS[domain]);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export async function saveRecentSearch(
  domain: keyof typeof RECENT_SEARCH_KEYS,
  query: string
): Promise<string[]> {
  const cleaned = query.trim();
  if (!cleaned) return getRecentSearches(domain);
  const existing = await getRecentSearches(domain);
  const next = [cleaned, ...existing.filter((q) => q.toLowerCase() !== cleaned.toLowerCase())].slice(
    0,
    6
  );
  AsyncStorage.setItem(RECENT_SEARCH_KEYS[domain], JSON.stringify(next)).catch(() => {});
  return next;
}

export function provenanceLabel(p: DataProvenance): string {
  if (p === 'verified') return 'Verified';
  if (p === 'estimated') return 'Estimated';
  return 'Unavailable';
}
