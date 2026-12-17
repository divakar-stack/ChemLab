import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { COMPOUND_CATEGORIES, getCompoundById } from '@/data/compoundsData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';

export default function CompoundDetailScreen() {
  const { compoundId } = useLocalSearchParams<{ compoundId: string }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const compound = compoundId ? getCompoundById(compoundId) : undefined;
  const category = compound
    ? COMPOUND_CATEGORIES.find((c) => c.id === compound.categoryId)
    : undefined;

  if (!compound) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Compound Not Found"
          message="Could not locate the requested compound."
          actionLabel="Back to Database"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const accent = category?.accent ?? theme.colors.primary;
  const bookmarked = isBookmarked(compound.id);

  return (
    <ScreenContainer>
      {/* Header */}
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
          <Text style={[theme.typography.label, { color: accent }]}>
            {category?.title.toUpperCase()} · {compound.formula}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {compound.commonName}
          </Text>
        </View>
        <Pressable
          onPress={() => toggleBookmark(compound.id)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark compound'}
          style={[
            styles.circleBtn,
            {
              backgroundColor: bookmarked ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: bookmarked ? theme.colors.primary : theme.colors.glassBorder,
            },
          ]}>
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={bookmarked ? theme.colors.primary : theme.colors.text}
          />
        </Pressable>
      </View>

      {/* Overview */}
      <GlassCard accentColor={accent} style={styles.cardGap}>
        <View style={styles.badgesRow}>
          <Badge label={category?.title ?? 'Compound'} color={accent} />
          <Badge label={compound.molecularWeight} color={theme.colors.primary} />
        </View>
        <Text style={[theme.typography.h1, { color: theme.colors.text, marginTop: 10 }]}>
          {compound.commonName}
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
          IUPAC: {compound.iupacName}
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.text, marginTop: 10 }]}>
          {compound.structureSummary}
        </Text>

        {compound.moleculeId ? (
          <Pressable
            onPress={() => router.push(`/explore/molecules/${compound.moleculeId}` as never)}
            accessibilityRole="button"
            style={[styles.explorerBtn, { backgroundColor: theme.colors.primary }]}>
            <Ionicons name="planet-outline" size={18} color="#04111E" />
            <Text style={[theme.typography.bodyMedium, { color: '#04111E', fontWeight: '700' }]}>
              Open in Molecular Explorer (2D / 3D)
            </Text>
          </Pressable>
        ) : null}
      </GlassCard>

      {/* Physical Properties */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Physical Properties
        </Text>
        <View style={{ gap: 8 }}>
          {compound.physicalProperties.map((prop) => (
            <View
              key={prop.label}
              style={[
                styles.propRow,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: theme.colors.border,
                },
              ]}>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                {prop.label}
              </Text>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                {prop.value}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      {/* Chemical Properties */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          Chemical Properties
        </Text>
        {compound.chemicalProperties.map((cp) => (
          <Text key={cp} style={[theme.typography.body, { color: theme.colors.textSecondary, marginBottom: 6 }]}>
            • {cp}
          </Text>
        ))}
      </GlassCard>

      {/* Applications */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          Common Applications
        </Text>
        {compound.applications.map((app) => (
          <Text key={app} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
            • {app}
          </Text>
        ))}
      </GlassCard>

      {/* Safety Information */}
      <GlassCard accentColor={theme.colors.error} style={styles.cardGap}>
        <View style={styles.safetyHeader}>
          <Ionicons name="shield-checkmark-outline" size={19} color={theme.colors.error} />
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
            Safety Information
          </Text>
        </View>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 6 }]}>
          {compound.safetyInfo}
        </Text>
      </GlassCard>

      {/* References */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 6 }]}>
          References
        </Text>
        {compound.references.map((ref) => (
          <Text key={ref} style={[theme.typography.caption, { color: theme.colors.textMuted, marginBottom: 3 }]}>
            • {ref}
          </Text>
        ))}
      </GlassCard>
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
  cardGap: {
    marginBottom: 14,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  explorerBtn: {
    marginTop: 14,
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
