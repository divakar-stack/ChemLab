from __future__ import annotations

import asyncio
import json
import re
from dataclasses import dataclass

from google import genai
from google.genai import errors as genai_errors
from google.genai import types

from app.chemistry_tools import detect_language, is_hazardous_query, run_chemlab_tools
from app.config import Settings
from app.schemas import SourceReference, StoredMessage, ToolExecutionResult


@dataclass
class TutorGenerationOutput:
    reply: str
    equations: list[str]
    tool_results: list[ToolExecutionResult]
    sources: list[SourceReference]
    model_used: str
    detected_language: str
    uncertainty_note: str | None = None


def _build_system_instruction(language: str, paper_mode: bool) -> str:
    lang_rule = {
        "english": "Respond clearly in English.",
        "tamil": "Respond naturally in Tamil (தமிழ்) using accurate scientific terms (keep chemical symbols like H2O, NaCl in standard notation).",
        "tanglish": "Respond naturally in Tanglish (conversational Tamil written in English letters, e.g., 'Chemical bonding na atoms electrons ah share pannradhu...'). Keep equations and units exact.",
    }.get(language, "Respond in English.")

    paper_rule = (
        "\nRESEARCH PAPER ASSISTANT MODE: The user may paste an abstract, methodology, or findings. "
        "Explain terminology simply, summarize methodology and findings, and identify limitations without fabricating any data."
        if paper_mode
        else ""
    )

    return (
        "You are ChemLab AI Tutor, an accurate, student-friendly chemistry tutor.\n"
        f"{lang_rule}\n"
        "RULES:\n"
        "1. Cover general chemistry across all branches (organic, inorganic, physical, analytical, biochemistry, electrochemistry, thermodynamics, kinetics, quantum).\n"
        "2. If verified deterministic tool outputs are provided in the prompt, trust and incorporate those exact numbers/equations rather than recalculating.\n"
        "3. For numerical problems, structure clearly: Given, Required, Formula, Substitution, Steps, Final Answer with units.\n"
        "4. Never fabricate citations, paper findings, or physical constants. Clearly state uncertainty if evidence is incomplete.\n"
        "5. For dangerous/hazardous synthesis questions, refuse actionable instructions and provide safe educational theory only."
        f"{paper_rule}"
    )


def _extract_equations(text: str, tool_results: list[ToolExecutionResult]) -> list[str]:
    equations: list[str] = []
    for t in tool_results:
        if t.tool_name == "equation_balancer" and "balanced_equation" in t.data:
            equations.append(str(t.data["balanced_equation"]))
        elif t.tool_name == "formula_library_lookup" and "expression" in t.data:
            equations.append(str(t.data["expression"]))
        elif "formula" in t.data and "answer" in t.data:
            equations.append(f"{t.data['formula']}  →  {t.data['answer']}")
    for line in text.splitlines():
        stripped = line.strip()
        if any(sym in stripped for sym in ("→", "⇌", "ΔG", "PV =", "pH =")) and len(stripped) < 110:
            if stripped not in equations:
                equations.append(stripped)
    return equations[:4]


def _extract_grounding_sources(response: object) -> list[SourceReference]:
    sources: list[SourceReference] = []
    seen_urls: set[str] = set()
    try:
        candidates = getattr(response, "candidates", None) or []
        if not candidates:
            return sources
        meta = getattr(candidates[0], "grounding_metadata", None)
        if not meta:
            return sources
        chunks = getattr(meta, "grounding_chunks", None) or []
        for ch in chunks:
            web = getattr(ch, "web", None)
            if web and getattr(web, "uri", None):
                uri = str(web.uri)
                if uri in seen_urls:
                    continue
                seen_urls.add(uri)
                sources.append(
                    SourceReference(
                        title=str(getattr(web, "title", None) or "Web Source"),
                        url=uri,
                        source_type="web_grounding",
                    )
                )
    except Exception:
        return sources
    return sources[:5]


