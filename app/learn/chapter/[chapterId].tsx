import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { useLearning } from '@/context/LearningContext';
import { getCategoryById, getChapterById } from '@/data/learningData';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';
import { AtomOrbitalBadge } from '@/components/skia/AtomOrbitalBadge';
import { MoleculeCanvas } from '@/components/skia/MoleculeCanvas';

export default function ChapterDetailScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const { isChapterCompleted, toggleChapterCompleted, recordChapterView } = useLearning();
  const router = useRouter();

  const chapter = chapterId ? getChapterById(chapterId) : undefined;
  const category = chapter ? getCategoryById(chapter.categoryId) : undefined;

  useEffect(() => {
    if (chapter && chapter.status === 'available') {
      recordChapterView(chapter.id);
    }
  }, [chapter, recordChapterView]);

  if (!chapter || chapter.status !== 'available') {
    return (
      <ScreenContainer>
        <ErrorState
          title="Chapter Unavailable"
          message="This chapter is not published yet or could not be found."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const accent = category?.accent ?? theme.colors.primary;
  const completed = isChapterCompleted(chapter.id);
  const bookmarked = isBookmarked(chapter.id);

  const askTutor = () => {
    router.navigate({
      pathname: '/(tabs)/tutor',
      params: {
        topic: `Explain "${chapter.title}" (${category?.title ?? 'Chemistry'}) with key equations.`,
      },
    } as never);
  };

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
          <Text style={[theme.typography.label, { color: accent }]} numberOfLines={1}>
            {category?.title.toUpperCase()}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {chapter.title}
          </Text>
        </View>

        <Pressable
          onPress={() => toggleBookmark(chapter.id)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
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

      {/* Meta Badges */}
      <View style={styles.metaRow}>
        <Badge label={chapter.level} color={accent} />
        <Badge label={`${chapter.estimatedMinutes} min`} color={theme.colors.secondary} />
        {completed ? <Badge label="Completed" color={theme.colors.success} /> : null}
      </View>

      {/* Introduction */}
      <GlassCard accentColor={accent} style={styles.cardGap}>
        <Text style={[theme.typography.label, { color: accent }]}>INTRODUCTION</Text>
        <Text style={[theme.typography.body, { color: theme.colors.text, marginTop: 6 }]}>
          {chapter.introduction}
        </Text>
      </GlassCard>

      {/* Learning Objectives */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Learning Objectives
        </Text>
        <View style={{ gap: 8 }}>
          {chapter.learningObjectives.map((obj) => (
            <View key={obj} style={styles.bulletRow}>
              <Ionicons name="checkmark-circle-outline" size={18} color={accent} />
              <Text style={[theme.typography.body, { color: theme.colors.textSecondary, flex: 1 }]}>
                {obj}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      {/* Detailed Topic Explanations */}
      {chapter.sections.map((sec) => (
        <GlassCard key={sec.heading} style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
            {sec.heading}
          </Text>
          <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 8 }]}>
            {sec.explanation}
          </Text>
          {sec.distinctionNote ? (
            <View
              style={[
                styles.noteCallout,
                {
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderColor: theme.colors.glassBorder,
                },
              ]}>
              <Ionicons name="school-outline" size={16} color={theme.colors.primary} />
              <Text style={[theme.typography.caption, { color: theme.colors.text, flex: 1 }]}>
                {sec.distinctionNote}
              </Text>
            </View>
          ) : null}
        </GlassCard>
      ))}

      {/* Molecular Structure / Diagram */}
      {chapter.diagram ? (
        <GlassCard accentColor={theme.colors.primary} style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
            {chapter.diagram.title}
          </Text>
          <View
            style={[
              styles.diagramBox,
              {
                backgroundColor: theme.colors.backgroundSecondary,
                borderColor: theme.colors.border,
              },
            ]}>
            {chapter.diagram.kind === 'orbital' ? (
              <AtomOrbitalBadge size={92} />
            ) : (
              <MoleculeCanvas width={180} height={132} />
            )}
          </View>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {chapter.diagram.caption}
          </Text>
        </GlassCard>
      ) : null}

      {/* Important Definitions */}
      {chapter.definitions.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
            Important Definitions
          </Text>
          <View style={{ gap: 10 }}>
            {chapter.definitions.map((def) => (
              <View
                key={def.term}
                style={[
                  styles.innerBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.border,
                  },
                ]}>
                <Text style={[theme.typography.bodyMedium, { color: accent }]}>
                  {def.term}
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.text, marginTop: 3 }]}>
                  {def.definition}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>
      ) : null}

      {/* Chemical Equations */}
      {chapter.equations.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
            Chemical Equations
          </Text>
          <View style={{ gap: 10 }}>
            {chapter.equations.map((eq) => (
              <View
                key={eq.label}
                style={[
                  styles.innerBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.glassBorder,
                  },
                ]}>
                <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                  {eq.label.toUpperCase()}
                </Text>
                <Text
                  style={{
                    color: theme.colors.text,
                    fontFamily: 'SpaceMono',
                    fontSize: 13.5,
                    fontWeight: '600',
                    marginTop: 4,
                  }}>
                  {eq.expression}
                </Text>
                {eq.note ? (
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
                    {eq.note}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </GlassCard>
      ) : null}

      {/* Mathematical Formulas (linked to Formula Library) */}
      {chapter.formulas.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
            Mathematical Formulas
          </Text>
          <View style={{ gap: 10 }}>
            {chapter.formulas.map((f) => (
              <Pressable
                key={f.name}
                disabled={!f.formulaId}
                onPress={() => {
                  if (f.formulaId) {
                    router.push(`/formulas/${f.formulaId}` as never);
                  }
                }}
                style={({ pressed }) => [
                  styles.innerBox,
                  styles.formulaLinkRow,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.glassBorder,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}>
                <View style={{ flex: 1 }}>
                  <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
                    {f.name}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.secondary,
                      fontFamily: 'SpaceMono',
                      fontSize: 13.5,
                      marginTop: 3,
                    }}>
                    {f.expression}
                  </Text>
                </View>
                {f.formulaId ? (
                  <Ionicons name="open-outline" size={17} color={theme.colors.primary} />
                ) : null}
              </Pressable>
            ))}
          </View>
        </GlassCard>
      ) : null}

      {/* Worked Example */}
      <GlassCard accentColor={theme.colors.secondary} style={styles.cardGap}>
        <Badge label="WORKED EXAMPLE" color={theme.colors.secondary} />
        <Text style={[theme.typography.bodyMedium, { color: theme.colors.text, marginTop: 10 }]}>
          {chapter.workedExample.problem}
        </Text>
        <View style={{ gap: 6, marginTop: 10 }}>
          {chapter.workedExample.steps.map((step, i) => (
            <Text key={step} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              {i + 1}. {step}
            </Text>
          ))}
        </View>
        <View
          style={[
            styles.answerBox,
            { backgroundColor: theme.colors.secondarySoft, borderColor: theme.colors.secondary },
          ]}>
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.secondary }]}>
            Answer: {chapter.workedExample.answer}
          </Text>
        </View>
      </GlassCard>

      {/* Real-World Applications */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Real-World Applications
        </Text>
        <View style={{ gap: 8 }}>
          {chapter.applications.map((app) => (
            <View key={app} style={styles.bulletRow}>
              <Ionicons name="flask-outline" size={17} color={theme.colors.primary} />
              <Text style={[theme.typography.body, { color: theme.colors.textSecondary, flex: 1 }]}>
                {app}
              </Text>
            </View>
          ))}
        </View>
      </GlassCard>

      {/* Important Notes & Verification */}
      <GlassCard accentColor={theme.colors.warning} style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          Important Notes
        </Text>
        <View style={{ gap: 6 }}>
          {chapter.importantNotes.map((note) => (
            <Text key={note} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              • {note}
            </Text>
          ))}
          <Text style={[theme.typography.caption, { color: theme.colors.warning, marginTop: 4 }]}>
            Scope & Verification: {chapter.verificationNote}
          </Text>
        </View>
      </GlassCard>

      {/* References & Sources */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          References & Sources
        </Text>
        <View style={{ gap: 6 }}>
          {chapter.sources.map((src) => (
            <Text key={src.title} style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              • {src.title} — {src.reference}
            </Text>
          ))}
        </View>
      </GlassCard>

      {/* Action Buttons: Mark Completed & Ask AI Tutor */}
      <View style={styles.actionsWrap}>
        <Pressable
          onPress={() => toggleChapterCompleted(chapter.id)}
          accessibilityRole="button"
          style={[
            styles.primaryActionBtn,
            {
              backgroundColor: completed ? theme.colors.success : theme.colors.primary,
            },
          ]}>
          <Ionicons
            name={completed ? 'checkmark-circle' : 'checkmark-circle-outline'}
            size={20}
            color="#04111E"
          />
          <Text style={[theme.typography.bodyMedium, { color: '#04111E', fontWeight: '700' }]}>
            {completed ? 'Completed' : 'Mark as Completed'}
          </Text>
        </Pressable>

        <Pressable
          onPress={askTutor}
          accessibilityRole="button"
          style={[
            styles.secondaryActionBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary,
            },
          ]}>
          <Ionicons name="sparkles-outline" size={19} color={theme.colors.primary} />
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.primary, fontWeight: '700' }]}>
            Ask AI Tutor about this topic
          </Text>
        </Pressable>
      </View>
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
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  cardGap: {
    marginBottom: 14,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  noteCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  diagramBox: {
    marginVertical: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  formulaLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  answerBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionsWrap: {
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: 16,
    gap: 8,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
});
