import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { hybridApiRequest } from '@/services/hybridApiClient';
import { getRecentSearches, saveRecentSearch } from '@/services/chemistryDataService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/StateViews';
import { MoleculePreviewGraphic } from '@/components/explore/MoleculePreviewGraphic';
import {
  MoleculeDifficulty,
  UNIFIED_MOLECULES,
  UnifiedMolecule,
} from '@/data/moleculeLibrary';

const PALETTE = {
  bg: '#07111F',
  surface: '#101E32',
  surfaceDeep: '#0B1728',
  cyan: '#22D3EE',
  blue: '#3B82F6',
  emerald: '#10B981',
  teal: '#14B8A6',
  textPrimary: '#F8FAFC',
  textSecondary: '#B8C7DA',
  border: 'rgba(34, 211, 238, 0.22)',
};

const SUGGESTIONS = ['Caffeine', 'Benzene', 'CCO', '2244', 'H2O', 'Aspirin'];
const DIFFICULTY_FILTERS: ('All' | MoleculeDifficulty)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

function getDifficultyColor(difficulty: MoleculeDifficulty): string {
  if (difficulty === 'Beginner') return PALETTE.emerald;
  if (difficulty === 'Intermediate') return PALETTE.cyan;
  return PALETTE.blue;
}

function normalizeFormula(text: string): string {
  return text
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
}