def _deterministic_fallback_reply(
    message: str,
    language: str,
    tool_results: list[ToolExecutionResult],
    reason: str,
) -> TutorGenerationOutput:
    if is_hazardous_query(message):
        reply = (
            "I cannot provide instructions for synthesizing hazardous, explosive, or toxic materials. "
            "I can safely explain general reaction safety principles, thermodynamic stability, or GHS hazard classifications."
        )
        return TutorGenerationOutput(
            reply=reply,
            equations=[],
            tool_results=[],
            sources=[],
            model_used="safety-guardrail",
            detected_language=language,
        )

    if tool_results:
        lines: list[str] = []
        if language == "tamil":
            lines.append("ChemLab கணக்கீட்டு கருவிகள் மூலம் சரிபார்க்கப்பட்ட முடிவுகள்:")
        elif language == "tanglish":
            lines.append("ChemLab deterministic tools use panni verify panna result idho:")
        else:
            lines.append("Here is the verified result from ChemLab’s deterministic chemistry tools:")

        for tr in tool_results:
            lines.append(f"\n• **{tr.summary}**")
            if "given" in tr.data and "answer" in tr.data:
                lines.append(f"  1. Given: {tr.data['given']}")
                lines.append(f"  2. Required: {tr.data['required']}")
                lines.append(f"  3. Formula: {tr.data['formula']}")
                lines.append(f"  4. Substitution: {tr.data['substitution']}")
                lines.append(f"  5. Final Answer: {tr.data['answer']}")

        return TutorGenerationOutput(
            reply="\n".join(lines),
            equations=_extract_equations("", tool_results),
            tool_results=tool_results,
            sources=[],
            model_used="deterministic-tools",
            detected_language=language,
            uncertainty_note=reason,
        )

    if language == "tamil":
        reply = (
            "தற்போது நேரடி Gemini AI இணைப்பு கிடைக்கவில்லை. "
            "சமன்பாடு சமநிலை (எ.கா: Fe + O2 -> Fe2O3) அல்லது மோலார் நிறை (molar mass of H2SO4) போன்ற கணக்கீடுகளை முயற்சிக்கவும்."
        )
    elif language == "tanglish":
        reply = (
            "Ippo live Gemini AI connection illa (API key configure pannala / offline). "
            "Aana neenga equation balancing (Fe + O2 -> Fe2O3), molar mass, molarity, pH calculations ellam inga directly kekkalam!"
        )
    else:
        reply = (
            "Live Gemini AI is currently unavailable in this environment. "
            "You can still use deterministic equation balancing (e.g., `Fe + O2 -> Fe2O3`), molar mass, molarity, molality, and pH calculations."
        )

    return TutorGenerationOutput(
        reply=reply,
        equations=[],
        tool_results=[],
        sources=[],
        model_used="offline-fallback",
        detected_language=language,
        uncertainty_note=reason,
    )


async def generate_tutor_response(
    message: str,
    history: list[StoredMessage],
    language_pref: str,
    enable_grounding: bool,
    paper_mode: bool,
    settings: Settings,
) -> TutorGenerationOutput:
    detected_lang = detect_language(message, language_pref)

    if is_hazardous_query(message):
        return _deterministic_fallback_reply(message, detected_lang, [], "")

    tool_results = run_chemlab_tools(message)

    if not settings.gemini_api_key.strip():
        return _deterministic_fallback_reply(
            message,
            detected_lang,
            tool_results,
            "GEMINI_API_KEY is not configured on the backend server; deterministic tools are active.",
        )

    client = genai.Client(api_key=settings.gemini_api_key.strip())
    system_instruction = _build_system_instruction(detected_lang, paper_mode)

    tools_cfg = [types.Tool(google_search=types.GoogleSearch())] if enable_grounding else None
    config = types.GenerateContentConfig(
        system_instruction=system_instruction,
        tools=tools_cfg,
        temperature=0.2,
    )

    recent_turns = history[-6:]
    context_lines = [
        f"{'Student' if m.role == 'user' else 'Tutor'}: {m.content}" for m in recent_turns
    ]
    if tool_results:
        context_lines.append(
            "Verified ChemLab Deterministic Tool Outputs:\n"
            + json.dumps([t.model_dump() for t in tool_results], ensure_ascii=False)
        )
    context_lines.append(f"Student: {message}")
    prompt = "\n".join(context_lines)

    models_to_try = [settings.gemini_model, settings.gemini_fallback_model]
    last_error = "Gemini request failed."

    for model_name in models_to_try:
        try:
            def _call() -> object:
                return client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )

            response = await asyncio.wait_for(
                asyncio.to_thread(_call),
                timeout=settings.gemini_timeout_seconds,
            )
            text = (getattr(response, "text", None) or "").strip()
            if not text:
                last_error = f"Empty response from {model_name}."
                continue

            sources = _extract_grounding_sources(response) if enable_grounding else []
            equations = _extract_equations(text, tool_results)
            return TutorGenerationOutput(
                reply=text,
                equations=equations,
                tool_results=tool_results,
                sources=sources,
                model_used=model_name,
                detected_language=detected_lang,
                uncertainty_note=(
                    "Google Search Grounding enabled; verify external links for publication dates."
                    if sources
                    else None
                ),
            )
        except asyncio.TimeoutError:
            last_error = f"Gemini request timed out after {settings.gemini_timeout_seconds}s."
        except genai_errors.APIError as exc:
            code = getattr(exc, "code", None)
            if code == 429:
                last_error = "Gemini API quota or rate limit exceeded."
                break
            if code in (401, 403):
                last_error = "Gemini API key was rejected by Google AI."
                break
            last_error = f"Gemini API error (status {code})."
        except Exception:
            last_error = "Network or service error while contacting Gemini."

    return _deterministic_fallback_reply(message, detected_lang, tool_results, last_error)
