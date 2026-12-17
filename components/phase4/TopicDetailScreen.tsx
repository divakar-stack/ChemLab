import React, { useEffect } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { Phase4Category, Phase4Topic } from '@/data/phase4Types';
import { EVERYDAY_TOPICS } from '@/data/everydayData';
import { RESEARCH_TOPICS } from '@/data/researchData';
import { ENVIRONMENTAL_TOPICS } from '@/data/environmentalData';
import { SAFETY_TOPICS } from '@/data/safetyData';
import { recordPhase4Recent } from '@/services/phase4HistoryService';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';
import { TopicDiagram } from '@/components/phase4/EnvironmentalDiagrams';

const ALL_PHASE4_TOPICS: Phase4Topic[] = [
  ...EVERYDAY_TOPICS,
  ...RESEARCH_TOPICS,
  ...ENVIRONMENTAL_TOPICS,
  ...SAFETY_TOPICS,
];

function routeForTopic(t: Phase4Topic): string {
  if (t.domain === 'everyday') return `/everyday/${t.id}`;
  if (t.domain === 'research') return `/research/${t.id}`;
  if (t.domain === 'environmental') return `/environmental/${t.id}`;
  return `/safety/${t.id}`;
}

interface TopicDetailScreenProps {
  topic: Phase4Topic | undefined;
  categories: Phase4Category[];
}

