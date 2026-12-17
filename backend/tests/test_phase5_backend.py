from __future__ import annotations

from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app


@pytest.fixture()
def db_client(tmp_path: Path):
    db_file = tmp_path / "test_chemlab.db"
    test_engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as tc:
        yield tc
    app.dependency_overrides.clear()
    test_engine.dispose()


def test_health_and_db_connectivity(db_client: TestClient):
    res = db_client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["database_connected"] is True


def test_auth_lifecycle_and_user_isolation(db_client: TestClient):
    # Register User A
    r_a = db_client.post(
        "/api/auth/register",
        json={"email": "alice@chemlab.edu", "password": "Password123!", "display_name": "Alice"},
    )
    assert r_a.status_code == 201
    tok_a = r_a.json()["access_token"]
    ref_a = r_a.json()["refresh_token"]

    # Register User B
    r_b = db_client.post(
        "/api/auth/register",
        json={"email": "bob@chemlab.edu", "password": "Password123!", "display_name": "Bob"},
    )
    assert r_b.status_code == 201
    tok_b = r_b.json()["access_token"]

    # User A syncs progress & saves a research bookmark
    sync_a = db_client.post(
        "/api/sync/state",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={
            "completed_chapters": ["foundations-atomic-structure"],
            "bookmarks": ["caffeine", "ideal-gas-law"],
            "recent_chapters": ["foundations-atomic-structure"],
            "recent_formulas": ["ideal-gas-law"],
        },
    )
    assert sync_a.status_code == 200
    assert "foundations-atomic-structure" in sync_a.json()["completed_chapters"]

    bm_a = db_client.post(
        "/api/research/bookmarks",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={"paper_key": "doi-10-1126", "title": "CRISPR-Cas9", "doi": "10.1126/science.1225829"},
    )
    assert bm_a.status_code == 201

    # User B must NOT see User A's sync state or research bookmarks
    sync_b = db_client.get("/api/sync/state", headers={"Authorization": f"Bearer {tok_b}"})
    assert sync_b.status_code == 200
    assert sync_b.json()["completed_chapters"] == []

    bm_b = db_client.get("/api/research/bookmarks", headers={"Authorization": f"Bearer {tok_b}"})
    assert bm_b.status_code == 200
    assert bm_b.json() == []

    # User B cannot delete User A's bookmark
    del_b = db_client.delete(
        "/api/research/bookmarks/doi-10-1126",
        headers={"Authorization": f"Bearer {tok_b}"},
    )
    assert del_b.status_code == 404

    # AI Tutor conversation user isolation
    ai_a = db_client.post(
        "/api/ai/chat",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={"message": "Balance Fe + O2 -> Fe2O3", "language": "english"},
    )
    assert ai_a.status_code == 200
    cid_a = ai_a.json()["conversation_id"]
    list_b = db_client.get("/api/ai/conversations", headers={"Authorization": f"Bearer {tok_b}"})
    assert all(c["id"] != cid_a for c in list_b.json())
    get_b = db_client.get(f"/api/ai/conversations/{cid_a}", headers={"Authorization": f"Bearer {tok_b}"})
    assert get_b.status_code == 404

    # Refresh token rotation & Logout revocation
    ref_res = db_client.post("/api/auth/refresh", json={"refresh_token": ref_a})
    assert ref_res.status_code == 200
    new_ref = ref_res.json()["refresh_token"]

    logout_res = db_client.post("/api/auth/logout", json={"refresh_token": new_ref})
    assert logout_res.status_code == 200

    revoked_try = db_client.post("/api/auth/refresh", json={"refresh_token": new_ref})
    assert revoked_try.status_code == 401

    replay_try = db_client.post("/api/auth/refresh", json={"refresh_token": ref_a})
    assert replay_try.status_code == 401


