import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { RESEARCH_CATEGORIES, RESEARCH_TOPICS } from '@/data/researchData';
import { TopicDetailScreen } from '@/components/phase4/TopicDetailScreen';

export default function ResearchTopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = RESEARCH_TOPICS.find((t) => t.id === topicId);
  return <TopicDetailScreen topic={topic} categories={RESEARCH_CATEGORIES} />;
}
