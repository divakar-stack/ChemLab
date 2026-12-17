import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { useChemLabTheme } from '@/context/ThemeContext';
import { LabApparatus } from '@/types/virtualLab';

interface ApparatusInfoSheetProps {
  apparatus: LabApparatus | null;
  onClose: () => void;
}

export const ApparatusInfoSheet: React.FC<ApparatusInfoSheetProps> = ({
  apparatus,
  onClose,
}) => {
  const { theme } = useChemLabTheme();

  if (!apparatus) {
    return (
      <GlassCard style={styles.emptyCard}>
        <View style={styles.emptyRow}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: `${theme.colors.primary}1F` },
            ]}
          >
            <Ionicons name="hand-left-outline" size={20} color={theme.colors.primary} />
          </View>
          <View style={styles.emptyTextCol}>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              Tap Any Lab Apparatus
            </Text>
            <Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
              Select an instrument in the 3D scene or quick tray below to inspect its scientific
              purpose, educational use, and safety guidance.
            </Text>
          </View>
        </View>
      </GlassCard>
    );
  }

  return (
    <GlassCard style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <View style={styles.badgeRow}>
            <Badge label={apparatus.category} color={apparatus.accentColor} />
          </View>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            {apparatus.name}
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Close apparatus details"
          onPress={onClose}
          style={[
            styles.closeBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="close" size={18} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.colors.primary }]}>
          Scientific Purpose
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
          {apparatus.scientificPurpose}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.colors.secondary }]}>
          Laboratory Education Use
        </Text>
        <Text style={[styles.bodyText, { color: theme.colors.textSecondary }]}>
          {apparatus.educationalUse}
        </Text>
      </View>

      {apparatus.specifications.length > 0 && (
        <View style={styles.specWrap}>
          {apparatus.specifications.map((spec) => (
            <View
              key={spec}
              style={[
                styles.specChip,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text style={[styles.specText, { color: theme.colors.text }]}>{spec}</Text>
            </View>
          ))}
        </View>
      )}

      <View
        style={[
          styles.safetyBox,
          {
            backgroundColor: `${theme.colors.warning}16`,
            borderColor: `${theme.colors.warning}44`,
          },
        ]}
      >
        <Ionicons name="shield-checkmark-outline" size={18} color={theme.colors.warning} />
        <View style={styles.safetyTextCol}>
          <Text style={[styles.safetyLabel, { color: theme.colors.warning }]}>
            Safety Information
          </Text>
          <Text style={[styles.safetyText, { color: theme.colors.textSecondary }]}>
            {apparatus.safetyInfo}
          </Text>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  emptyCard: {
    padding: 14,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTextCol: {
    flex: 1,
    gap: 3,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  card: {
    padding: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleCol: {
    flex: 1,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  bodyText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  specWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  specText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  safetyTextCol: {
    flex: 1,
    gap: 2,
  },
  safetyLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  safetyText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
});
