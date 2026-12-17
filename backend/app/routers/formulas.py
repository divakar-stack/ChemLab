from __future__ import annotations

import json
import re
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from sympy import Symbol, latex, solve
from sympy.parsing.sympy_parser import parse_expr, standard_transformations

from app.chemistry_tools import ATOMIC_MASSES, FORMULA_CATALOG, compute_molar_mass
from app.config import Settings, get_settings
from app.database import get_db
from app.models.entities import FormulaExplanationCacheModel

try:
    from rdkit import Chem  # type: ignore
    from rdkit.Chem import Descriptors, rdMolDescriptors  # type: ignore

    HAS_RDKIT = True
except ImportError:
    Chem = None
    Descriptors = None
    rdMolDescriptors = None
    HAS_RDKIT = False

router = APIRouter(prefix="/api/v1/formulas", tags=["formulas"])

_SAFE_SYMPY_LOCALS: dict[str, Any] = {}
_FORMULA_TOKEN_RE = re.compile(r"^[A-Z][A-Za-z0-9()·]*$")
_CHEM_KEYWORD_RE = re.compile(
    r"\b(acid|base|gas|law|molar|molarity|molality|mole|ph|poh|pka|nernst|gibbs|enthalpy|entropy|kinetics|"
    r"rate|first[- ]order|second[- ]order|bond[- ]order|dilution|density|avogadro|planck|boyle|charles|ideal|henderson|"
    r"arrhenius|beer|lambert|faraday|osmotic|raoult|henry|equilibrium|kc|kp|kw|"
    r"unsaturation|ihd|formal|charge|bond|wavelength|broglie|equation|formula)\b|=",
    re.IGNORECASE,
)


class FormulaExplainRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=200)


class FormulaBreakdownItem(BaseModel):
    item: str
    detail: str
    unit: str


class FormulaExplainResponse(BaseModel):
    query: str
    normalized_title: str
    simple_meaning: str
    breakdown_table: list[FormulaBreakdownItem]
    when_to_use_and_traps: str
    solved_example: str
    deterministic_verification: str | None = None
    cached: bool = False
    source: str = "deterministic"


class FormulaRearrangeRequest(BaseModel):
    sympy_expr: str = Field(..., min_length=1, max_length=160)
    solve_for: str = Field(..., min_length=1, max_length=24)


class FormulaRearrangeResponse(BaseModel):
    solve_for: str
    rearranged_equation: str
    latex: str
    solutions: list[str]


def _deterministic_formula_stats(query: str) -> tuple[dict[str, int], float] | None:
    cleaned = query.strip()
    if not cleaned or not _FORMULA_TOKEN_RE.match(cleaned):
        return None
    res = compute_molar_mass(cleaned)
    if not res:
        return None
    mass, counts = res

    if HAS_RDKIT and Chem is not None:
        mol = Chem.MolFromSmiles(cleaned)
        if mol is not None:
            rdkit_mass = Descriptors.MolWt(mol)
            if rdkit_mass > 0:
                mass = float(rdkit_mass)

    return counts, round(mass, 3)


def _is_chemistry_query(query: str, counts: dict[str, int] | None) -> bool:
    if counts:
        return True
    q = query.strip()
    if len(q) < 2:
        return False
    if _CHEM_KEYWORD_RE.search(q):
        return True
    lower = q.lower()
    for key in FORMULA_CATALOG:
        if key in lower:
            return True
    return False


def _build_deterministic_fallback(
    query: str,
    counts: dict[str, int] | None,
    mass: float | None,
) -> FormulaExplainResponse:
    if counts and mass is not None:
        breakdown = [
            FormulaBreakdownItem(
                item=el,
                detail=f"{cnt} atom(s) × {ATOMIC_MASSES[el]:.3f} g/mol",
                unit="g/mol",
            )
            for el, cnt in counts.items()
        ]
        total_atoms = sum(counts.values())
        return FormulaExplainResponse(
            query=query,
            normalized_title=f"Chemical Formula: {query}",
            simple_meaning=(
                f"{query} is a chemical species composed of {total_atoms} total atom(s) "
                f"across {len(counts)} element(s), with a verified molar mass of {mass:.3f} g/mol."
            ),
            breakdown_table=breakdown,
            when_to_use_and_traps=(
                "Use the exact molar mass to convert between sample mass (g) and moles (n = m / M). "
                "Watch out for subscripts outside parentheses when counting atoms."
            ),
            solved_example=(
                f"Find moles in 10.0 g of {query}: n = 10.0 g / {mass:.3f} g/mol = {10.0 / mass:.4f} mol."
            ),
            deterministic_verification=f"Verified molar mass = {mass:.3f} g/mol ({total_atoms} atoms/unit)",
            cached=False,
            source="deterministic-rdkit-fallback",
        )

    lower = query.lower()
    for key, info in FORMULA_CATALOG.items():
        if key in lower or info["expression"].lower() in lower:
            return FormulaExplainResponse(
                query=query,
                normalized_title=info["name"],
                simple_meaning=f"{info['name']} is expressed as {info['expression']}.",
                breakdown_table=[
                    FormulaBreakdownItem(
                        item=info["expression"],
                        detail="Core mathematical relationship",
                        unit=info["units"],
                    )
                ],
                when_to_use_and_traps=f"Ensure all quantities match consistent units: {info['units']}.",
                solved_example=f"Apply {info['expression']} directly after converting all inputs to SI/standard units.",
                deterministic_verification="Matched ChemLab verified formula catalog.",
                cached=False,
                source="deterministic-catalog",
            )

    return FormulaExplainResponse(
        query=query,
        normalized_title=query,
        simple_meaning=f"Chemistry relationship or equation involving '{query}'.",
        breakdown_table=[
            FormulaBreakdownItem(item=query, detail="Chemistry expression", unit="SI / lab units")
        ],
        when_to_use_and_traps="Verify temperature in Kelvin (K) and concentrations in mol/L (M) before substituting.",
        solved_example="Identify known variables, isolate the unknown algebraically, and check units in the final answer.",
        deterministic_verification=None,
        cached=False,
        source="deterministic-fallback",
    )


