import React from 'react';
import { Platform, View } from 'react-native';
import { Canvas, Circle, Group, Oval, RadialGradient, vec } from '@shopify/react-native-skia';
import { Ionicons } from '@expo/vector-icons';
import { useChemLabTheme } from '@/context/ThemeContext';

interface AtomOrbitalBadgeProps {
  size?: number;
}

export function AtomOrbitalBadge({ size = 40 }: AtomOrbitalBadgeProps) {
  const { theme } = useChemLabTheme();

  if (Platform.OS === 'web') {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.primarySoft,
          borderWidth: 1,
          borderColor: theme.colors.glassBorder,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Ionicons name="aperture-outline" size={size * 0.56} color={theme.colors.primary} />
      </View>
    );
  }

  const c = size / 2;
  const rx = size * 0.41;
  const ry = size * 0.16;

  return (
    <View style={{ width: size, height: size }}>
      <Canvas style={{ width: size, height: size }}>
        <Circle cx={c} cy={c} r={c - 1} color={theme.colors.primarySoft} />
        <Group origin={vec(c, c)} transform={[{ rotate: Math.PI / 6 }]}>
          <Oval
            x={c - rx}
            y={c - ry}
            width={rx * 2}
            height={ry * 2}
            style="stroke"
            strokeWidth={1.5}
            color={theme.colors.primary}
          />
        </Group>
        <Group origin={vec(c, c)} transform={[{ rotate: -Math.PI / 6 }]}>
          <Oval
            x={c - rx}
            y={c - ry}
            width={rx * 2}
            height={ry * 2}
            style="stroke"
            strokeWidth={1.5}
            color={theme.colors.secondary}
          />
        </Group>
        <Group origin={vec(c, c)} transform={[{ rotate: Math.PI / 2 }]}>
          <Oval
            x={c - rx}
            y={c - ry}
            width={rx * 2}
            height={ry * 2}
            style="stroke"
            strokeWidth={1.3}
            color={theme.colors.accentBlue}
          />
        </Group>
        <Circle cx={c} cy={c} r={size * 0.12}>
          <RadialGradient
            c={vec(c, c)}
            r={size * 0.14}
            colors={[theme.colors.primary, theme.colors.secondary]}
          />
        </Circle>
        <Circle cx={c + rx * 0.72} cy={c - ry * 0.68} r={2.3} color={theme.colors.primary} />
        <Circle cx={c - rx * 0.72} cy={c + ry * 0.68} r={2.3} color={theme.colors.secondary} />
      </Canvas>
    </View>
  );
}
