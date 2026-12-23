import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChemLabTheme } from '@/context/ThemeContext';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search molecules, reactions, elements...',
  onSubmit,
}: SearchBarProps) {
  const { theme } = useChemLabTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.backgroundSecondary,
          borderColor: focused ? theme.colors.primary : theme.colors.glassBorder,
          borderRadius: theme.radius.md + 2,
        },
      ]}>
      <Ionicons
        name="search-outline"
        size={17}
        color={focused ? theme.colors.primary : theme.colors.textSecondary}
        style={styles.icon}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        accessibilityLabel={placeholder}
        style={[
          styles.input,
          theme.typography.body,
          { color: theme.colors.text },
        ]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={10}
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          style={styles.clearBtn}>
          <Ionicons name="close-circle" size={17} color={theme.colors.textMuted} />
        </Pressable>
      ) : (
        <View
          style={[
            styles.keyHint,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={[theme.typography.mono, { fontSize: 10.5, color: theme.colors.textMuted }]}>
            /
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    paddingHorizontal: 13,
    borderWidth: 1,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 9,
  },
  clearBtn: {
    padding: 4,
    marginLeft: 4,
  },
  keyHint: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
});
