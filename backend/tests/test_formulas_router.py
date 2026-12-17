from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import Settings, get_settings
from app.database import Base, get_db
from app.main import app


def _make_test_client() -> TestClient:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    def override_settings():
        return Settings(database_url="sqlite:///:memory:", gemini_api_key="")

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_settings] = override_settings
    return TestClient(app)


def test_rearrange_ideal_gas_for_t():
    client = _make_test_client()
    try:
        r = client.post(
            "/api/v1/formulas/rearrange",
            json={"sympy_expr": "P*V - n*R*T", "solve_for": "T"},
        )
        assert r.status_code == 200
        data = r.json()
        assert data["solve_for"] == "T"
        assert "P*V/(R*n)" in data["rearranged_equation"]
    finally:
        app.dependency_overrides.clear()


def test_rearrange_missing_variable_returns_400():
    client = _make_test_client()
    try:
        r = client.post(
            "/api/v1/formulas/rearrange",
            json={"sympy_expr": "P*V - n*R*T", "solve_for": "Z"},
        )
        assert r.status_code == 400
    finally:
        app.dependency_overrides.clear()


def test_explain_chemical_formula_and_cache():
    client = _make_test_client()
    try:
        r1 = client.post("/api/v1/formulas/explain", json={"query": "K2Cr2O7"})
        assert r1.status_code == 200
        d1 = r1.json()
        assert d1["cached"] is False
        assert "294.1" in (d1["deterministic_verification"] or "")

        r2 = client.post("/api/v1/formulas/explain", json={"query": "K2Cr2O7"})
        assert r2.status_code == 200
        d2 = r2.json()
        assert d2["cached"] is True
    finally:
        app.dependency_overrides.clear()


def test_explain_rejects_non_chemistry_gibberish():
    client = _make_test_client()
    try:
        r = client.post("/api/v1/formulas/explain", json={"query": "pizza delivery order"})
        assert r.status_code == 400
    finally:
        app.dependency_overrides.clear()
