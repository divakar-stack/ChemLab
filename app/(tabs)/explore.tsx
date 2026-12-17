import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
  { sym: 'H', num: '1', color: '#22D3EE' },
  { sym: 'C', num: '6', color: '#2DD4BF' },
  { sym: 'N', num: '7', color: '#60A5FA' },
  { sym: 'O', num: '8', color: '#FB7185' },
  { sym: 'Fe', num: '26', color: '#FBBF24' },
  { sym: 'Au', num: '79', color: '#A78BFA' },
];

const FEATURE_ROUTES: Record<string, string> = {
  'molecular-explorer': '/explore/molecules',
  'reaction-studio': '/explore/reactions',
  'periodic-table': '/explore/periodic-table',
  'compound-database': '/explore/compounds',
};

export default function ExploreScreen() {
  const { theme } = useChemLabTheme();
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Explore</Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          Interactive scientific workspaces for structures, reactions, elements, and compounds.
        </Text>
      </View>

      <View style={styles.cardsWrap}>
        {EXPLORE_FEATURES.map((feat, idx) => {
          const targetRoute = FEATURE_ROUTES[feat.id] ?? '/explore/molecules';
          return (
            <Animated.View key={feat.id} entering={FadeInDown.delay(idx * 55).duration(300)}>
              <GlassCard
                onPress={() => router.push(targetRoute as never)}
                accentColor={feat.gradient[0]}
                style={{ padding: 0 }}
                accessibilityLabel={`Open ${feat.title}`}>
                <LinearGradient
                  colors={[`${feat.gradient[0]}2A`, `${feat.gradient[1]}0A`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardInner}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.featureIcon, { backgroundColor: `${feat.gradient[0]}2B` }]}>
                      <Ionicons
                        name={feat.icon as IoniconName}
                        size={24}
                        color={feat.gradient[0]}
                      />
                    </View>
                    <Badge label={feat.badge} color={feat.gradient[0]} />
                  </View>

                  <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 14 }]}>
                    {feat.title}
                  </Text>
                  <Text
                    style={[
                      theme.typography.bodyMedium,
                      { color: feat.gradient[0], marginTop: 2 },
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
                              borderColor: `${el.color}55`,
                            },
                          ]}>
                          <Text style={[theme.typography.label, { color: el.color, fontSize: 10 }]}>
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
                          <View style={[styles.dot, { backgroundColor: feat.gradient[0] }]} />
                          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                            {h}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <View style={styles.cardFooter}>
                    <Text style={[theme.typography.caption, { color: feat.gradient[0], fontWeight: '700' }]}>
                      Open {feat.title}
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color={feat.gradient[0]} />
                  </View>
                </LinearGradient>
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
    gap: 14,
  },
  cardInner: {
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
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
    borderRadius: 10,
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
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 14,
    gap: 6,
  },
});
