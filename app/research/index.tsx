import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useChemLabTheme } from '@/context/ThemeContext';
import { RESEARCH_CATEGORIES, RESEARCH_TOPICS } from '@/data/researchData';
import { ModuleHubScreen } from '@/components/phase4/ModuleHubScreen';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { hybridApiRequest } from '@/services/hybridApiClient';

interface LivePaper {
  title: string;
  authors: string;
  journal: string;
  published_date: string;
  doi?: string | null;
  url?: string | null;
  abstract?: string | null;
  source: string;
}

interface LiveNews {
  title: string;
  url: string;
  source_name: string;
  published_at?: string | null;
  summary: string;
  is_live: boolean;
}

export default function ResearchInnovationScreen() {
  const { theme } = useChemLabTheme();
  const [liveOpen, setLiveOpen] = useState(false);
  const [paperQuery, setPaperQuery] = useState('green catalysis');
  const [loading, setLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [papers, setPapers] = useState<LivePaper[]>([]);
  const [news, setNews] = useState<LiveNews[]>([]);

  const fetchLive = async () => {
    setLoading(true);
    setLiveError(null);
    try {
      const q = paperQuery.trim() || 'chemistry';
      const [pRes, nRes] = await Promise.all([
        hybridApiRequest<{ papers: LivePaper[] }>(
          `/api/research/papers?query=${encodeURIComponent(q)}&limit=4`,
          { cacheKey: `research-papers:${q.toLowerCase()}` }
        ),
        hybridApiRequest<{ articles: LiveNews[] }>('/api/research/news?limit=4', {
          cacheKey: 'research-news-latest',
        }),
      ]);
      setPapers(pRes.papers ?? []);
      setNews(nRes.articles ?? []);
    } catch (err) {
      setLiveError(
        err instanceof Error
          ? err.message
          : 'Live research backend unreachable — curated offline papers remain available below.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ModuleHubScreen
        domain="research"
        title="Research & Innovation"
        subtitle="Discoveries, landmark papers, nanotech, biotech, green chemistry & materials"
        baseRoute="/research"
        categories={RESEARCH_CATEGORIES}
        topics={RESEARCH_TOPICS}
        bannerNotice="Curated verified references work offline. Connect the FastAPI backend to search live Crossref / Europe PMC papers and Chemistry News."
        aiAssistantPrompt="Summarize a recent chemistry research breakthrough and explain its methodology simply."
      />

      {/* Floating / Bottom Live Discovery Trigger */}
      <Pressable
        onPress={() => {
          setLiveOpen((v) => !v);
          if (!liveOpen && papers.length === 0) fetchLive();
        }}
        style={[
          styles.liveFab,
          { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.primary },
        ]}>
        <Ionicons name="globe-outline" size={16} color={theme.colors.primary} />
        <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
          {liveOpen ? 'Hide Live API' : 'Live Papers & News'}
        </Text>
      </Pressable>

      {liveOpen ? (
        <View
          style={[
            styles.liveOverlay,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.glassBorder },
          ]}>
          <View style={styles.liveHeader}>
            <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
              Live Research & News (Backend API)
            </Text>
            <Pressable onPress={() => setLiveOpen(false)} hitSlop={8}>
              <Ionicons name="close" size={20} color={theme.colors.text} />
            </Pressable>
          </View>

          <View style={styles.searchRow}>
            <TextInput
              value={paperQuery}
              onChangeText={setPaperQuery}
              placeholder="Search Crossref / Europe PMC..."
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.backgroundSecondary },
              ]}
            />
            <Pressable
              onPress={fetchLive}
              style={[styles.goBtn, { backgroundColor: theme.colors.primary }]}>
              <Text style={[theme.typography.label, { color: '#04111E' }]}>Fetch</Text>
            </Pressable>
          </View>

          {loading ? <ActivityIndicator size="small" color={theme.colors.primary} /> : null}
          {liveError ? (
            <Text style={[theme.typography.caption, { color: theme.colors.warning }]}>
              {liveError}
            </Text>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {papers.map((p) => (
              <GlassCard
                key={p.title}
                onPress={p.url ? () => Linking.openURL(p.url!).catch(() => {}) : undefined}
                style={{ padding: 10 }}>
                <Badge label={`${p.source} · ${p.published_date}`} color={theme.colors.primary} />
                <Text style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '700', marginTop: 4 }]}>
                  {p.title}
                </Text>
                <Text style={{ fontSize: 11, color: theme.colors.textSecondary }} numberOfLines={1}>
                  {p.authors}
                </Text>
              </GlassCard>
            ))}

            {news.map((n) => (
              <GlassCard
                key={n.url}
                onPress={() => Linking.openURL(n.url).catch(() => {})}
                style={{ padding: 10 }}>
                <Badge label={n.is_live ? 'Live News' : 'Cached News'} color={theme.colors.secondary} />
                <Text style={[theme.typography.caption, { color: theme.colors.text, fontWeight: '700', marginTop: 4 }]}>
                  {n.title}
                </Text>
              </GlassCard>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  liveFab: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    elevation: 6,
  },
  liveOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 74,
    maxHeight: 380,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    elevation: 10,
  },
  liveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
  },
  goBtn: {
    paddingHorizontal: 14,
    borderRadius: 10,
    justifyContent: 'center',
  },
});
