from __future__ import annotations

import logging
import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import Base, check_db_health, engine, get_db
from app.gemini_service import ChemistryAIError, generate_chemistry_response, generate_tutor_response
from app.models.entities import User
from app.routers import auth, formulas, pubchem, research, sync
from app.services.auth_service import get_optional_user
from app.schemas import (
    ChatRequest,
    ChatResponse,
    ChemistryAIRequest,
    ChemistryAIResponse,
    ConversationDetail,
    ConversationSummary,
    FeedbackRequest,
    FeedbackResponse,
    RenameConversationRequest,
    StoredMessage,
)
from app.storage import ConversationRepository

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("chemlab.api")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        Base.metadata.create_all(bind=engine)
    except Exception:
        logger.warning("Database table initialization skipped or deferred.")
    yield


app = FastAPI(
    title="ChemLab Backend API",
    version="2.0.0",
    description="Phase 5 FastAPI backend with PostgreSQL/SQLAlchemy, JWT Auth, Gemini AI Tutor + Search Grounding, PubChem PUG REST, Research & News, and Progress Sync.",
    lifespan=lifespan,
)

settings = get_settings()
origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()] or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled server error: %s", type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again."},
    )


app.include_router(auth.router)
app.include_router(formulas.router)
app.include_router(pubchem.router)
app.include_router(research.router)
app.include_router(sync.router)

_repo = ConversationRepository()


def get_repo() -> ConversationRepository:
    return _repo


@app.get("/api/v1/health")
def lightweight_health() -> dict[str, str]:
    return {"status": "ok", "service": "chemlab-api"}


@app.get("/health")
def health(
    db: Session = Depends(get_db),
    cfg: Settings = Depends(get_settings),
) -> dict[str, object]:
    db_ok = check_db_health(db)
    return {
        "status": "ok" if db_ok else "degraded",
        "database_connected": db_ok,
        "gemini_configured": bool(cfg.gemini_api_key.strip()),
        "model": cfg.gemini_model,
    }


@app.post("/api/ai/chemistry", response_model=ChemistryAIResponse)
async def ai_chemistry(
    payload: ChemistryAIRequest,
    cfg: Settings = Depends(get_settings),
) -> ChemistryAIResponse:
    try:
        result = await generate_chemistry_response(
            prompt=payload.prompt.strip(),
            mode=payload.mode,
            settings=cfg,
            history=payload.history,
        )
        return ChemistryAIResponse.model_validate(result)
    except ChemistryAIError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={"code": exc.code, "message": exc.message},
        ) from exc


@app.post("/api/ai/chat", response_model=ChatResponse)
async def ai_chat(
    payload: ChatRequest,
    repo: ConversationRepository = Depends(get_repo),
    cfg: Settings = Depends(get_settings),
    user: User | None = Depends(get_optional_user),
) -> ChatResponse:
    started = time.perf_counter()
    cleaned = payload.message.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    uid = user.id if user else None
    existing = repo.get_conversation(payload.conversation_id, user_id=uid) if payload.conversation_id else None
    history = existing.messages if existing else []

    gen = await generate_tutor_response(
        message=cleaned,
        history=history,
        language_pref=payload.language,
        enable_grounding=payload.enable_grounding,
        paper_mode=payload.paper_mode,
        settings=cfg,
    )

    now = datetime.now(timezone.utc).isoformat()
    user_msg = StoredMessage(
        id=f"u-{uuid.uuid4().hex[:10]}",
        role="user",
        content=cleaned,
        timestamp=now,
    )
    assistant_msg = StoredMessage(
        id=f"a-{uuid.uuid4().hex[:10]}",
        role="assistant",
        content=gen.reply,
        equations=gen.equations,
        tool_results=gen.tool_results,
        sources=gen.sources,
        model_used=gen.model_used,
        detected_language=gen.detected_language,
        uncertainty_note=gen.uncertainty_note,
        timestamp=now,
    )

    conv = repo.create_or_append(
        cid=existing.id if existing else None,
        title_hint=cleaned,
        user_msg=user_msg,
        assistant_msg=assistant_msg,
        user_id=uid,
    )
    elapsed_ms = int((time.perf_counter() - started) * 1000)
    return ChatResponse(conversation_id=conv.id, message=assistant_msg, latency_ms=elapsed_ms)


@app.get("/api/ai/conversations", response_model=list[ConversationSummary])
def list_conversations(
    repo: ConversationRepository = Depends(get_repo),
    user: User | None = Depends(get_optional_user),
) -> list[ConversationSummary]:
    return repo.list_conversations(user_id=user.id if user else None)


@app.get("/api/ai/conversations/{conversation_id}", response_model=ConversationDetail)
def get_conversation(
    conversation_id: str,
    repo: ConversationRepository = Depends(get_repo),
    user: User | None = Depends(get_optional_user),
) -> ConversationDetail:
    conv = repo.get_conversation(conversation_id, user_id=user.id if user else None)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return conv


@app.patch("/api/ai/conversations/{conversation_id}", response_model=ConversationDetail)
def rename_conversation(
    conversation_id: str,
    payload: RenameConversationRequest,
    repo: ConversationRepository = Depends(get_repo),
    user: User | None = Depends(get_optional_user),
) -> ConversationDetail:
    conv = repo.rename_conversation(conversation_id, payload.title, user_id=user.id if user else None)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return conv


@app.delete("/api/ai/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: str,
    repo: ConversationRepository = Depends(get_repo),
    user: User | None = Depends(get_optional_user),
) -> dict[str, str]:
    deleted = repo.delete_conversation(conversation_id, user_id=user.id if user else None)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return {"status": "deleted", "conversation_id": conversation_id}


@app.post("/api/ai/feedback", response_model=FeedbackResponse)
def submit_feedback(
    payload: FeedbackRequest,
    repo: ConversationRepository = Depends(get_repo),
) -> FeedbackResponse:
    repo.save_feedback(payload)
    return FeedbackResponse(status="ok", message="Feedback recorded.")
