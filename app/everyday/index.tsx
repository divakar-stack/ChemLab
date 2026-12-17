import React from 'react';
import { EVERYDAY_CATEGORIES, EVERYDAY_TOPICS } from '@/data/everydayData';
import { ModuleHubScreen } from '@/components/phase4/ModuleHubScreen';

export default function EverydayChemistryScreen() {
  return (
    <ModuleHubScreen
      domain="everyday"
      title="Everyday Chemistry"
      subtitle="Food, household science, cosmetics, medicine, agriculture & polymers"
      baseRoute="/everyday"
      categories={EVERYDAY_CATEGORIES}
      topics={EVERYDAY_TOPICS}
    />
  );
}
