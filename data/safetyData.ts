import { Phase4Category, Phase4Topic } from '@/data/phase4Types';

export interface GhsPictogram {
  code: string;
  name: string;
  meaning: string;
  icon: string;
}

export const GHS_PICTOGRAMS: GhsPictogram[] = [
  { code: 'GHS01', name: 'Exploding Bomb', meaning: 'Explosives, self-reactives, and organic peroxides', icon: 'flash-outline' },
  { code: 'GHS02', name: 'Flame', meaning: 'Flammable gases, liquids, solids, and aerosols', icon: 'flame-outline' },
  { code: 'GHS03', name: 'Flame Over Circle', meaning: 'Oxidizing gases, liquids, and solids', icon: 'sunny-outline' },
  { code: 'GHS04', name: 'Gas Cylinder', meaning: 'Gases under pressure (compressed, liquefied, dissolved)', icon: 'server-outline' },
  { code: 'GHS05', name: 'Corrosion', meaning: 'Skin corrosion, serious eye damage, corrosive to metals', icon: 'water-outline' },
  { code: 'GHS06', name: 'Skull & Crossbones', meaning: 'Acute toxicity (fatal or toxic if swallowed, inhaled, or dermal)', icon: 'skull-outline' },
  { code: 'GHS07', name: 'Exclamation Mark', meaning: 'Irritant, skin sensitizer, narcotic effects, or acute harm', icon: 'alert-outline' },
  { code: 'GHS08', name: 'Health Hazard', meaning: 'Carcinogen, mutagen, reproductive or respiratory sensitizer', icon: 'medkit-outline' },
  { code: 'GHS09', name: 'Environment', meaning: 'Hazardous to the aquatic environment (acute/chronic)', icon: 'fish-outline' },
];

export const SAFETY_CHECKLIST_ITEMS = [
  'Splash-proof chemical safety goggles worn before entering lab bench area',
  'Lab coat buttoned and closed-toe shoes worn (long hair tied back)',
  'Verified institutional Safety Data Sheet (SDS) reviewed before handling',
  'Locations of eyewash, safety shower, fire extinguisher, and exits confirmed',
  'No food, drink, cosmetics, or mouth pipetting in the laboratory',
];

export const SAFETY_CATEGORIES: Phase4Category[] = [
  { id: 'ghs', title: 'GHS Hazard Symbols', accent: '#FB7185', icon: 'warning-outline' },
  { id: 'hazards', title: 'Hazard Classification & SDS', accent: '#FBBF24', icon: 'document-text-outline' },
  { id: 'lab-rules', title: 'Laboratory Safety', accent: '#22D3EE', icon: 'flask-outline' },
  { id: 'ppe', title: 'Personal Protective Equipment', accent: '#34D399', icon: 'shield-checkmark-outline' },
  { id: 'storage', title: 'Chemical Storage Awareness', accent: '#60A5FA', icon: 'archive-outline' },
  { id: 'spill', title: 'Spill Awareness', accent: '#F59E0B', icon: 'alert-circle-outline' },
  { id: 'first-aid', title: 'First Aid Awareness', accent: '#EC4899', icon: 'medkit-outline' },
  { id: 'emergency', title: 'Emergency Guidance', accent: '#EF4444', icon: 'call-outline' },
];

const SAFETY_DISCLAIMER =
  'Educational safety awareness only. This does NOT replace institutional safety rules, official Safety Data Sheets (SDS), laboratory supervisors, or trained emergency personnel.';

