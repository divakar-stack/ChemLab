import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { useChemLabTheme } from '@/context/ThemeContext';
import { GraphDataset } from '@/types/virtualLab';

interface ScientificGraphProps {
  graph: GraphDataset;
}

export const ScientificGraph: React.FC<ScientificGraphProps> = ({ graph }) => {
  const { theme } = useChemLabTheme();
  const [plotWidth, setPlotWidth] = useState(260);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const plotHeight = 160;

  const xs = graph.series.map((p) => p.x);
  const ys = graph.series.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;

  const toX = (x: number) =>
    Math.max(8, Math.min(plotWidth - 8, ((x - minX) / spanX) * (plotWidth - 16) + 8));
  const toY = (y: number) =>
    Math.max(8, Math.min(plotHeight - 8, plotHeight - 8 - ((y - minY) / spanY) * (plotHeight - 16)));

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 40) setPlotWidth(w);
  };

  const activePoint =
    selectedIdx !== null && graph.series[selectedIdx]
      ? graph.series[selectedIdx]
      : graph.series[Math.floor(graph.series.length / 2)];

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={2}>
          {graph.title}
        </Text>
      </View>

      <View style={styles.chartRow}>
        <View style={[styles.yAxis, { height: plotHeight }]}>
          <Text style={[styles.axisText, { color: theme.colors.textMuted }]}>
            {maxY.toFixed(1)}
          </Text>
          <Text style={[styles.axisText, { color: theme.colors.textMuted }]}>
            {((minY + maxY) / 2).toFixed(1)}
          </Text>
          <Text style={[styles.axisText, { color: theme.colors.textMuted }]}>
            {minY.toFixed(1)}
          </Text>
        </View>

        <View
          onLayout={handleLayout}
          style={[
            styles.plotBox,
            {
              height: plotHeight,
              backgroundColor: theme.colors.backgroundSecondary,
              borderColor: theme.colors.glassBorder,
            },
          ]}
        >
          {/* Precision coordinate gridlines */}
          {[0.25, 0.5, 0.75].map((ratio) => (
            <React.Fragment key={`grid-${ratio}`}>
              <View
                style={[
                  styles.hGrid,
                  { top: plotHeight * ratio, backgroundColor: theme.colors.gridLine },
                ]}
              />
              <View
                style={[
                  styles.vGrid,
                  { left: plotWidth * ratio, backgroundColor: theme.colors.gridLine },
                ]}
              />
            </React.Fragment>
          ))}

          {/* Active point crosshair */}
          {activePoint ? (
            <>
              <View
                pointerEvents="none"
                style={[
                  styles.hGrid,
                  {
                    top: toY(activePoint.y),
                    backgroundColor: `${theme.colors.primary}28`,
                  },
                ]}
              />
              <View
                pointerEvents="none"
                style={[
                  styles.vGrid,
                  {
                    left: toX(activePoint.x),
                    backgroundColor: `${theme.colors.primary}28`,
                  },
                ]}
              />
            </>
          ) : null}

          {/* Highlight X vertical line */}
          {typeof graph.highlightX === 'number' && (
            <View
              style={[
                styles.vHighlight,
                {
                  left: toX(graph.highlightX),
                  backgroundColor: `${theme.colors.accentAmber}66`,
                },
              ]}
            />
          )}

          {/* Connecting line segments between consecutive points */}
          {graph.series.map((pt, i) => {
            if (i === 0) return null;
            const prev = graph.series[i - 1];
            const x1 = toX(prev.x);
            const y1 = toY(prev.y);
            const x2 = toX(pt.x);
            const y2 = toY(pt.y);
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy);
            const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
            return (
              <View
                key={`seg-${i}`}
                style={[
                  styles.segment,
                  {
                    width: len,
                    left: (x1 + x2) / 2 - len / 2,
                    top: (y1 + y2) / 2 - 1,
                    backgroundColor: theme.colors.secondary,
                    transform: [{ rotate: `${angleDeg}deg` }],
                  },
                ]}
              />
            );
          })}

          {/* Interactive data points */}
          {graph.series.map((pt, idx) => {
            const isActive = idx === selectedIdx;
            return (
              <Pressable
                key={`pt-${idx}`}
                onPress={() => setSelectedIdx(idx)}
                style={[
                  styles.dotBtn,
                  {
                    left: toX(pt.x) - 10,
                    top: toY(pt.y) - 10,
                  },
                ]}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: isActive
                        ? theme.colors.accentAmber
                        : theme.colors.primary,
                      transform: [{ scale: isActive ? 1.45 : 1 }],
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.xAxis}>
        <Text style={[styles.axisText, { color: theme.colors.textMuted }]}>
          {minX} {graph.xUnit}
        </Text>
        <Text style={[styles.axisText, { color: theme.colors.textSecondary }]}>
          {graph.xLabel} ({graph.xUnit}) vs {graph.yLabel} ({graph.yUnit})
        </Text>
        <Text style={[styles.axisText, { color: theme.colors.textMuted }]}>
          {maxX} {graph.xUnit}
        </Text>
      </View>

      {activePoint && (
        <View
          style={[
            styles.readoutBar,
            {
              backgroundColor: theme.colors.backgroundSecondary,
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={[styles.readout, { color: theme.colors.primary }]}>
            {graph.xLabel}: {activePoint.x} {graph.xUnit}  |  {graph.yLabel}: {activePoint.y}{' '}
            {graph.yUnit}
          </Text>
          {graph.highlightLabel ? (
            <Text style={[styles.readoutNote, { color: theme.colors.accentAmber }]}>
              {graph.highlightLabel}
            </Text>
          ) : null}
        </View>
      )}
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
  chartRow: {
    flexDirection: 'row',
    gap: 6,
  },
  yAxis: {
    width: 34,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  axisText: {
    fontSize: 10,
    fontFamily: 'SpaceMono',
    fontWeight: '600',
  },
  plotBox: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  hGrid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  vGrid: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  vHighlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1.5,
  },
  segment: {
    position: 'absolute',
    height: 2,
  },
  dotBtn: {
    position: 'absolute',
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 40,
  },
  readoutBar: {
    marginLeft: 40,
    marginTop: 2,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  readout: {
    fontSize: 11,
    fontFamily: 'SpaceMono',
    fontWeight: '600',
  },
  readoutNote: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