@router.post("/rearrange", response_model=FormulaRearrangeResponse)
def rearrange_formula(payload: FormulaRearrangeRequest) -> FormulaRearrangeResponse:
    expr_str = payload.sympy_expr.strip()
    target_str = payload.solve_for.strip()

    if not re.match(r"^[A-Za-z_][A-Za-z0-9_]*$", target_str):
        raise HTTPException(status_code=400, detail="Invalid target variable name.")
    if "=" in expr_str:
        parts = expr_str.split("=", 1)
        expr_str = f"({parts[0]}) - ({parts[1]})"

    try:
        expr = parse_expr(
            expr_str,
            local_dict=_SAFE_SYMPY_LOCALS,
            transformations=standard_transformations,
            evaluate=True,
        )
        target_sym = Symbol(target_str)
        if target_sym not in expr.free_symbols:
            raise HTTPException(
                status_code=400,
                detail=f"Variable '{target_str}' was not found in expression '{payload.sympy_expr}'.",
            )
        sols = solve(expr, target_sym)
        if not sols:
            raise HTTPException(
                status_code=400,
                detail=f"Could not algebraically isolate '{target_str}'.",
            )
        primary = sols[0]
        return FormulaRearrangeResponse(
            solve_for=target_str,
            rearranged_equation=f"{target_str} = {str(primary)}",
            latex=f"{target_str} = {latex(primary)}",
            solutions=[str(s) for s in sols],
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid symbolic expression: {exc}") from exc


@router.post("/explain", response_model=FormulaExplainResponse)
def explain_formula(
    payload: FormulaExplainRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> FormulaExplainResponse:
    query = payload.query.strip()
    stats = _deterministic_formula_stats(query)
    counts = stats[0] if stats else None
    mass = stats[1] if stats else None

    if not _is_chemistry_query(query, counts):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid chemical formula (e.g. K2Cr2O7) or chemistry equation/law (e.g. PV=nRT).",
        )

    cache_key = query.lower()
    cached_row = db.execute(
        select(FormulaExplanationCacheModel).where(FormulaExplanationCacheModel.query_key == cache_key)
    ).scalar_one_or_none()
    if cached_row:
        try:
            data = json.loads(cached_row.payload_json)
            data["cached"] = True
            return FormulaExplainResponse(**data)
        except Exception:
            pass

    result = _build_deterministic_fallback(query, counts, mass)

    if settings.gemini_api_key.strip():
        try:
            client = genai.Client(api_key=settings.gemini_api_key.strip())
            verified_note = (
                f"Deterministic verification: molar_mass={mass} g/mol, atom_counts={counts}."
                if counts and mass is not None
                else "Verify all units and stoichiometry."
            )
            prompt = (
                f"Explain the chemistry formula/equation '{query}' for a college chemistry student.\n"
                f"{verified_note}\n"
                "Return ONLY valid JSON with keys: "
                "normalized_title (string), simple_meaning (string), "
                "breakdown_table (array of {item, detail, unit}), "
                "when_to_use_and_traps (string), solved_example (string)."
            )
            resp = client.models.generate_content(
                model=settings.gemini_model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.2,
                ),
            )
            raw_text = (resp.text or "").strip()
            parsed = json.loads(raw_text)
            result = FormulaExplainResponse(
                query=query,
                normalized_title=str(parsed.get("normalized_title") or result.normalized_title),
                simple_meaning=str(parsed.get("simple_meaning") or result.simple_meaning),
                breakdown_table=[
                    FormulaBreakdownItem(
                        item=str(row.get("item", "")),
                        detail=str(row.get("detail", "")),
                        unit=str(row.get("unit", "")),
                    )
                    for row in (parsed.get("breakdown_table") or [])
                ]
                or result.breakdown_table,
                when_to_use_and_traps=str(
                    parsed.get("when_to_use_and_traps") or result.when_to_use_and_traps
                ),
                solved_example=str(parsed.get("solved_example") or result.solved_example),
                deterministic_verification=result.deterministic_verification,
                cached=False,
                source=f"gemini:{settings.gemini_model}",
            )
        except Exception:
            pass

    try:
        cache_entry = FormulaExplanationCacheModel(
            query_key=cache_key,
            payload_json=result.model_dump_json(),
        )
        db.add(cache_entry)
        db.commit()
    except Exception:
        db.rollback()

    return result