export function TopicDetailScreen({ topic, categories }: TopicDetailScreenProps) {
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  useEffect(() => {
    if (topic) {
      recordPhase4Recent(topic.domain, topic.id);
    }
  }, [topic]);

  if (!topic) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Topic Not Found"
          message="Could not locate the requested chemistry topic."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const category = categories.find((c) => c.id === topic.categoryId);
  const accent = category?.accent ?? theme.colors.primary;
  const bookmarked = isBookmarked(topic.id);

  const statusColor =
    topic.verificationStatus === 'verified'
      ? theme.colors.success
      : topic.verificationStatus === 'educational'
      ? theme.colors.primary
      : theme.colors.warning;

  const statusLabel =
    topic.verificationStatus === 'verified'
      ? 'Verified Content'
      : topic.verificationStatus === 'educational'
      ? 'Educational Overview'
      : 'Live Feed: Phase 5';

  const relatedTopics = topic.relatedTopicIds
    .map((id) => ALL_PHASE4_TOPICS.find((t) => t.id === id))
    .filter((t): t is Phase4Topic => Boolean(t));

  const askTutor = () => {
    const prompt = topic.paperMeta
      ? `Summarize this research paper abstract and explain its key terminology: "${topic.title}" — ${topic.paperMeta.abstract}`
      : `Explain "${topic.title}" (${category?.title ?? 'Chemistry'}) with key concepts and examples.`;
    router.navigate({
      pathname: '/(tabs)/tutor',
      params: { topic: prompt },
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
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.label, { color: accent }]} numberOfLines={1}>
            {category?.title.toUpperCase()}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {topic.title}
          </Text>
        </View>
        <Pressable
          onPress={() => toggleBookmark(topic.id)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark topic'}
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

      {/* Disclaimer */}
      {topic.disclaimer ? (
        <GlassCard accentColor={theme.colors.warning} style={styles.cardGap}>
          <View style={styles.disclaimerRow}>
            <Ionicons name="shield-outline" size={18} color={theme.colors.warning} />
            <Text style={[theme.typography.caption, { color: theme.colors.text, flex: 1 }]}>
              {topic.disclaimer}
            </Text>
          </View>
        </GlassCard>
      ) : null}

      {/* Intro & Explanation */}
      <GlassCard accentColor={accent} style={styles.cardGap}>
        <View style={styles.badgesRow}>
          <Badge label={category?.title ?? 'Topic'} color={accent} />
          <Badge label={statusLabel} color={statusColor} />
        </View>
        <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 10 }]}>
          {topic.title}
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.text, marginTop: 8 }]}>
          {topic.introduction}
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 10 }]}>
          {topic.explanation}
        </Text>

        <View style={styles.conceptsWrap}>
          {topic.keyConcepts.map((kc) => (
            <Badge key={kc} label={kc} color={accent} />
          ))}
        </View>
      </GlassCard>

      {/* Paper Metadata */}
      {topic.paperMeta ? (
        <GlassCard accentColor={theme.colors.primary} style={styles.cardGap}>
          <Badge label="PEER-REVIEWED / FOUNDATIONAL PAPER" color={theme.colors.primary} />
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 8 }]}>
            Authors: {topic.paperMeta.authors}
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
            Published: {topic.paperMeta.journal} ({topic.paperMeta.publishedDate})
          </Text>
          <Text style={[theme.typography.body, { color: theme.colors.text, marginTop: 8 }]}>
            {topic.paperMeta.abstract}
          </Text>
          <Pressable
            onPress={() => Linking.openURL(topic.paperMeta!.doiOrUrl).catch(() => {})}
            style={[styles.linkBtn, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="open-outline" size={15} color={theme.colors.primary} />
            <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
              Open Original Source / DOI
            </Text>
          </Pressable>
        </GlassCard>
      ) : null}

      {/* Educational Diagram */}
      {topic.diagramType ? (
        <GlassCard accentColor={theme.colors.secondary} style={styles.cardGap}>
          <TopicDiagram type={topic.diagramType} />
        </GlassCard>
      ) : null}

      {/* Formulas or Reactions */}
      {topic.formulasOrReactions && topic.formulasOrReactions.length > 0 ? (
        <GlassCard style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
            Relevant Formulas & Reactions
          </Text>
          <View style={{ gap: 8 }}>
            {topic.formulasOrReactions.map((fr) => (
              <View
                key={fr}
                style={[
                  styles.eqBox,
                  { backgroundColor: theme.colors.backgroundSecondary, borderColor: theme.colors.border },
                ]}>
                <Text style={{ color: theme.colors.primary, fontFamily: 'SpaceMono', fontSize: 13 }}>
                  {fr}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>
      ) : null}

      {/* Examples, Impacts, Limitations & Safety */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 6 }]}>
          Real-World Examples
        </Text>
        {topic.examples.map((ex) => (
          <Text key={ex} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
            • {ex}
          </Text>
        ))}

        {topic.advantagesOrImpacts && topic.advantagesOrImpacts.length > 0 ? (
          <>
            <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12, marginBottom: 6 }]}>
              Benefits & Impacts
            </Text>
            {topic.advantagesOrImpacts.map((a) => (
              <Text key={a} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
                • {a}
              </Text>
            ))}
          </>
        ) : null}

        {topic.limitationsOrMitigations && topic.limitationsOrMitigations.length > 0 ? (
          <>
            <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12, marginBottom: 6 }]}>
              Limitations & Mitigation
            </Text>
            {topic.limitationsOrMitigations.map((l) => (
              <Text key={l} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
                • {l}
              </Text>
            ))}
          </>
        ) : null}

        {topic.safetyNotes && topic.safetyNotes.length > 0 ? (
          <>
            <Text style={[theme.typography.h3, { color: theme.colors.error, marginTop: 12, marginBottom: 6 }]}>
              Safety Considerations
            </Text>
            {topic.safetyNotes.map((sn) => (
              <Text key={sn} style={[theme.typography.caption, { color: theme.colors.text, marginBottom: 4 }]}>
                • {sn}
              </Text>
            ))}
          </>
        ) : null}
      </GlassCard>

      {/* References */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          References
        </Text>
        <View style={{ gap: 6 }}>
          {topic.references.map((ref) =>
            ref.url ? (
              <Pressable
                key={ref.title}
                onPress={() => Linking.openURL(ref.url!).catch(() => {})}
                style={styles.refRow}>
                <Ionicons name="link-outline" size={14} color={theme.colors.primary} />
                <Text style={[theme.typography.caption, { color: theme.colors.primary, flex: 1 }]}>
                  {ref.title}
                  {ref.date ? ` (${ref.date})` : ''}
                </Text>
              </Pressable>
            ) : (
              <Text key={ref.title} style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
                • {ref.title}
              </Text>
            )
          )}
        </View>
      </GlassCard>

      {/* Related Topics */}
      {relatedTopics.length > 0 ? (
        <View style={styles.cardGap}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
            Related Topics
          </Text>
          <View style={{ gap: 8 }}>
            {relatedTopics.map((rt) => (
              <GlassCard key={rt.id} onPress={() => router.push(routeForTopic(rt) as never)}>
                <View style={styles.relatedRow}>
                  <Text style={[theme.typography.bodyMedium, { color: theme.colors.text, flex: 1 }]}>
                    {rt.title}
                  </Text>
                  <Ionicons name="chevron-forward" size={17} color={theme.colors.textMuted} />
                </View>
              </GlassCard>
            ))}
          </View>
        </View>
      ) : null}

      {/* Ask AI Tutor */}
      <Pressable
        onPress={askTutor}
        accessibilityRole="button"
        style={[styles.tutorBtn, { backgroundColor: theme.colors.primary }]}>
        <Ionicons name="sparkles" size={18} color="#04111E" />
        <Text style={[theme.typography.bodyMedium, { color: '#04111E', fontWeight: '700' }]}>
          {topic.paperMeta ? 'Ask AI Research Assistant' : 'Ask AI Tutor about this topic'}
        </Text>
      </Pressable>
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
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  conceptsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  linkBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  eqBox: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tutorBtn: {
    minHeight: 50,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
});
