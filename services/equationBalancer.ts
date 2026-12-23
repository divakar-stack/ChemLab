export interface AtomCount {
  element: string;
  count: number;
}

export interface ParsedSpecies {
  raw: string;
  formula: string;
  atoms: Record<string, number>;
  charge: number;
}

export interface BalanceStep {
  title: string;
  detail: string;
}

export interface BalanceResult {
  ok: true;
  reactants: { species: string; coefficient: number }[];
  products: { species: string; coefficient: number }[];
  balancedEquation: string;
  elements: string[];
  atomCheck: { element: string; lhs: number; rhs: number }[];
  chargeCheck?: { lhs: number; rhs: number };
  steps: BalanceStep[];
}

export interface BalanceError {
  ok: false;
  error: string;
  hint: string;
}

export type EquationBalanceOutcome = BalanceResult | BalanceError;

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs((a * b) / gcd(a, b));
}

interface Fraction {
  n: number;
  d: number;
}

function normFrac(n: number, d: number): Fraction {
  if (d === 0) throw new Error('Division by zero');
  if (n === 0) return { n: 0, d: 1 };
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: (sign * n) / g, d: Math.abs(d) / g };
}

function subFrac(a: Fraction, b: Fraction): Fraction {
  return normFrac(a.n * b.d - b.n * a.d, a.d * b.d);
}

function mulFrac(a: Fraction, b: Fraction): Fraction {
  return normFrac(a.n * b.n, a.d * b.d);
}

function divFrac(a: Fraction, b: Fraction): Fraction {
  return normFrac(a.n * b.d, a.d * b.n);
}

export function parseChemicalSpecies(
  rawInput: string
): { atoms: Record<string, number>; charge: number; formula: string } | null {
  const cleaned = rawInput.trim().replace(/^[0-9]+\s*/, '').replace(/\s+/g, '');
  if (!cleaned) return null;

  const withoutState = cleaned.replace(/\((aq|s|l|g)\)$/i, '');
  if (!withoutState) return null;

  const normSup = withoutState
    .replace(/⁰/g, '0')
    .replace(/¹/g, '1')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/⁴/g, '4')
    .replace(/⁵/g, '5')
    .replace(/⁶/g, '6')
    .replace(/⁷/g, '7')
    .replace(/⁸/g, '8')
    .replace(/⁹/g, '9')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-');

  let formula = normSup;
  let charge = 0;

  if (normSup === 'e-' || normSup === 'e^-') {
    return { atoms: {}, charge: -1, formula: 'e⁻' };
  }

  const caretCharge = normSup.match(/^(.*?)\^([0-9]*)([+-])$/);
  if (caretCharge) {
    formula = caretCharge[1];
    const mag = caretCharge[2] ? parseInt(caretCharge[2], 10) : 1;
    charge = caretCharge[3] === '+' ? mag : -mag;
  } else {
    const trailingSign = normSup.match(/^(.*?)([0-9]*)([+-])$/);
    if (trailingSign) {
      const base = trailingSign[1];
      const digits = trailingSign[2];
      const sign = trailingSign[3] === '+' ? 1 : -1;
      if (digits === '') {
        formula = base;
        charge = sign;
      } else if (/^[A-Z][a-z]?$/.test(base)) {
        formula = base;
        charge = parseInt(digits, 10) * sign;
      } else {
        formula = base + digits;
        charge = sign;
      }
    }
  }

  if (!formula) return null;

  const stack: Record<string, number>[] = [{}];
  const openers: string[] = [''];
  let i = 0;

  while (i < formula.length) {
    const ch = formula[i];
    if (ch === '(' || ch === '[') {
      stack.push({});
      openers.push(ch);
      i += 1;
    } else if (ch === ')' || ch === ']') {
      if (stack.length <= 1) return null;
      const opener = openers.pop();
      if ((ch === ')' && opener !== '(') || (ch === ']' && opener !== '[')) return null;
      i += 1;
      let numStr = '';
      while (i < formula.length && /[0-9]/.test(formula[i])) {
        numStr += formula[i];
        i += 1;
      }
      const mult = numStr ? parseInt(numStr, 10) : 1;
      const group = stack.pop()!;
      const top = stack[stack.length - 1];
      for (const [el, count] of Object.entries(group)) {
        top[el] = (top[el] ?? 0) + count * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let el = ch;
      i += 1;
      while (i < formula.length && /[a-z]/.test(formula[i])) {
        el += formula[i];
        i += 1;
      }
      let numStr = '';
      while (i < formula.length && /[0-9]/.test(formula[i])) {
        numStr += formula[i];
        i += 1;
      }
      const count = numStr ? parseInt(numStr, 10) : 1;
      const top = stack[stack.length - 1];
      top[el] = (top[el] ?? 0) + count;
    } else {
      return null;
    }
  }

  if (stack.length !== 1) return null;
  const result = stack[0];
  if (Object.keys(result).length === 0 && charge === 0) return null;
  return { atoms: result, charge, formula: withoutState };
}

