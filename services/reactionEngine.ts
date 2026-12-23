/**
 * Deterministic, Scientifically Accurate Reaction Engine for ChemLab Virtual Lab.
 * Covers the verified reaction library plus physical mixtures & indicator pH curves.
 * Zero fake colors or fabricated reactions.
 */

export type ReactionType =
  | 'titration'
  | 'precipitation'
  | 'gas'
  | 'redox'
  | 'complex'
  | 'thermal'
  | 'none';

export type VisualEffectType =
  | 'none'
  | 'bubbles'
  | 'precipitate'
  | 'steam'
  | 'glow'
  | 'color-fade';

export interface ReactionVisualRule {
  startColor: string;
  endColor: string;
  opacity: number;
  effect: VisualEffectType;
  precipitateColor?: string;
  tempDeltaC: number;
}

export interface VerifiedReactionRule {
  id: string;
  reactantIds: string[];
  equation: string;
  type: ReactionType;
  visual: ReactionVisualRule;
  pHRange?: [number, number];
  observation: string;
}

export interface ContainerChemicalEntry {
  chemicalId: string;
  amount: number; // mL for liquids/solutions, g for solids
  unit: 'mL' | 'g' | 'drops';
  concentrationM?: number;
}

export interface ReactionEvaluationResult {
  matchedRuleId: string | null;
  reactionType: ReactionType;
  equation: string;
  observation: string;
  ph: number;
  temperatureC: number;
  liquidColorHex: string;
  liquidOpacity: number;
  effect: VisualEffectType;
  precipitateColor?: string;
  precipitateLevel: number; // 0..1
  gasRate: number; // 0..1
  progress: number; // 0..1
  isPhysicalMixture: boolean;
  indicatorLabel?: string;
}

/**
 * Verified reaction rules from reactionLibraryData.ts + physical mixture fallback.
 */
