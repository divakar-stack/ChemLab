from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.integrations.research_service import fetch_chemistry_news, search_research_papers
from app.models.entities import ResearchBookmark, User
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/research", tags=["Research & News"])


class SavePaperRequest(BaseModel):
    paper_key: str = Field(..., min_length=1, max_length=200)
    title: str = Field(..., min_length=1, max_length=400)
    authors: str | None = Field(default=None, max_length=400)
    journal: str | None = Field(default=None, max_length=200)
    published_date: str | None = Field(default=None, max_length=40)
    doi: str | None = Field(default=None, max_length=150)
    url: str | None = Field(default=None, max_length=500)


@router.get("/papers")
async def search_papers(
    query: str = Query(..., min_length=1, max_length=200),
    limit: int = Query(default=6, ge=1, le=15),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    try:
        return await search_research_papers(query, limit, settings)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception:
        raise HTTPException(status_code=502, detail="Unable to query external research databases.")


@router.get("/news")
async def get_news(
    limit: int = Query(default=8, ge=1, le=20),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    return await fetch_chemistry_news(limit, db, settings)


@router.get("/bookmarks")
def list_research_bookmarks(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict[str, object]]:
    rows = db.scalars(
        select(ResearchBookmark)
        .where(ResearchBookmark.user_id == user.id)
        .order_by(ResearchBookmark.created_at.desc())
    ).all()
    return [
        {
            "paper_key": r.paper_key,
            "title": r.title,
            "authors": r.authors,
            "journal": r.journal,
            "published_date": r.published_date,
            "doi": r.doi,
            "url": r.url,
        }
        for r in rows
    ]


@router.post("/bookmarks", status_code=status.HTTP_201_CREATED)
def save_research_bookmark(
    payload: SavePaperRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    existing = db.scalar(
        select(ResearchBookmark).where(
            ResearchBookmark.user_id == user.id,
            ResearchBookmark.paper_key == payload.paper_key,
        )
    )
    if existing:
        return {"status": "already_saved", "paper_key": payload.paper_key}

    db.add(
        ResearchBookmark(
            user_id=user.id,
            paper_key=payload.paper_key,
            title=payload.title,
            authors=payload.authors,
            journal=payload.journal,
            published_date=payload.published_date,
            doi=payload.doi,
            url=payload.url,
        )
    )
    db.commit()
    return {"status": "saved", "paper_key": payload.paper_key}


@router.delete("/bookmarks/{paper_key}")
def delete_research_bookmark(
    paper_key: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    existing = db.scalar(
        select(ResearchBookmark).where(
            ResearchBookmark.user_id == user.id,
            ResearchBookmark.paper_key == paper_key,
        )
    )
    if not existing:
        raise HTTPException(status_code=404, detail="Saved paper not found.")
    db.delete(existing)
    db.commit()
    return {"status": "deleted", "paper_key": paper_key}
