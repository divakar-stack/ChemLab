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
}

export function ScreenContainer({
  children,
  scrollable = true,
  contentStyle,
  topPadding = true,
}: ScreenContainerProps) {
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();

  const gradientColors: [string, string, string] =
    theme.mode === 'dark'
      ? ['#060B18', '#091227', '#060B18']
      : ['#F1F5F9', '#E8F1F8', '#F1F5F9'];

  const containerPaddingTop = topPadding ? Math.max(insets.top, 12) + 6 : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {scrollable ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: containerPaddingTop,
              paddingBottom: Math.max(insets.bottom, 16) + 88,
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