export const VERIFIED_REACTION_RULES: VerifiedReactionRule[] = [
  // 1–6: Acid–Base & Neutralization
  {
    id: 'rxn-hcl-naoh',
    reactantIds: ['hcl', 'naoh'],
    equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    type: 'titration',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#F9A8D4',
      opacity: 0.55,
      effect: 'none',
      tempDeltaC: 2.8,
    },
    pHRange: [8.2, 10.0],
    observation:
      'Strong acid–strong base neutralization; with phenolphthalein, solution shifts from colorless to pale pink at pH 8.2–9.0 and deep pink above pH 9.5.',
  },
  {
    id: 'rxn-ch3cooh-naoh',
    reactantIds: ['ch3cooh', 'naoh'],
    equation: 'CH₃COOH(aq) + NaOH(aq) → CH₃COONa(aq) + H₂O(l)',
    type: 'titration',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#F9A8D4',
      opacity: 0.56,
      effect: 'none',
      tempDeltaC: 2.2,
    },
    pHRange: [8.2, 10.0],
    observation:
      'Weak acid–strong base buffer region followed by equivalence point at pH ~8.72 (pale pink phenolphthalein endpoint).',
  },
  {
    id: 'rxn-h2so4-naoh',
    reactantIds: ['h2so4', 'naoh'],
    equation: 'H₂SO₄(aq) + 2NaOH(aq) → Na₂SO₄(aq) + 2H₂O(l)',
    type: 'titration',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#F9A8D4',
      opacity: 0.55,
      effect: 'none',
      tempDeltaC: 3.8,
    },
    pHRange: [8.2, 10.0],
    observation:
      'Diprotic acid neutralization requiring 2 equivalents of NaOH; exothermic enthalpy release.',
  },
  {
    id: 'rxn-hno3-koh',
    reactantIds: ['hno3', 'koh'],
    equation: 'HNO₃(aq) + KOH(aq) → KNO₃(aq) + H₂O(l)',
    type: 'titration',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#BAE6FD',
      opacity: 0.48,
      effect: 'none',
      tempDeltaC: 2.9,
    },
    pHRange: [6.8, 7.2],
    observation:
      'Clean strong acid–strong base neutralization producing aqueous potassium nitrate and mild warmth.',
  },
  {
    id: 'rxn-hcl-nahco3',
    reactantIds: ['hcl', 'nahco3'],
    equation: 'HCl(aq) + NaHCO₃(aq) → NaCl(aq) + H₂O(l) + CO₂(g)↑',
    type: 'gas',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#E0F2FE',
      opacity: 0.48,
      effect: 'bubbles',
      tempDeltaC: -1.2,
    },
    observation: 'Immediate brisk CO₂(g) effervescence as bicarbonate neutralizes HCl.',
  },
  {
    id: 'rxn-hcl-nh3',
    reactantIds: ['hcl', 'nh3'],
    equation: 'HCl(aq) + NH₃(aq) → NH₄Cl(aq)',
    type: 'titration',
    visual: {
      startColor: '#EF4444',
      endColor: '#FACC15',
      opacity: 0.68,
      effect: 'none',
      tempDeltaC: 2.1,
    },
    pHRange: [3.1, 4.4],
    observation:
      'Strong acid–weak base titration; methyl orange shifts red (<3.1) → orange (3.1–4.4) → yellow (>4.4) around equivalence pH ~5.28.',
  },

  // 7–11: Precipitation Reactions
  {
    id: 'rxn-pbno3-ki',
    reactantIds: ['pb-no3-2', 'ki'],
    equation: 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s)↓ + 2KNO₃(aq)',
    type: 'precipitation',
    visual: {
      startColor: '#E6F4FA',
      endColor: '#FACC15',
      opacity: 0.9,
      effect: 'precipitate',
      precipitateColor: '#FACC15',
      tempDeltaC: 0.4,
    },
    observation:
      'Colorless solutions react immediately to form dense golden-yellow PbI₂(s) precipitate settling at the bottom.',
  },
  {
    id: 'rxn-agno3-nacl',
    reactantIds: ['agno3', 'nacl'],
    equation: 'AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ + NaNO₃(aq)',
    type: 'precipitation',
    visual: {
      startColor: '#E0F2FE',
      endColor: '#F8FAFC',
      opacity: 0.92,
      effect: 'precipitate',
      precipitateColor: '#F8FAFC',
      tempDeltaC: 0.5,
    },
    observation:
      'Curdy white AgCl(s) precipitate forms instantaneously upon mixing Ag⁺ and Cl⁻ ions.',
  },
  {
    id: 'rxn-agno3-ki',
    reactantIds: ['agno3', 'ki'],
    equation: 'AgNO₃(aq) + KI(aq) → AgI(s)↓ + KNO₃(aq)',
    type: 'precipitation',
    visual: {
      startColor: '#E0F2FE',
      endColor: '#FEF08A',
      opacity: 0.9,
      effect: 'precipitate',
      precipitateColor: '#FEF08A',
      tempDeltaC: 0.6,
    },
    observation: 'Pale yellow AgI(s) precipitate forms rapidly from aqueous Ag⁺ and I⁻.',
  },
  {
    id: 'rxn-bacl2-na2so4',
    reactantIds: ['bacl2', 'na2so4'],
    equation: 'BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
    type: 'precipitation',
    visual: {
      startColor: '#E0F2FE',
      endColor: '#F1F5F9',
      opacity: 0.93,
      effect: 'precipitate',
      precipitateColor: '#F1F5F9',
      tempDeltaC: 0.3,
    },
    observation: 'Fine dense white BaSO₄(s) precipitate settles out of solution.',
  },
  {
    id: 'rxn-cuso4-naoh',
    reactantIds: ['cuso4', 'naoh'],
    equation: 'CuSO₄(aq) + 2NaOH(aq) → Cu(OH)₂(s)↓ + Na₂SO₄(aq)',
    type: 'precipitation',
    visual: {
      startColor: '#0EA5E9',
      endColor: '#38BDF8',
      opacity: 0.88,
      effect: 'precipitate',
      precipitateColor: '#38BDF8',
      tempDeltaC: 0.8,
    },
    observation: 'Pale blue gelatinous Cu(OH)₂(s) precipitate forms in the sky-blue solution.',
  },

  // 12–16: Gas Evolution, Displacement, Electrochemistry & Complexation
  {
    id: 'rxn-mg-hcl',
    reactantIds: ['mg-strip', 'hcl'],
    equation: 'Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)↑',
    type: 'gas',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#E2E8F0',
      opacity: 0.5,
      effect: 'bubbles',
      tempDeltaC: 34.0,
    },
    observation:
      'Vigorous H₂(g) effervescence with strong exothermic temperature rise (> 50 °C).',
  },
  {
    id: 'rxn-zn-hcl',
    reactantIds: ['zn-metal', 'hcl'],
    equation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑',
    type: 'gas',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#E2E8F0',
      opacity: 0.5,
      effect: 'bubbles',
      tempDeltaC: 16.5,
    },
    observation: 'Steady stream of rising H₂(g) bubbles from zinc surface with moderate warmth.',
  },
  {
    id: 'rxn-zn-cuso4',
    reactantIds: ['zn-metal', 'cuso4'],
    equation: 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)',
    type: 'redox',
    visual: {
      startColor: '#0EA5E9',
      endColor: '#BAE6FD',
      opacity: 0.58,
      effect: 'color-fade',
      precipitateColor: '#B45309',
      tempDeltaC: 8.5,
    },
    observation:
      'Blue Cu²⁺ solution fades toward colorless Zn²⁺ as reddish-brown metallic Cu(s) deposits.',
  },
  {
    id: 'rxn-daniell-cell',
    reactantIds: ['zn-metal', 'cu-metal', 'znso4', 'cuso4'],
    equation: 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)   (E°cell = +1.10 V)',
    type: 'redox',
    visual: {
      startColor: '#0EA5E9',
      endColor: '#38BDF8',
      opacity: 0.65,
      effect: 'glow',
      tempDeltaC: 1.5,
    },
    observation:
      'Spontaneous galvanic electron flow from Zn anode to Cu cathode generating +1.10 V.',
  },
  {
    id: 'rxn-cu-nh3-ligand',
    reactantIds: ['cuso4', 'nh3'],
    equation: '[Cu(H₂O)₆]²⁺(aq) + 4NH₃(aq) ⇌ [Cu(NH₃)₄(H₂O)₂]²⁺(aq) + 4H₂O(l)',
    type: 'complex',
    visual: {
      startColor: '#38BDF8',
      endColor: '#1E3A8A',
      opacity: 0.85,
      effect: 'color-fade',
      tempDeltaC: 1.2,
    },
    observation:
      'Pale sky-blue [Cu(H₂O)₆]²⁺ transitions sharply to intense royal-blue tetraamminecopper(II) complex.',
  },

  // 17–24: Catalytic, Redox, Organic, Thermal, Environmental & Virtual-Only
  {
    id: 'rxn-h2o2-decomp',
    reactantIds: ['h2o2', 'ki'],
    equation: '2H₂O₂(aq) —[I⁻]→ 2H₂O(l) + O₂(g)↑',
    type: 'gas',
    visual: {
      startColor: '#E0F2FE',
      endColor: '#FEF9C3',
      opacity: 0.56,
      effect: 'bubbles',
      tempDeltaC: 12.0,
    },
    observation:
      'Iodide-catalyzed peroxide decomposition produces rapid O₂(g) bubbles and warm steam.',
  },
  {
    id: 'rxn-kmno4-h2o2',
    reactantIds: ['kmno4', 'h2o2', 'h2so4'],
    equation: '2KMnO₄(aq) + 5H₂O₂(aq) + 3H₂SO₄(aq) → K₂SO₄(aq) + 2MnSO₄(aq) + 5O₂(g)↑ + 8H₂O(l)',
    type: 'redox',
    visual: {
      startColor: '#7E22CE',
      endColor: '#E2E8F0',
      opacity: 0.65,
      effect: 'bubbles',
      tempDeltaC: 6.5,
    },
    observation:
      'Deep purple MnO₄⁻ decolorizes cleanly to colorless Mn²⁺ while evolving O₂(g) bubbles.',
  },
  {
    id: 'rxn-kmno4-oxalic',
    reactantIds: ['kmno4', 'oxalic-acid', 'h2so4'],
    equation: '2KMnO₄(aq) + 5H₂C₂O₄(aq) + 3H₂SO₄(aq) → K₂SO₄(aq) + 2MnSO₄(aq) + 10CO₂(g)↑ + 8H₂O(l)',
    type: 'redox',
    visual: {
      startColor: '#7E22CE',
      endColor: '#E2E8F0',
      opacity: 0.58,
      effect: 'color-fade',
      tempDeltaC: 3.0,
    },
    observation:     'Deep purple permanganate fades to nearly colorless Mn²⁺ as oxalic acid is oxidized to CO₂.',
  },
  {
    id: 'rxn-fischer-esterification',
    reactantIds: ['ch3cooh', 'c2h5oh', 'h2so4'],
    equation: 'CH₃COOH(l) + C₂H₅OH(l) ⇌[H₂SO₄] CH₃COOC₂H₅(l) + H₂O(l)',
    type: 'thermal',
    visual: {
      startColor: '#E0F2FE',
      endColor: '#FEF3C7',
      opacity: 0.55,
      effect: 'steam',
      tempDeltaC: 4.5,
    },
    observation:
      'Acid-catalyzed esterification forms a fruity ethyl acetate layer with gentle reflux vapor.',
  },
  {
    id: 'rxn-kno3-dissolution',
    reactantIds: ['kno3', 'h2o'],
    equation: 'KNO₃(s) + Heat —[H₂O]→ K⁺(aq) + NO₃⁻(aq)',
    type: 'thermal',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#BAE6FD',
      opacity: 0.48,
      effect: 'none',
      tempDeltaC: -4.8,
    },
    observation:
      'Endothermic dissolution of potassium nitrate cools the aqueous solution noticeably.',
  },
  {
    id: 'rxn-co2-ocean-buffer',
    reactantIds: ['nahco3', 'h2o', 'bromothymol-blue'],
    equation: 'CO₂(aq) + H₂O(l) + CO₃²⁻(aq) ⇌ 2HCO₃⁻(aq)',
    type: 'titration',
    visual: {
      startColor: '#2563EB',
      endColor: '#22C55E',
      opacity: 0.72,
      effect: 'none',
      tempDeltaC: 0.0,
    },
    pHRange: [6.0, 8.2],
    observation:
      'Carbonate buffer shifts bromothymol blue between deep blue (>7.6), emerald green (6.0–7.6), and yellow (<6.0).',
  },
  {
    id: 'rxn-haber-bosch',
    reactantIds: ['nh3'],
    equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)   (ΔH° = −92.2 kJ/mol)',
    type: 'thermal',
    visual: {
      startColor: '#E0F2FE',
      endColor: '#A5F3FC',
      opacity: 0.5,
      effect: 'steam',
      tempDeltaC: 2.0,
    },
    observation: 'Aqueous ammonia equilibrium model demonstrating Le Chatelier shifts.',
  },
  {
    id: 'rxn-na-h2o',
    reactantIds: ['na-metal', 'h2o'],
    equation: '2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑ + Heat',
    type: 'gas',
    visual: {
      startColor: '#D8F3FC',
      endColor: '#D8F3FC',
      opacity: 0.48,
      effect: 'bubbles',
      tempDeltaC: 48.0,
    },
    observation:
      'Virtual-only exothermic reaction: rapid H₂(g) gas evolution and alkaline NaOH formation.',
  },
  {
    id: 'rxn-aspirin-ionization',
    reactantIds: ['aspirin', 'naoh'],
    equation: 'C₉H₈O₄(aq) + OH⁻(aq) → C₉H₇O₄⁻(aq) + H₂O(l)',
    type: 'titration',
    visual: {
      startColor: '#E2E8F0',
      endColor: '#BAE6FD',
      opacity: 0.52,
      effect: 'none',
      tempDeltaC: 1.5,
    },
    pHRange: [3.5, 8.5],
    observation:
      'Deprotonation of acetylsalicylic acid (pKa ≈ 3.5) increases aqueous solubility sharply above pH 4.5.',
  },
];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [205, 242, 252];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function interpolateRgbHex(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

export function computeIndicatorColor(
  indicatorId: string | null,
  ph: number
): { colorHex: string; opacity: number; label: string } {
  if (indicatorId === 'phenolphthalein') {
    if (ph < 8.2) {
      return { colorHex: '#D8F3FC', opacity: 0.45, label: 'Colorless (Acidic/Neutral)' };
    }
    if (ph <= 9.0) {
      const t = (ph - 8.2) / 0.8;
      return {
        colorHex: interpolateRgbHex('#FBCFE8', '#F472B6', t),
        opacity: 0.56 + 0.14 * t,
        label: 'Pale Pink Endpoint',
      };
    }
    const overshoot = Math.min(1, (ph - 9.0) / 1.5);
    return {
      colorHex: interpolateRgbHex('#F472B6', '#DB2777', overshoot),
      opacity: 0.72 + 0.12 * overshoot,
      label: ph > 9.5 ? 'Deep Pink (Overshoot)' : 'Pink (Alkaline)',
    };
  }

  if (indicatorId === 'methyl-orange') {
    if (ph < 3.1) {
      return { colorHex: '#EF4444', opacity: 0.72, label: 'Red (Acidic)' };
    }
    if (ph <= 4.4) {
      const t = (ph - 3.1) / 1.3;
      return {
        colorHex: interpolateRgbHex('#EF4444', '#F97316', t),
        opacity: 0.72,
        label: 'Orange Transition',
      };
    }
    const t = Math.min(1, (ph - 4.4) / 1.0);
    return {
      colorHex: interpolateRgbHex('#F97316', '#FACC15', t),
      opacity: 0.7,
      label: 'Yellow (Alkaline)',
    };
  }

  if (indicatorId === 'bromothymol-blue') {
    if (ph < 6.0) {
      return { colorHex: '#FACC15', opacity: 0.7, label: 'Yellow (Acidic)' };
    }
    if (ph <= 7.6) {
      const t = (ph - 6.0) / 1.6;
      return {
        colorHex: interpolateRgbHex('#FACC15', '#22C55E', t),
        opacity: 0.7,
        label: 'Green (Neutral)',
      };
    }
    const t = Math.min(1, (ph - 7.6) / 1.0);
    return {
      colorHex: interpolateRgbHex('#22C55E', '#2563EB', t),
      opacity: 0.74,
      label: 'Blue (Alkaline)',
    };
  }

  return { colorHex: '#D8F3FC', opacity: 0.45, label: 'Clear Aqueous' };
}

/**
 * Deterministic reaction evaluator for any container's chemical contents.
 */
export function evaluateContainerChemistry(
  contents: ContainerChemicalEntry[],
  ambientTempC = 22.0
): ReactionEvaluationResult {
  if (!contents.length) {
    return {
      matchedRuleId: null,
      reactionType: 'none',
      equation: 'Empty container',
      observation: 'Add chemicals to begin.',
      ph: 7.0,
      temperatureC: ambientTempC,
      liquidColorHex: '#D8F3FC',
      liquidOpacity: 0.45,
      effect: 'none',
      precipitateLevel: 0,
      gasRate: 0,
      progress: 0,
      isPhysicalMixture: false,
    };
  }

  const ids = new Set(contents.map((c) => c.chemicalId));
  let totalVolMl = 0;
  let strongAcidMoles = 0;
  let weakAcidMoles = 0;
  let strongBaseMoles = 0;
  let weakBaseMoles = 0;

  for (const item of contents) {
    const volMl = item.unit === 'mL' ? item.amount : item.unit === 'drops' ? item.amount * 0.05 : 0;
    totalVolMl += volMl;
    const conc = item.concentrationM ?? 0.1;
    const moles = conc * (volMl / 1000);

    if (item.chemicalId === 'hcl' || item.chemicalId === 'hno3') {
      strongAcidMoles += moles;
    } else if (item.chemicalId === 'h2so4') {
      strongAcidMoles += moles * 2;
    } else if (item.chemicalId === 'ch3cooh' || item.chemicalId === 'aspirin') {
      weakAcidMoles += moles;
    } else if (item.chemicalId === 'naoh' || item.chemicalId === 'koh') {
      strongBaseMoles += moles;
    } else if (item.chemicalId === 'nh3' || item.chemicalId === 'nahco3') {
      weakBaseMoles += moles;
    }
  }

  const volL = Math.max(0.005, totalVolMl / 1000);
  const Kw = 1e-14;
  const netStrong = strongAcidMoles - strongBaseMoles;
  let ph = 7.0;

  if (strongAcidMoles > 0 || strongBaseMoles > 0) {
    if (weakAcidMoles > 0 && netStrong < 0) {
      // Weak acid + strong base
      const remWeak = Math.max(0, weakAcidMoles + netStrong);
      const conjBase = Math.min(weakAcidMoles, -netStrong);
      if (remWeak > 1e-7 && conjBase > 1e-7) {
        ph = 4.76 + Math.log10(conjBase / remWeak);
      } else if (remWeak > 1e-7) {
        const ca = remWeak / volL;
        ph = -Math.log10(Math.sqrt(1.8e-5 * ca));
      } else {
        const excessOh = Math.max(0, -netStrong - weakAcidMoles) / volL;
        if (excessOh > 1e-7) {
          ph = 14 + Math.log10(excessOh);
        } else {
          // Equivalence point of weak acid
          const cb = weakAcidMoles / volL;
          const oh = Math.sqrt((Kw / 1.8e-5) * cb);
          ph = 14 + Math.log10(oh);
        }
      }
    } else if (netStrong >= 0) {
      const ca = netStrong / volL;
      const h = (ca + Math.sqrt(ca * ca + 4 * Kw)) / 2;
      ph = -Math.log10(h);
    } else {
      const cb = -netStrong / volL;
      const oh = (cb + Math.sqrt(cb * cb + 4 * Kw)) / 2;
      ph = 14 + Math.log10(oh);
    }
  } else if (weakAcidMoles > 0 && weakBaseMoles === 0) {
    const ca = weakAcidMoles / volL;
    ph = -Math.log10(Math.sqrt(1.8e-5 * ca));
  } else if (weakBaseMoles > 0 && weakAcidMoles === 0) {
    const cb = weakBaseMoles / volL;
    ph = 14 + Math.log10(Math.sqrt(1.8e-5 * cb));
  } else if (ids.has('cuso4') || ids.has('pb-no3-2')) {
    ph = 5.6;
  }
  if (ids.has('na-metal') && ids.has('h2o')) ph = 13.8;

  ph = Math.max(0.2, Math.min(13.8, Number(ph.toFixed(2))));

  const activeIndicator = ids.has('phenolphthalein')
    ? 'phenolphthalein'
    : ids.has('methyl-orange')
      ? 'methyl-orange'
      : ids.has('bromothymol-blue')
        ? 'bromothymol-blue'
        : null;

  // Find best matching verified reaction (most reactants matched)
  let matched: VerifiedReactionRule | null = null;
  let bestCount = 0;
  for (const rule of VERIFIED_REACTION_RULES) {
    if (rule.reactantIds.every((req) => ids.has(req))) {
      if (rule.reactantIds.length > bestCount) {
        bestCount = rule.reactantIds.length;
        matched = rule;
      }
    }
  }

  const indicatorVis = computeIndicatorColor(activeIndicator, ph);

  if (!matched) {
    // Check single-reagent natural color (e.g. CuSO4 is sky blue, KMnO4 is deep purple)
    let baseColor = indicatorVis.colorHex;
    let baseOpacity = indicatorVis.opacity;
    if (ids.has('kmno4')) {
      baseColor = '#7E22CE';
      baseOpacity = 0.82;
    } else if (ids.has('cuso4')) {
      baseColor = '#0EA5E9';
      baseOpacity = 0.72;
    }

    const isMixture = ids.size >= 2;
    return {
      matchedRuleId: null,
      reactionType: 'none',
      equation: isMixture ? 'Physical mixture (no chemical reaction)' : 'Aqueous / single reagent',
      observation: isMixture
        ? 'Physical mixture — no chemical reaction observed.'
        : 'Reagent loaded. Add a complementary reactant or indicator.',
      ph,
      temperatureC: ambientTempC,
      liquidColorHex: baseColor,
      liquidOpacity: baseOpacity,
      effect: 'none',
      precipitateLevel: 0,
      gasRate: 0,
      progress: 0,
      isPhysicalMixture: isMixture,
      indicatorLabel: activeIndicator ? indicatorVis.label : undefined,
    };
  }

  // Compute progress for matched reaction
  let progress = 0.85;
  if (matched.type === 'titration') {
    const eqPh = matched.pHRange ? (matched.pHRange[0] + matched.pHRange[1]) / 2 : 7.0;
    progress = Math.max(0, Math.min(1, ph / Math.max(7.0, eqPh)));
  } else if (matched.type === 'precipitation') {
    const minVol = Math.min(
      ...matched.reactantIds.map((id) => {
        const entry = contents.find((c) => c.chemicalId === id);
        return entry ? entry.amount : 0;
      })
    );
    progress = Math.max(0.25, Math.min(1, minVol / 15));
  }

  const liquidColorHex =
    activeIndicator && (matched.type === 'titration' || matched.id === 'rxn-na-h2o')
      ? indicatorVis.colorHex
      : interpolateRgbHex(matched.visual.startColor, matched.visual.endColor, progress);

  const liquidOpacity =
    activeIndicator && (matched.type === 'titration' || matched.id === 'rxn-na-h2o')
      ? indicatorVis.opacity
      : matched.visual.opacity;

  return {
    matchedRuleId: matched.id,
    reactionType: matched.type,
    equation: matched.equation,
    observation: matched.observation,
    ph,
    temperatureC: Number((ambientTempC + matched.visual.tempDeltaC * progress).toFixed(1)),
    liquidColorHex,
    liquidOpacity,
    effect: matched.visual.effect,
    precipitateColor: matched.visual.precipitateColor,
    precipitateLevel: matched.visual.effect === 'precipitate' ? progress : 0,
    gasRate: matched.visual.effect === 'bubbles' ? Math.max(0.55, progress) : 0,
    progress,
    isPhysicalMixture: false,
    indicatorLabel: activeIndicator ? indicatorVis.label : undefined,
  };
}
