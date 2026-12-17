import React from 'react';
import { ENVIRONMENTAL_CATEGORIES, ENVIRONMENTAL_TOPICS } from '@/data/environmentalData';
import { ModuleHubScreen } from '@/components/phase4/ModuleHubScreen';

export default function EnvironmentalChemistryScreen() {
  return (
    <ModuleHubScreen
      domain="environmental"
      title="Environmental Chemistry"
      subtitle="Air, water, soil, climate science, waste & sustainable chemistry"
      baseRoute="/environmental"
      categories={ENVIRONMENTAL_CATEGORIES}
      topics={ENVIRONMENTAL_TOPICS}
    />
  );
}
