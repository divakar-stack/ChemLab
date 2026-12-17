import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { SAFETY_CATEGORIES, SAFETY_TOPICS } from '@/data/safetyData';
import { TopicDetailScreen } from '@/components/phase4/TopicDetailScreen';

export default function SafetyTopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = SAFETY_TOPICS.find((t) => t.id === topicId);
  return <TopicDetailScreen topic={topic} categories={SAFETY_CATEGORIES} />;
}
