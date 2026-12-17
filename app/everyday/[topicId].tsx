import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { EVERYDAY_CATEGORIES, EVERYDAY_TOPICS } from '@/data/everydayData';
import { TopicDetailScreen } from '@/components/phase4/TopicDetailScreen';

export default function EverydayTopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = EVERYDAY_TOPICS.find((t) => t.id === topicId);
  return <TopicDetailScreen topic={topic} categories={EVERYDAY_CATEGORIES} />;
}