def test_research_bookmark_delete_is_user_scoped(db_client: TestClient):
    r_a = db_client.post(
        "/api/auth/register",
        json={"email": "carol@chemlab.edu", "password": "Password123!", "display_name": "Carol"},
    )
    r_b = db_client.post(
        "/api/auth/register",
        json={"email": "dave@chemlab.edu", "password": "Password123!", "display_name": "Dave"},
    )
    tok_a = r_a.json()["access_token"]
    tok_b = r_b.json()["access_token"]

    saved = db_client.post(
        "/api/research/bookmarks",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={"paper_key": "shared-paper", "title": "Shared Paper"},
    )
    assert saved.status_code == 201

    deleted_by_other_user = db_client.delete(
        "/api/research/bookmarks/shared-paper",
        headers={"Authorization": f"Bearer {tok_b}"},
    )
    assert deleted_by_other_user.status_code == 404

    still_saved = db_client.get(
        "/api/research/bookmarks",
        headers={"Authorization": f"Bearer {tok_a}"},
    )
    assert still_saved.status_code == 200
    assert len(still_saved.json()) == 1


def test_mocked_pubchem_lookup_and_error_handling(db_client: TestClient):
    fake_resp = MagicMock()
    fake_resp.status_code = 200
    fake_resp.json.return_value = {
        "PropertyTable": {
            "Properties": [
                {
                    "CID": 2519,
                    "Title": "Caffeine",
                    "IUPACName": "1,3,7-trimethylpurine-2,6-dione",
                    "MolecularFormula": "C8H10N4O2",
                    "MolecularWeight": "194.19",
                    "CanonicalSMILES": "CN1C=NC2=C1C(=O)N(C(=O)N2C)C",
                    "XLogP": -0.1,
                    "TPSA": 58.4,
                }
            ]
        }
    }

    with patch("app.integrations.pubchem_service.httpx.AsyncClient") as mock_http:
        mock_client = AsyncMock()
        mock_client.get.return_value = fake_resp
        mock_http.return_value.__aenter__.return_value = mock_client

        res = db_client.get("/api/pubchem/search?query=caffeine&search_type=name")
        assert res.status_code == 200
        assert res.json()["found"] is True
        assert res.json()["pubchem_cid"] == 2519

        # Second lookup should hit SQLite/Postgres cache
        cached = db_client.get("/api/pubchem/search?query=2519&search_type=cid")
        assert cached.status_code == 200
        assert cached.json()["cached"] is True

    # 404 handling
    not_found_resp = MagicMock()
    not_found_resp.status_code = 404
    with patch("app.integrations.pubchem_service.httpx.AsyncClient") as mock_http:
        mock_client = AsyncMock()
        mock_client.get.return_value = not_found_resp
        mock_http.return_value.__aenter__.return_value = mock_client

        res_404 = db_client.get("/api/pubchem/search?query=nonexistentxyz&search_type=name")
        assert res_404.status_code == 200
        assert res_404.json()["found"] is False


def test_mocked_research_papers_and_news(db_client: TestClient):
    epmc_resp = MagicMock()
    epmc_resp.status_code = 200
    epmc_resp.json.return_value = {
        "resultList": {
            "result": [
                {
                    "title": "Green Catalysis Advances",
                    "authorString": "Doe J",
                    "journalTitle": "Chem Sci",
                    "firstPublicationDate": "2025-01-15",
                    "doi": "10.1039/test123",
                    "abstractText": "Catalytic oxidation study.",
                }
            ]
        }
    }

    with patch("app.integrations.research_service.httpx.AsyncClient") as mock_http:
        mock_client = AsyncMock()
        mock_client.get.return_value = epmc_resp
        mock_http.return_value.__aenter__.return_value = mock_client

        p_res = db_client.get("/api/research/papers?query=catalysis&limit=4")
        assert p_res.status_code == 200
        assert p_res.json()["count"] == 1
        assert p_res.json()["papers"][0]["doi"] == "10.1039/test123"

    rss_resp = MagicMock()
    rss_resp.status_code = 200
    rss_resp.text = """<?xml version="1.0"?><rss><channel><item><title>New Battery Electrolyte</title><link>https://example.org/news1</link><pubDate>Mon, 01 Dec 2025 10:00:00 GMT</pubDate><description>Solid-state update.</description></item></channel></rss>"""

    with patch("app.integrations.research_service.httpx.AsyncClient") as mock_http:
        mock_client = AsyncMock()
        mock_client.get.return_value = rss_resp
        mock_http.return_value.__aenter__.return_value = mock_client

        n_res = db_client.get("/api/research/news?limit=5")
        assert n_res.status_code == 200
        assert n_res.json()["live"] is True
        assert n_res.json()["articles"][0]["title"] == "New Battery Electrolyte"
