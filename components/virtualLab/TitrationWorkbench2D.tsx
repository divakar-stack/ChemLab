import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';
import type { TitrationPreset } from '@/types/virtualLab';
import type { TitrationSessionState } from '@/components/virtualLab/TitrationPanel';

interface Props {
  preset: TitrationPreset;
  session: TitrationSessionState;
}

export function TitrationWorkbench2D({ preset, session }: Props) {
  const { theme } = useChemLabTheme();
  const buretteFill = Math.max(
    2,
    100 - (session.titrantVolumeMl / preset.maxBuretteMl) * 100
  );
  const flaskFill = Math.min(
    85,
    34 + (session.titrantVolumeMl / preset.maxBuretteMl) * 50
  );
  const endpointReached = session.pH >= preset.indicatorRange[0];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.mode === 'dark' ? '#091526' : '#e8f0f3',
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.headingRow}>
        <Text style={[styles.heading, { color: theme.colors.text }]}>2D Titration Bench</Text>
        <Text style={[styles.temperature, { color: theme.colors.textSecondary }]}>
          {session.temperatureC.toFixed(1)} C
        </Text>
      </View>

      <View style={styles.bench}>
        <View style={styles.buretteColumn}>
          <Text style={[styles.reagent, { color: theme.colors.text }]}>{preset.titrantFormula}</Text>
          <View style={styles.burette}>
            <View
              style={[
                styles.buretteLiquid,
                {
                  height: `${buretteFill}%`,
                  backgroundColor: '#31b8d5',
                },
              ]}
            />
            {Array.from({ length: 6 }, (_, index) => (
              <View key={index} style={[styles.graduation, { top: `${index * 19}%` }]} />
            ))}
          </View>
          <View style={styles.stopcock}>
            <View
              style={[
                styles.stopcockHandle,
                {
                  backgroundColor: session.stopcockOpen ? '#d88932' : '#718096',
                  transform: [{ rotate: session.stopcockOpen ? '0deg' : '90deg' }],
                },
              ]}
            />
          </View>
          <View style={styles.dropStem} />
          <Text style={[styles.reading, { color: theme.colors.textSecondary }]}>
            {session.buretteReadingMl.toFixed(2)} mL
          </Text>
        </View>

        <View style={styles.flaskColumn}>
          <View
            style={[
              styles.flask,
              {
                borderColor: '#78909c',
                backgroundColor: theme.mode === 'dark' ? '#142437' : '#f8fbfc',
              },
            ]}
          >
            <View
              style={[
                styles.flaskLiquid,
                {
                  height: `${flaskFill}%`,
                  backgroundColor: endpointReached ? '#e879bd' : '#48b9c9',
                },
              ]}
            />
          </View>
          <Text style={[styles.reagent, { color: theme.colors.text }]}>
            {preset.analyteFormula} + indicator
          </Text>
          <Text style={[styles.reading, { color: theme.colors.primary }]}>
            pH {session.pH.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
        <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>Titrant added</Text>
        <Text style={[styles.footerValue, { color: theme.colors.text }]}>
          {session.titrantVolumeMl.toFixed(2)} / {preset.maxBuretteMl.toFixed(0)} mL
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 8 },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 14, fontWeight: '700' },
  temperature: { fontSize: 12, fontWeight: '600' },
  bench: { height: 205, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end', paddingBottom: 8 },
  buretteColumn: { width: 84, height: 190, alignItems: 'center' },
  reagent: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  burette: { position: 'relative', marginTop: 6, width: 24, height: 112, borderWidth: 2, borderColor: '#78909c', borderTopLeftRadius: 5, borderTopRightRadius: 5, overflow: 'hidden', backgroundColor: '#d8e8ed66' },
  buretteLiquid: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  graduation: { position: 'absolute', left: 0, width: 8, height: 1, backgroundColor: '#56717d' },
  stopcock: { width: 30, height: 8, marginTop: 3, backgroundColor: '#91a5ad', borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  stopcockHandle: { width: 18, height: 3, borderRadius: 2 },
  dropStem: { width: 3, height: 12, backgroundColor: '#78909c' },
  reading: { marginTop: 5, fontSize: 11, fontWeight: '700' },
  flaskColumn: { width: 130, height: 165, alignItems: 'center', justifyContent: 'flex-end' },
  flask: { width: 104, height: 112, borderWidth: 2, borderTopWidth: 0, borderBottomLeftRadius: 42, borderBottomRightRadius: 42, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  flaskLiquid: { position: 'absolute', bottom: 0, left: 0, right: 0, opacity: 0.82 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { fontSize: 11 },
  footerValue: { fontSize: 11, fontWeight: '700' },
});
