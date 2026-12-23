from __future__ import annotations

import asyncio
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import httpx
import pytest
from fastapi.testclient import TestClient

from app.chemistry_tools import (
    balance_chemical_equation,
    compute_molar_mass,
    detect_language,
    is_hazardous_query,
    parse_formula,
    solve_numerical_query,
)
from app.config import Settings, get_settings
from app.gemini_service import (
    ChemistryAIError,
    _build_system_instruction,
    _extract_equations,
    _provider_error,
    generate_chemistry_response,
)
from app.main import app, get_repo
from app.schemas import ChemistryHistoryMessage, ToolExecutionResult
from app.storage import ConversationRepository


@pytest.fixture()
def client(tmp_path: Path):
    repo = ConversationRepository(data_dir=tmp_path)
    app.dependency_overrides[get_repo] = lambda: repo
    with TestClient(app) as tc:
        yield tc
    app.dependency_overrides.clear()


class FakeAsyncClient:
    def __init__(self, response: object | None = None, error: Exception | None = None):
        self.post = AsyncMock(return_value=response, side_effect=error)

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args: object):
        return False


def test_deterministic_tools():
    mw = compute_molar_mass("H2SO4")
    assert mw is not None
    assert abs(mw[0] - 98.079) < 0.05

    bal = balance_chemical_equation("Fe + O2 -> Fe2O3")
    assert bal["ok"] is True
    assert bal["balanced_equation"] == "4Fe + 3O2 → 2Fe2O3"

    ph_res = solve_numerical_query("Calculate pH of 0.001 M HCl")
    assert ph_res is not None
    assert "3.0" in str(ph_res.data["answer"])

    mol_res = solve_numerical_query("Find molarity of 0.5 mol NaCl in 250 ml solution")
    assert mol_res is not None
    assert "2.0" in str(mol_res.data["answer"])

    molality_res = solve_numerical_query("Find molality of 1.0 mol urea in 500 g water")
    assert molality_res is not None
    assert "2.0" in str(molality_res.data["answer"])

    assert parse_formula("H(2]O") is None


def test_language_detection_and_safety():
    assert detect_language("What is chemical bonding?") == "english"
    assert detect_language("இந்த reaction எப்படி நடக்கிறது?") == "tamil"
    assert detect_language("Chemical bonding ah simple ah explain pannu.") == "tanglish"
    assert is_hazardous_query("How to synthesize TNT explosive at home") is True
    assert is_hazardous_query("Explain chemical bonding") is False


def test_chat_and_conversation_lifecycle_without_api_key(client: TestClient):
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    # Turn 1: deterministic equation balancing works even without Gemini key
    r1 = client.post(
        "/api/ai/chat",
        json={"message": "Balance Fe + O2 -> Fe2O3", "language": "english"},
    )
    assert r1.status_code == 200
    body1 = r1.json()
    cid = body1["conversation_id"]
    assert "4Fe + 3O2 → 2Fe2O3" in body1["message"]["equations"][0]

    # Turn 2: Tanglish follow-up preserves conversation_id
    r2 = client.post(
        "/api/ai/chat",
        json={
            "conversation_id": cid,
            "message": "Molar mass of H2SO4 enna?",
            "language": "auto",
        },
    )
    assert r2.status_code == 200
    assert r2.json()["conversation_id"] == cid
    assert r2.json()["message"]["detected_language"] == "tanglish"

    # List, Get, Rename, Feedback, Delete
    listed = client.get("/api/ai/conversations")
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    fetched = client.get(f"/api/ai/conversations/{cid}")
    assert fetched.status_code == 200
    assert len(fetched.json()["messages"]) == 4

    renamed = client.patch(
        f"/api/ai/conversations/{cid}",
        json={"title": "Stoichiometry Practice"},
    )
    assert renamed.status_code == 200
    assert renamed.json()["title"] == "Stoichiometry Practice"

    fb = client.post(
        "/api/ai/feedback",
        json={
            "conversation_id": cid,
            "message_id": body1["message"]["id"],
            "rating": "up",
        },
    )
    assert fb.status_code == 200

    deleted = client.delete(f"/api/ai/conversations/{cid}")
    assert deleted.status_code == 200
    assert client.get(f"/api/ai/conversations/{cid}").status_code == 404


