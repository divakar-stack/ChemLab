import React from 'react';
import { SAFETY_CATEGORIES, SAFETY_TOPICS } from '@/data/safetyData';
import { ModuleHubScreen } from '@/components/phase4/ModuleHubScreen';

export default function ChemicalSafetyScreen() {
  return (
    <ModuleHubScreen
      domain="safety"
      title="Chemical Safety"
      subtitle="GHS symbols, SDS literacy, PPE, storage, spill & emergency awareness"
      baseRoute="/safety"
      categories={SAFETY_CATEGORIES}
      topics={SAFETY_TOPICS}
      bannerNotice="Educational safety awareness only. Does NOT replace institutional safety rules, official Safety Data Sheets (SDS), or trained emergency personnel."
      bannerAccent="#FB7185"
    />
  );
}
