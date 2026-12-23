import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MoleculeRecord } from '@/data/moleculesData';
import { PREVIEW_STRUCTURES } from '@/data/moleculePreviewStructures';

interface MoleculePreviewGraphicProps {
  moleculeId?: string;
  formula: string;
  category: string;
  accentColor: string;
  localRecord?: MoleculeRecord;
  width?: number;
  height?: number;
}

const ELEMENT_COLORS: Record<string, string> = {
  C: '#22D3EE',
  H: '#E2E8F0',
  D: '#CBD5E1',
  N: '#3B82F6',
  O: '#FB7185',
  S: '#FBBF24',
  P: '#F59E0B',
  F: '#A3E635',
  Cl: '#10B981',
  Br: '#FB923C',
  I: '#C084FC',
  B: '#F472B6',
  Fe: '#F97316',
  Na: '#A78BFA',
  K: '#A78BFA',
  Xe: '#38BDF8',
};

export function MoleculePreviewGraphic({
  moleculeId,
  formula,
  category,
  accentColor,
  localRecord,
  width = 120,
  height = 104,
}: MoleculePreviewGraphicProps) {
  const compact = moleculeId ? PREVIEW_STRUCTURES[moleculeId] : undefined;

  const atoms: { x2d: number; y2d: number; element: string }[] = localRecord?.atoms?.length
    ? localRecord.atoms.map((a) => ({ x2d: a.x2d, y2d: a.y2d, element: a.element }))
    : compact
    ? compact.a.map(([element, x2d, y2d]) => ({ element, x2d, y2d }))
    : [];

  const bonds: { fromIdx: number; toIdx: number; order: number }[] = localRecord?.bonds?.length
    ? localRecord.bonds
        .map((b) => ({
          fromIdx: localRecord.atoms.findIndex((a) => a.id === b.from),
          toIdx: localRecord.atoms.findIndex((a) => a.id === b.to),
          order: b.order,
        }))
        .filter((b) => b.fromIdx >= 0 && b.toIdx >= 0)
    : compact
    ? compact.b.map(([fromIdx, toIdx, order]) => ({ fromIdx, toIdx, order }))
    : [];

  const hasTopology = atoms.length > 0;

  return (
    <View
      style={[
        styles.frame,
        {
          width,
          height,
          borderColor: `${accentColor}55`,
        },
      ]}>
      <LinearGradient
        colors={['rgba(34, 211, 238, 0.18)', 'rgba(13, 28, 49, 0.96)', 'rgba(16, 185, 129, 0.14)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['transparent', `${accentColor}AA`, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topGloss}
      />

      {/* Subtle luminous coordinate hairlines */}
      <View pointerEvents="none" style={[styles.crossH, { backgroundColor: 'rgba(34, 211, 238, 0.10)' }]} />
      <View pointerEvents="none" style={[styles.crossV, { backgroundColor: 'rgba(34, 211, 238, 0.10)' }]} />

      {hasTopology ? (
        <View style={StyleSheet.absoluteFill}>
          {bonds.map((b, idx) => {
            const a1 = atoms[b.fromIdx];
            const a2 = atoms[b.toIdx];
            if (!a1 || !a2) return null;
            const x1 = a1.x2d * width;
            const y1 = a1.y2d * height;
            const x2 = a2.x2d * width;
            const y2 = a2.y2d * height;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy);
            const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;

            return (
              <View
                key={`pb-${idx}`}
                style={{
                  position: 'absolute',
                  left: mx - len / 2,
                  top: my - (b.order >= 2 ? 2 : 1),
                  width: len,
                  height: b.order >= 2 ? 3.5 : 2,
                  backgroundColor:
                    b.order >= 2 ? 'rgba(34, 211, 238, 0.72)' : 'rgba(184, 199, 218, 0.65)',
                  transform: [{ rotate: `${angle}deg` }],
                }}
              />
            );
          })}

          {atoms.map((a, idx) => {
            const color = ELEMENT_COLORS[a.element] ?? accentColor;
            const size = a.element === 'H' ? 6.5 : atoms.length > 22 ? 8 : 10.5;
            return (
              <View
                key={`pa-${idx}`}
                style={{
                  position: 'absolute',
                  left: a.x2d * width - size / 2,
                  top: a.y2d * height - size / 2,
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: color,
                  borderWidth: 1,
                  borderColor: '#F8FAFC',
                }}
              />
            );
          })}
        </View>
      ) : (
        <View style={styles.schematicWrap}>
          <View
            style={[
              styles.orbitalRing,
              {
                borderColor: `${accentColor}55`,
                borderRadius: category.includes('Aromatic') ? 14 : 30,
              },
            ]}
          />
          <View style={[styles.nodeDot, { top: 14, left: 16, backgroundColor: '#22D3EE' }]} />
          <View style={[styles.nodeDot, { bottom: 16, right: 16, backgroundColor: '#10B981' }]} />
          <View style={[styles.nodeDot, { top: 16, right: 18, backgroundColor: '#3B82F6', width: 5, height: 5 }]} />
          <Text numberOfLines={1} adjustsFontSizeToFit style={styles.formulaText}>
            {formula}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0B1A2F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    zIndex: 2,
  },
  crossH: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
  },
  crossV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
  },
  schematicWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  orbitalRing: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderWidth: 1.3,
    borderStyle: 'dashed',
  },
  nodeDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  formulaText: {
    color: '#F8FAFC',
    fontFamily: 'SpaceMono',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
    backgroundColor: 'rgba(7, 17, 31, 0.78)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
});
