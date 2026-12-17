import AsyncStorage from '@react-native-async-storage/async-storage';
import { Phase4Domain } from '@/data/phase4Types';

const keyFor = (domain: Phase4Domain) => `@chemlab/phase4_recent_${domain}`;

export async function getPhase4Recent(domain: Phase4Domain): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(domain));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export async function recordPhase4Recent(
  domain: Phase4Domain,
  topicId: string
): Promise<string[]> {
  const existing = await getPhase4Recent(domain);
  const next = [topicId, ...existing.filter((id) => id !== topicId)].slice(0, 6);
  AsyncStorage.setItem(keyFor(domain), JSON.stringify(next)).catch(() => {});
  return next;
}