export function parseChemicalFormula(rawInput: string): Record<string, number> | null {
  const parsed = parseChemicalSpecies(rawInput);
  if (!parsed || Object.keys(parsed.atoms).length === 0) return null;
  return parsed.atoms;
}

export function balanceChemicalEquation(input: string): EquationBalanceOutcome {
  const normalized = input.trim();
  if (!normalized) {
    return {
      ok: false,
      error: 'Please enter a chemical equation to balance.',
      hint: 'Example: Fe + O2 -> Fe2O3',
    };
  }

  const arrowMatch = normalized.match(/->|=>|⇌|=/);
  if (!arrowMatch) {
    return {
      ok: false,
      error: 'No reaction arrow found.',
      hint: 'Separate reactants and products with "->", "=", or "⇌" (e.g., H2 + O2 -> H2O).',
    };
  }

  const parts = normalized.split(/->|=>|⇌|=/);
  if (parts.length !== 2) {
    return {
      ok: false,
      error: 'Equation must have exactly one reactant side and one product side.',
      hint: 'Use a single "->" between reactants and products.',
    };
  }

  const rawReactants = parts[0]
    .split(/\s+\+\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const rawProducts = parts[1]
    .split(/\s+\+\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawReactants.length === 0 || rawProducts.length === 0) {
    return {
      ok: false,
      error: 'Both reactants and products are required.',
      hint: 'Example: CH4 + O2 -> CO2 + H2O',
    };
  }

  const reactants: ParsedSpecies[] = [];
  for (const r of rawReactants) {
    const parsed = parseChemicalSpecies(r);
    if (!parsed) {
      return {
        ok: false,
        error: `Could not parse reactant "${r}".`,
        hint: 'Use standard element symbols with proper capitalization (e.g., NaOH, Ca(OH)2, Fe2O3, MnO4-).',
      };
    }
    reactants.push({
      raw: r,
      formula: parsed.formula,
      atoms: parsed.atoms,
      charge: parsed.charge,
    });
  }

  const products: ParsedSpecies[] = [];
  for (const p of rawProducts) {
    const parsed = parseChemicalSpecies(p);
    if (!parsed) {
      return {
        ok: false,
        error: `Could not parse product "${p}".`,
        hint: 'Use standard element symbols with proper capitalization (e.g., H2O, CO2, Al2(SO4)3, Fe3+).',
      };
    }
    products.push({
      raw: p,
      formula: parsed.formula,
      atoms: parsed.atoms,
      charge: parsed.charge,
    });
  }

  const lhsElements = new Set<string>();
  const rhsElements = new Set<string>();
  reactants.forEach((s) => Object.keys(s.atoms).forEach((el) => lhsElements.add(el)));
  products.forEach((s) => Object.keys(s.atoms).forEach((el) => rhsElements.add(el)));

  const missingOnRight = [...lhsElements].filter((el) => !rhsElements.has(el));
  const missingOnLeft = [...rhsElements].filter((el) => !lhsElements.has(el));
  if (missingOnRight.length > 0 || missingOnLeft.length > 0) {
    const details = [
      missingOnRight.length > 0 ? `Missing on product side: ${missingOnRight.join(', ')}` : '',
      missingOnLeft.length > 0 ? `Missing on reactant side: ${missingOnLeft.join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('. ');
    return {
      ok: false,
      error: `Conservation of mass violation: ${details}.`,
      hint: 'Every element on the reactant side must appear on the product side.',
    };
  }

  const elements = [...lhsElements].sort();
  const hasCharge =
    reactants.some((s) => s.charge !== 0) || products.some((s) => s.charge !== 0);
  const numCols = reactants.length + products.length;
  const numRows = elements.length + (hasCharge ? 1 : 0);

  // Build rational matrix M * x = 0 (reactants positive, products negative)
  const matrix: Fraction[][] = elements.map((el) => {
    const row: Fraction[] = [];
    reactants.forEach((s) => row.push(normFrac(s.atoms[el] ?? 0, 1)));
    products.forEach((s) => row.push(normFrac(-(s.atoms[el] ?? 0), 1)));
    return row;
  });
  if (hasCharge) {
    const chargeRow: Fraction[] = [];
    reactants.forEach((s) => chargeRow.push(normFrac(s.charge, 1)));
    products.forEach((s) => chargeRow.push(normFrac(-s.charge, 1)));
    matrix.push(chargeRow);
  }

  // Gauss-Jordan RREF
  let pivotRow = 0;
  const pivotCols: number[] = [];
  for (let col = 0; col < numCols && pivotRow < numRows; col += 1) {
    let sel = -1;
    for (let r = pivotRow; r < numRows; r += 1) {
      if (matrix[r][col].n !== 0) {
        sel = r;
        break;
      }
    }
    if (sel === -1) continue;

    [matrix[pivotRow], matrix[sel]] = [matrix[sel], matrix[pivotRow]];
    const pivotVal = matrix[pivotRow][col];
    for (let c = col; c < numCols; c += 1) {
      matrix[pivotRow][c] = divFrac(matrix[pivotRow][c], pivotVal);
    }

    for (let r = 0; r < numRows; r += 1) {
      if (r !== pivotRow && matrix[r][col].n !== 0) {
        const factor = matrix[r][col];
        for (let c = col; c < numCols; c += 1) {
          matrix[r][c] = subFrac(matrix[r][c], mulFrac(factor, matrix[pivotRow][c]));
        }
      }
    }
    pivotCols.push(col);
    pivotRow += 1;
  }

  const freeCols: number[] = [];
  for (let c = 0; c < numCols; c += 1) {
    if (!pivotCols.includes(c)) freeCols.push(c);
  }

  if (freeCols.length !== 1) {
    return {
      ok: false,
      error:
        freeCols.length === 0
          ? 'No non-zero stoichiometric solution exists for this equation.'
          : 'This equation has multiple independent degrees of freedom and cannot be uniquely balanced as written.',
      hint: 'Check that all species formulas are correct and represent a single chemical reaction.',
    };
  }

  const freeCol = freeCols[0];
  const solution: Fraction[] = Array.from({ length: numCols }, () => normFrac(0, 1));
  solution[freeCol] = normFrac(1, 1);

  pivotCols.forEach((pCol, rIdx) => {
    solution[pCol] = normFrac(-matrix[rIdx][freeCol].n, matrix[rIdx][freeCol].d);
  });

  // Scale to smallest positive integers
  let commonDenom = 1;
  solution.forEach((f) => {
    commonDenom = lcm(commonDenom, f.d);
  });

  let ints = solution.map((f) => (f.n * commonDenom) / f.d);
  if (ints[0] < 0) {
    ints = ints.map((v) => -v);
  }

  if (ints.some((v) => v <= 0 || !Number.isFinite(v))) {
    return {
      ok: false,
      error: 'Balanced coefficients could not all be resolved to positive integers.',
      hint: 'Verify that reactants and products are placed on the correct sides of the arrow.',
    };
  }

  let overallGcd = ints[0];
  for (let i = 1; i < ints.length; i += 1) {
    overallGcd = gcd(overallGcd, ints[i]);
  }
  const coeffs = ints.map((v) => v / overallGcd);

  const balancedReactants = reactants.map((s, idx) => ({
    species: s.formula,
    coefficient: coeffs[idx],
  }));
  const balancedProducts = products.map((s, idx) => ({
    species: s.formula,
    coefficient: coeffs[reactants.length + idx],
  }));

  const atomCheck = elements.map((el) => {
    const lhs = reactants.reduce(
      (sum, s, idx) => sum + (s.atoms[el] ?? 0) * coeffs[idx],
      0
    );
    const rhs = products.reduce(
      (sum, s, idx) => sum + (s.atoms[el] ?? 0) * coeffs[reactants.length + idx],
      0
    );
    return { element: el, lhs, rhs };
  });

  const chargeCheck = hasCharge
    ? {
        lhs: reactants.reduce((sum, s, idx) => sum + s.charge * coeffs[idx], 0),
        rhs: products.reduce(
          (sum, s, idx) => sum + s.charge * coeffs[reactants.length + idx],
          0
        ),
      }
    : undefined;

  if (
    atomCheck.some((a) => a.lhs !== a.rhs) ||
    (chargeCheck && chargeCheck.lhs !== chargeCheck.rhs)
  ) {
    return {
      ok: false,
      error: 'Equation failed final atom/charge conservation verification.',
      hint: 'Verify all species formulas and ionic charges.',
    };
  }

  const formatSide = (items: { species: string; coefficient: number }[]) =>
    items
      .map((item) => (item.coefficient === 1 ? item.species : `${item.coefficient}${item.species}`))
      .join(' + ');

  const balancedEquation = `${formatSide(balancedReactants)} → ${formatSide(balancedProducts)}`;

  const steps: BalanceStep[] = [
    {
      title: '1. Identify Chemical Species & Elements',
      detail: `Reactants: ${reactants.map((r) => r.formula).join(', ')} | Products: ${products
        .map((p) => p.formula)
        .join(', ')} | Elements conserved: ${elements.join(', ')}.`,
    },
    {
      title: '2. Set Up Atom Conservation Equations',
      detail: `Each element yields a linear equation equating total atoms on the reactant and product sides (${elements.length} equations, ${numCols} species).`,
    },
    {
      title: '3. Solve & Scale to Smallest Integers',
      detail: `Gaussian elimination yields integer coefficients [${coeffs.join(', ')}] in lowest whole-number ratio.`,
    },
    {
      title: '4. Verify Atom Conservation',
      detail: atomCheck.map((a) => `${a.element}: ${a.lhs} = ${a.rhs}`).join(' · '),
    },
  ];

  return {
    ok: true,
    reactants: balancedReactants,
    products: balancedProducts,
    balancedEquation,
    elements,
    atomCheck,
    chargeCheck,
    steps,
  };
}
