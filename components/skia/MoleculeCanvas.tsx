import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Canvas, Circle, Line, vec } from '@shopify/react-native-skia';
import { useChemLabTheme } from '@/context/ThemeContext';

interface MoleculeCanvasProps {
  width?: number;
  height?: number;
}

interface AtomNode {
  x: number;
  y: number;
  element: 'C' | 'N' | 'O';
}

const ATOMS: AtomNode[] = [
  { x: 0.25, y: 0.42, element: 'N' }, // 0: N1
  { x: 0.25, y: 0.66, element: 'C' }, // 1: C2
  { x: 0.42, y: 0.78, element: 'N' }, // 2: N3
  { x: 0.58, y: 0.66, element: 'C' }, // 3: C4
  { x: 0.58, y: 0.42, element: 'C' }, // 4: C5
  { x: 0.42, y: 0.30, element: 'C' }, // 5: C6
  { x: 0.76, y: 0.35, element: 'N' }, // 6: N7
  { x: 0.87, y: 0.54, element: 'C' }, // 7: C8
  { x: 0.76, y: 0.73, element: 'N' }, // 8: N9
  { x: 0.10, y: 0.78, element: 'O' }, // 9: O2
  { x: 0.42, y: 0.12, element: 'O' }, // 10: O6
  { x: 0.10, y: 0.30, element: 'C' }, // 11: Me1
  { x: 0.42, y: 0.94, element: 'C' }, // 12: Me3
  { x: 0.83, y: 0.17, element: 'C' }, // 13: Me7
];

const BONDS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 0],
  [4, 6],
  [6, 7],
  [7, 8],
  [8, 3],
  [1, 9],
  [5, 10],
  [0, 11],
  [2, 12],
  [6, 13],
];

export function MoleculeCanvas({ width = 132, height = 112 }: MoleculeCanvasProps) {
  const { theme } = useChemLabTheme();

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.fallback,
          {
            width,
            height,
            backgroundColor: theme.colors.primarySoft,
            borderColor: theme.colors.glassBorder,
          },
        ]}>
        <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 13 }}>
          C₈H₁₀N₄O₂
        </Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 11, marginTop: 2 }}>
          Purine Ring
        </Text>
      </View>
    );
  }

  const colorFor = (el: AtomNode['element']) => {
    if (el === 'N') return theme.colors.accentBlue;
    if (el === 'O') return theme.colors.accentRose;
    return theme.colors.primary;
  };

  const bondColor =
    theme.mode === 'dark' ? 'rgba(148, 163, 184, 0.55)' : 'rgba(51, 65, 85, 0.45)';

  return (
    <View style={{ width, height }}>
      <Canvas style={{ width, height }}>
        {BONDS.map(([a, b], idx) => {
          const n1 = ATOMS[a];
          const n2 = ATOMS[b];
          return (
            <Line
              key={`b-${idx}`}
              p1={vec(n1.x * width, n1.y * height)}
              p2={vec(n2.x * width, n2.y * height)}
              color={bondColor}
              strokeWidth={2}
            />
          );
        })}
        {ATOMS.map((atom, idx) => {
          const cx = atom.x * width;
          const cy = atom.y * height;
          const r = atom.element === 'C' ? 4.2 : 5.2;
          return (
            <React.Fragment key={`a-${idx}`}>
              <Circle cx={cx} cy={cy} r={r + 2.5} color="rgba(34, 211, 238, 0.14)" />
              <Circle cx={cx} cy={cy} r={r} color={colorFor(atom.element)} />
            </React.Fragment>
          );
        })}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
