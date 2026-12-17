from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.integrations.pubchem_service import fetch_pubchem_molecule
from app.services.auth_service import get_optional_user
from app.models.entities import User

router = APIRouter(prefix="/api/pubchem", tags=["PubChem"])


@router.get("/search")
async def search_pubchem(
    query: str = Query(..., min_length=1, max_length=200),
    search_type: str = Query(default="auto", pattern="^(auto|name|formula|smiles|cid)$"),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
    _user: User | None = Depends(get_optional_user),
) -> dict[str, object]:
    try:
        return await fetch_pubchem_molecule(query, search_type, db, settings)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    except Exception:
        raise HTTPException(status_code=504, detail="PubChem request timed out or failed.")
