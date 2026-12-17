export type VerificationStatus = 'verified' | 'educational' | 'requires-backend';

export type Phase4Domain = 'everyday' | 'research' | 'environmental' | 'safety';

export interface Phase4Category {
  id: string;
  title: string;
  accent: string;
  icon: string;
}

export interface Phase4Topic {
  id: string;
  domain: Phase4Domain;
  categoryId: string;
  title: string;
  shortDescription: string;
  introduction: string;
  explanation: string;
  keyConcepts: string[];
  formulasOrReactions?: string[];
  examples: string[];
  advantagesOrImpacts?: string[];
  limitationsOrMitigations?: string[];
  safetyNotes?: string[];
  disclaimer?: string;
  references: { title: string; url?: string; date?: string }[];
  relatedTopicIds: string[];
  verificationStatus: VerificationStatus;
  diagramType?: 'greenhouse' | 'carbon-cycle' | 'water-treatment' | 'ghs-grid' | 'sds-guide';
  paperMeta?: {
    authors: string;
    journal: string;
    publishedDate: string;
    doiOrUrl: string;
    abstract: string;
  };
}
