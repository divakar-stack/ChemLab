from __future__ import annotations

import asyncio
import json
import logging
import time
import unicodedata
from dataclasses import dataclass

import httpx
from google import genai
from google.genai import errors as genai_errors
from google.genai import types

from app.chemistry_tools import detect_language, is_hazardous_query, run_chemlab_tools
from app.config import Settings
from app.schemas import (
    ChemistryHistoryMessage,
    SourceReference,
    StoredMessage,
    ToolExecutionResult,
)

logger = logging.getLogger("chemlab.gemini")


class ChemistryAIError(Exception):
    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


CHEMISTRY_MODE_PROMPTS = {
    "tutor": "Answer the chemistry question accurately and concisely. Explain key steps and use units where relevant.",
    "mechanism": (
        "Explain the reaction mechanism in concise, numbered elementary steps. "
        'Return only JSON with reactionName, summary, and steps; each step must have stepNumber, title, '
        "electronFlow, intermediateOrState, and explanation."
    ),
    "mistake-analyzer": (
        "Diagnose the likely chemistry lab or calculation mistake, explain the chemical reason, "
        "and give a safe correction. If details are missing, state the most likely possibilities."
    ),
    "lab-report": (
        "Turn the supplied chemistry lab readings into a concise report with Aim, Observation Table, "
        "Result and Calculation, Conclusion, and three brief viva questions."
    ),
    "lab-partner": "Give concise, safety-conscious guidance for the chemistry lab question.",
}

CHEMISTRY_ANSWER_GUIDANCE = (
    "Be accurate, clear, and appropriately concise. Never invent chemical facts, calculations, citations, "
    "or experimental verification. State assumptions and uncertainty. When relevant, identify reaction "
    "reactants and products, provide a balanced equation only when it can be determined, name the reaction "
    "type, and explain why it occurs. For formulas, define symbols and units and show substitutions for "
    "calculations. Explain mechanisms as logical conceptual steps without implying experimental verification. "
    "Present each chemical equation or mathematical expression only once. Do not repeat an equation in a "
    "conclusion or a separate LaTeX block if it is already included in the explanation. "
    "Never include fenced code blocks, raw JSON, or programming syntax in chemistry explanations; use clean "
    "Unicode arrows (→, ⇌) and standard subscripts/superscripts."
)


def _provider_error(status: int, body: object) -> ChemistryAIError:
    provider_message = ""
    if isinstance(body, dict):
        provider_error = body.get("error")
        if isinstance(provider_error, dict):
            provider_message = str(provider_error.get("message", "")).lower()

    if status in (401, 403):
        return ChemistryAIError(502, "authentication", "Gemini rejected the server API key.")
    if status == 429:
        return ChemistryAIError(503, "rate_limit", "Gemini quota or rate limit reached.")
    if status == 404:
        return ChemistryAIError(502, "model_unavailable", "The configured Gemini model is unavailable.")
    if status == 400:
        return ChemistryAIError(400, "invalid_request", "Gemini rejected the chemistry request.")
    if status >= 500:
        return ChemistryAIError(502, "server_error", "Gemini is temporarily unavailable.")
    if "api key" in provider_message:
        return ChemistryAIError(502, "authentication", "Gemini rejected the server API key.")
    return ChemistryAIError(502, "provider_error", "Gemini could not process the request.")


