from __future__ import annotations

from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import (
    FormulaBookmark,
    LearningProgress,
    RecentlyViewedItem,
    TopicBookmark,
    User,
)
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/sync", tags=["Synchronization"])


class SyncStatePayload(BaseModel):
    completed_chapters: list[str] = Field(default_factory=list)
    bookmarks: list[str] = Field(default_factory=list)
    recent_chapters: list[str] = Field(default_factory=list)
    recent_formulas: list[str] = Field(default_factory=list)


@router.get("/state")
def get_sync_state(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    completed = db.scalars(
        select(LearningProgress.chapter_id).where(
            LearningProgress.user_id == user.id,
            LearningProgress.completed.is_(True),
        )
    ).all()
    f_bookmarks = db.scalars(
        select(FormulaBookmark.formula_id).where(FormulaBookmark.user_id == user.id)
    ).all()
    t_bookmarks = db.scalars(
        select(TopicBookmark.item_id).where(TopicBookmark.user_id == user.id)
    ).all()
    rec_chapters = db.scalars(
        select(RecentlyViewedItem.item_id)
        .where(RecentlyViewedItem.user_id == user.id, RecentlyViewedItem.domain == "chapter")
        .order_by(RecentlyViewedItem.viewed_at.desc())
        .limit(8)
    ).all()
    rec_formulas = db.scalars(
        select(RecentlyViewedItem.item_id)
        .where(RecentlyViewedItem.user_id == user.id, RecentlyViewedItem.domain == "formula")
        .order_by(RecentlyViewedItem.viewed_at.desc())
        .limit(8)
    ).all()

    merged_bookmarks = list(dict.fromkeys([*f_bookmarks, *t_bookmarks]))
    return {
        "completed_chapters": list(completed),
        "bookmarks": merged_bookmarks,
        "recent_chapters": list(rec_chapters),
        "recent_formulas": list(rec_formulas),
    }


@router.post("/state")
def merge_sync_state(
    payload: SyncStatePayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    # Additive merge so local offline progress is never lost
    existing_chapters = set(
        db.scalars(
            select(LearningProgress.chapter_id).where(LearningProgress.user_id == user.id)
        ).all()
    )
    for ch_id in dict.fromkeys(payload.completed_chapters):
        if ch_id not in existing_chapters:
            db.add(LearningProgress(user_id=user.id, chapter_id=ch_id, completed=True))

    existing_topic_bm = set(
        db.scalars(
            select(TopicBookmark.item_id).where(TopicBookmark.user_id == user.id)
        ).all()
    )
    for item_id in dict.fromkeys(payload.bookmarks):
        if item_id not in existing_topic_bm:
            db.add(TopicBookmark(user_id=user.id, domain="general", item_id=item_id))

    now = datetime.now(timezone.utc)
    for domain, items in (("chapter", payload.recent_chapters), ("formula", payload.recent_formulas)):
        for item_id in dict.fromkeys(items[:8]):
            rec = db.scalar(
                select(RecentlyViewedItem).where(
                    RecentlyViewedItem.user_id == user.id,
                    RecentlyViewedItem.domain == domain,
                    RecentlyViewedItem.item_id == item_id,
                )
            )
            if rec:
                rec.viewed_at = now
            else:
                db.add(RecentlyViewedItem(user_id=user.id, domain=domain, item_id=item_id, viewed_at=now))

    db.commit()
    return get_sync_state(user=user, db=db)
