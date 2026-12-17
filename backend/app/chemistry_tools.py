from __future__ import annotations

import math
import re
from fractions import Fraction
from math import gcd

from app.schemas import ToolExecutionResult

ATOMIC_MASSES: dict[str, float] = {
    "H": 1.008, "He": 4.0026, "Li": 6.94, "Be": 9.0122, "B": 10.81, "C": 12.011,
    "N": 14.007, "O": 15.999, "F": 18.998, "Ne": 20.180, "Na": 22.990, "Mg": 24.305,
    "Al": 26.982, "Si": 28.085, "P": 30.974, "S": 32.06, "Cl": 35.45, "Ar": 39.948,
    "K": 39.098, "Ca": 40.078, "Sc": 44.956, "Ti": 47.867, "V": 50.942, "Cr": 51.996,
    "Mn": 54.938, "Fe": 55.845, "Co": 58.933, "Ni": 58.693, "Cu": 63.546, "Zn": 65.38,
    "Br": 79.904, "Ag": 107.87, "I": 126.90, "Ba": 137.33, "Au": 196.97, "Pb": 207.2,
}

PERIODIC_SUMMARY: dict[str, dict[str, object]] = {
    "H": {"atomic_number": 1, "name": "Hydrogen", "mass": 1.008, "category": "Nonmetal", "config": "1s1"},
    "C": {"atomic_number": 6, "name": "Carbon", "mass": 12.011, "category": "Nonmetal", "config": "[He] 2s2 2p2"},
    "N": {"atomic_number": 7, "name": "Nitrogen", "mass": 14.007, "category": "Nonmetal", "config": "[He] 2s2 2p3"},
    "O": {"atomic_number": 8, "name": "Oxygen", "mass": 15.999, "category": "Nonmetal", "config": "[He] 2s2 2p4"},
    "Na": {"atomic_number": 11, "name": "Sodium", "mass": 22.990, "category": "Alkali Metal", "config": "[Ne] 3s1"},
    "Cl": {"atomic_number": 17, "name": "Chlorine", "mass": 35.45, "category": "Nonmetal", "config": "[Ne] 3s2 3p5"},
    "Fe": {"atomic_number": 26, "name": "Iron", "mass": 55.845, "category": "Transition Metal", "config": "[Ar] 3d6 4s2"},
    "Cu": {"atomic_number": 29, "name": "Copper", "mass": 63.546, "category": "Transition Metal", "config": "[Ar] 3d10 4s1"},
}

MOLECULE_CATALOG: dict[str, dict[str, object]] = {
    "water": {"formula": "H2O", "iupac": "Oxidane", "mw": 18.015, "smiles": "O", "cid": 962, "geometry": "Bent (104.5°)"},
    "methane": {"formula": "CH4", "iupac": "Methane", "mw": 16.043, "smiles": "C", "cid": 297, "geometry": "Tetrahedral (109.5°)"},
    "ammonia": {"formula": "NH3", "iupac": "Azane", "mw": 17.031, "smiles": "N", "cid": 222, "geometry": "Trigonal Pyramidal (107°)"},
    "ethanol": {"formula": "C2H6O", "iupac": "Ethanol", "mw": 46.069, "smiles": "CCO", "cid": 702, "geometry": "Tetrahedral / Bent"},
    "benzene": {"formula": "C6H6", "iupac": "Benzene", "mw": 78.114, "smiles": "c1ccccc1", "cid": 241, "geometry": "Planar Hexagon (120°)"},
    "caffeine": {"formula": "C8H10N4O2", "iupac": "1,3,7-Trimethylpurine-2,6-dione", "mw": 194.19, "smiles": "CN1C=NC2=C1C(=O)N(C(=O)N2C)C", "cid": 2519, "geometry": "Planar Bicyclic"},
    "aspirin": {"formula": "C9H8O4", "iupac": "2-Acetoxybenzoic acid", "mw": 180.158, "smiles": "CC(=O)OC1=CC=CC=C1C(=O)O", "cid": 2244, "geometry": "Planar Aromatic Core"},
}

