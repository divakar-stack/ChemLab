import { hybridApiRequest } from '@/services/hybridApiClient';
import { computeFormulaMass } from '@/services/calculatorEngine';

export interface FormulaBreakdownItem {
  item: string;
  detail: string;
  unit: string;
}

export interface FormulaExplainResult {
  query: string;
  normalized_title: string;
  simple_meaning: string;
  breakdown_table: FormulaBreakdownItem[];
  when_to_use_and_traps: string;
  solved_example: string;
  deterministic_verification?: string | null;
  cached: boolean;
  source: string;
}

export interface FormulaRearrangeResult {
  solve_for: string;
  rearranged_equation: string;
  latex: string;
  solutions: string[];
}

export async function explainFormulaHybrid(query: string): Promise<FormulaExplainResult> {
  const cleaned = query.trim();
  if (!cleaned) {
    throw new Error('Please enter a formula or equation to explain.');
  }
  try {
    return await hybridApiRequest<FormulaExplainResult>('/api/v1/formulas/explain', {
      method: 'POST',
      body: { query: cleaned },
      timeoutMs: 15000,
      cacheKey: `formula-explain:${cleaned.toLowerCase()}`,
    });
  } catch (err) {
    // Offline fallback: if it's a valid chemical formula, compute exact molar mass locally
    const localMass = computeFormulaMass(cleaned);
    if (localMass) {
      const breakdown: FormulaBreakdownItem[] = Object.entries(localMass.atoms).map(
        ([el, cnt]) => ({
          item: el,
          detail: `${cnt} atom(s) in formula unit`,
          unit: 'atoms',
        })
      );
      const totalAtoms = Object.values(localMass.atoms).reduce((a, b) => a + b, 0);
      return {
        query: cleaned,
        normalized_title: `Chemical Formula: ${cleaned}`,
        simple_meaning: `${cleaned} contains ${totalAtoms} atom(s) with an exact calculated molar mass of ${localMass.mass.toFixed(3)} g/mol (computed offline).`,
        breakdown_table: breakdown,
        when_to_use_and_traps:
          'Use molar mass (g/mol) to convert between grams and moles (n = m / M). Connect to backend for full AI step-by-step commentary.',
        solved_example: `10.0 g of ${cleaned} corresponds to ${(10 / localMass.mass).toFixed(4)} mol.`,
        deterministic_verification: `Offline molar mass = ${localMass.mass.toFixed(3)} g/mol`,
        cached: false,
        source: 'offline-calculator-engine',
      };
    }
    throw err instanceof Error
      ? err
      : new Error('Unable to explain formula while offline.');
  }
}

export async function rearrangeFormulaSymbolic(
  sympyExpr: string,
  solveFor: string
): Promise<FormulaRearrangeResult> {
  return hybridApiRequest<FormulaRearrangeResult>('/api/v1/formulas/rearrange', {
    method: 'POST',
    body: { sympy_expr: sympyExpr, solve_for: solveFor },
    timeoutMs: 10000,
    cacheKey: `formula-rearrange:${sympyExpr}:${solveFor}`,
  });
}
