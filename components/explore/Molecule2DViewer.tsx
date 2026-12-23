import React, { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useChemLabTheme } from '@/context/ThemeContext';
import { MoleculeAtom, MoleculeBond, MoleculeRecord } from '@/data/moleculesData';

interface Molecule2DViewerProps {
  molecule: MoleculeRecord;
}

const ELEMENT_COLORS: Record<string, string> = {
  C: '#22D3EE',
  H: '#CBD5E1',
  D: '#94A3B8',
  N: '#60A5FA',
  O: '#FB7185',
  S: '#FBBF24',
  P: '#F59E0B',
  F: '#A3E635',
  Cl: '#34D399',
  Br: '#FB923C',
  I: '#C084FC',
  B: '#F472B6',
  Fe: '#F97316',
  Pt: '#94A3B8',
  Na: '#A78BFA',
  K: '#A78BFA',
  Cu: '#F59E0B',
  Zn: '#60A5FA',
  Xe: '#38BDF8',
};

export function Molecule2DViewer({ molecule }: Molecule2DViewerProps) {
  const { theme } = useChemLabTheme();
  const [canvasWidth, setCanvasWidth] = useState(320);
  const canvasHeight = 290;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showLabels, setShowLabels] = useState(true);
  const [selectedAtom, setSelectedAtom] = useState<MoleculeAtom | null>(null);
  const [selectedBond, setSelectedBond] = useState<MoleculeBond | null>(null);

  const panStart = useRef({ x: 0, y: 0 });
  const panRef = useRef(pan);
  panRef.current = pan;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
        onPanResponderGrant: () => {
          panStart.current = panRef.current;
        },
        onPanResponderMove: (_, g) => {
          setPan({
            x: Math.max(-90, Math.min(90, panStart.current.x + g.dx)),
            y: Math.max(-70, Math.min(70, panStart.current.y + g.dy)),
          });
        },
      }),
    []
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setCanvasWidth(w);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedAtom(null);
    setSelectedBond(null);
  };

  const toScreen = (x2d: number, y2d: number) => {
    const cx = canvasWidth / 2;
    const cy = canvasHeight / 2;
    const rawX = x2d * canvasWidth;
    const rawY = y2d * canvasHeight;
    return {
      x: cx + (rawX - cx) * zoom + pan.x,
      y: cy + (rawY - cy) * zoom + pan.y,
    };
  };

  return (
    <View style={styles.wrap}>
      {/* Controls */}
      <View style={styles.toolbar}>
        <View style={styles.btnGroup}>
          <Pressable
            onPress={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))}
            accessibilityLabel="Zoom in 2D"
            style={[
              styles.toolBtn,
              { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
            ]}>
            <Ionicons name="add" size={18} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => setZoom((z) => Math.max(0.6, Number((z - 0.25).toFixed(2))))}
            accessibilityLabel="Zoom out 2D"
            style={[
              styles.toolBtn,
              { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
            ]}>
            <Ionicons name="remove" size={18} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={resetView}
            accessibilityLabel="Reset 2D view"
            style={[
              styles.toolBtn,
              { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
            ]}>
            <Ionicons name="refresh" size={16} color={theme.colors.primary} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => setShowLabels((s) => !s)}
          style={[
            styles.labelToggle,
            {
              backgroundColor: showLabels
                ? theme.colors.primarySoft
                : theme.colors.surfaceElevated,
              borderColor: showLabels ? theme.colors.primary : theme.colors.border,
            },
          ]}>
          <Text
            style={[
              theme.typography.label,
              { color: showLabels ? theme.colors.primary : theme.colors.textSecondary },
            ]}>
            {showLabels ? 'Labels: ON' : 'Labels: OFF'}
          </Text>
        </Pressable>
      </View>

      {/* Interactive Canvas */}
      <View
        onLayout={onLayout}
        {...panResponder.panHandlers}
        style={[
          styles.canvas,
          {
            height: canvasHeight,
            backgroundColor: theme.mode === 'dark' ? '#081426' : theme.colors.backgroundSecondary,
            borderColor: 'rgba(34, 211, 238, 0.30)',
          },
        ]}>
        {/* Bonds */}
        {molecule.bonds.map((bond, idx) => {
          const a1 = molecule.atoms.find((a) => a.id === bond.from);
          const a2 = molecule.atoms.find((a) => a.id === bond.to);
          if (!a1 || !a2) return null;

          const p1 = toScreen(a1.x2d, a1.y2d);
          const p2 = toScreen(a2.x2d, a2.y2d);
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const length = Math.hypot(dx, dy);
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          const isSelected = selectedBond === bond;

          return (
            <Pressable
              key={`bond-${idx}`}
              onPress={() => {
                setSelectedBond(bond);
                setSelectedAtom(null);
              }}
              hitSlop={10}
              style={{
                position: 'absolute',
                left: midX - length / 2,
                top: midY - 10,
                width: length,
                height: 20,
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ rotate: `${angleDeg}deg` }],
              }}>
              {bond.order === 3 ? (
                <View style={{ width: '100%', gap: 2.5 }}>
                  <View
                    style={{
                      height: 2,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                    }}
                  />
                  <View
                    style={{
                      height: 2,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                    }}
                  />
                  <View
                    style={{
                      height: 2,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                    }}
                  />
                </View>
              ) : bond.order === 2 ? (
                <View style={{ width: '100%', gap: 4 }}>
                  <View
                    style={{
                      height: 2.5,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                    }}
                  />
                  <View
                    style={{
                      height: 2.5,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                    }}
                  />
                </View>
              ) : bond.order === 1.5 ? (
                <View style={{ width: '100%', gap: 4 }}>
                  <View
                    style={{
                      height: 2.5,
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                    }}
                  />
                  <View
                    style={{
                      height: 2,
                      borderStyle: 'dashed',
                      borderWidth: 1,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.secondary,
                    }}
                  />
                </View>
              ) : (
                <View
                  style={{
                    width: '100%',
                    height: isSelected ? 4 : 2.5,
                    backgroundColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                  }}
                />
              )}
            </Pressable>
          );
        })}

        {/* Atoms */}
        {molecule.atoms.map((atom) => {
          const pos = toScreen(atom.x2d, atom.y2d);
          const color = ELEMENT_COLORS[atom.element] ?? theme.colors.primary;
          const isSelected = selectedAtom?.id === atom.id;
          const nodeSize = atom.element === 'H' ? 24 : 30;

          return (
            <Pressable
              key={`atom-${atom.id}`}
              onPress={() => {
                setSelectedAtom(atom);
                setSelectedBond(null);
              }}
              style={{
                position: 'absolute',
                left: pos.x - nodeSize / 2,
                top: pos.y - nodeSize / 2,
                width: nodeSize,
                height: nodeSize,
                borderRadius: nodeSize / 2,
                backgroundColor: theme.colors.surface,
                borderWidth: isSelected ? 2.5 : 1.5,
                borderColor: isSelected ? theme.colors.accentAmber : color,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {showLabels ? (
                <Text style={{ color, fontSize: atom.element === 'H' ? 11 : 12.5, fontWeight: '700' }}>
                  {atom.element}
                </Text>
              ) : (
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Selection Inspector */}
      <View
        style={[
          styles.inspector,
          {
            backgroundColor: theme.colors.backgroundSecondary,
            borderColor: theme.colors.border,
          },
        ]}>
        {selectedAtom ? (
          <Text style={[theme.typography.caption, { color: theme.colors.text }]}>
            Selected Atom #{selectedAtom.id + 1}:{' '}
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
              {selectedAtom.element}
            </Text>
            {selectedAtom.hybridization ? ` · Hybridization: ${selectedAtom.hybridization}` : ''}
          </Text>
        ) : selectedBond ? (
          <Text style={[theme.typography.caption, { color: theme.colors.text }]}>
            Selected Bond:{' '}
            <Text style={{ color: theme.colors.secondary, fontWeight: '700' }}>
              {selectedBond.order === 1.5
                ? 'Aromatic (1.5)'
                : selectedBond.order === 2
                ? 'Double (2)'
                : selectedBond.order === 3
                ? 'Triple (3)'
                : 'Single (1)'}
            </Text>
            {selectedBond.lengthPm ? ` · ~${selectedBond.lengthPm} pm` : ''}
          </Text>
        ) : (
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            Drag to pan · Tap any atom or bond to inspect · Zoom {Math.round(zoom * 100)}%
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  toolBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelToggle: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  canvas: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  inspector: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
});
