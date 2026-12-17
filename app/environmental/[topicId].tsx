import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ENVIRONMENTAL_CATEGORIES, ENVIRONMENTAL_TOPICS } from '@/data/environmentalData';
import { TopicDetailScreen } from '@/components/phase4/TopicDetailScreen';

export default function EnvironmentalTopicScreen() {
  const { topicId } = useLocalSearchParams<{ topicId: string }>();
  const topic = ENVIRONMENTAL_TOPICS.find((t) => t.id === topicId);
  return <TopicDetailScreen topic={topic} categories={ENVIRONMENTAL_CATEGORIES} />;
}