async def generate_chemistry_response(
    prompt: str,
    mode: str,
    settings: Settings,
    history: list[ChemistryHistoryMessage] | None = None,
) -> dict[str, object]:
    from app.schemas import ChemistryAIResponse

    model = settings.gemini_model
    started = time.perf_counter()
    status: int | None = None
    category = "unknown"
    safe_message = "Gemini request failed."

    if not settings.gemini_api_key.strip():
        raise ChemistryAIError(503, "not_configured", "Live AI is not configured on the server.")

    language = detect_language(prompt, "auto")
    language_rule = {
        "tamil": "Reply in Tamil, preserving standard chemical symbols and formulas.",
        "tanglish": "Reply in conversational Tanglish, preserving standard chemical symbols, formulas, and scientific terminology.",
    }.get(language, "Reply in English, preserving standard chemical symbols, formulas, and scientific terminology.")
    contents = [
        {
            "role": "model" if item.role == "assistant" else "user",
            "parts": [{"text": item.content}],
        }
        for item in (history or [])[-6:]
    ]
    contents.append({"role": "user", "parts": [{"text": prompt}]})
    request_body: dict[str, object] = {
        "systemInstruction": {
            "parts": [
                {
                    "text": (
                        f"You are ChemLab AI Tutor. {language_rule} "
                        f"{CHEMISTRY_MODE_PROMPTS[mode]} {CHEMISTRY_ANSWER_GUIDANCE}"
                    )
                }
            ]
        },
        "contents": contents,
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 700},
    }
    if mode == "mechanism":
        request_body["generationConfig"] = {
            **request_body["generationConfig"],
            "responseMimeType": "application/json",
        }

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    headers = {"x-goog-api-key": settings.gemini_api_key.strip()}

    try:
        async with httpx.AsyncClient(timeout=settings.gemini_timeout_seconds) as client:
            response = await client.post(url, headers=headers, json=request_body)
        status = response.status_code
        if status >= 400:
            try:
                body = response.json()
            except ValueError:
                body = {}
            raise _provider_error(status, body)

        try:
            data = response.json()
        except ValueError as exc:
            raise ChemistryAIError(502, "invalid_response", "Gemini returned an invalid response.") from exc

        candidates = data.get("candidates") if isinstance(data, dict) else None
        parts = (
            candidates[0].get("content", {}).get("parts", [])
            if isinstance(candidates, list)
            and candidates
            and isinstance(candidates[0], dict)
            else []
        )
        text = "".join(
            part.get("text", "")
            for part in parts
            if isinstance(part, dict) and isinstance(part.get("text", ""), str)
        ).strip()
        if not text:
            category = "empty_response"
            safe_message = "Gemini returned an empty answer."
            raise ChemistryAIError(502, category, safe_message)

        steps: list[dict[str, object]] = []
        if mode == "mechanism":
            try:
                clean_json = text.strip()
                if clean_json.startswith("```"):
                    lines = clean_json.splitlines()
                    if lines and lines[0].startswith("```"):
                        lines = lines[1:]
                    if lines and lines[-1].strip() == "```":
                        lines = lines[:-1]
                    clean_json = "\n".join(lines).strip()
                parsed = json.loads(clean_json)
                if not isinstance(parsed, dict):
                    raise ValueError("Mechanism response was not an object.")
                summary = str(parsed.get("summary", "")).strip()
                raw_steps = parsed.get("steps")
                if not summary or not isinstance(raw_steps, list) or not raw_steps:
                    raise ValueError("Missing summary or steps.")
                steps = [
                    {
                        "stepNumber": int(step.get("stepNumber", index + 1)),
                        "title": str(step.get("title", f"Step {index + 1}")),
                        "electronFlow": str(step.get("electronFlow", "")),
                        "intermediateOrState": str(step.get("intermediateOrState", "")),
                        "explanation": str(step.get("explanation", "")),
                    }
                    for index, step in enumerate(raw_steps)
                    if isinstance(step, dict)
                ]
                if len(steps) != len(raw_steps):
                    raise ValueError("Mechanism steps must be objects.")
                text = summary
            except (TypeError, ValueError, json.JSONDecodeError) as exc:
                category = "invalid_response"
                safe_message = "Gemini returned an invalid mechanism."
                raise ChemistryAIError(502, category, safe_message) from exc

        category = "success"
        safe_message = "Request completed."
        return ChemistryAIResponse(
            text=text,
            mode=mode,
            model=model,
            detected_language=language,
            steps=steps,
        ).model_dump()
    except ChemistryAIError as error:
        category = error.code
        safe_message = error.message
        raise
    except httpx.TimeoutException as exc:
        category = "timeout"
        safe_message = "Gemini request timed out."
        raise ChemistryAIError(504, category, safe_message) from exc
    except httpx.RequestError as exc:
        category = "network_error"
        safe_message = "Could not connect to Gemini."
        raise ChemistryAIError(502, category, safe_message) from exc
    finally:
        logger.info(
            "Gemini request model=%s duration_ms=%d http_status=%s category=%s error=%s",
            model,
            int((time.perf_counter() - started) * 1000),
            status if status is not None else "none",
            category,
            safe_message,
        )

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
        f"\n6. {CHEMISTRY_ANSWER_GUIDANCE}"
        f"{paper_rule}"
    )


def _extract_equations(text: str, tool_results: list[ToolExecutionResult]) -> list[str]:
    equations: list[str] = []
    normalized_text = " ".join(unicodedata.normalize("NFKC", text).split())
    for t in tool_results:
        if t.tool_name == "equation_balancer" and "balanced_equation" in t.data:
            equation = str(t.data["balanced_equation"]).strip()
        elif t.tool_name == "formula_library_lookup" and "expression" in t.data:
            equation = str(t.data["expression"]).strip()
        elif "formula" in t.data and "answer" in t.data:
            equation = f"{t.data['formula']}  →  {t.data['answer']}".strip()
        else:
            continue

        normalized_equation = " ".join(unicodedata.normalize("NFKC", equation).split())
        if (
            normalized_equation
            and normalized_equation not in normalized_text
            and equation not in equations
        ):
            equations.append(equation)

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

    for model_index, model_name in enumerate(models_to_try):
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
                break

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
            break
        except genai_errors.APIError as exc:
            code = getattr(exc, "code", None)
            if (
                code == 404
                and model_index == 0
                and settings.gemini_fallback_model != settings.gemini_model
            ):
                last_error = "The primary Gemini model is unavailable; trying the configured fallback model."
                continue
            if code == 429:
                last_error = "Gemini API quota or rate limit exceeded."
            elif code in (401, 403):
                last_error = "Gemini API key was rejected by Google AI."
            else:
                last_error = f"Gemini API error (status {code})."
            break
        except Exception:
            last_error = "Network or service error while contacting Gemini."
            break

    return _deterministic_fallback_reply(message, detected_lang, tool_results, last_error)
