import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { getUnifiedReactionById } from '@/data/reactionLibrary';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';
import { ReactionAnimator } from '@/components/explore/ReactionAnimator';

export default function ReactionDetailScreen() {
  const { reactionId } = useLocalSearchParams<{ reactionId: string }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const reaction = reactionId ? getUnifiedReactionById(reactionId) : undefined;

  if (!reaction) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Reaction Not Found"
          message="Could not locate the requested reaction."
          actionLabel="Back to Reaction Studio"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const bookmarked = isBookmarked(reaction.id);

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.circleBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.label, { color: theme.colors.secondary }]}>
            {reaction.type.toUpperCase()}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {reaction.name}
          </Text>
        </View>
        <Pressable
          onPress={() => toggleBookmark(reaction.id)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark reaction'}
          style={[
            styles.circleBtn,
            {
              backgroundColor: bookmarked ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: bookmarked ? theme.colors.primary : theme.colors.glassBorder,
            },
          ]}>
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={bookmarked ? theme.colors.primary : theme.colors.text}
          />
        </Pressable>
      </View>

      {/* Balanced Equation & Overview */}
      <GlassCard accentColor={theme.colors.secondary} style={styles.cardGap}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Badge
            label={reaction.difficulty}
            color={
              reaction.difficulty === 'Beginner'
                ? theme.colors.secondary
                : reaction.difficulty === 'Intermediate'
                ? theme.colors.primary
                : theme.colors.accentAmber
            }
            dot
          />
          <Badge label={reaction.type} color={theme.colors.secondary} />
        </View>
        <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 8 }]}>
          {reaction.name}
        </Text>
        <View
          style={[
            styles.eqBanner,
            {
              backgroundColor: theme.colors.backgroundSecondary,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Text
            style={{
              color: theme.colors.secondary,
              fontFamily: 'SpaceMono',
              fontSize: 14.5,
              fontWeight: '700',
            }}>
            {reaction.balancedEquation}
          </Text>
        </View>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 10 }]}>
          {reaction.explanation}
        </Text>
      </GlassCard>

      {/* 2D Educational Reaction Animation */}
      <GlassCard accentColor={theme.colors.primary} style={styles.cardGap}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 8 }}>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
            Interactive Reaction Animation
          </Text>
          <Badge
            label={reaction.hasCustomAnimation ? 'Custom Animation' : 'Generic Animation'}
            color={reaction.hasCustomAnimation ? theme.colors.primary : theme.colors.accentAmber}
          />
        </View>
        {!reaction.hasCustomAnimation ? (
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 10 }]}>
            Generated from the balanced reactant and product transformation for this reaction.
          </Text>
        ) : null}
        <ReactionAnimator stages={reaction.animationStages} />
      </GlassCard>

      {/* Reactants, Products & Conditions */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
          Reactants
        </Text>
        {reaction.reactants.map((r) => (
          <Text key={r} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
            • {r}
          </Text>
        ))}

        <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12 }]}>
          Products
        </Text>
        {reaction.products.map((p) => (
          <Text key={p} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
            • {p}
          </Text>
        ))}

        <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12 }]}>
          Reaction Conditions
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
          {reaction.conditions}
        </Text>
      </GlassCard>

      {/* Supported Mechanism */}
      {reaction.mechanismSupported && reaction.mechanismSteps ? (
        <GlassCard accentColor={theme.colors.accentViolet} style={styles.cardGap}>
          <Badge
            label={reaction.mechanismClassification ?? 'Reaction Mechanism'}
            color={theme.colors.accentViolet}
          />
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8, marginBottom: 10 }]}>
            Mechanism & Intermediates
          </Text>
          <View style={{ gap: 10 }}>
            {reaction.mechanismSteps.map((st) => (
              <View
                key={st.stage}
                style={[
                  styles.mechBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.border,
                  },
                ]}>
                <Text style={[theme.typography.label, { color: theme.colors.accentViolet }]}>
                  {st.stage} — {st.title}
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.text, marginTop: 4 }]}>
                  {st.description}
                </Text>
                {st.electronMovement ? (
                  <Text style={[theme.typography.caption, { color: theme.colors.primary, marginTop: 4 }]}>
                    Electron Flow: {st.electronMovement}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </GlassCard>
      ) : (
        <GlassCard variant="recessed" style={styles.cardGap}>
          <Badge label="Mechanism Status" color={theme.colors.textMuted} />
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 8 }]}>
            Detailed Mechanism Not Provided
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
            This reaction includes a reactant-to-product stage animation above, without a separate step-by-step electron-pushing mechanism.
          </Text>
        </GlassCard>
      )}

      {/* Applications, Examples & References */}
      <GlassCard style={styles.cardGap}>
        {reaction.applications.length > 0 || reaction.realWorldExamples.length > 0 ? (
          <>
            <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
              Applications & Real-World Examples
            </Text>
            {reaction.applications.map((a) => (
              <Text key={a} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
                • {a}
              </Text>
            ))}
            {reaction.realWorldExamples.map((ex) => (
              <Text key={ex} style={[theme.typography.caption, { color: theme.colors.secondary, marginTop: 4 }]}>
                ◦ {ex}
              </Text>
            ))}
          </>
        ) : null}

        <Text
          style={[
            theme.typography.h3,
            {
              color: theme.colors.text,
              marginTop: reaction.applications.length > 0 || reaction.realWorldExamples.length > 0 ? 12 : 0,
            },
          ]}>
          Scientific References
        </Text>
        {reaction.references.map((ref) => (
          <Text key={ref} style={[theme.typography.caption, { color: theme.colors.textMuted, marginTop: 4 }]}>
            • {ref}
          </Text>
        ))}
      </GlassCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardGap: {
    marginBottom: 14,
  },
  eqBanner: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  mechBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
});