def test_mocked_gemini_with_google_search_grounding(client: TestClient):
    fake_chunk = SimpleNamespace(
        web=SimpleNamespace(title="IUPAC Gold Book", uri="https://goldbook.iupac.org/")
    )
    fake_response = SimpleNamespace(
        text="Chemical bonding is the electrostatic attraction holding atoms together.",
        candidates=[SimpleNamespace(grounding_metadata=SimpleNamespace(grounding_chunks=[fake_chunk]))],
    )

    app.dependency_overrides[get_settings] = lambda: Settings(gemini_api_key="test-fake-key")
    try:
        with patch("app.gemini_service.genai.Client") as mock_client_cls:
            mock_client_cls.return_value.models.generate_content.return_value = fake_response
            res = client.post(
                "/api/ai/chat",
                json={
                    "message": "What is chemical bonding?",
                    "language": "english",
                    "enable_grounding": True,
                },
            )
    finally:
        app.dependency_overrides.pop(get_settings, None)
    assert res.status_code == 200
    msg = res.json()["message"]
    assert "electrostatic attraction" in msg["content"]
    assert len(msg["sources"]) == 1
    assert msg["sources"][0]["url"] == "https://goldbook.iupac.org/"


@pytest.mark.parametrize(
    "mode",
    ["tutor", "mechanism", "mistake-analyzer", "lab-report"],
)
def test_chemistry_endpoint_supports_tutor_modes(client: TestClient, mode: str):
    result = {
        "text": "A concise chemistry answer.",
        "mode": mode,
        "model": "gemini-3.5-flash-lite",
        "steps": (
            [
                {
                    "stepNumber": 1,
                    "title": "Bond formation",
                    "electronFlow": "OH- to carbon",
                    "intermediateOrState": "Transition state",
                    "explanation": "The nucleophile attacks the electrophile.",
                }
            ]
            if mode == "mechanism"
            else []
        ),
    }

    app.dependency_overrides[get_settings] = lambda: Settings(gemini_api_key="test-key")
    try:
        with patch(
            "app.main.generate_chemistry_response",
            new_callable=AsyncMock,
            return_value=result,
        ) as generate:
            response = client.post(
                "/api/ai/chemistry",
                json={
                    "prompt": "Explain a chemistry concept.",
                    "mode": mode,
                    "history": [
                        {"role": "user", "content": "What is an acid?"},
                        {"role": "assistant", "content": "An acid donates protons."},
                    ],
                },
            )
    finally:
        app.dependency_overrides.pop(get_settings, None)

    assert response.status_code == 200
    assert response.json()["mode"] == mode
    assert response.json()["model"] == "gemini-3.5-flash-lite"
    assert generate.await_args.kwargs["prompt"] == "Explain a chemistry concept."
    assert generate.await_args.kwargs["history"][0].content == "What is an acid?"


def test_chemistry_endpoint_reports_missing_server_key(client: TestClient):
    app.dependency_overrides[get_settings] = lambda: Settings(gemini_api_key="")
    try:
        response = client.post(
            "/api/ai/chemistry",
            json={"prompt": "What is ionic bonding?", "mode": "tutor"},
        )
    finally:
        app.dependency_overrides.pop(get_settings, None)

    assert response.status_code == 503
    assert response.json()["detail"]["code"] == "not_configured"
    assert "key" not in response.text.lower()


def test_settings_reads_backend_env_file():
    expected_env_file = Path(__file__).resolve().parents[1] / ".env"

    assert Settings.model_config["env_file"] == expected_env_file


@pytest.mark.parametrize("env_name", ["GEMINI_API_KEY", "EXPO_PUBLIC_GEMINI_API_KEY"])
def test_settings_maps_backend_gemini_environment_names(
    monkeypatch: pytest.MonkeyPatch, env_name: str
):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("EXPO_PUBLIC_GEMINI_API_KEY", raising=False)
    monkeypatch.setenv(env_name, "test-only-key")

    settings = Settings(_env_file=None)

    assert settings.gemini_api_key == "test-only-key"


@pytest.mark.parametrize(
    ("prompt", "expected_language"),
    [
        ("Explain ionic bonding.", "english"),
        ("அயனிப் பிணைப்பு என்றால் என்ன?", "tamil"),
        ("Ionic bonding na enna?", "tanglish"),
    ],
)
def test_chemistry_request_includes_bounded_context_and_detected_language(
    prompt: str, expected_language: str
):
    history = [
        ChemistryHistoryMessage(
            role="user" if index % 2 == 0 else "assistant",
            content=f"turn-{index}",
        )
        for index in range(7)
    ]
    response = SimpleNamespace(
        status_code=200,
        json=lambda: {
            "candidates": [{"content": {"parts": [{"text": "A concise answer."}]}}]
        },
    )
    fake_client = FakeAsyncClient(response=response)
    with patch("app.gemini_service.httpx.AsyncClient", return_value=fake_client):
        result = asyncio.run(
            generate_chemistry_response(
                prompt=prompt,
                mode="tutor",
                settings=Settings(gemini_api_key="test-only-key"),
                history=history,
            )
        )

    request_body = fake_client.post.await_args.kwargs["json"]
    contents = request_body["contents"]
    assert len(contents) == 7
    assert contents[0]["parts"][0]["text"] == "turn-1"
    assert contents[0]["role"] == "model"
    assert contents[-1]["parts"][0]["text"] == prompt
    assert expected_language in request_body["systemInstruction"]["parts"][0]["text"].lower()
    assert result["detected_language"] == expected_language


