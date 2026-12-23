import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useChemLabTheme } from '@/context/ThemeContext';
import { EXPLORE_FEATURES } from '@/data/chemlabData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const MINI_ELEMENTS = [
  { sym: 'H', num: '01', color: '#22D3EE' },
  { sym: 'C', num: '06', color: '#10B981' },
  { sym: 'N', num: '07', color: '#60A5FA' },
  { sym: 'O', num: '08', color: '#FB7185' },
  { sym: 'Fe', num: '26', color: '#F59E0B' },
  { sym: 'Au', num: '79', color: '#A78BFA' },
];

const FEATURE_ROUTES: Record<string, string> = {
  'molecular-explorer': '/explore/molecules',
  'reaction-studio': '/explore/reactions',
  'periodic-table': '/explore/periodic-table',
  'compound-database': '/explore/compounds',
  'formula-library': '/formulas',
};

export default function ExploreScreen() {
  const { theme } = useChemLabTheme();
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[theme.typography.eyebrow, { color: theme.colors.primary, marginBottom: 4 }]}>
          SCIENTIFIC WORKSPACES
        </Text>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Explore</Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          Precision modules for molecular structures, reaction mechanisms, elements, and compounds.
        </Text>
      </View>

      <View style={styles.cardsWrap}>
        {EXPLORE_FEATURES.map((feat, idx) => {
          const targetRoute = FEATURE_ROUTES[feat.id] ?? '/explore/molecules';
          const accent = feat.gradient[0];
          return (
            <Animated.View key={feat.id} entering={FadeInDown.delay(idx * 45).duration(280)}>
              <GlassCard
                variant="instrument"
                onPress={() => router.push(targetRoute as never)}
                accentColor={accent}
                accessibilityLabel={`Open ${feat.title}`}>
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.featureIcon,
                      {
                        backgroundColor: `${accent}18`,
                        borderColor: `${accent}38`,
                      },
                    ]}>
                    <Ionicons
                      name={feat.icon as IoniconName}
                      size={22}
                      color={accent}
                    />
                  </View>
                  <Badge label={feat.badge} color={accent} dot />
                </View>

                <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 14 }]}>
                  {feat.title}
                </Text>
                <Text
                  style={[
                    theme.typography.caption,
                    { color: accent, fontWeight: '600', marginTop: 2 },
                  ]}>
                  {feat.subtitle}
                </Text>
                <Text
                  style={[
                    theme.typography.body,
                    { color: theme.colors.textSecondary, marginTop: 8 },
                  ]}>
                  {feat.description}
                </Text>

                {feat.id === 'periodic-table' ? (
                  <View style={styles.elementStrip}>
                    {MINI_ELEMENTS.map((el) => (
                      <View
                        key={el.sym}
                        style={[
                          styles.elementTile,
                          {
                            backgroundColor: theme.colors.backgroundSecondary,
                            borderColor: `${el.color}44`,
                          },
                        ]}>
                        <Text
                          style={[
                            theme.typography.mono,
                            { color: el.color, fontSize: 9.5, lineHeight: 12 },
                          ]}>
                          {el.num}
                        </Text>
                        <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
                          {el.sym}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.highlightsList}>
                    {feat.highlights.map((h) => (
                      <View key={h} style={styles.highlightRow}>
                        <View style={[styles.dot, { backgroundColor: accent }]} />
                        <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                          {h}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={[styles.cardFooter, { borderTopColor: theme.colors.border }]}>
                  <Text style={[theme.typography.label, { color: accent }]}>
                    OPEN {feat.title.toUpperCase()}
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={accent} />
                </View>
              </GlassCard>
            </Animated.View>
          );
        })}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 18,
  },
  cardsWrap: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  elementStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  elementTile: {
    width: 46,
    height: 48,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightsList: {
    marginTop: 12,
    gap: 6,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
