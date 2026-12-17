import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { MOLECULES } from '@/data/moleculesData';
import { hybridApiRequest } from '@/services/hybridApiClient';
import { getRecentSearches, saveRecentSearch } from '@/services/chemistryDataService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/StateViews';

const SUGGESTIONS = ['Caffeine', 'Benzene', 'CCO', '2244', 'H2O', 'Aspirin'];

export default function MolecularExplorerScreen() {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [pubchemLoading, setPubchemLoading] = useState(false);
  const [pubchemError, setPubchemError] = useState<string | null>(null);
  const [pubchemResult, setPubchemResult] = useState<{
    found: boolean;
    pubchem_cid?: number;
    common_name?: string;
    iupac_name?: string;
    formula?: string;
    molecular_weight?: number;
    canonical_smiles?: string;
    xlogp?: number;
    tpsa?: number;
    source?: string;
    pubchem_url?: string;
    message?: string;
  } | null>(null);

  const searchPubChemLive = async () => {
    const q = query.trim();
    if (!q) return;
    setPubchemLoading(true);
    setPubchemError(null);
    setPubchemResult(null);
    try {
      const data = await hybridApiRequest<NonNullable<typeof pubchemResult>>(
        `/api/pubchem/search?query=${encodeURIComponent(q)}&search_type=auto`,
        { cacheKey: `pubchem:${q.toLowerCase()}` }
      );
      setPubchemResult(data);
    } catch (err) {
      setPubchemError(err instanceof Error ? err.message : 'PubChem lookup unavailable offline.');
    } finally {
      setPubchemLoading(false);
    }
  };

  useEffect(() => {
    getRecentSearches('molecules').then(setRecentSearches);
  }, []);

  const handleSubmit = () => {
    if (query.trim()) {
      saveRecentSearch('molecules', query).then(setRecentSearches);
    }
  };

  const normalized = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) return MOLECULES;
    const stripped = normalized.replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4').replace(/₆/g, '6').replace(/₈/g, '8').replace(/₉/g, '9').replace(/₀/g, '0');
    return MOLECULES.filter((m) => {
      const formulaPlain = m.formula
        .toLowerCase()
        .replace(/₀/g, '0')
        .replace(/₁/g, '1')
        .replace(/₂/g, '2')
        .replace(/₃/g, '3')
        .replace(/₄/g, '4')
        .replace(/₅/g, '5')
        .replace(/₆/g, '6')
        .replace(/₇/g, '7')
        .replace(/₈/g, '8')
        .replace(/₉/g, '9');
      return (
        m.commonName.toLowerCase().includes(normalized) ||
        m.iupacName.toLowerCase().includes(normalized) ||
        m.formula.toLowerCase().includes(normalized) ||
        formulaPlain.includes(stripped) ||
        m.smiles.toLowerCase().includes(normalized) ||
        String(m.pubchemCid) === normalized
      );
    });
  }, [normalized]);

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.circleBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Molecular Explorer
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            Search by name, IUPAC, formula, SMILES, or PubChem CID
          </Text>
        </View>
      </View>

      <View style={styles.sectionGap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSubmit}
          placeholder="e.g. Caffeine, C6H6, CCO, CID 2519..."
        />
        {normalized.length > 0 ? (
          <Pressable
            onPress={searchPubChemLive}
            disabled={pubchemLoading}
            style={[styles.pubchemBtn, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary }]}>
            {pubchemLoading ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : (
              <Ionicons name="cloud-download-outline" size={16} color={theme.colors.primary} />
            )}
            <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
              {pubchemLoading ? 'Querying PubChem...' : `Search PubChem Live for "${query.trim()}"`}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {pubchemError ? (
        <GlassCard accentColor={theme.colors.warning} style={styles.sectionGap}>
          <Text style={[theme.typography.caption, { color: theme.colors.warning }]}>
            {pubchemError}
          </Text>
        </GlassCard>
      ) : null}

      {pubchemResult ? (
        <GlassCard accentColor={theme.colors.secondary} style={styles.sectionGap}>
          {pubchemResult.found ? (
            <>
              <Badge label={pubchemResult.source ?? 'PubChem'} color={theme.colors.secondary} />
              <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                {pubchemResult.common_name} ({pubchemResult.formula})
              </Text>
              {pubchemResult.iupac_name ? (
                <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                  IUPAC: {pubchemResult.iupac_name}
                </Text>
              ) : null}
              <Text style={[theme.typography.caption, { color: theme.colors.text, marginTop: 6 }]}>
                MW: {pubchemResult.molecular_weight ?? 'N/A'} g/mol · XLogP: {pubchemResult.xlogp ?? 'N/A'} · TPSA: {pubchemResult.tpsa ?? 'N/A'} Å²
              </Text>
              {pubchemResult.canonical_smiles ? (
                <Text style={{ color: theme.colors.primary, fontFamily: 'SpaceMono', fontSize: 12, marginTop: 4 }}>
                  SMILES: {pubchemResult.canonical_smiles}
                </Text>
              ) : null}
              {pubchemResult.pubchem_url ? (
                <Pressable
                  onPress={() => Linking.openURL(pubchemResult.pubchem_url!).catch(() => {})}
                  style={{ marginTop: 8 }}>
                  <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                    Open PubChem Record ↗
                  </Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              {pubchemResult.message}
            </Text>
          )}
        </GlassCard>
      ) : null}

      {/* Suggestions & Recent Searches */}
      <View style={styles.sectionGap}>
        <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginBottom: 6 }]}>
          SUGGESTED QUERIES
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}>
          {SUGGESTIONS.map((s) => (
            <Pressable
              key={s}
              onPress={() => {
                setQuery(s);
                saveRecentSearch('molecules', s).then(setRecentSearches);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.glassBorder,
                },
              ]}>
              <Text style={[theme.typography.caption, { color: theme.colors.primary }]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {recentSearches.length > 0 ? (
          <View style={{ marginTop: 10 }}>
            <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginBottom: 6 }]}>
              RECENT SEARCHES
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsScroll}>
              {recentSearches.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setQuery(r)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: theme.colors.backgroundSecondary,
                      borderColor: theme.colors.border,
                    },
                  ]}>
                  <Ionicons name="time-outline" size={13} color={theme.colors.textSecondary} />
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    {r}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </View>

      <SectionHeader
        title="Molecules"
        subtitle={`${results.length} structure${results.length === 1 ? '' : 's'} available locally`}
      />

      {results.length === 0 ? (
        <EmptyState
          title="No local molecule match"
          message={`"${query.trim()}" is not in the offline sample library yet. Live PubChem PUG REST & RDKit lookup will be connected in the backend phase.`}
          actionLabel="Show All Molecules"
          onAction={() => setQuery('')}
        />
      ) : (
        <View style={styles.listGap}>
          {results.map((mol) => {
            const bookmarked = isBookmarked(mol.id);
            return (
              <GlassCard
                key={mol.id}
                onPress={() => {
                  if (query.trim()) saveRecentSearch('molecules', query).then(setRecentSearches);
                  router.push(`/explore/molecules/${mol.id}` as never);
                }}
                accentColor={theme.colors.primary}>
                <View style={styles.cardTop}>
                  <View style={styles.badgeRow}>
                    <Badge label={mol.formula} color={theme.colors.primary} />
                    <Badge label={`CID ${mol.pubchemCid}`} color={theme.colors.secondary} />
                  </View>
                  <Pressable
                    onPress={() => toggleBookmark(mol.id)}
                    hitSlop={10}
                    accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark molecule'}>
                    <Ionicons
                      name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={bookmarked ? theme.colors.primary : theme.colors.textMuted}
                    />
                  </Pressable>
                </View>

                <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
                  {mol.commonName}
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                  IUPAC: {mol.iupacName}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: 'SpaceMono',
                    fontSize: 12,
                    marginTop: 6,
                  }}>
                  SMILES: {mol.smiles}
                </Text>
              </GlassCard>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionGap: {
    marginBottom: 16,
  },
  chipsScroll: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  listGap: {
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  pubchemBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
});
