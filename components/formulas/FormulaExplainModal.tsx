import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { useChemLabTheme } from '@/context/ThemeContext';
import { FormulaExplainResult } from '@/services/formulaApi';

interface FormulaExplainModalProps {
  visible: boolean;
  loading: boolean;
  error: string | null;
  result: FormulaExplainResult | null;
  onClose: () => void;
}

export const FormulaExplainModal: React.FC<FormulaExplainModalProps> = ({
  visible,
  loading,
  error,
  result,
  onClose,
}) => {
  const { theme } = useChemLabTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <GlassCard style={styles.modalCard}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="sparkles" size={19} color={theme.colors.primary} />
              <Text style={[styles.title, { color: theme.colors.text }]}>
                Smart Formula Explainer
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
                Validating chemistry & generating explanation...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.centerBox}>
              <Ionicons name="alert-circle-outline" size={28} color={theme.colors.error} />
              <Text style={[styles.body, { color: theme.colors.error, textAlign: 'center' }]}>
                {error}
              </Text>
            </View>
          ) : result ? (
            <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
              <View style={styles.badges}>
                <Badge label={result.source} color={theme.colors.secondary} />
                {result.cached && <Badge label="Cached" color={theme.colors.primary} />}
              </View>

              <Text style={[styles.normTitle, { color: theme.colors.text }]}>
                {result.normalized_title}
              </Text>
              <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
                {result.simple_meaning}
              </Text>

              {result.deterministic_verification ? (
                <View
                  style={[
                    styles.verifyBox,
                    {
                      backgroundColor: `${theme.colors.success}18`,
                      borderColor: `${theme.colors.success}44`,
                    },
                  ]}>
                  <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
                  <Text style={[styles.verifyText, { color: theme.colors.success }]}>
                    {result.deterministic_verification}
                  </Text>
                </View>
              ) : null}

              {result.breakdown_table.length > 0 && (
                <View style={styles.section}>
                  <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
                    Breakdown
                  </Text>
                  {result.breakdown_table.map((row, idx) => (
                    <View
                      key={`${row.item}-${idx}`}
                      style={[
                        styles.tableRow,
                        {
                          backgroundColor: theme.colors.backgroundSecondary,
                          borderColor: theme.colors.border,
                        },
                      ]}>
                      <Text style={[styles.rowItem, { color: theme.colors.primary }]}>
                        {row.item}
                      </Text>
                      <Text style={[styles.rowDetail, { color: theme.colors.text }]}>
                        {row.detail}
                      </Text>
                      <Text style={[styles.rowUnit, { color: theme.colors.textMuted }]}>
                        {row.unit}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.colors.warning }]}>
                  When to Use & Common Traps
                </Text>
                <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
                  {result.when_to_use_and_traps}
                </Text>
              </View>

              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.colors.secondary }]}>
                  Solved Example
                </Text>
                <Text style={[styles.body, { color: theme.colors.text }]}>
                  {result.solved_example}
                </Text>
              </View>
            </ScrollView>
          ) : null}
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 23, 0.76)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    padding: 16,
    maxHeight: '84%',
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  centerBox: {
    paddingVertical: 24,
    alignItems: 'center',
    gap: 10,
  },
  scroll: {
    gap: 10,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  normTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  body: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  verifyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 8,
  },
  verifyText: {
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  section: {
    marginTop: 12,
    gap: 6,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 9,
    borderRadius: 9,
    borderWidth: 1,
  },
  rowItem: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 52,
  },
  rowDetail: {
    fontSize: 12.5,
    flex: 1,
  },
  rowUnit: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
