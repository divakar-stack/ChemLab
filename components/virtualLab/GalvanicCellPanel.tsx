import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { useChemLabTheme } from '@/context/ThemeContext';
import {
  calculateGalvanicCell,
  STANDARD_ELECTRODES,
} from '@/services/virtualLab/simulationEngine';
import { LabGalvanicVisualPayload } from '@/components/virtualLab/Lab3DCanvas';

interface GalvanicCellPanelProps {
  onSync3D: (payload: LabGalvanicVisualPayload) => void;
}

const CONC_OPTIONS = [0.01, 0.1, 1.0];

export const GalvanicCellPanel: React.FC<GalvanicCellPanelProps> = ({ onSync3D }) => {
  const { theme } = useChemLabTheme();
  const [leftId, setLeftId] = useState('zn');
  const [rightId, setRightId] = useState('cu');
  const [leftConc, setLeftConc] = useState(1.0);
  const [rightConc, setRightConc] = useState(1.0);

  const leftElectrode = useMemo(
    () => STANDARD_ELECTRODES.find((e) => e.id === leftId) ?? STANDARD_ELECTRODES[0],
    [leftId]
  );
  const rightElectrode = useMemo(
    () => STANDARD_ELECTRODES.find((e) => e.id === rightId) ?? STANDARD_ELECTRODES[2],
    [rightId]
  );

  const result = useMemo(
    () => calculateGalvanicCell(leftElectrode, rightElectrode, leftConc, rightConc, 25),
    [leftElectrode, rightElectrode, leftConc, rightConc]
  );

  useEffect(() => {
    onSync3D({
      active: true,
      leftColor: leftElectrode.solutionColorHex,
      rightColor: rightElectrode.solutionColorHex,
      leftMetalColor: leftElectrode.metalColorHex,
      rightMetalColor: rightElectrode.metalColorHex,
      electronFlow: result.electronFlowDirection,
    });
  }, [leftElectrode, rightElectrode, result.electronFlowDirection]);

  const handleReset = () => {
    setLeftId('zn');
    setRightId('cu');
    setLeftConc(1.0);
    setRightConc(1.0);
  };

  return (
    <View style={styles.container}>
      {/* Electrode Selectors */}
      <GlassCard style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
            Half-Cell Electrodes (25 °C)
          </Text>
          <View style={styles.rightHeader}>
            <Badge
              label={result.isStandardState ? 'Standard (1.0 M)' : 'Non-Standard (Nernst)'}
              color={result.isStandardState ? theme.colors.secondary : theme.colors.accentAmber}
            />
            <Pressable
              accessibilityLabel="Reset galvanic cell"
              onPress={handleReset}
              style={[
                styles.resetBtn,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Ionicons name="refresh" size={16} color={theme.colors.text} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.subLabel, { color: theme.colors.text }]}>
          Left Half-Cell ({result.anodeSide === 'left' ? 'Anode −' : result.anodeSide === 'right' ? 'Cathode +' : 'Identical'})
        </Text>
        <View style={styles.rowWrap}>
          {STANDARD_ELECTRODES.map((el) => {
            const active = el.id === leftId;
            return (
              <Pressable
                key={`L-${el.id}`}
                onPress={() => setLeftId(el.id)}
                style={[
                  styles.elBtn,
                  {
                    backgroundColor: active
                      ? `${theme.colors.primary}24`
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.elBtnText,
                    { color: active ? theme.colors.primary : theme.colors.text },
                  ]}
                >
                  {el.metalSymbol} ({el.e0RedV >= 0 ? `+${el.e0RedV.toFixed(2)}` : el.e0RedV.toFixed(2)}V)
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.concRow}>
          <Text style={[styles.concLabel, { color: theme.colors.textMuted }]}>
            [{leftElectrode.ionFormula}]:
          </Text>
          {CONC_OPTIONS.map((c) => (
            <Pressable
              key={`LC-${c}`}
              onPress={() => setLeftConc(c)}
              style={[
                styles.concChip,
                {
                  backgroundColor:
                    leftConc === c ? theme.colors.primary : theme.colors.surfaceElevated,
                  borderColor: leftConc === c ? theme.colors.primary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.concText,
                  { color: leftConc === c ? '#04121f' : theme.colors.text },
                ]}
              >
                {c} M
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.subLabel, { color: theme.colors.text, marginTop: 4 }]}>
          Right Half-Cell ({result.anodeSide === 'right' ? 'Anode −' : result.anodeSide === 'left' ? 'Cathode +' : 'Identical'})
        </Text>
        <View style={styles.rowWrap}>
          {STANDARD_ELECTRODES.map((el) => {
            const active = el.id === rightId;
            return (
              <Pressable
                key={`R-${el.id}`}
                onPress={() => setRightId(el.id)}
                style={[
                  styles.elBtn,
                  {
                    backgroundColor: active
                      ? `${theme.colors.secondary}24`
                      : theme.colors.surfaceElevated,
                    borderColor: active ? theme.colors.secondary : theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.elBtnText,
                    { color: active ? theme.colors.secondary : theme.colors.text },
                  ]}
                >
                  {el.metalSymbol} ({el.e0RedV >= 0 ? `+${el.e0RedV.toFixed(2)}` : el.e0RedV.toFixed(2)}V)
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.concRow}>
          <Text style={[styles.concLabel, { color: theme.colors.textMuted }]}>
            [{rightElectrode.ionFormula}]:
          </Text>
          {CONC_OPTIONS.map((c) => (
            <Pressable
              key={`RC-${c}`}
              onPress={() => setRightConc(c)}
              style={[
                styles.concChip,
                {
                  backgroundColor:
                    rightConc === c ? theme.colors.secondary : theme.colors.surfaceElevated,
                  borderColor: rightConc === c ? theme.colors.secondary : theme.colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.concText,
                  { color: rightConc === c ? '#04121f' : theme.colors.text },
                ]}
              >
                {c} M
              </Text>
            </Pressable>
          ))}
        </View>
      </GlassCard>

      {/* Cell Potential & Equation Output */}
      <GlassCard style={styles.card}>
        <View style={styles.metricsGrid}>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              E°_cell (Std)
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.text }]}>
              +{result.e0CellV.toFixed(3)} V
            </Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              E_cell (Nernst)
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.primary }]}>
              {result.eCellV.toFixed(3)} V
            </Text>
          </View>
          <View style={[styles.metricBox, { backgroundColor: theme.colors.surfaceElevated }]}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>
              ΔG°
            </Text>
            <Text style={[styles.metricVal, { color: theme.colors.secondary }]}>
              {result.deltaG0KjMol} kJ
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.eqBox,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.eqText, { color: theme.colors.primary }]}>
            {result.overallEquation}
          </Text>
        </View>

        <Text style={[styles.flowText, { color: theme.colors.accentAmber }]}>
          {result.electronFlowDirection === 'none'
            ? 'No net electron flow (E_cell = 0 V)'
            : `Electron flow: ${result.anode.metalSymbol} (Anode) → External Wire → ${result.cathode.metalSymbol} (Cathode) · n = ${result.nTransferred}, Q = ${result.reactionQuotientQ}`}
        </Text>

        <Text style={[styles.descText, { color: theme.colors.textSecondary }]}>
          {result.explanation}
        </Text>
      </GlassCard>

      {/* Assumptions */}
      <GlassCard style={styles.card}>
        <Text style={[styles.sectionLabel, { color: theme.colors.warning }]}>
          Electrochemical Assumptions
        </Text>
        {result.assumptions.map((a) => (
          <Text key={a} style={[styles.assumptionText, { color: theme.colors.textSecondary }]}>
            • {a}
          </Text>
        ))}
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12, marginBottom: 20 },
  card: { padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rightHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  subLabel: { fontSize: 12.5, fontWeight: '700' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  elBtn: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 9, borderWidth: 1 },
  elBtnText: { fontSize: 11.5, fontWeight: '700' },
  concRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  concLabel: { fontSize: 12, fontWeight: '600', width: 52 },
  concChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  concText: { fontSize: 11.5, fontWeight: '700' },
  resetBtn: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  metricsGrid: { flexDirection: 'row', gap: 8 },
  metricBox: { flex: 1, borderRadius: 10, padding: 10, gap: 2 },
  metricLabel: { fontSize: 11, fontWeight: '600' },
  metricVal: { fontSize: 15, fontWeight: '700' },
  eqBox: { padding: 10, borderRadius: 10, borderWidth: 1 },
  eqText: { fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  flowText: { fontSize: 12, fontWeight: '700' },
  descText: { fontSize: 12.5, lineHeight: 18 },
  assumptionText: { fontSize: 12, lineHeight: 17.5 },
});