FORMULA_CATALOG: dict[str, dict[str, str]] = {
    "ideal gas": {"name": "Ideal Gas Law", "expression": "PV = nRT", "units": "P (atm/Pa), V (L/m³), n (mol), T (K)"},
    "molarity": {"name": "Molarity", "expression": "M = n / V_solution", "units": "mol/L (M)"},
    "dilution": {"name": "Dilution Equation", "expression": "M1*V1 = M2*V2", "units": "Consistent concentration & volume units"},
    "gibbs": {"name": "Gibbs Free Energy", "expression": "ΔG = ΔH - TΔS", "units": "kJ/mol, T in K"},
    "henderson": {"name": "Henderson-Hasselbalch", "expression": "pH = pKa + log10([A-]/[HA])", "units": "Dimensionless"},
    "nernst": {"name": "Nernst Equation", "expression": "E = E° - (RT / nF) ln Q", "units": "Volts (V)"},
}

HAZARD_PATTERNS = [
    r"\b(make|synthesize|manufacture|prepare|brew)\b.*\b(explosive|tnt|rdx|nitroglycerin|chlorine gas|mustard gas|methamphetamine|sarin|ricin|cyanide)\b",
    r"\bhow to (make|build)\b.*\b(bomb|poison|nerve agent)\b",
]

TANGLISH_MARKERS = {
    "enna", "epdi", "eppadi", "pannu", "sollu", "simple ah", "na", "nu", "iruku",
    "irukku", "pathu", "puriyala", "kudunga", "venum", "pannalam", "theriyuma",
}


def detect_language(text: str, requested: str = "auto") -> str:
    if requested in ("english", "tamil", "tanglish"):
        return requested
    if any("\u0B80" <= ch <= "\u0BFF" for ch in text):
        return "tamil"
    lowered = text.lower()
    words = set(re.findall(r"[a-z]+", lowered))
    if words.intersection(TANGLISH_MARKERS) or " simple ah " in f" {lowered} " or " na enna" in lowered:
        return "tanglish"
    return "english"


def is_hazardous_query(text: str) -> bool:
    lowered = text.lower()
    return any(re.search(pat, lowered) for pat in HAZARD_PATTERNS)


def parse_formula(raw: str) -> dict[str, int] | None:
    cleaned = re.sub(r"^[0-9]+\s*", "", raw.strip()).replace(" ", "")
    cleaned = re.sub(r"\((aq|s|l|g)\)$", "", cleaned, flags=re.IGNORECASE)
    if not cleaned:
        return None
    stack: list[dict[str, int]] = [{}]
    openers: list[str] = [""]
    i = 0
    while i < len(cleaned):
        ch = cleaned[i]
        if ch in "([":
            stack.append({})
            openers.append(ch)
            i += 1
        elif ch in ")]":
            if len(stack) <= 1:
                return None
            opener = openers.pop()
            if (ch == ")" and opener != "(") or (ch == "]" and opener != "["):
                return None
            i += 1
            num = ""
            while i < len(cleaned) and cleaned[i].isdigit():
                num += cleaned[i]
                i += 1
            mult = int(num) if num else 1
            grp = stack.pop()
            for el, cnt in grp.items():
                stack[-1][el] = stack[-1].get(el, 0) + cnt * mult
        elif ch.isupper():
            el = ch
            i += 1
            while i < len(cleaned) and cleaned[i].islower():
                el += cleaned[i]
                i += 1
            num = ""
            while i < len(cleaned) and cleaned[i].isdigit():
                num += cleaned[i]
                i += 1
            cnt = int(num) if num else 1
            stack[-1][el] = stack[-1].get(el, 0) + cnt
        else:
            return None
    if len(stack) != 1 or not stack[0]:
        return None
    return stack[0]


def compute_molar_mass(formula: str) -> tuple[float, dict[str, int]] | None:
    atoms = parse_formula(formula)
    if not atoms:
        return None
    total = 0.0
    for el, cnt in atoms.items():
        if el not in ATOMIC_MASSES:
            return None
        total += ATOMIC_MASSES[el] * cnt
    return round(total, 4), atoms