export const SAFETY_TOPICS: Phase4Topic[] = [
  {
    id: 'safety-ghs-symbols',
    domain: 'safety',
    categoryId: 'ghs',
    title: 'GHS Hazard Pictograms & Labels',
    shortDescription: 'Understanding the 9 UN Globally Harmonized System hazard symbols and signal words.',
    introduction:
      'The Globally Harmonized System (GHS) standardizes chemical hazard communication worldwide using red-bordered diamond pictograms, signal words ("Danger" or "Warning"), and hazard statements.',
    explanation:
      'Every container in a teaching or research lab must carry a legible label identifying the chemical name, hazard pictograms, and precautionary statements. Never use or handle an unlabeled container.',
    keyConcepts: ['9 GHS Pictograms (GHS01–GHS09)', 'Signal Words: Danger vs Warning', 'H-Statements & P-Statements'],
    examples: ['GHS02 (Flame) on ethanol bottles; GHS05 (Corrosion) on strong acids and bases.'],
    diagramType: 'ghs-grid',
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'UN GHS Rev. 10 & OSHA Hazard Communication Standard' }],
    relatedTopicIds: ['safety-sds-classification', 'safety-storage'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-sds-classification',
    domain: 'safety',
    categoryId: 'hazards',
    title: 'Chemical Hazard Classes & Safety Data Sheets (SDS)',
    shortDescription: 'Physical, health, and environmental hazards plus the standardized 16-section SDS.',
    introduction:
      'Before working with any chemical, students and researchers consult its Safety Data Sheet (SDS) to understand hazards, PPE, storage, and emergency measures.',
    explanation:
      'GHS divides hazards into Physical (flammability, reactivity, pressure), Health (acute toxicity, corrosion, sensitization), and Environmental (aquatic toxicity). The 16-section SDS standardizes everything from Section 1 (Identification) and Section 2 (Hazards) to Section 4 (First Aid), Section 7 (Handling & Storage), and Section 8 (Exposure Controls/PPE).',
    keyConcepts: ['Physical vs Health vs Environmental Hazards', '16-Section SDS Structure', 'Exposure Limits (TLV/PEL)'],
    examples: ['Checking Section 8 of an SDS before selecting glove material (nitrile vs neoprene).'],
    diagramType: 'sds-guide',
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'OSHA Brief: Hazard Communication Standard — Safety Data Sheets' }],
    relatedTopicIds: ['safety-ghs-symbols', 'safety-ppe'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-lab-rules',
    domain: 'safety',
    categoryId: 'lab-rules',
    title: 'General Laboratory Safety & Good Practice',
    shortDescription: 'Supervision, hygiene, housekeeping, fume hoods, and waste disposal awareness.',
    introduction:
      'Consistent laboratory habits prevent the vast majority of incidents in academic and industrial chemistry settings.',
    explanation:
      'Work only under authorized supervision with approved procedures. Keep aisles clear, label all secondary containers, never eat or drink in the lab, wash hands before leaving, and segregate chemical waste into institutional labeled waste streams rather than pouring unknown chemicals down drains.',
    keyConcepts: ['Authorized Supervision', 'Fume Hood Usage', 'No Food/Drink', 'Regulated Waste Segregation'],
    examples: ['Using a certified chemical fume hood for volatile organic solvents.'],
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'ACS Guidelines for Chemical Laboratory Safety in Secondary & Higher Ed' }],
    relatedTopicIds: ['safety-ppe', 'safety-emergency'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-ppe',
    domain: 'safety',
    categoryId: 'ppe',
    title: 'Personal Protective Equipment (PPE)',
    shortDescription: 'Selecting goggles, lab coats, gloves, face shields, and closed-toe footwear.',
    introduction:
      'PPE serves as the final barrier between a researcher and chemical splash, thermal, or particulate hazards.',
    explanation:
      'Select PPE based on the institutional risk assessment and SDS Section 8: indirect-vent chemical splash goggles for liquid handling, buttoned flame-resistant or cotton lab coats, closed-toe non-absorbent shoes, and chemically compatible gloves (checking breakthrough times, as no single glove resists all solvents).',
    keyConcepts: ['Chemical Splash Goggles', 'Lab Coat & Footwear', 'Glove Compatibility', 'Risk Assessment'],
    examples: ['Removing gloves before touching doorknobs, phones, or keyboards to prevent cross-contamination.'],
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'CDC / NIOSH Personal Protective Equipment Guidance' }],
    relatedTopicIds: ['safety-lab-rules', 'safety-sds-classification'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-storage',
    domain: 'safety',
    categoryId: 'storage',
    title: 'Chemical Storage & Compatibility Awareness',
    shortDescription: 'Labeling, secondary containment, ventilation, and segregation principles.',
    introduction:
      'Safe storage prevents accidental contact between incompatible chemical classes and preserves container integrity.',
    explanation:
      'Store chemicals by hazard compatibility rather than alphabetically: keep flammables in grounded flammable-storage cabinets, segregate acids from bases, keep oxidizers away from organics, use secondary containment trays for liquids, and maintain cool, ventilated storage.',
    keyConcepts: ['Compatibility Segregation', 'Flammable Cabinets', 'Secondary Containment', 'Ventilation'],
    examples: ['Checking expiration dates on peroxide-forming ethers per institutional inventory rules.'],
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'Prudent Practices in the Laboratory (National Academies Press)' }],
    relatedTopicIds: ['safety-ghs-symbols', 'safety-spill'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-spill',
    domain: 'safety',
    categoryId: 'spill',
    title: 'Chemical Spill Awareness & Reporting',
    shortDescription: 'Recognizing spills, keeping clear of unknown substances, and alerting supervisors.',
    introduction:
      'When a chemical spill occurs, prioritizing personal safety and rapid communication prevents escalation.',
    explanation:
      'Never approach, touch, or attempt to clean up an unknown substance or a large/volatile spill. Alert nearby people, evacuate the immediate area if vapors or hazards are present, notify your laboratory instructor or safety officer immediately, and follow institutional emergency procedures.',
    keyConcepts: ['Stop & Assess', 'Do Not Touch Unknown Spills', 'Alert Supervisor', 'Evacuate if Necessary'],
    examples: ['Pulling back from a broken reagent bottle and notifying the lab supervisor to deploy trained spill responders.'],
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'Prudent Practices in the Laboratory — Emergency Response' }],
    relatedTopicIds: ['safety-first-aid', 'safety-emergency'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-first-aid',
    domain: 'safety',
    categoryId: 'first-aid',
    title: 'First Aid Awareness in Chemical Environments',
    shortDescription: 'Seeking trained medical assistance, eyewash/shower awareness, and SDS Section 4.',
    introduction:
      'Prompt, trained response is critical after accidental chemical exposure; always involve qualified medical or safety personnel.',
    explanation:
      'Follow your institution’s emergency protocol and the relevant SDS Section 4: for eye or skin splashes, trained responders typically initiate immediate continuous flushing at an emergency eyewash or safety shower while removing contaminated clothing, and contact emergency medical services immediately. Never induce vomiting or apply unverified home remedies.',
    keyConcepts: ['Immediate Trained Assistance', 'Emergency Eyewash & Shower', 'SDS Section 4', 'Call Emergency Services'],
    examples: ['Keeping emergency eyewash stations unobstructed at all times so they are reachable within 10 seconds.'],
    disclaimer: 'Not medical advice. In any real exposure, seek immediate professional medical care and follow institutional emergency protocols.',
    references: [{ title: 'ANSI/ISEA Z358.1 Emergency Eyewash & Shower Standard Overview' }],
    relatedTopicIds: ['safety-emergency', 'safety-spill'],
    verificationStatus: 'verified',
  },
  {
    id: 'safety-emergency',
    domain: 'safety',
    categoryId: 'emergency',
    title: 'Emergency Guidance, Evacuation & Checklist',
    shortDescription: 'Emergency contacts, alarm/evacuation awareness, and pre-lab safety checklist.',
    introduction:
      'Preparedness means knowing emergency routes, equipment locations, and reporting channels before any work begins.',
    explanation:
      'Confirm building evacuation routes, assembly points, fire alarm pull stations, eyewash/safety showers, and campus/local emergency numbers before starting lab work. Report every near-miss or incident to your supervisor so root causes can be corrected.',
    keyConcepts: ['Evacuation Routes', 'Emergency Equipment', 'Incident Reporting', 'Pre-Lab Readiness'],
    examples: ['Completing the 5-point Pre-Lab Safety Checklist before every teaching laboratory session.'],
    disclaimer: SAFETY_DISCLAIMER,
    references: [{ title: 'ACS Chemical Safety & Emergency Preparedness' }],
    relatedTopicIds: ['safety-lab-rules', 'safety-first-aid'],
    verificationStatus: 'verified',
  },
];
