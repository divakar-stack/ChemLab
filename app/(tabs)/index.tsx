import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useChemLabTheme } from '@/context/ThemeContext';
import {
  DAILY_DISCOVERY,
  FEATURED_MOLECULE,
  FEATURED_REACTION,
  HOME_CATEGORIES,
  LEARN_BRANCHES,
  QUICK_ACCESS_ITEMS,
} from '@/data/chemlabData';
import { REFERENCE_FORMULAS } from '@/data/formulas';
import { REFERENCE_REACTIONS } from '@/data/reactions';
import { REFERENCE_MOLECULES } from '@/data/molecules';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';
import { DetailModal, DetailModalContent } from '@/components/ui/DetailModal';
import { AtomOrbitalBadge } from '@/components/skia/AtomOrbitalBadge';
import { MoleculeCanvas } from '@/components/skia/MoleculeCanvas';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export default function HomeScreen() {
  const { theme, toggleTheme } = useChemLabTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [modalData, setModalData] = useState<DetailModalContent | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const items: DetailModalContent[] = [
      {
        title: FEATURED_MOLECULE.name,
        subtitle: `${FEATURED_MOLECULE.formula} · ${FEATURED_MOLECULE.classification}`,
        badge: 'Molecule',
        accent: theme.colors.primary,
        description: FEATURED_MOLECULE.summary,
        equation: FEATURED_MOLECULE.iupac,
        facts: FEATURED_MOLECULE.properties,
        bookmarkId: FEATURED_MOLECULE.id,
      },
      {
        title: FEATURED_REACTION.name,
        subtitle: FEATURED_REACTION.type,
        badge: 'Reaction',
        accent: theme.colors.secondary,
        description: FEATURED_REACTION.summary,
        equation: FEATURED_REACTION.equation,
        facts: [
          { label: 'Catalyst', value: FEATURED_REACTION.catalyst },
          { label: 'Conditions', value: FEATURED_REACTION.conditions },
        ],
        bookmarkId: FEATURED_REACTION.id,
      },
      ...LEARN_BRANCHES.map((b) => ({
        title: b.title,
        subtitle: b.subtitle,
        badge: 'Curriculum',
        accent: b.accent,
        description: b.description,
        bullets: b.topics,
      })),
    ];
    const baseMatches = items.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        (item.subtitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.description.toLowerCase().includes(normalizedQuery)
    );

    const formulaMatches: DetailModalContent[] = REFERENCE_FORMULAS.filter(
      (f) =>
        f.name.toLowerCase().includes(normalizedQuery) ||
        f.equation.toLowerCase().includes(normalizedQuery) ||
        f.category.toLowerCase().includes(normalizedQuery)
    )
      .slice(0, 8)
      .map((f) => ({
        title: f.name,
        subtitle: `${f.category} · ${f.level}`,
        badge: 'Formula',
        accent: theme.colors.primary,
        description: f.variables || `${f.category} equation for ${f.level}.`,
        equation: f.equation,
        facts: [
          { label: 'Level', value: f.level },
          { label: 'Category', value: f.category },
        ],
        bookmarkId: f.id,
      }));

    const reactionMatches: DetailModalContent[] = REFERENCE_REACTIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(normalizedQuery) ||
        r.equation.toLowerCase().includes(normalizedQuery) ||
        r.definition.toLowerCase().includes(normalizedQuery) ||
        r.type.toLowerCase().includes(normalizedQuery)
    )
      .slice(0, 8)
      .map((r) => ({
        title: r.name,
        subtitle: `${r.type} · ${r.level}`,
        badge: 'Reaction',
        accent: theme.colors.secondary,
        description: r.definition,
        equation: r.equation,
        facts: [
          { label: 'Type', value: r.type },
          { label: 'Level', value: r.level },
        ],
        bookmarkId: r.id,
      }));

    const moleculeMatches: DetailModalContent[] = REFERENCE_MOLECULES.filter(
      (m) =>
        m.name.toLowerCase().includes(normalizedQuery) ||
        m.formula.toLowerCase().includes(normalizedQuery) ||
        m.category.toLowerCase().includes(normalizedQuery) ||
        m.keyProperty.toLowerCase().includes(normalizedQuery)
    )
      .slice(0, 8)
      .map((m) => ({
        title: m.name,
        subtitle: `${m.formula} · ${m.level}`,
        badge: 'Molecule',
        accent: theme.colors.primary,
        description: m.keyProperty,
        equation: `Formula: ${m.formula}`,
        facts: [
          { label: 'Category', value: m.category },
          { label: 'Level', value: m.level },
        ],
        bookmarkId: m.id,
      }));

    return [...baseMatches, ...formulaMatches, ...reactionMatches, ...moleculeMatches];
  }, [normalizedQuery, theme.colors.primary, theme.colors.secondary]);

  const openMoleculeModal = () =>
    setModalData({
      title: FEATURED_MOLECULE.name,
      subtitle: `${FEATURED_MOLECULE.iupac} · ${FEATURED_MOLECULE.molarMass}`,
      badge: FEATURED_MOLECULE.classification,
      accent: theme.colors.primary,
      description: FEATURED_MOLECULE.summary,
      equation: `${FEATURED_MOLECULE.formula} · ${FEATURED_MOLECULE.geometry}`,
      facts: FEATURED_MOLECULE.properties,
      bookmarkId: FEATURED_MOLECULE.id,
    });

  const openReactionModal = () =>
    setModalData({
      title: FEATURED_REACTION.name,
      subtitle: FEATURED_REACTION.type,
      badge: 'Featured Reaction',
      accent: theme.colors.secondary,
      description: FEATURED_REACTION.summary,
      equation: FEATURED_REACTION.equation,
      facts: [
        { label: 'Catalyst', value: FEATURED_REACTION.catalyst },
        { label: 'Conditions', value: FEATURED_REACTION.conditions },
      ],
      bookmarkId: FEATURED_REACTION.id,
    });

  const openDiscoveryModal = () =>
    setModalData({
      title: DAILY_DISCOVERY.title,
      subtitle: DAILY_DISCOVERY.tag,
      badge: 'Discovery',
      accent: theme.colors.accentAmber,
      description: DAILY_DISCOVERY.summary,
      bullets: [DAILY_DISCOVERY.takeaway],
      bookmarkId: DAILY_DISCOVERY.id,
    });

  return (
    <ScreenContainer>
      {/* Workstation Header */}
      <Animated.View entering={FadeInDown.duration(280)} style={styles.header}>
        <View style={styles.brandRow}>
          <AtomOrbitalBadge size={40} />
          <View>
            <Text style={[theme.typography.h1, { color: theme.colors.text }]}>
              Chem<Text style={{ color: theme.colors.primary }}>Lab</Text>
            </Text>
            <Text
              style={[
                theme.typography.mono,
                { fontSize: 10, color: theme.colors.textMuted, letterSpacing: 0.8 },
              ]}>
              MOLECULAR WORKSTATION
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${theme.mode === 'dark' ? 'light' : 'dark'} theme`}
            style={({ pressed }) => [
              styles.headerIconBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
                opacity: pressed ? 0.7 : 1,
              },
            ]}>
            <Ionicons
              name={theme.mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={theme.colors.primary}
            />
          </Pressable>
          <Pressable
            onPress={() => router.navigate('/(tabs)/more')}
            accessibilityRole="button"
            accessibilityLabel="Open profile and settings"
            style={({ pressed }) => [
              styles.profilePill,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
                opacity: pressed ? 0.75 : 1,
              },
            ]}>
            <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}>
              <Text style={[theme.typography.label, { color: theme.colors.primary }]}>CL</Text>
            </View>
            <View style={[styles.onlineDot, { backgroundColor: theme.colors.secondary }]} />
          </Pressable>
        </View>
      </Animated.View>

      {/* Global Command Search Bar */}
      <View style={styles.sectionGap}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search molecules, reactions, formulas..."
        />
      </View>

      {/* Live Search Results */}
      {normalizedQuery.length > 0 ? (
        <View style={styles.sectionGap}>
          <SectionHeader
            eyebrow="QUERY INDEX"
            title="Search Results"
            subtitle={`${searchResults.length} match${searchResults.length === 1 ? '' : 'es'} for "${searchQuery.trim()}"`}
            actionLabel="Clear"
            onActionPress={() => setSearchQuery('')}
          />
          {searchResults.length === 0 ? (
            <EmptyState
              title="No matching chemistry topics"
              message="Try searching for Caffeine, Fischer, Organic, Physical, or Quantum."
              actionLabel="Reset Search"
              onAction={() => setSearchQuery('')}
            />
          ) : (
            <View style={{ gap: 10 }}>
              {searchResults.map((item) => (
                <GlassCard key={item.title} onPress={() => setModalData(item)}>
                  <View style={styles.searchResultRow}>
                    <View style={{ flex: 1 }}>
                      <Badge label={item.badge ?? 'Result'} color={item.accent} />
                      <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 6 }]}>
                        {item.title}
                      </Text>
                      {item.subtitle ? (
                        <Text
                          style={[
                            theme.typography.caption,
                            { color: theme.colors.textSecondary, marginTop: 2 },
                          ]}>
                          {item.subtitle}
                        </Text>
                      ) : null}
                    </View>
                    <Ionicons name="chevron-forward" size={17} color={theme.colors.textMuted} />
                  </View>
                </GlassCard>
              ))}
            </View>
          )}
        </View>
      ) : (
        <>
          {/* Primary Instrument Module: Virtual Lab Bench */}
          <Animated.View entering={FadeInDown.delay(50).duration(300)} style={styles.sectionGap}>
            <GlassCard
              variant="instrument"
              onPress={() => router.navigate('/(tabs)/lab' as never)}
              accentColor={theme.colors.primary}
              accessibilityLabel="Launch Virtual Chemistry Lab">
              <View style={styles.instrumentTop}>
                <Badge label="Virtual Lab Bench" color={theme.colors.primary} dot />
                <Text
                  style={[
                    theme.typography.mono,
                    { fontSize: 11, color: theme.colors.secondary },
                  ]}>
                  3D / 2D READY
                </Text>
              </View>

              <Text style={[theme.typography.h1, { color: theme.colors.text, marginTop: 12 }]}>
                Interactive Simulation Suite
              </Text>
              <Text
                style={[
                  theme.typography.body,
                  { color: theme.colors.textSecondary, marginTop: 4 },
                ]}>
                Run acid-base titrations, calorimetry, precipitation assays, and free-form reagent synthesis.
              </Text>

              <View
                style={[
                  styles.instrumentFooter,
                  { borderTopColor: theme.colors.border },
                ]}>
                <View style={styles.launchPill}>
                  <Ionicons name="flask" size={15} color={theme.colors.primary} />
                  <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                    OPEN 3D BENCH
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/virtual-lab' as never)}
                  hitSlop={8}
                  style={styles.catalogLink}>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    All Experiments
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={theme.colors.textSecondary} />
                </Pressable>
              </View>
            </GlassCard>
          </Animated.View>

          {/* Quick Access Matrix */}
          <View style={styles.sectionGap}>
            <SectionHeader
              eyebrow="01 // WORKSPACES"
              title="Quick Access"
              subtitle="Core scientific instruments"
            />
            <View style={styles.quickGrid}>
              {QUICK_ACCESS_ITEMS.map((item) => {
                const accent = theme.colors[item.accentKey];
                return (
                  <GlassCard
                    key={item.id}
                    variant="elevated"
                    onPress={() => router.navigate(item.targetTab as never)}
                    style={styles.quickCard}>
                    <View
                      style={[
                        styles.quickIcon,
                        {
                          backgroundColor: `${accent}16`,
                          borderColor: `${accent}36`,
                        },
                      ]}>
                      <Ionicons name={item.icon as IoniconName} size={18} color={accent} />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
                      {item.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary, marginTop: 2 },
                      ]}>
                      {item.subtitle}
                    </Text>
                  </GlassCard>
                );
              })}
            </View>
          </View>

          {/* Chemistry Disciplines */}
          <View style={styles.sectionGap}>
            <SectionHeader
              eyebrow="02 // DISCIPLINES"
              title="Chemistry Branches"
              actionLabel="All 8"
              onActionPress={() => router.navigate('/(tabs)/learn')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}>
              {HOME_CATEGORIES.map((cat) => (
                <GlassCard
                  key={cat.id}
                  onPress={() => {
                    const match = LEARN_BRANCHES.find((b) => b.id === cat.id);
                    setModalData({
                      title: match?.title ?? `${cat.label} Chemistry`,
                      subtitle: match?.subtitle ?? 'Core chemistry branch',
                      badge: 'Category',
                      accent: cat.color,
                      description:
                        match?.description ??
                        `Explore key concepts, structures, and principles in ${cat.label} Chemistry.`,
                      bullets: match?.topics,
                    });
                  }}
                  style={styles.categoryPill}>
                  <View
                    style={[
                      styles.catIconBox,
                      {
                        backgroundColor: `${cat.color}18`,
                        borderColor: `${cat.color}38`,
                      },
                    ]}>
                    <Ionicons name={cat.icon as IoniconName} size={16} color={cat.color} />
                  </View>
                  <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                    {cat.label}
                  </Text>
                </GlassCard>
              ))}
            </ScrollView>
          </View>

          {/* Specimen Bench: Featured Molecule & Reaction */}
          <View style={styles.sectionGap}>
            <SectionHeader
              eyebrow="03 // SPECIMEN BENCH"
              title="Featured Molecule"
              subtitle="2D topology & physical constants"
            />
            <GlassCard
              variant="instrument"
              onPress={openMoleculeModal}
              accentColor={theme.colors.primary}>
              <View style={styles.moleculeRow}>
                <View style={{ flex: 1 }}>
                  <Badge label={FEATURED_MOLECULE.classification} color={theme.colors.primary} />
                  <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 8 }]}>
                    {FEATURED_MOLECULE.name}
                  </Text>
                  <Text
                    style={[
                      theme.typography.mono,
                      { color: theme.colors.primary, marginTop: 3 },
                    ]}>
                    {FEATURED_MOLECULE.formula} · {FEATURED_MOLECULE.molarMass}
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginTop: 8 },
                    ]}>
                    {FEATURED_MOLECULE.summary}
                  </Text>
                </View>
                <View
                  style={[
                    styles.moleculeCanvasWrap,
                    {
                      backgroundColor: theme.colors.backgroundSecondary,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}>
                  <MoleculeCanvas width={116} height={96} />
                </View>
              </View>
            </GlassCard>
          </View>

          {/* Featured Reaction */}
          <View style={styles.sectionGap}>
            <SectionHeader title="Featured Reaction" />
            <GlassCard onPress={openReactionModal} accentColor={theme.colors.secondary}>
              <View style={styles.reactionHeader}>
                <Badge label={FEATURED_REACTION.type} color={theme.colors.secondary} />
                <Ionicons name="open-outline" size={16} color={theme.colors.textMuted} />
              </View>
              <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 8 }]}>
                {FEATURED_REACTION.name}
              </Text>
              <View
                style={[
                  styles.equationStrip,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.border,
                    borderLeftColor: theme.colors.secondary,
                  },
                ]}>
                <Text
                  style={[
                    theme.typography.mono,
                    {
                      color: theme.colors.secondary,
                      fontSize: 13,
                      fontWeight: '600',
                    },
                  ]}>
                  {FEATURED_REACTION.equation}
                </Text>
              </View>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 8 }]}>
                Catalyst: {FEATURED_REACTION.catalyst}
              </Text>
            </GlassCard>
          </View>

          {/* Daily Chemistry Discovery */}
          <View style={styles.sectionGap}>
            <GlassCard onPress={openDiscoveryModal} accentColor={theme.colors.accentAmber}>
              <View style={styles.discoveryRow}>
                <View
                  style={[
                    styles.discoveryIcon,
                    {
                      backgroundColor: `${theme.colors.accentAmber}18`,
                      borderColor: `${theme.colors.accentAmber}38`,
                    },
                  ]}>
                  <Ionicons name="bulb-outline" size={20} color={theme.colors.accentAmber} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.eyebrow, { color: theme.colors.accentAmber }]}>
                    {DAILY_DISCOVERY.tag.toUpperCase()}
                  </Text>
                  <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 3 }]}>
                    {DAILY_DISCOVERY.title}
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginTop: 4 },
                    ]}>
                    {DAILY_DISCOVERY.summary}
                  </Text>
                </View>
              </View>
            </GlassCard>
          </View>

        </>
      )}

      <DetailModal
        visible={modalData !== null}
        data={modalData}
        onClose={() => setModalData(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    paddingHorizontal: 5,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  sectionGap: {
    marginBottom: 20,
  },
  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  instrumentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  instrumentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  launchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  catalogLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  telemetryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  resumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    padding: 14,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryScroll: {
    gap: 8,
    paddingRight: 6,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    gap: 9,
  },
  catIconBox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moleculeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  moleculeCanvasWrap: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  equationStrip: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderLeftWidth: 3,
  },
  discoveryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  discoveryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
    minHeight: 52,
  },
  activityIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
