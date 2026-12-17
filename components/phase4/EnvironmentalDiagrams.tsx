import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useChemLabTheme } from '@/context/ThemeContext';
import { GHS_PICTOGRAMS, SAFETY_CHECKLIST_ITEMS } from '@/data/safetyData';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export function TopicDiagram({
  type,
}: {
  type: 'greenhouse' | 'carbon-cycle' | 'water-treatment' | 'ghs-grid' | 'sds-guide';
}) {
  const { theme } = useChemLabTheme();
  const [checked, setChecked] = useState<string[]>([]);

  if (type === 'greenhouse') {
    const gwpData = [
      { label: 'CO₂', val: 1, pct: 6, color: '#22D3EE' },
      { label: 'CH₄', val: 28, pct: 32, color: '#FBBF24' },
      { label: 'N₂O', val: 273, pct: 100, color: '#FB7185' },
    ];
    return (
      <View style={styles.wrap}>
        <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
          GREENHOUSE EFFECT & 100-YR GWP (IPCC AR6)
        </Text>
        <View style={styles.flowRow}>
          {[
            { icon: 'sunny-outline', title: 'Solar UV/Vis', sub: 'Warms Earth' },
            { icon: 'arrow-up-outline', title: 'Outgoing IR', sub: 'Emitted heat' },
            { icon: 'cloud-outline', title: 'GHG Trap', sub: 'CO₂ / CH₄ / N₂O' },
          ].map((step) => (
            <View
              key={step.title}
              style={[
                styles.flowBox,
                { backgroundColor: theme.colors.backgroundSecondary, borderColor: theme.colors.border },
              ]}>
              <Ionicons name={step.icon as IoniconName} size={20} color={theme.colors.primary} />
              <Text style={[theme.typography.label, { color: theme.colors.text, marginTop: 4 }]}>
                {step.title}
              </Text>
              <Text style={{ fontSize: 10, color: theme.colors.textSecondary }}>{step.sub}</Text>
            </View>
          ))}
        </View>
        <View style={{ gap: 8, marginTop: 8 }}>
          {gwpData.map((g) => (
            <View key={g.label} style={styles.barRow}>
              <Text style={{ width: 38, color: theme.colors.text, fontWeight: '700', fontSize: 12 }}>
                {g.label}
              </Text>
              <View style={[styles.barTrack, { backgroundColor: theme.colors.backgroundSecondary }]}>
                <View style={[styles.barFill, { width: `${g.pct}%`, backgroundColor: g.color }]} />
              </View>
              <Text style={[theme.typography.label, { width: 54, textAlign: 'right', color: theme.colors.textSecondary }]}>
                {g.val}×
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (type === 'carbon-cycle') {
    const nodes = [
      { title: 'Atmosphere (CO₂)', desc: 'Gas reservoir (~420 ppm)', color: '#22D3EE' },
      { title: 'Biosphere & Soils', desc: 'Photosynthesis ↔ Respiration', color: '#34D399' },
      { title: 'Oceans', desc: 'CO₂ ⇌ H₂CO₃ ⇌ HCO₃⁻', color: '#60A5FA' },
      { title: 'Geosphere', desc: 'Carbonates & Fossil Carbon', color: '#FBBF24' },
    ];
    return (
      <View style={styles.wrap}>
        <Text style={[theme.typography.label, { color: theme.colors.secondary }]}>
          GLOBAL CARBON CYCLE RESERVOIRS
        </Text>
        <View style={styles.grid2}>
          {nodes.map((n) => (
            <View
              key={n.title}
              style={[
                styles.gridCell,
                { backgroundColor: theme.colors.backgroundSecondary, borderColor: `${n.color}55` },
              ]}>
              <Text style={[theme.typography.caption, { color: n.color, fontWeight: '700' }]}>
                {n.title}
              </Text>
              <Text style={[theme.typography.label, { color: theme.colors.textSecondary, marginTop: 3 }]}>
                {n.desc}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (type === 'water-treatment') {
    const stages = ['1. Coagulation', '2. Flocculation', '3. Sedimentation', '4. Filtration', '5. Disinfection'];
    return (
      <View style={styles.wrap}>
        <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
          MUNICIPAL WATER TREATMENT SEQUENCE
        </Text>
        <View style={{ gap: 6 }}>
          {stages.map((st) => (
            <View
              key={st}
              style={[
                styles.stageBar,
                { backgroundColor: theme.colors.backgroundSecondary, borderColor: theme.colors.glassBorder },
              ]}>
              <Ionicons name="water-outline" size={15} color={theme.colors.primary} />
              <Text style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '600' }]}>
                {st}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (type === 'ghs-grid') {
    return (
      <View style={styles.wrap}>
        <Text style={[theme.typography.label, { color: theme.colors.error }]}>
          GHS HAZARD PICTOGRAMS (GHS01 – GHS09)
        </Text>
        <View style={styles.ghsGrid}>
          {GHS_PICTOGRAMS.map((p) => (
            <View
              key={p.code}
              style={[
                styles.ghsCard,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: 'rgba(244, 63, 94, 0.55)',
                },
              ]}>
              <View style={styles.ghsDiamond}>
                <Ionicons name={p.icon as IoniconName} size={18} color="#F43F5E" />
              </View>
              <Text style={[theme.typography.label, { color: '#F43F5E', marginTop: 6 }]}>
                {p.code}
              </Text>
              <Text
                style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '700', textAlign: 'center' }]}>
                {p.name}
              </Text>
              <Text
                style={{ fontSize: 10.5, color: theme.colors.textSecondary, textAlign: 'center', marginTop: 2 }}>
                {p.meaning}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  // sds-guide + Interactive Pre-Lab Checklist
  return (
    <View style={styles.wrap}>
      <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
        KEY SDS SECTIONS & PRE-LAB SAFETY CHECKLIST
      </Text>
      <View style={{ gap: 6 }}>
        {[
          'Sec 1–2: Identification & Hazard Pictograms',
          'Sec 4: First-Aid Measures',
          'Sec 7–8: Safe Storage & PPE Requirements',
          'Sec 13: Institutional Disposal Considerations',
        ].map((line) => (
          <Text key={line} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            • {line}
          </Text>
        ))}
      </View>
      <Text style={[theme.typography.label, { color: theme.colors.secondary, marginTop: 8 }]}>
        INTERACTIVE READINESS CHECKLIST
      </Text>
      <View style={{ gap: 6 }}>
        {SAFETY_CHECKLIST_ITEMS.map((item) => {
          const isChecked = checked.includes(item);
          return (
            <Pressable
              key={item}
              onPress={() =>
                setChecked((prev) =>
                  prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                )
              }
              style={[
                styles.checkRow,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: isChecked ? theme.colors.success : theme.colors.border,
                },
              ]}>
              <Ionicons
                name={isChecked ? 'checkbox' : 'square-outline'}
                size={18}
                color={isChecked ? theme.colors.success : theme.colors.textMuted}
              />
              <Text style={[theme.typography.caption, { color: theme.colors.text, flex: 1 }]}>
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  flowRow: {
    flexDirection: 'row',
    gap: 8,
  },
  flowBox: {
    flex: 1,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    flex: 1,
    height: 9,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridCell: {
    width: '48%',
    flexGrow: 1,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  stageBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  ghsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ghsCard: {
    width: '48%',
    flexGrow: 1,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  ghsDiamond: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#F43F5E',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
});
