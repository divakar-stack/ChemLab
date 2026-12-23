import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChemLabTheme } from '@/context/ThemeContext';
import { Badge } from './Badge';

export interface DetailModalContent {
  title: string;
  subtitle?: string;
  badge?: string;
  accent?: string;
  description: string;
  equation?: string;
  facts?: { label: string; value: string }[];
  bullets?: string[];
  bookmarkId?: string;
}

interface DetailModalProps {
  visible: boolean;
  data: DetailModalContent | null;
  onClose: () => void;
}

export function DetailModal({ visible, data, onClose }: DetailModalProps) {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const insets = useSafeAreaInsets();

  if (!data) return null;

  const bookmarked = data.bookmarkId ? isBookmarked(data.bookmarkId) : false;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}>
          <View style={styles.handleBarWrap}>
            <View style={[styles.handleBar, { backgroundColor: theme.colors.border }]} />
          </View>

          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              {data.badge ? (
                <View style={{ marginBottom: 8 }}>
                  <Badge label={data.badge} color={data.accent ?? theme.colors.primary} />
                </View>
              ) : null}
              <Text style={[theme.typography.h1, { color: theme.colors.text }]}>
                {data.title}
              </Text>
              {data.subtitle ? (
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 4 },
                  ]}>
                  {data.subtitle}
                </Text>
              ) : null}
            </View>
            <View style={styles.headerActions}>
              {data.bookmarkId ? (
                <Pressable
                  onPress={() => toggleBookmark(data.bookmarkId!)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
                  style={[
                    styles.iconBtn,
                    {
                      backgroundColor: bookmarked
                        ? theme.colors.primarySoft
                        : theme.colors.surfaceElevated,
                    },
                  ]}>
                  <Ionicons
                    name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color={bookmarked ? theme.colors.primary : theme.colors.textSecondary}
                  />
                </Pressable>
              ) : null}
              <Pressable
                onPress={onClose}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close details"
                style={[styles.iconBtn, { backgroundColor: theme.colors.surfaceElevated }]}>
                <Ionicons name="close" size={20} color={theme.colors.text} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 420 }}
            contentContainerStyle={{ paddingTop: 12, gap: 14 }}>
            <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
              {data.description}
            </Text>

            {data.equation ? (
              <View
                style={[
                  styles.equationBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.glassBorder,
                  },
                ]}>
                <Text style={[theme.typography.eyebrow, { color: theme.colors.primary, marginBottom: 4 }]}>
                  REPRESENTATION
                </Text>
                <Text
                  style={{
                    color: theme.colors.text,
                    fontSize: 15,
                    fontWeight: '600',
                    fontFamily: 'SpaceMono',
                  }}>
                  {data.equation}
                </Text>
              </View>
            ) : null}

            {data.facts && data.facts.length > 0 ? (
              <View style={styles.factsGrid}>
                {data.facts.map((fact) => (
                  <View
                    key={fact.label}
                    style={[
                      styles.factCard,
                      {
                        backgroundColor: theme.colors.backgroundSecondary,
                        borderColor: theme.colors.border,
                      },
                    ]}>
                    <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
                      {fact.label}
                    </Text>
                    <Text
                      style={[
                        theme.typography.bodyMedium,
                        { color: theme.colors.text, marginTop: 4 },
                      ]}>
                      {fact.value}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {data.bullets && data.bullets.length > 0 ? (
              <View style={{ gap: 8 }}>
                {data.bullets.map((b) => (
                  <View key={b} style={styles.bulletRow}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={18}
                      color={data.accent ?? theme.colors.secondary}
                    />
                    <Text
                      style={[
                        theme.typography.body,
                        { color: theme.colors.text, flex: 1 },
                      ]}>
                      {b}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  handleBarWrap: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 999,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  equationBox: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  factCard: {
    flexGrow: 1,
    minWidth: '45%',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
});
