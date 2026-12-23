import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateViews';
import { useChemLabTheme } from '@/context/ThemeContext';
import { LAB_APPARATUS } from '@/data/virtualLab/apparatusData';
import {
  getDomainCounts,
  getRichExperimentById,
  RICH_EXPERIMENTS,
  searchRichExperiments,
} from '@/data/virtualLab/richExperimentsData';
import {
  CHEMISTRY_DOMAINS,
  ChemistryDomain,
  DifficultyLevel,
} from '@/types/virtualLab';

const RECENT_KEY = '@chemlab/virtual_lab_recent';
const DIFFICULTIES: ('All' | DifficultyLevel)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export default function VirtualLabHubScreen() {
  const { theme } = useChemLabTheme();
  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<ChemistryDomain | 'All'>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [recentIds, setRecentIds] = useState<string[]>([]);

  const loadRecent = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setRecentIds(parsed);
      }
    } catch {
      // Ignore storage read failure
    }
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  useFocusEffect(
    useCallback(() => {
      loadRecent();
    }, [loadRecent])
  );

  const domainCounts = useMemo(() => getDomainCounts(), []);

  const filteredExperiments = useMemo(
    () => searchRichExperiments(query, selectedDomain, selectedDifficulty),
    [query, selectedDomain, selectedDifficulty]
  );

  const recentExperiments = useMemo(
    () =>
      recentIds
        .map((id) => getRichExperimentById(id))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [recentIds]
  );

  const openExperimentInWorkspace = useCallback(async (expId: string) => {
    try {
      const updated = [expId, ...recentIds.filter((id) => id !== expId)].slice(0, 10);
      setRecentIds(updated);
      await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage error
    }
    router.push(`/virtual-lab/room?experimentId=${expId}` as never);
  }, [recentIds]);

  return (
    <ScreenContainer>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={styles.headerTextCol}>
          <Text style={[theme.typography.h2, { color: theme.colors.text }]}>
            Virtual Chemistry Lab
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {RICH_EXPERIMENTS.length} Experiments · {CHEMISTRY_DOMAINS.length} Domains · 2D & 3D
          </Text>
        </View>
      </View>

      {/* Hero Card — Enter 3D Lab Room */}
      <GlassCard style={styles.heroCard}>
        <LinearGradient
          colors={
            theme.mode === 'dark'
              ? ['rgba(6, 182, 212, 0.18)', 'rgba(20, 184, 166, 0.08)']
              : ['rgba(6, 182, 212, 0.14)', 'rgba(20, 184, 166, 0.06)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <View style={styles.heroTopRow}>
            <View
              style={[
                styles.heroIconWrap,
                { backgroundColor: `${theme.colors.primary}22` },
              ]}
            >
              <Ionicons name="flask-outline" size={24} color={theme.colors.primary} />
            </View>
            <View style={styles.heroStatsPill}>
              <Text style={[styles.heroStatsText, { color: theme.colors.secondary }]}>
                {LAB_APPARATUS.length} 3D Apparatus
              </Text>
            </View>
          </View>

          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>
            3D Laboratory & Interactive Simulations
          </Text>
          <Text style={[styles.heroDesc, { color: theme.colors.textSecondary }]}>
            Inspect apparatus in 3D, run Acid–Base Titration & pH Meter simulations, or
            explore 2D/3D molecular structures across all 15 chemistry branches.
          </Text>

          <View style={styles.heroActions}>
            <Pressable
              onPress={() => router.push('/virtual-lab/room' as never)}
              style={[styles.primaryBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Ionicons name="cube-outline" size={18} color="#04121f" />
              <Text style={styles.primaryBtnText}>3D Lab Room</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push('/virtual-lab/room?experimentId=acid-base-titration' as never)
              }
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Ionicons name="water-outline" size={16} color={theme.colors.primary} />
              <Text style={[styles.secondaryBtnText, { color: theme.colors.primary }]}>
                Titration
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push('/virtual-lab/room?experimentId=ph-measurement' as never)
              }
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Ionicons name="analytics-outline" size={16} color={theme.colors.secondary} />
              <Text style={[styles.secondaryBtnText, { color: theme.colors.secondary }]}>
                pH Meter
              </Text>
            </Pressable>
          </View>
        </LinearGradient>
      </GlassCard>

      {/* Search Bar */}
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Ionicons name="search" size={18} color={theme.colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search experiments, domains, formulas (e.g. HCl, Nernst)..."
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={theme.colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Difficulty Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {DIFFICULTIES.map((diff) => {
          const active = selectedDifficulty === diff;
          return (
            <Pressable
              key={diff}
              onPress={() => setSelectedDifficulty(diff)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active
                    ? theme.colors.primary
                    : theme.colors.surfaceElevated,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: active ? '#04121f' : theme.colors.text },
                ]}
              >
                {diff}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 15 Chemistry Domains Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <Pressable
          onPress={() => setSelectedDomain('All')}
          style={[
            styles.filterChip,
            {
              backgroundColor:
                selectedDomain === 'All'
                  ? `${theme.colors.secondary}26`
                  : theme.colors.surfaceElevated,
              borderColor:
                selectedDomain === 'All' ? theme.colors.secondary : theme.colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              {
                color:
                  selectedDomain === 'All' ? theme.colors.secondary : theme.colors.text,
              },
            ]}
          >
            All Domains ({RICH_EXPERIMENTS.length})
          </Text>
        </Pressable>

        {CHEMISTRY_DOMAINS.map((domain) => {
          const active = selectedDomain === domain;
          return (
            <Pressable
              key={domain}
              onPress={() => setSelectedDomain(active ? 'All' : domain)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active
                    ? `${theme.colors.secondary}26`
                    : theme.colors.surfaceElevated,
                  borderColor: active ? theme.colors.secondary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: active ? theme.colors.secondary : theme.colors.text },
                ]}
              >
                {domain} ({domainCounts[domain]})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Recently Viewed */}
      {recentExperiments.length > 0 && !query && selectedDomain === 'All' && (
        <>
          <SectionHeader title="Recently Viewed" subtitle="Quick resume" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentRow}
          >
            {recentExperiments.slice(0, 5).map((exp) => (
              <Pressable
                key={`recent-${exp.id}`}
                onPress={() => openExperimentInWorkspace(exp.id)}
                style={[
                  styles.recentCard,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text style={[styles.recentDomain, { color: theme.colors.primary }]} numberOfLines={1}>
                  {exp.domain}
                </Text>
                <Text style={[styles.recentTitle, { color: theme.colors.text }]} numberOfLines={2}>
                  {exp.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      {/* Experiment Catalogue */}
      <SectionHeader
        title="Chemistry Experiment Catalogue"
        subtitle={`Showing ${filteredExperiments.length} of ${RICH_EXPERIMENTS.length} experiments`}
      />

      {filteredExperiments.length === 0 ? (
        <EmptyState
          title="No Matching Experiments"
          message="Try clearing your search query or switching chemistry domain/difficulty filters."
          actionLabel="Clear Filters"
          onAction={() => {
            setQuery('');
            setSelectedDomain('All');
            setSelectedDifficulty('All');
          }}
        />
      ) : (
        <View style={styles.listGap}>
          {filteredExperiments.map((exp) => {
            const diffColor =
              exp.difficulty === 'Beginner'
                ? theme.colors.success
                : exp.difficulty === 'Intermediate'
                  ? theme.colors.primary
                  : theme.colors.accentViolet;
            return (
              <Pressable
                key={exp.id}
                onPress={() => openExperimentInWorkspace(exp.id)}
              >
                <GlassCard style={styles.expCard}>
                  <View style={styles.expHeader}>
                    <Badge label={exp.domain} color={theme.colors.secondary} />
                    <Badge label={exp.difficulty} color={diffColor} />
                  </View>
                  <Text style={[styles.expTitle, { color: theme.colors.text }]}>
                    {exp.title}
                  </Text>
                  <Text
                    style={[styles.expSummary, { color: theme.colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {exp.overview}
                  </Text>
                  <View style={styles.expFooter}>
                    <View style={styles.metaRow}>
                      {exp.interactiveSimulationId && (
                        <Badge label="Interactive 3D" color={theme.colors.primary} />
                      )}
                      {exp.supported2D.available && (
                        <Text style={[styles.visTag, { color: theme.colors.textMuted }]}>
                          2D
                        </Text>
                      )}
                      {exp.supported3D.available && (
                        <Text style={[styles.visTag, { color: theme.colors.textMuted }]}>
                          3D
                        </Text>
                      )}
                      <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
                        ~{exp.estimatedMinutes} min
                      </Text>
                    </View>
                    <View style={styles.viewLinkRow}>
                      <Text style={[styles.viewLink, { color: theme.colors.primary }]}>
                        Open
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={15}
                        color={theme.colors.primary}
                      />
                    </View>
                  </View>
                </GlassCard>
              </Pressable>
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
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    fontSize: 12,
  },
  heroCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: 14,
  },
  heroGradient: {
    padding: 16,
    gap: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStatsPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(20, 184, 166, 0.14)',
  },
  heroStatsText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  heroDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  primaryBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 11,
  },
  primaryBtnText: {
    color: '#04121f',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    paddingVertical: 2,
  },
  chipRow: {
    gap: 8,
    paddingBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  recentRow: {
    gap: 10,
    paddingBottom: 12,
  },
  recentCard: {
    width: 170,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  recentDomain: {
    fontSize: 11,
    fontWeight: '700',
  },
  recentTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  listGap: {
    gap: 12,
    marginBottom: 24,
  },
  expCard: {
    padding: 14,
    gap: 8,
  },
  expHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  expTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  expSummary: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  expFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  visTag: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  viewLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewLink: {
    fontSize: 13,
    fontWeight: '700',
  },
});
