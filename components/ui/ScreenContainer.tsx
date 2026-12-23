import React from 'react';
import {
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChemLabTheme } from '@/context/ThemeContext';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  topPadding?: boolean;
  transparent?: boolean;
}

const GRID_COLUMNS = [16.6, 33.3, 50, 66.6, 83.3];
const GRID_ROWS = [12, 24, 36, 48, 60, 72, 84];

export function ScreenContainer({
  children,
  scrollable = true,
  contentStyle,
  topPadding = true,
  transparent = false,
}: ScreenContainerProps) {
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();

  const gradientColors: [string, string, string] =
    theme.mode === 'dark'
      ? ['#04070F', '#070E1D', '#04070F']
      : ['#F1F5F9', '#E8F0F8', '#F1F5F9'];

  const containerPaddingTop = topPadding ? Math.max(insets.top, 12) + 6 : 0;

  return (
    <View style={[styles.root, { backgroundColor: transparent ? 'transparent' : theme.colors.background }]}>
      {!transparent ? (
        <>
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Restrained ambient cyan & emerald workstation lighting */}
          <LinearGradient
            colors={[theme.colors.ambientCyan, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.75, y: 0.45 }}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['transparent', theme.colors.ambientEmerald]}
            start={{ x: 0.25, y: 0.45 }}
            end={{ x: 1, y: 1 }}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
          />
        </>
      ) : null}

      {/* Precision coordinate micro-grid */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {GRID_COLUMNS.map((pct) => (
          <View
            key={`col-${pct}`}
            style={[
              styles.vLine,
              {
                left: `${pct}%`,
                backgroundColor: theme.colors.gridLine,
              },
            ]}
          />
        ))}
        {GRID_ROWS.map((pct) => (
          <View
            key={`row-${pct}`}
            style={[
              styles.hLine,
              {
                top: `${pct}%`,
                backgroundColor: theme.colors.gridLine,
              },
            ]}
          />
        ))}
      </View>

      {scrollable ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: containerPaddingTop,
              paddingBottom: Math.max(insets.bottom, 16) + 90,
            },
            contentStyle,
          ]}>
          <View style={styles.responsiveInner}>{children}</View>
        </ScrollView>
      ) : (
        <View
          style={[
            styles.fixedContent,
            {
              paddingTop: containerPaddingTop,
              paddingBottom: Platform.OS === 'android' ? 8 : 0,
            },
            contentStyle,
          ]}>
          <View style={[styles.responsiveInner, { flex: 1 }]}>{children}</View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  fixedContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  responsiveInner: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
});
