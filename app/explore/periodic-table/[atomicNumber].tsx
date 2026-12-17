import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { ELEMENT_CATEGORY_META, getElementByNumber } from '@/data/elementsData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';

export default function ElementDetailScreen() {
  const { atomicNumber } = useLocalSearchParams<{ atomicNumber: string }>();
  const { theme } = useChemLabTheme();
  const router = useRouter();

  const z = Number(atomicNumber);
  const element = Number.isFinite(z) ? getElementByNumber(z) : undefined;

  if (!element) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Element Not Found"
          message="Invalid atomic number requested."
          actionLabel="Back to Periodic Table"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const meta = ELEMENT_CATEGORY_META[element.category];

  const formatTemp = (k: number | null) =>
    k === null ? 'Undefined / Not measured' : `${k} K (${(k - 273.15).toFixed(1)} °C)`;

  const properties: { label: string; value: string }[] = [
    { label: 'Atomic Number', value: String(element.atomicNumber) },
    { label: 'Symbol', value: element.symbol },
    { label: 'Atomic Mass', value: `${element.atomicMass} u` },
    { label: 'Group', value: element.group !== null ? String(element.group) : 'f-block (Lanthanide/Actinide)' },
    { label: 'Period', value: String(element.period) },
    { label: 'Category', value: meta.label },
    { label: 'Electron Configuration', value: element.electronConfiguration },
    {
      label: 'Electronegativity (Pauling)',
      value: element.electronegativity !== null ? String(element.electronegativity) : 'Undefined',
    },
    {
      label: 'Atomic Radius',
      value: element.atomicRadiusPm !== null ? `${element.atomicRadiusPm} pm` : 'Unavailable',
    },
    {
      label: 'First Ionization Energy',
      value:
        element.firstIonizationKjMol !== null
          ? `${element.firstIonizationKjMol} kJ/mol`
          : 'Unavailable',
    },
    {
      label: 'Electron Affinity',
      value:
        element.electronAffinityKjMol !== null
          ? `${element.electronAffinityKjMol} kJ/mol`
          : 'Undefined / Endothermic',
    },
    { label: 'Melting Point', value: formatTemp(element.meltingPointK) },
    { label: 'Boiling Point', value: formatTemp(element.boilingPointK) },
    { label: 'Discovery Year', value: element.discoveryYear },
  ];

  return (
    <ScreenContainer>
      {/* Top Bar */}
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
          <Text style={[theme.typography.label, { color: meta.color }]}>
            ELEMENT #{element.atomicNumber}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
            {element.name} ({element.symbol})
          </Text>
        </View>
      </View>

      {/* Hero Tile */}
      <GlassCard accentColor={meta.color} style={styles.cardGap}>
        <View style={styles.heroRow}>
          <View
            style={[
              styles.elementBox,
              {
                backgroundColor: `${meta.color}22`,
                borderColor: meta.color,
              },
            ]}>
            <Text style={[theme.typography.label, { color: meta.color }]}>
              {element.atomicNumber}
            </Text>
            <Text style={[theme.typography.display, { color: theme.colors.text }]}>
              {element.symbol}
            </Text>
            <Text style={[theme.typography.label, { color: theme.colors.textSecondary }]}>
              {element.atomicMass}
            </Text>
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Badge label={meta.label} color={meta.color} />
            <Text style={[theme.typography.h1, { color: theme.colors.text }]}>
              {element.name}
            </Text>
            <Text style={{ color: theme.colors.primary, fontFamily: 'SpaceMono', fontSize: 13 }}>
              {element.electronConfiguration}
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Common Uses */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
          Common Uses & Significance
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 6 }]}>
          {element.commonUses}
        </Text>
      </GlassCard>

      {/* Verified Properties Grid */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Element Properties
        </Text>
        <View style={styles.propsList}>
          {properties.map((p) => (
            <View
              key={p.label}
              style={[
                styles.propRow,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: theme.colors.border,
                },
              ]}>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, flex: 1 }]}>
                {p.label}
              </Text>
              <Text
                style={[
                  theme.typography.bodyMedium,
                  { color: theme.colors.text, flex: 1, textAlign: 'right' },
                ]}>
                {p.value}
              </Text>
            </View>
          ))}
        </View>
        <Text style={[theme.typography.label, { color: theme.colors.textMuted, marginTop: 12 }]}>
          Source: {element.source}
        </Text>
      </GlassCard>

      {/* Prev / Next Navigation */}
      <View style={styles.navRow}>
        <Pressable
          disabled={element.atomicNumber <= 1}
          onPress={() =>
            router.replace(`/explore/periodic-table/${element.atomicNumber - 1}` as never)
          }
          style={[
            styles.navBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
              opacity: element.atomicNumber <= 1 ? 0.4 : 1,
            },
          ]}>
          <Ionicons name="chevron-back" size={18} color={theme.colors.text} />
          <Text style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '700' }]}>
            Previous
          </Text>
        </Pressable>

        <Pressable
          disabled={element.atomicNumber >= 118}
          onPress={() =>
            router.replace(`/explore/periodic-table/${element.atomicNumber + 1}` as never)
          }
          style={[
            styles.navBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
              opacity: element.atomicNumber >= 118 ? 0.4 : 1,
            },
          ]}>
          <Text style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '700' }]}>
            Next
          </Text>
          <Ionicons name="chevron-forward" size={18} color={theme.colors.text} />
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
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
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  elementBox: {
    width: 88,
    height: 98,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  propsList: {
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
  navRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
});