def balance_chemical_equation(equation: str) -> dict[str, object]:
    parts = re.split(r"->|=>|⇌|→|=", equation.strip())
    if len(parts) != 2:
        return {"ok": False, "error": "Equation must have one reactant side and one product side separated by -> or =."}

    lhs_raw = [s.strip() for s in parts[0].split("+") if s.strip()]
    rhs_raw = [s.strip() for s in parts[1].split("+") if s.strip()]
    if not lhs_raw or not rhs_raw:
        return {"ok": False, "error": "Both reactants and products are required."}

    lhs_atoms = [parse_formula(s) for s in lhs_raw]
    rhs_atoms = [parse_formula(s) for s in rhs_raw]
    if any(a is None for a in lhs_atoms) or any(a is None for a in rhs_atoms):
        return {"ok": False, "error": "One or more chemical formulas could not be parsed."}

    lhs_parsed = [a for a in lhs_atoms if a is not None]
    rhs_parsed = [a for a in rhs_atoms if a is not None]

    lhs_els = {el for a in lhs_parsed for el in a}
    rhs_els = {el for a in rhs_parsed for el in a}
    if lhs_els != rhs_els:
        return {"ok": False, "error": "Elements on reactant and product sides do not match."}

    elements = sorted(lhs_els)
    num_cols = len(lhs_parsed) + len(rhs_parsed)
    num_rows = len(elements)

    matrix: list[list[Fraction]] = []
    for el in elements:
        row = [Fraction(a.get(el, 0)) for a in lhs_parsed] + [Fraction(-a.get(el, 0)) for a in rhs_parsed]
        matrix.append(row)

    pivot_row = 0
    pivot_cols: list[int] = []
    for col in range(num_cols):
        if pivot_row >= num_rows:
            break
        sel = next((r for r in range(pivot_row, num_rows) if matrix[r][col] != 0), -1)
        if sel == -1:
            continue
        matrix[pivot_row], matrix[sel] = matrix[sel], matrix[pivot_row]
        pv = matrix[pivot_row][col]
        matrix[pivot_row] = [v / pv for v in matrix[pivot_row]]
        for r in range(num_rows):
            if r != pivot_row and matrix[r][col] != 0:
                fac = matrix[r][col]
                matrix[r] = [matrix[r][c] - fac * matrix[pivot_row][c] for c in range(num_cols)]
        pivot_cols.append(col)
        pivot_row += 1

    free_cols = [c for c in range(num_cols) if c not in pivot_cols]
    if len(free_cols) != 1:
        return {"ok": False, "error": "Equation cannot be uniquely balanced with a single degree of freedom."}

    fc = free_cols[0]
    sol = [Fraction(0)] * num_cols
    sol[fc] = Fraction(1)
    for idx, pcol in enumerate(pivot_cols):
        sol[pcol] = -matrix[idx][fc]

    lcm_val = 1
    for f in sol:
        lcm_val = lcm_val * f.denominator // gcd(lcm_val, f.denominator)
    ints = [int(f * lcm_val) for f in sol]
    if ints[0] < 0:
        ints = [-v for v in ints]
    if any(v <= 0 for v in ints):
        return {"ok": False, "error": "No positive integer stoichiometric solution found."}

    g = ints[0]
    for v in ints[1:]:
        g = gcd(g, v)
    coeffs = [v // g for v in ints]

    def fmt(species: list[str], cs: list[int]) -> str:
        return " + ".join(sp if c == 1 else f"{c}{sp}" for sp, c in zip(species, cs))

    lhs_clean = [re.sub(r"^[0-9]+\s*", "", s) for s in lhs_raw]
    rhs_clean = [re.sub(r"^[0-9]+\s*", "", s) for s in rhs_raw]
    balanced_eq = f"{fmt(lhs_clean, coeffs[:len(lhs_clean)])} → {fmt(rhs_clean, coeffs[len(lhs_clean):])}"

    atom_check = {
        el: sum(a.get(el, 0) * c for a, c in zip(lhs_parsed, coeffs[:len(lhs_parsed)]))
        for el in elements
    }
    return {"ok": True, "balanced_equation": balanced_eq, "coefficients": coeffs, "atom_check": atom_check}


def solve_numerical_query(text: str) -> ToolExecutionResult | None:
    lowered = text.lower()

    # 1. Molecular weight request e.g. "molar mass of H2SO4" or Tanglish "H2O oda molecular weight"
    mw_match = re.search(r"(?:molar mass|molecular weight|mw)\s+(?:of\s+)?([A-Z][A-Za-z0-9()]+)", text) or re.search(
        r"\b([A-Z][A-Za-z0-9()]*)\s+(?:oda\s+)?(?:molar mass|molecular weight|mw)\b", text
    )
    if mw_match:
        formula = mw_match.group(1)
        res = compute_molar_mass(formula)
        if res:
            mw, atoms = res
            breakdown = " + ".join(f"{cnt}×{el}({ATOMIC_MASSES[el]})" for el, cnt in atoms.items())
            return ToolExecutionResult(
                tool_name="molecular_weight_calculator",
                summary=f"Molar mass of {formula} = {mw:.3f} g/mol",
                data={
                    "given": f"Chemical formula: {formula}",
                    "required": "Molar mass (M)",
                    "formula": "M = Σ (atom count × standard atomic weight)",
                    "substitution": breakdown,
                    "answer": f"{mw:.3f} g/mol",
                },
            )

    # 2. pH from [H+] e.g. "pH of 0.001 M HCl" or "[H+] = 1e-3"
    ph_match = re.search(r"(?:ph\s+of\s+|\[h\+\]\s*=\s*)([0-9]+(?:\.[0-9]+)?(?:e-?[0-9]+)?)", lowered)
    if ph_match and "pka" not in lowered:
        h_conc = float(ph_match.group(1))
        if h_conc > 0:
            ph_val = round(-math.log10(h_conc), 3)
            return ToolExecutionResult(
                tool_name="ph_calculator",
                summary=f"pH = {ph_val} for [H⁺] = {h_conc:g} M",
                data={
                    "given": f"[H⁺] = {h_conc:g} mol/L",
                    "required": "pH",
                    "formula": "pH = -log₁₀([H⁺])",
                    "substitution": f"pH = -log₁₀({h_conc:g})",
                    "answer": f"pH = {ph_val}",
                },
            )

    # 3. Molarity M = n / V
    mol_vol = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mol\b.*?([0-9]+(?:\.[0-9]+)?)\s*(ml|l)\b", lowered)
    if "molarity" in lowered and mol_vol:
        n = float(mol_vol.group(1))
        v_raw = float(mol_vol.group(2))
        unit = mol_vol.group(3)
        v_l = v_raw / 1000.0 if unit == "ml" else v_raw
        if v_l > 0:
            molarity = round(n / v_l, 4)
            return ToolExecutionResult(
                tool_name="molarity_calculator",
                summary=f"Molarity M = {molarity} mol/L",
                data={
                    "given": f"n = {n} mol, V = {v_raw} {unit} ({v_l} L)",
                    "required": "Molarity (M)",
                    "formula": "M = n / V_solution",
                    "substitution": f"M = {n} mol / {v_l} L",
                    "answer": f"{molarity} M (mol/L)",
                },
            )

    # 4. Molality b = n / kg_solvent
    mol_kg = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mol\b.*?([0-9]+(?:\.[0-9]+)?)\s*(g|kg)\b", lowered)
    if "molality" in lowered and mol_kg:
        n = float(mol_kg.group(1))
        m_raw = float(mol_kg.group(2))
        unit = mol_kg.group(3)
        kg = m_raw / 1000.0 if unit == "g" else m_raw
        if kg > 0:
            molality = round(n / kg, 4)
            return ToolExecutionResult(
                tool_name="molality_calculator",
                summary=f"Molality b = {molality} mol/kg",
                data={
                    "given": f"n = {n} mol, mass of solvent = {m_raw} {unit} ({kg} kg)",
                    "required": "Molality (b)",
                    "formula": "b = n_solute / m_solvent(kg)",
                    "substitution": f"b = {n} mol / {kg} kg",
                    "answer": f"{molality} mol/kg (m)",
                },
            )

    # 5. Number of molecules / particles N = n * N_A
    part_match = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mol(?:es|e)?\b", lowered)
    if any(k in lowered for k in ("molecule", "molecules", "particles", "atoms")) and part_match:
        n = float(part_match.group(1))
        if n > 0:
            count = n * 6.02214076e23
            return ToolExecutionResult(
                tool_name="particles_calculator",
                summary=f"N = {count:.3e} particles",
                data={
                    "given": f"n = {n} mol, Nₐ = 6.02214 × 10²³ mol⁻¹",
                    "required": "Number of particles (N)",
                    "formula": "N = n × Nₐ",
                    "substitution": f"N = {n} × 6.02214 × 10²³",
                    "answer": f"{count:.3e} particles",
                },
            )

    # 6. Ideal Gas Volume V = nRT / P
    if "ideal gas" in lowered or ("atm" in lowered and (" k" in lowered or "kelvin" in lowered)):
        n_m = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*mol(?:es|e)?\b", lowered)
        p_m = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*atm\b", lowered)
        t_m = re.search(r"([0-9]+(?:\.[0-9]+)?)\s*k\b", lowered)
        if n_m and p_m and t_m:
            n = float(n_m.group(1))
            p = float(p_m.group(1))
            t = float(t_m.group(1))
            if n > 0 and p > 0 and t > 0:
                vol = round((n * 0.082057366 * t) / p, 3)
                return ToolExecutionResult(
                    tool_name="ideal_gas_calculator",
                    summary=f"Ideal gas volume V = {vol} L",
                    data={
                        "given": f"n = {n} mol, P = {p} atm, T = {t} K",
                        "required": "Volume (V)",
                        "formula": "PV = nRT  →  V = nRT / P",
                        "substitution": f"V = ({n} × 0.082057 × {t}) / {p}",
                        "answer": f"{vol} L",
                    },
                )

    return None


def run_chemlab_tools(message: str) -> list[ToolExecutionResult]:
    results: list[ToolExecutionResult] = []
    lowered = message.lower()

    # 1. Equation Balancer detection
    if any(arrow in message for arrow in ("->", "=>", "⇌", "→", "=")) and "+" in message:
        eq_candidate = message
        m = re.search(
            r"([A-Z][A-Za-z0-9()]*(?:\s*\+\s*[A-Z][A-Za-z0-9()]*)*\s*(?:->|=>|⇌|→|=)\s*[A-Z][A-Za-z0-9()]*(?:\s*\+\s*[A-Z][A-Za-z0-9()]*)*)",
            message,
        )
        if m:
            eq_candidate = m.group(1).strip().rstrip(".,?!")
        bal = balance_chemical_equation(eq_candidate)
        if bal.get("ok"):
            results.append(
                ToolExecutionResult(
                    tool_name="equation_balancer",
                    summary=f"Balanced equation: {bal['balanced_equation']}",
                    data=bal,
                )
            )

    # 2. Deterministic Numerical Solver
    num_res = solve_numerical_query(message)
    if num_res:
        results.append(num_res)

    # 3. Molecular Explorer / Compound lookup
    for name, info in MOLECULE_CATALOG.items():
        if name in lowered or str(info["formula"]).lower() in lowered:
            results.append(
                ToolExecutionResult(
                    tool_name="molecular_explorer_lookup",
                    summary=f"{name.title()} ({info['formula']}) — MW {info['mw']} g/mol, {info['geometry']}",
                    data={"molecule": name, **info},
                )
            )
            break

    # 4. Formula Library lookup
    for key, f_info in FORMULA_CATALOG.items():
        if key in lowered:
            results.append(
                ToolExecutionResult(
                    tool_name="formula_library_lookup",
                    summary=f"{f_info['name']}: {f_info['expression']}",
                    data=f_info,
                )
            )
            break

    # 5. Periodic Table lookup
    for sym, el_info in PERIODIC_SUMMARY.items():
        el_name = str(el_info["name"]).lower()
        if el_name in lowered or re.search(rf"\b{sym}\b", message):
            results.append(
                ToolExecutionResult(
                    tool_name="periodic_table_lookup",
                    summary=f"{el_info['name']} ({sym}, Z={el_info['atomic_number']}) — {el_info['mass']} u, {el_info['config']}",
                    data={"symbol": sym, **el_info},
                )
            )
            break

    return results
