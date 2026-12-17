import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
  RECENT_ACTIVITY,
} from '@/data/chemlabData';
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
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        (item.subtitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
        item.description.toLowerCase().includes(normalizedQuery)
    );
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
      {/* Header: ChemLab Logo & Profile */}
      <Animated.View entering={FadeInDown.duration(320)} style={styles.header}>
        <View style={styles.brandRow}>
          <AtomOrbitalBadge size={42} />
          <View>
            <Text style={[theme.typography.h1, { color: theme.colors.text, letterSpacing: -0.4 }]}>
              Chem<Text style={{ color: theme.colors.primary }}>Lab</Text>
            </Text>
            <Text style={[theme.typography.label, { color: theme.colors.textSecondary }]}>
              Molecular Science & Research
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${theme.mode === 'dark' ? 'light' : 'dark'} theme`}
            style={[
              styles.headerIconBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
              },
            ]}>
            <Ionicons
              name={theme.mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={19}
              color={theme.colors.primary}
            />
          </Pressable>
          <Pressable
            onPress={() => router.navigate('/(tabs)/more')}
            accessibilityRole="button"
            accessibilityLabel="Open profile and settings"
            style={[
              styles.profilePill,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
              },
            ]}>
            <View style={[styles.avatar, { backgroundColor: theme.colors.primarySoft }]}>
              <Text style={[theme.typography.label, { color: theme.colors.primary }]}>CL</Text>
            </View>
            <Text style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '600' }]}>
              Researcher
            </Text>
          </Pressable>
        </View>
      </Animated.View>

      {/* Global Chemistry Search Bar */}
      <View style={styles.sectionGap}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search molecules, reactions, branches..."
        />
      </View>

      {/* Live Search Results */}
      {normalizedQuery.length > 0 ? (
        <View style={styles.sectionGap}>
          <SectionHeader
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
                    <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
                  </View>
                </GlassCard>
              ))}
            </View>
          )}
        </View>
      ) : (
        <>
          {/* Welcome Banner */}
          <Animated.View entering={FadeInDown.delay(60).duration(340)} style={styles.sectionGap}>
            <Text style={[theme.typography.display, { color: theme.colors.text }]}>
              Explore the Molecular World
            </Text>
            <Text
              style={[
                theme.typography.body,
                { color: theme.colors.textSecondary, marginTop: 4 },
              ]}>
              Structured chemistry modules, interactive structures, and your AI study companion.
            </Text>
          </Animated.View>

          {/* Continue Learning Card */}
          <Animated.View entering={FadeInDown.delay(110).duration(340)} style={styles.sectionGap}>
            <GlassCard
              onPress={() => router.navigate('/(tabs)/learn')}
              accentColor={theme.colors.primary}
              style={{ padding: 0 }}>
              <LinearGradient
                colors={
                  theme.mode === 'dark'
                    ? ['rgba(6, 182, 212, 0.22)', 'rgba(13, 22, 43, 0.92)']
                    : ['rgba(8, 145, 178, 0.14)', 'rgba(255, 255, 255, 0.96)']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.continueInner}>
                <View style={styles.continueTop}>
                  <Badge label="CONTINUE LEARNING" color={theme.colors.primary} />
                  <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
                    68%
                  </Text>
                </View>
                <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 10 }]}>
                  Chemical Bonding & Hybridization
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 4 },
                  ]}>
                  Foundations of Chemistry · Module 3 of 5 · VSEPR & Molecular Orbitals
                </Text>

                <View
                  style={[
                    styles.progressTrack,
                    { backgroundColor: theme.colors.backgroundSecondary },
                  ]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: '68%', backgroundColor: theme.colors.primary },
                    ]}
                  />
                </View>

                <View style={styles.continueFooter}>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    Resume lesson
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color={theme.colors.primary} />
                </View>
              </LinearGradient>
            </GlassCard>
          </Animated.View>

          {/* Quick Access */}
          <View style={styles.sectionGap}>
            <SectionHeader title="Quick Access" subtitle="Jump straight to core tools" />
            <View style={styles.quickGrid}>
              {QUICK_ACCESS_ITEMS.map((item) => {
                const accent = theme.colors[item.accentKey];
                return (
                  <GlassCard
                    key={item.id}
                    onPress={() => router.navigate(item.targetTab as never)}
                    style={styles.quickCard}>
                    <View style={[styles.quickIcon, { backgroundColor: `${accent}1F` }]}>
                      <Ionicons name={item.icon as IoniconName} size={20} color={accent} />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
                      {item.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
                      {item.subtitle}
                    </Text>
                  </GlassCard>
                );
              })}
            </View>
          </View>

          {/* Chemistry Categories */}
          <View style={styles.sectionGap}>
            <SectionHeader
              title="Chemistry Categories"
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
                  <View style={[styles.catIconBox, { backgroundColor: `${cat.color}20` }]}>
                    <Ionicons name={cat.icon as IoniconName} size={18} color={cat.color} />
                  </View>
                  <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                    {cat.label}
                  </Text>
                </GlassCard>
              ))}
            </ScrollView>
          </View>

          {/* Featured Molecule Card */}
          <View style={styles.sectionGap}>
            <SectionHeader title="Featured Molecule" subtitle="Structure & key properties" />
            <GlassCard onPress={openMoleculeModal} accentColor={theme.colors.primary}>
              <View style={styles.moleculeRow}>
                <View style={{ flex: 1 }}>
                  <Badge label={FEATURED_MOLECULE.classification} color={theme.colors.primary} />
                  <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 8 }]}>
                    {FEATURED_MOLECULE.name}
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.primary, fontFamily: 'SpaceMono', marginTop: 2 },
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

          {/* Featured Reaction Card */}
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
                  },
                ]}>
                <Text
                  style={{
                    color: theme.colors.secondary,
                    fontFamily: 'SpaceMono',
                    fontSize: 13.5,
                    fontWeight: '600',
                  }}>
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
                    { backgroundColor: `${theme.colors.accentAmber}20` },
                  ]}>
                  <Ionicons name="bulb-outline" size={22} color={theme.colors.accentAmber} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.label, { color: theme.colors.accentAmber }]}>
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

          {/* Recent Activity */}
          <View style={styles.sectionGap}>
            <SectionHeader title="Recent Activity" />
            <GlassCard style={{ paddingVertical: 6 }}>
              {RECENT_ACTIVITY.map((act, idx) => (
                <Pressable
                  key={act.id}
                  onPress={() => {
                    if (act.id === 'act-1') router.navigate('/(tabs)/learn');
                    else if (act.id === 'act-2') router.navigate('/(tabs)/tutor');
                    else router.navigate('/(tabs)/more');
                  }}
                  style={({ pressed }) => [
                    styles.activityRow,
                    idx < RECENT_ACTIVITY.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                    { opacity: pressed ? 0.7 : 1 },
                  ]}>
                  <View
                    style={[
                      styles.activityIcon,
                      { backgroundColor: theme.colors.primarySoft },
                    ]}>
                    <Ionicons
                      name={act.icon as IoniconName}
                      size={17}
                      color={theme.colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                      {act.title}
                    </Text>
                    <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                      {act.category}
                    </Text>
                  </View>
                  <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                    {act.timestamp}
                  </Text>
                </Pressable>
              ))}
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
    marginBottom: 18,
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
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    paddingLeft: 5,
    paddingRight: 12,
    borderRadius: 21,
    borderWidth: 1,
    gap: 8,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionGap: {
    marginBottom: 22,
  },
  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  continueInner: {
    padding: 18,
  },
  continueTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  continueFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 12,
    gap: 6,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryScroll: {
    gap: 10,
    paddingRight: 6,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 10,
  },
  catIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moleculeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  moleculeCanvasWrap: {
    borderRadius: 14,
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
    borderRadius: 12,
    borderWidth: 1,
  },
  discoveryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  discoveryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    minHeight: 54,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