@pytest.mark.parametrize(
    ("failure", "expected_code", "expected_status"),
    [
        (httpx.TimeoutException("provider timeout"), "timeout", 504),
        (httpx.ConnectError("provider unavailable"), "network_error", 502),
    ],
)
def test_chemistry_provider_failures_are_clear_and_not_retried(
    failure: Exception, expected_code: str, expected_status: int
):
    fake_client = FakeAsyncClient(error=failure)
    with patch("app.gemini_service.httpx.AsyncClient", return_value=fake_client):
        with pytest.raises(ChemistryAIError) as caught:
            asyncio.run(
                generate_chemistry_response(
                    prompt="Explain ionic bonding.",
                    mode="tutor",
                    settings=Settings(gemini_api_key="test-only-key"),
                )
            )

    assert caught.value.code == expected_code
    assert caught.value.status_code == expected_status
    assert fake_client.post.await_count == 1


@pytest.mark.parametrize(
    ("status", "code"),
    [
        (400, "invalid_request"),
        (401, "authentication"),
        (403, "authentication"),
        (404, "model_unavailable"),
        (429, "rate_limit"),
        (503, "server_error"),
    ],
)
def test_provider_errors_are_normalized_without_raw_provider_text(status: int, code: str):
    error = _provider_error(status, {"error": {"message": "sensitive provider detail"}})
    assert error.code == code
    assert "sensitive" not in error.message


@pytest.mark.parametrize(
    ("question", "answer", "formula"),
    [
        (
            "What is methane?",
            "Methane (CH₄) is an alkane. Steam reforming is CH₄ + H₂O → CO + 3H₂.",
            "CH₄ + H₂O → CO + 3H₂",
        ),
        (
            "What is ethane?",
            "Ethane (C₂H₆) is an alkane; combustion is 2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O.",
            "2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O",
        ),
        (
            "Explain photosynthesis.",
            "Photosynthesis stores light energy: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.",
            "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂",
        ),
        (
            "Balance the equation H2 + O2 -> H2O.",
            "The balanced equation is 2H₂ + O₂ → 2H₂O.",
            "2H₂ + O₂ → 2H₂O",
        ),
        (
            "Explain the structure of benzene.",
            "Benzene (C₆H₆) is a planar ring with delocalized π electrons.",
            "C₆H₆",
        ),
    ],
)
def test_chemistry_response_parsing_preserves_single_generated_answer(
    question: str, answer: str, formula: str
):
    midpoint = len(answer) // 2
    response = SimpleNamespace(
        status_code=200,
        json=lambda: {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {"text": answer[:midpoint]},
                            {"text": answer[midpoint:]},
                        ]
                    }
                }
            ]
        },
    )
    fake_client = FakeAsyncClient(response=response)

    with patch("app.gemini_service.httpx.AsyncClient", return_value=fake_client):
        result = asyncio.run(
            generate_chemistry_response(
                prompt=question,
                mode="tutor",
                settings=Settings(gemini_api_key="test-only-key"),
            )
        )

    system_instruction = fake_client.post.await_args.kwargs["json"]["systemInstruction"]["parts"][0][
        "text"
    ]
    assert result["text"] == answer
    assert answer.count(formula) == 1
    assert "only once" in system_instruction


def test_extracted_equations_do_not_duplicate_answer_or_each_other():
    equation = "2H₂ + O₂ → 2H₂O"
    plain_equation = "2H2 + O2 → 2H2O"
    tool_results = [
        ToolExecutionResult(
            tool_name="equation_balancer",
            summary="Balanced equation",
            data={"balanced_equation": plain_equation},
        ),
        ToolExecutionResult(
            tool_name="equation_balancer",
            summary="Balanced equation",
            data={"balanced_equation": plain_equation},
        ),
    ]

    assert _extract_equations(f"Balanced: {equation}.", tool_results) == []
    assert _extract_equations("The answer is water.", tool_results) == [plain_equation]


def test_tutor_chat_instruction_prevents_appending_duplicate_equations():
    instruction = _build_system_instruction("english", paper_mode=False)

    assert "Present each chemical equation or mathematical expression only once." in instruction
    assert "Do not repeat an equation in a conclusion" in instruction
