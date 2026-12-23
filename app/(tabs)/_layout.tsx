import React, { useEffect } from 'react';
import { BackHandler, ColorValue, Platform, StyleSheet, View } from 'react-native';
import { Tabs, usePathname, useRouter, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChemLabTheme } from '@/context/ThemeContext';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

interface TabIconProps {
  focused: boolean;
  color: ColorValue;
  activeIcon: IoniconName;
  inactiveIcon: IoniconName;
}

function TabIcon({ focused, color, activeIcon, inactiveIcon }: TabIconProps) {
  const { theme } = useChemLabTheme();
  return (
    <View
      style={[
        styles.iconWrap,
        focused && {
          backgroundColor: theme.colors.primarySoft,
          borderColor: `${theme.colors.primary}38`,
          borderWidth: 1,
        },
      ]}>
      {focused ? (
        <View
          style={[
            styles.activeIndicator,
            { backgroundColor: theme.colors.primary },
          ]}
        />
      ) : null}
      <Ionicons
        name={focused ? activeIcon : inactiveIcon}
        size={19}
        color={typeof color === 'string' ? color : theme.colors.primary}
      />
    </View>
  );
}

export default function TabLayout() {
  const { theme } = useChemLabTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const segments = useSegments();

  // Android hardware back button: only intercept when (tabs) itself is active on a secondary tab
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (segments[0] !== '(tabs)') {
        return false;
      }
      const isHome =
        pathname === '/' || pathname === '/index' || pathname === '/(tabs)' || pathname === '/(tabs)/index';
      if (!isHome) {
        router.navigate('/(tabs)');
        return true;
      }
      return false;
    });

    return () => subscription.remove();
  }, [pathname, router, segments]);

  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: '600',
          letterSpacing: 0.2,
          marginTop: 2,
          marginBottom: Platform.OS === 'android' ? 4 : 0,
        },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.tabBarBorder,
          borderTopWidth: 1,
          height: 60 + bottomInset,
          paddingTop: 6,
          paddingBottom: bottomInset,
          elevation: 14,
          shadowColor: '#000',
          shadowOpacity: theme.mode === 'dark' ? 0.35 : 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="home"
              inactiveIcon="home-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: 'Learn',
          tabBarAccessibilityLabel: 'Learn tab',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="book"
              inactiveIcon="book-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarAccessibilityLabel: 'Explore tab',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="compass"
              inactiveIcon="compass-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="lab"
        options={{
          title: 'Lab',
          tabBarAccessibilityLabel: 'Virtual Lab tab',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="flask"
              inactiveIcon="flask-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tutor"
        options={{
          title: 'AI Tutor',
          tabBarAccessibilityLabel: 'AI Tutor tab',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="sparkles"
              inactiveIcon="sparkles-outline"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarAccessibilityLabel: 'More tab',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              focused={focused}
              color={color}
              activeIcon="grid"
              inactiveIcon="grid-outline"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 44,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: 18,
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
});