const UnifiedMoleculeCard = memo(function UnifiedMoleculeCard({
  item,
  isBookmarked,
  onToggleBookmark,
  onOpenViewer,
}: {
  item: UnifiedMolecule;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onOpenViewer: (id: string, mode: '2d' | '3d') => void;
}) {
  const diffColor = getDifficultyColor(item.difficulty);
  const cardAccent = item.hasInstantLocalModel ? PALETTE.cyan : PALETTE.teal;

  return (
    <Pressable
      onPress={() => onOpenViewer(item.id, '2d')}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.name} structure`}
      style={({ pressed }) => [
        styles.molCard,
        {
          borderColor: item.hasInstantLocalModel
            ? 'rgba(34, 211, 238, 0.34)'
            : 'rgba(20, 184, 166, 0.24)',
          transform: [{ scale: pressed ? 0.988 : 1 }],
        },
      ]}>
      <LinearGradient
        colors={['rgba(34, 211, 238, 0.10)', 'rgba(16, 30, 50, 0.96)', 'rgba(59, 130, 246, 0.08)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', `${cardAccent}88`, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.cardTopGloss}
      />

      {/* Card Top Telemetry */}
      <View style={styles.cardTop}>
        <View style={styles.badgeRow}>
          <Badge label={item.formula} color={PALETTE.cyan} />
          <Badge label={item.difficulty} color={diffColor} dot />
        </View>
        <View style={styles.topRightRow}>
          <Text style={styles.mwText}>{item.molecularWeightLabel}</Text>
          <Pressable
            onPress={() => onToggleBookmark(item.localRecord?.id ?? item.id)}
            hitSlop={10}
            accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark molecule'}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={isBookmarked ? PALETTE.cyan : PALETTE.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Main Content: Info + Structure Preview */}
      <View style={styles.cardBodyRow}>
        <View style={styles.cardInfoCol}>
          <Text style={styles.molName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.molCategory} numberOfLines={1}>
            {item.category}
          </Text>
          <Text style={styles.molProp} numberOfLines={2}>
            {item.keyProperty}
          </Text>
        </View>

        <MoleculePreviewGraphic
          moleculeId={item.id}
          formula={item.formula}
          category={item.category}
          accentColor={cardAccent}
          localRecord={item.localRecord}
          width={108}
          height={96}
        />
      </View>

      {/* 2D & 3D Action Bar */}
      <View style={styles.cardActions}>
        <Pressable
          onPress={() => onOpenViewer(item.id, '2d')}
          style={({ pressed }) => [
            styles.viewActionBtn,
            {
              backgroundColor: 'rgba(34, 211, 238, 0.14)',
              borderColor: 'rgba(34, 211, 238, 0.42)',
              opacity: pressed ? 0.8 : 1,
            },
          ]}>
          <Ionicons name="git-network-outline" size={14} color={PALETTE.cyan} />
          <Text style={[styles.viewActionText, { color: PALETTE.cyan }]}>2D View</Text>
        </Pressable>

        <Pressable
          onPress={() => onOpenViewer(item.id, '3d')}
          style={({ pressed }) => [
            styles.viewActionBtn,
            {
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              borderColor: 'rgba(16, 185, 129, 0.44)',
              opacity: pressed ? 0.8 : 1,
            },
          ]}>
          <Ionicons name="cube-outline" size={14} color={PALETTE.emerald} />
          <Text style={[styles.viewActionText, { color: PALETTE.emerald }]}>3D View</Text>
        </Pressable>
      </View>
    </Pressable>
  );
});

export default function MolecularExplorerScreen() {
  const { isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | MoleculeDifficulty>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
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
  const strippedQuery = normalizeFormula(normalized);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(UNIFIED_MOLECULES.map((m) => m.category)))],
    []
  );

  const filteredMolecules = useMemo(() => {
    return UNIFIED_MOLECULES.filter((m) => {
      if (selectedDifficulty !== 'All' && m.difficulty !== selectedDifficulty) return false;
      if (selectedCategory !== 'All' && m.category !== selectedCategory) return false;
      if (!normalized) return true;

      const formulaPlain = normalizeFormula(m.formula);
      const local = m.localRecord;
      return (
        m.name.toLowerCase().includes(normalized) ||
        m.formula.toLowerCase().includes(normalized) ||
        formulaPlain.includes(strippedQuery) ||
        m.category.toLowerCase().includes(normalized) ||
        m.keyProperty.toLowerCase().includes(normalized) ||
        m.difficulty.toLowerCase().includes(normalized) ||
        (local?.iupacName.toLowerCase().includes(normalized) ?? false) ||
        (local?.smiles.toLowerCase().includes(normalized) ?? false) ||
        (local ? String(local.pubchemCid) === normalized : false)
      );
    });
  }, [normalized, strippedQuery, selectedDifficulty, selectedCategory]);

  const spotlightMolecule = useMemo(
    () =>
      UNIFIED_MOLECULES.find((m) => m.name.toLowerCase() === 'caffeine') ??
      UNIFIED_MOLECULES.find((m) => m.hasInstantLocalModel) ??
      UNIFIED_MOLECULES[0],
    []
  );

  const handleOpenViewer = useCallback(
    (id: string, mode: '2d' | '3d') => {
      router.push(`/explore/molecules/${id}?initialView=${mode}` as never);
    },
    [router]
  );

  const renderMoleculeItem = useCallback(
    ({ item }: { item: UnifiedMolecule }) => {
      const bookmarked =
        isBookmarked(item.id) ||
        (item.localRecord ? isBookmarked(item.localRecord.id) : false);
      return (
        <UnifiedMoleculeCard
          item={item}
          isBookmarked={bookmarked}
          onToggleBookmark={toggleBookmark}
          onOpenViewer={handleOpenViewer}
        />
      );
    },
    [isBookmarked, toggleBookmark, handleOpenViewer]
  );

  return (
    <View style={styles.luminousRoot}>
      <LinearGradient
        colors={['#07111F', '#0C1D35', '#07111F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(34, 211, 238, 0.14)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.75, y: 0.45 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', 'rgba(16, 185, 129, 0.10)']}
        start={{ x: 0.3, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <ScreenContainer transparent>
      {/* Luminous Scientific Header */}
      <View style={styles.heroHeaderCard}>
        <LinearGradient
          colors={['rgba(34, 211, 238, 0.16)', 'rgba(16, 30, 50, 0.96)', 'rgba(59, 130, 246, 0.14)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['transparent', PALETTE.cyan, PALETTE.blue, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardTopGloss}
        />

        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.headerIconBtn}>
            <Ionicons name="arrow-back" size={19} color={PALETTE.textPrimary} />
          </Pressable>

          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>2D & 3D STRUCTURE PLATFORM</Text>
            <Text style={styles.headerTitle}>Molecular Explorer</Text>
          </View>

          <Pressable
            onPress={() => router.navigate('/(tabs)/more')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            style={styles.headerIconBtn}>
            <Ionicons name="settings-outline" size={19} color={PALETTE.cyan} />
          </Pressable>
        </View>

        <Text style={styles.headerSubtitle}>
          Explore {UNIFIED_MOLECULES.length} validated structures with interactive 2D topology & 3D conformers.
        </Text>

        <View style={{ marginTop: 12 }}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmit={handleSubmit}
            placeholder="Search name, formula, SMILES, or PubChem CID..."
          />
          {normalized.length > 0 ? (
            <Pressable
              onPress={searchPubChemLive}
              disabled={pubchemLoading}
              style={styles.pubchemBtn}>
              {pubchemLoading ? (
                <ActivityIndicator size="small" color={PALETTE.cyan} />
              ) : (
                <Ionicons name="cloud-download-outline" size={16} color={PALETTE.cyan} />
              )}
              <Text style={styles.pubchemBtnText}>
                {pubchemLoading ? 'Querying PubChem...' : `Search PubChem Live for "${query.trim()}"`}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {pubchemError ? (
        <GlassCard accentColor="#F59E0B" style={styles.sectionGap}>
          <Text style={{ color: '#FBBF24', fontSize: 12.5 }}>{pubchemError}</Text>
        </GlassCard>
      ) : null}

      {pubchemResult ? (
        <GlassCard accentColor={PALETTE.emerald} style={styles.sectionGap}>
          {pubchemResult.found ? (
            <>
              <Badge label={pubchemResult.source ?? 'PubChem'} color={PALETTE.emerald} dot />
              <Text style={{ color: PALETTE.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 8 }}>
                {pubchemResult.common_name} ({pubchemResult.formula})
              </Text>
              {pubchemResult.iupac_name ? (
                <Text style={{ color: PALETTE.textSecondary, fontSize: 12.5, marginTop: 2 }}>
                  IUPAC: {pubchemResult.iupac_name}
                </Text>
              ) : null}
              <Text style={{ color: PALETTE.textPrimary, fontSize: 12.5, marginTop: 6 }}>
                MW: {pubchemResult.molecular_weight ?? 'N/A'} g/mol · XLogP: {pubchemResult.xlogp ?? 'N/A'} · TPSA: {pubchemResult.tpsa ?? 'N/A'} Å²
              </Text>
              {pubchemResult.canonical_smiles ? (
                <Text style={{ color: PALETTE.cyan, fontFamily: 'SpaceMono', fontSize: 12, marginTop: 4 }}>
                  SMILES: {pubchemResult.canonical_smiles}
                </Text>
              ) : null}
              <View style={styles.pubchemLinksRow}>
                {pubchemResult.pubchem_cid ? (
                  <Pressable
                    onPress={() =>
                      router.push(
                        `/explore/molecules/offline-${pubchemResult.pubchem_cid}?cid=${pubchemResult.pubchem_cid}&name=${encodeURIComponent(
                          pubchemResult.common_name || query.trim()
                        )}` as never
                      )
                    }>
                    <Text style={{ color: PALETTE.emerald, fontSize: 12, fontWeight: '700' }}>
                      Open 2D / 3D Viewer →
                    </Text>
                  </Pressable>
                ) : null}
                {pubchemResult.pubchem_url ? (
                  <Pressable
                    onPress={() => Linking.openURL(pubchemResult.pubchem_url!).catch(() => {})}>
                    <Text style={{ color: PALETTE.cyan, fontSize: 12, fontWeight: '700' }}>
                      PubChem Record ↗
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </>
          ) : (
            <Text style={{ color: PALETTE.textSecondary, fontSize: 12.5 }}>
              {pubchemResult.message}
            </Text>
          )}
        </GlassCard>
      ) : null}

      {/* Featured Specimen Spotlight (Visual Centerpiece) */}
      {!normalized && selectedDifficulty === 'All' && selectedCategory === 'All' && spotlightMolecule ? (
        <View style={styles.spotlightCard}>
          <LinearGradient
            colors={['rgba(16, 185, 129, 0.16)', 'rgba(16, 30, 50, 0.96)', 'rgba(34, 211, 238, 0.16)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['transparent', PALETTE.emerald, PALETTE.cyan, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardTopGloss}
          />

          <View style={styles.spotlightRow}>
            <View style={{ flex: 1 }}>
              <Badge label="FEATURED SPECIMEN" color={PALETTE.emerald} dot />
              <Text style={styles.spotlightName}>{spotlightMolecule.name}</Text>
              <Text style={styles.spotlightFormula}>
                {spotlightMolecule.formula} · {spotlightMolecule.molecularWeightLabel}
              </Text>
              <Text style={styles.spotlightProp} numberOfLines={2}>
                {spotlightMolecule.keyProperty}
              </Text>
              <View style={styles.spotlightBtns}>
                <Pressable
                  onPress={() => handleOpenViewer(spotlightMolecule.id, '2d')}
                  style={[styles.spotlightBtn, { backgroundColor: PALETTE.cyan }]}>
                  <Ionicons name="git-network-outline" size={14} color="#07111F" />
                  <Text style={styles.spotlightBtnDarkText}>2D View</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleOpenViewer(spotlightMolecule.id, '3d')}
                  style={[styles.spotlightBtn, { backgroundColor: PALETTE.emerald }]}>
                  <Ionicons name="cube-outline" size={14} color="#07111F" />
                  <Text style={styles.spotlightBtnDarkText}>3D Model</Text>
                </Pressable>
              </View>
            </View>

            <MoleculePreviewGraphic
              moleculeId={spotlightMolecule.id}
              formula={spotlightMolecule.formula}
              category={spotlightMolecule.category}
              accentColor={PALETTE.emerald}
              localRecord={spotlightMolecule.localRecord}
              width={122}
              height={122}
            />
          </View>
        </View>
      ) : null}

      {/* Quick Suggestions & Recent Searches */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        {SUGGESTIONS.map((s) => (
          <Pressable
            key={s}
            onPress={() => {
              setQuery(s);
              saveRecentSearch('molecules', s).then(setRecentSearches);
            }}
            style={styles.suggestionChip}>
            <Text style={{ color: PALETTE.cyan, fontSize: 12, fontWeight: '600' }}>{s}</Text>
          </Pressable>
        ))}
        {recentSearches.map((r) => (
          <Pressable
            key={`rec-${r}`}
            onPress={() => setQuery(r)}
            style={styles.recentChip}>
            <Ionicons name="time-outline" size={13} color={PALETTE.textSecondary} />
            <Text style={{ color: PALETTE.textSecondary, fontSize: 12 }}>{r}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Segmented Difficulty Bar */}
      <View style={styles.difficultyBar}>
        {DIFFICULTY_FILTERS.map((diff) => {
          const active = selectedDifficulty === diff;
          const chipColor = diff === 'All' ? PALETTE.cyan : getDifficultyColor(diff);
          return (
            <Pressable
              key={diff}
              onPress={() => setSelectedDifficulty(diff)}
              style={[
                styles.diffSegment,
                active && {
                  backgroundColor: `${chipColor}24`,
                  borderColor: chipColor,
                },
              ]}>
              {diff !== 'All' ? (
                <View style={[styles.diffDot, { backgroundColor: chipColor }]} />
              ) : null}
              <Text
                numberOfLines={1}
                style={[
                  styles.diffSegmentText,
                  { color: active ? chipColor : PALETTE.textSecondary },
                ]}>
                {diff}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Category Filter Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.sectionGap}>
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catChip,
                active && {
                  backgroundColor: 'rgba(20, 184, 166, 0.22)',
                  borderColor: PALETTE.teal,
                },
              ]}>
              <Text
                style={{
                  color: active ? PALETTE.teal : PALETTE.textSecondary,
                  fontSize: 12,
                  fontWeight: active ? '700' : '600',
                }}>
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHeader
        eyebrow="UNIFIED STRUCTURE PLATFORM"
        title="Molecular Library"
        subtitle={`${filteredMolecules.length} of ${UNIFIED_MOLECULES.length} molecules · Interactive 2D & 3D`}
      />

      {filteredMolecules.length === 0 ? (
        <EmptyState
          title="No matching molecules"
          message="Try clearing your search or selecting All difficulty levels."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setSelectedDifficulty('All');
            setSelectedCategory('All');
          }}
        />
      ) : (
        <FlatList
          data={filteredMolecules}
          keyExtractor={(item) => item.id}
          renderItem={renderMoleculeItem}
          scrollEnabled={false}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={5}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  luminousRoot: {
    flex: 1,
    backgroundColor: PALETTE.bg,
  },
  heroHeaderCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.28)',
    backgroundColor: PALETTE.surface,
    padding: 16,
    marginBottom: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  cardTopGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    zIndex: 2,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.28)',
    backgroundColor: PALETTE.surfaceDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    color: PALETTE.cyan,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: PALETTE.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginTop: 1,
  },
  headerSubtitle: {
    color: PALETTE.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 10,
  },
  pubchemBtn: {
    marginTop: 8,
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.45)',
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  pubchemBtnText: {
    color: PALETTE.cyan,
    fontSize: 12.5,
    fontWeight: '700',
  },
  pubchemLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  sectionGap: {
    marginBottom: 12,
  },
  spotlightCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.34)',
    backgroundColor: PALETTE.surface,
    padding: 16,
    marginBottom: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  spotlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  spotlightName: {
    color: PALETTE.textPrimary,
    fontSize: 19,
    fontWeight: '700',
    marginTop: 8,
  },
  spotlightFormula: {
    color: PALETTE.cyan,
    fontFamily: 'SpaceMono',
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
  },
  spotlightProp: {
    color: PALETTE.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
  spotlightBtns: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  spotlightBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  spotlightBtnDarkText: {
    color: '#07111F',
    fontSize: 11.5,
    fontWeight: '700',
  },
  chipsScroll: {
    gap: 8,
    paddingRight: 8,
  },
  suggestionChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.25)',
    backgroundColor: PALETTE.surface,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(184, 199, 218, 0.16)',
    backgroundColor: PALETTE.surfaceDeep,
  },
  difficultyBar: {
    flexDirection: 'row',
    backgroundColor: PALETTE.surfaceDeep,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.18)',
    padding: 4,
    gap: 4,
    marginBottom: 12,
  },
  diffSegment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  diffSegmentText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  diffDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(184, 199, 218, 0.16)',
    backgroundColor: PALETTE.surface,
  },
  molCard: {
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: PALETTE.surface,
    padding: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mwText: {
    color: PALETTE.textSecondary,
    fontFamily: 'SpaceMono',
    fontSize: 11,
  },
  cardBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  cardInfoCol: {
    flex: 1,
  },
  molName: {
    color: PALETTE.textPrimary,
    fontSize: 16.5,
    fontWeight: '700',
  },
  molCategory: {
    color: PALETTE.teal,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  molProp: {
    color: PALETTE.textSecondary,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 6,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(184, 199, 218, 0.14)',
  },
  viewActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  viewActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
