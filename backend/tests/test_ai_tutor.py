from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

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
from app.main import app, get_repo
from app.storage import ConversationRepository


@pytest.fixture()
def client(tmp_path: Path):
    repo = ConversationRepository(data_dir=tmp_path)
    app.dependency_overrides[get_repo] = lambda: repo
    with TestClient(app) as tc:
        yield tc
    app.dependency_overrides.clear()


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
