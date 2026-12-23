import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { useLearning } from '@/context/LearningContext';
import { getCategoryById, getChapterById, getChaptersByCategory } from '@/data/learningData';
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
  const [revealedPracticeIndexes, setRevealedPracticeIndexes] = useState<Set<number>>(new Set());
  const [mcqSelections, setMcqSelections] = useState<Record<number, string>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  useEffect(() => {
    if (chapter && chapter.status === 'available') {
      recordChapterView(chapter.id);
    }
    setRevealedPracticeIndexes(new Set());
    setMcqSelections({});
    setMcqSubmitted(false);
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
  const siblingChapters = getChaptersByCategory(chapter.categoryId).filter(
    (item) => item.status === 'available'
  );
  const currentChapterIndex = siblingChapters.findIndex((item) => item.id === chapter.id);
  const previousChapter =
    currentChapterIndex > 0 ? siblingChapters[currentChapterIndex - 1] : undefined;
  const nextChapter =
    currentChapterIndex >= 0 && currentChapterIndex < siblingChapters.length - 1
      ? siblingChapters[currentChapterIndex + 1]
      : undefined;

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
      {chapter.learningObjectives.length > 0 ? (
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
      ) : null}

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
      {chapter.workedExample.problem ? (
        <GlassCard accentColor={theme.colors.secondary} style={styles.cardGap}>
          <Badge label="WORKED EXAMPLE" color={theme.colors.secondary} />
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.text, marginTop: 10 }]}>
            {chapter.workedExample.problem}
          </Text>
          {chapter.workedExample.steps.length > 0 ? (
            <View style={{ gap: 6, marginTop: 10 }}>
              {chapter.workedExample.steps.map((step, i) => (
                <Text
                  key={step}
                  style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                  {i + 1}. {step}
                </Text>
              ))}
            </View>
          ) : null}
          {chapter.workedExample.answer ? (
            <View
              style={[
                styles.answerBox,
                { backgroundColor: theme.colors.secondarySoft, borderColor: theme.colors.secondary },
              ]}>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.secondary }]}>
                Answer: {chapter.workedExample.answer}
              </Text>
            </View>
          ) : null}
        </GlassCard>
  ) : null}

      {/* Practice Questions */}
      {chapter.practiceQuestions && chapter.practiceQuestions.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
            Practice Questions
          </Text>
          <View style={{ gap: 10 }}>
            {chapter.practiceQuestions.map((item, index) => (
              <View
                key={item.question}
                style={[
                  styles.innerBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.glassBorder,
                  },
                ]}>
                <Text style={[theme.typography.bodyMedium, { color: accent }]}>
                  {index + 1}. {item.question}
                </Text>
                {revealedPracticeIndexes.has(index) ? (
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.success, marginTop: 8, fontWeight: '700' },
                    ]}>
                    Answer: {item.answer}
                  </Text>
                ) : (
                  Platform.OS === 'web' ? (
                    <details
                      style={{
                        marginTop: 8,
                        padding: '6px 10px',
                        borderRadius: 10,
                        border: `1px solid ${theme.colors.primary}`,
                        background: theme.colors.surface,
                        color: theme.colors.primary,
                      }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
                        Reveal Answer
                      </summary>
                      <div style={{ marginTop: 8, color: theme.colors.success, fontWeight: 700 }}>
                        Answer: {item.answer}
                      </div>
                    </details>
                  ) : (
                    <Pressable
                      onPress={() =>
                        setRevealedPracticeIndexes((current) => {
                          const next = new Set(current);
                          next.add(index);
                          return next;
                        })
                      }
                      style={[
                        styles.revealAnswerBtn,
                        {
                          backgroundColor: theme.colors.surface,
                          borderColor: theme.colors.primary,
                        },
                      ]}>
                      <Ionicons name="eye-outline" size={15} color={theme.colors.primary} />
                      <Text style={[theme.typography.caption, { color: theme.colors.primary, fontWeight: '700' }]}>
                        Reveal Answer
                      </Text>
                    </Pressable>
                  )
                )}
              </View>
            ))}
          </View>
        </GlassCard>
      ) : null}

      {/* Practice MCQs */}
      {chapter.mcqs && chapter.mcqs.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
            Practice MCQs
          </Text>
          <View style={{ gap: 10 }}>
            {chapter.mcqs.map((item, index) => (
              <View
                key={item.question}
                style={[
                  styles.innerBox,
                  {
                    backgroundColor: theme.colors.backgroundSecondary,
                    borderColor: theme.colors.glassBorder,
                  },
                ]}>
                <Text style={[theme.typography.bodyMedium, { color: accent }]}>
                  {index + 1}. {item.question}
                </Text>
                <View style={{ gap: 7, marginTop: 8 }}>
                  {item.options.map((option) => (
                    (() => {
                      const selected = mcqSelections[index] === option;
                      const correct = option === item.answer;
                      const showCorrect = mcqSubmitted && correct;
                      const showWrong = mcqSubmitted && selected && !correct;
                      if (Platform.OS === 'web') {
                        return (
                          <label
                            key={option}
                            style={{
                              minHeight: 44,
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              padding: '8px 10px',
                              borderRadius: 10,
                              border: `1px solid ${
                                showCorrect
                                  ? theme.colors.success
                                  : showWrong
                                    ? theme.colors.error
                                    : selected
                                      ? theme.colors.primary
                                      : theme.colors.glassBorder
                              }`,
                              background:
                                showCorrect
                                  ? `${theme.colors.success}18`
                                  : showWrong
                                    ? `${theme.colors.error}18`
                                    : selected
                                      ? theme.colors.primarySoft
                                      : theme.colors.surface,
                              color: theme.colors.text,
                              textAlign: 'left',
                              cursor: mcqSubmitted ? 'default' : 'pointer',
                              fontWeight: selected ? 700 : 500,
                            }}>
                            <input
                              type="radio"
                              name={`mcq-${chapter.id}-${index}`}
                              value={option}
                              checked={selected}
                              disabled={mcqSubmitted}
                              onChange={() =>
                                setMcqSelections((current) => ({ ...current, [index]: option }))
                              }
                            />
                            {option}
                          </label>
                        );
                      }
                      return (
                        <Pressable
                          key={option}
                          accessibilityRole="radio"
                          accessibilityState={{ selected, disabled: mcqSubmitted }}
                          disabled={mcqSubmitted}
                          onPress={() =>
                            setMcqSelections((current) => ({ ...current, [index]: option }))
                          }
                          onPressIn={() =>
                            setMcqSelections((current) => ({ ...current, [index]: option }))
                          }
                          style={[
                            styles.mcqOption,
                            {
                              backgroundColor: showCorrect
                                ? `${theme.colors.success}18`
                                : showWrong
                                    ? `${theme.colors.error}18`
                                  : selected
                                    ? theme.colors.primarySoft
                                    : theme.colors.surface,
                              borderColor: showCorrect
                                ? theme.colors.success
                                : showWrong
                                  ? theme.colors.error
                                  : selected
                                    ? theme.colors.primary
                                    : theme.colors.glassBorder,
                            },
                          ]}>
                          <Ionicons
                            name={
                              showCorrect
                                ? 'checkmark-circle'
                                : showWrong
                                  ? 'close-circle'
                                  : selected
                                    ? 'radio-button-on'
                                    : 'radio-button-off'
                            }
                            size={17}
                            color={
                              showCorrect
                                ? theme.colors.success
                                : showWrong
                                  ? theme.colors.error
                                  : selected
                                    ? theme.colors.primary
                                    : theme.colors.textMuted
                            }
                          />
                          <Text
                            style={[
                              theme.typography.caption,
                              {
                                color: theme.colors.text,
                                flex: 1,
                                fontWeight: selected ? '700' : '500',
                              },
                            ]}>
                            {option}
                          </Text>
                        </Pressable>
                      );
                    })()
                  ))}
                </View>
                {Platform.OS === 'web' ? (
                  <View style={{ marginTop: 8 }}>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.success, fontWeight: '700' },
                      ]}>
                      Answer: {item.answer}
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary, marginTop: 3 },
                      ]}>
                      {item.explanation}
                    </Text>
                  </View>
                ) : mcqSubmitted ? (
                  <View style={{ marginTop: 8 }}>
                    <Text
                      style={[
                        theme.typography.caption,
                        {
                          color:
                            mcqSelections[index] === item.answer
                              ? theme.colors.success
                              : theme.colors.error,
                          fontWeight: '700',
                        },
                      ]}>
                      {mcqSelections[index] === item.answer ? 'Correct' : 'Incorrect'} · Answer: {item.answer}
                    </Text>
                    <Text
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary, marginTop: 3 },
                      ]}>
                      {item.explanation}
                    </Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
          {mcqSubmitted ? (
            <View
              style={[
                styles.answerBox,
                { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
              ]}>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.primary }]}>
                Score: {chapter.mcqs.filter((item, index) => mcqSelections[index] === item.answer).length}/{chapter.mcqs.length}
              </Text>
            </View>
          ) : Platform.OS === 'web' ? null : (
            <Pressable
              onPress={() => setMcqSubmitted(true)}
              style={[
                styles.submitMcqBtn,
                {
                  backgroundColor: theme.colors.primary,
                  opacity: 1,
                },
              ]}>
              <Text style={{ color: '#04111E', fontWeight: '700' }}>Submit Answers</Text>
            </Pressable>
          )}
        </GlassCard>
      ) : null}

      {/* Real-World Applications */}
      {chapter.applications.length > 0 ? (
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
      ) : null}

      {/* Important Notes & Verification */}
      {(chapter.importantNotes.length > 0 || chapter.verificationNote) ? (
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
            {chapter.verificationNote ? (
              <Text style={[theme.typography.caption, { color: theme.colors.warning, marginTop: 4 }]}>
                Scope & Verification: {chapter.verificationNote}
              </Text>
            ) : null}
          </View>
        </GlassCard>
      ) : null}

      {/* References & Sources */}
      {chapter.sources.length > 0 ? (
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
      ) : null}

      {/* Previous / Next Chapter Navigation */}
      {previousChapter || nextChapter ? (
        <View style={styles.chapterNavRow}>
          {previousChapter ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/learn/chapter/${previousChapter.id}` as never)}
              style={[
                styles.chapterNavBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
              ]}>
              <Ionicons name="chevron-back" size={18} color={accent} />
              <View style={{ flex: 1 }}>
                <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>Previous</Text>
                <Text numberOfLines={2} style={[theme.typography.caption, { color: theme.colors.text, marginTop: 2 }]}>
                  {previousChapter.title}
                </Text>
              </View>
            </Pressable>
          ) : <View style={styles.chapterNavPlaceholder} />}
          {nextChapter ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/learn/chapter/${nextChapter.id}` as never)}
              style={[
                styles.chapterNavBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
              ]}>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>Next</Text>
                <Text numberOfLines={2} style={[theme.typography.caption, { color: theme.colors.text, marginTop: 2, textAlign: 'right' }]}>
                  {nextChapter.title}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={accent} />
            </Pressable>
          ) : <View style={styles.chapterNavPlaceholder} />}
        </View>
      ) : null}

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
  revealAnswerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    minHeight: 36,
    marginTop: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  mcqOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  submitMcqBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    marginTop: 12,
    borderRadius: 12,
  },
  chapterNavRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  chapterNavBtn: {
    flex: 1,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  chapterNavPlaceholder: {
    flex: 1,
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
