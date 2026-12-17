import React from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';

interface Point {
  volumeMl: number;
  ph: number;
}

interface TitrationGraphProps {
  curvePoints: Point[];
  recordedPoints: Point[];
  currentPoint: Point;
  maxVolumeMl: number;
  equivalenceVolumeMl: number;
}

export const TitrationGraph: React.FC<TitrationGraphProps> = ({
  curvePoints,
  recordedPoints,
  currentPoint,
  maxVolumeMl,
  equivalenceVolumeMl,
}) => {
  const { theme } = useChemLabTheme();
  const [plotWidth, setPlotWidth] = React.useState(260);
  const plotHeight = 160;

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 40) setPlotWidth(w);
  };

  const toX = (vol: number) =>
    Math.max(0, Math.min(plotWidth, (vol / maxVolumeMl) * plotWidth));
  const toY = (ph: number) =>
    Math.max(0, Math.min(plotHeight, plotHeight - (ph / 14) * plotHeight));

  const eqX = toX(equivalenceVolumeMl);
  const neutralY = toY(7);

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          pH vs. Titrant Volume Curve
        </Text>
        <Text style={[styles.legendText, { color: theme.colors.textMuted }]}>
          V_eq = {equivalenceVolumeMl.toFixed(1)} mL
        </Text>
      </View>

      <View style={styles.chartRow}>
        {/* Y-Axis Labels */}
        <View style={[styles.yAxis, { height: plotHeight }]}>
          <Text style={[styles.axisLabel, { color: theme.colors.textMuted }]}>14</Text>
          <Text style={[styles.axisLabel, { color: theme.colors.textMuted }]}>7</Text>
          <Text style={[styles.axisLabel, { color: theme.colors.textMuted }]}>0</Text>
        </View>

        {/* Plot Area */}
        <View
          onLayout={handleLayout}
          style={[
            styles.plotBox,
            {
              height: plotHeight,
              backgroundColor: theme.mode === 'dark' ? '#071022' : '#f8fafc',
              borderColor: theme.colors.border,
            },
          ]}
        >
          {/* Neutral pH 7 horizontal reference */}
          <View
            style={[
              styles.hLine,
              {
                top: neutralY,
                backgroundColor: `${theme.colors.textMuted}44`,
              },
            ]}
          />

          {/* Equivalence volume vertical reference */}
          <View
            style={[
              styles.vLine,
              {
                left: eqX,
                backgroundColor: `${theme.colors.accentAmber}66`,
              },
            ]}
          />

          {/* Theoretical reference curve (subtle dots) */}
          {curvePoints.map((pt, idx) => (
            <View
              key={`ref-${idx}`}
              style={[
                styles.refDot,
                {
                  left: toX(pt.volumeMl) - 2,
                  top: toY(pt.ph) - 2,
                  backgroundColor: `${theme.colors.secondary}66`,
                },
              ]}
            />
          ))}

          {/* Recorded student titration readings */}
          {recordedPoints.map((pt, idx) => (
            <View
              key={`rec-${idx}`}
              style={[
                styles.recDot,
                {
                  left: toX(pt.volumeMl) - 3,
                  top: toY(pt.ph) - 3,
                  backgroundColor: theme.colors.primary,
                },
              ]}
            />
          ))}

          {/* Active current point */}
          <View
            style={[
              styles.activeRing,
              {
                left: toX(currentPoint.volumeMl) - 6,
                top: toY(currentPoint.ph) - 6,
                borderColor: '#ec4899',
                backgroundColor: '#f9a8d4',
              },
            ]}
          />
        </View>
      </View>

      {/* X-Axis Labels */}
      <View style={styles.xAxis}>
        <Text style={[styles.axisLabel, { color: theme.colors.textMuted }]}>0 mL</Text>
        <Text style={[styles.axisLabel, { color: theme.colors.accentAmber }]}>
          {equivalenceVolumeMl.toFixed(0)} mL (Eq.)
        </Text>
        <Text style={[styles.axisLabel, { color: theme.colors.textMuted }]}>
          {maxVolumeMl.toFixed(0)} mL
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  legendText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
  },
  yAxis: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    width: 20,
  },
  axisLabel: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  plotBox: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1.5,
  },
  refDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  recDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeRing: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 26,
  },
});
