from __future__ import annotations

import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models.entities import RefreshTokenRecord, User, UserPreference, UserProfile
from app.services.auth_service import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    display_name: str = Field(default="ChemLab Researcher", min_length=1, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(..., min_length=10)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    display_name: str


class ProfileUpdateRequest(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=100)
    institution: str | None = Field(default=None, max_length=160)
    study_level: str | None = Field(default=None, max_length=40)


class PreferenceUpdateRequest(BaseModel):
    theme_mode: str | None = Field(default=None, pattern="^(dark|light|system)$")
    haptics_enabled: bool | None = None
    preferred_language: str | None = Field(default=None, pattern="^(auto|english|tamil|tanglish)$")


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    email_norm = payload.email.lower().strip()
    existing = db.scalar(select(User).where(User.email == email_norm))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    uid = str(uuid.uuid4())
    user = User(
        id=uid,
        email=email_norm,
        password_hash=hash_password(payload.password),
        is_active=True,
    )
    profile = UserProfile(user_id=uid, display_name=payload.display_name.strip())
    prefs = UserPreference(user_id=uid)
    db.add_all([user, profile, prefs])
    db.commit()

    access = create_access_token(uid, settings)
    refresh = create_refresh_token(uid, settings, db)
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        user_id=uid,
        email=email_norm,
        display_name=profile.display_name,
    )


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    email_norm = payload.email.lower().strip()
    user = db.scalar(select(User).where(User.email == email_norm))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    display_name = user.profile.display_name if user.profile else "ChemLab Researcher"
    access = create_access_token(user.id, settings)
    refresh = create_refresh_token(user.id, settings, db)
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        user_id=user.id,
        email=user.email,
        display_name=display_name,
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_tokens(
    payload: RefreshRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    decoded = decode_token(payload.refresh_token, settings)
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token.")
    jti = str(decoded.get("jti", ""))
    user_id = str(decoded.get("sub", ""))
    rec = db.scalar(select(RefreshTokenRecord).where(RefreshTokenRecord.token_jti == jti))
    if not rec or rec.revoked or rec.user_id != user_id:
        raise HTTPException(status_code=401, detail="Refresh token has been revoked.")

    now = datetime.now(timezone.utc)
    exp_at = (
        rec.expires_at
        if rec.expires_at.tzinfo is not None
        else rec.expires_at.replace(tzinfo=timezone.utc)
    )
    if exp_at <= now:
        raise HTTPException(status_code=401, detail="Refresh token has expired.")

    rotated = db.execute(
        update(RefreshTokenRecord)
        .where(
            RefreshTokenRecord.token_jti == jti,
            RefreshTokenRecord.revoked.is_(False),
        )
        .values(revoked=True)
    )
    if rotated.rowcount != 1:
        db.rollback()
        raise HTTPException(status_code=401, detail="Refresh token has already been used.")
    db.commit()

    user = db.get(User, user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found.")
    display_name = user.profile.display_name if user.profile else "ChemLab Researcher"
    return TokenResponse(
        access_token=create_access_token(user.id, settings),
        refresh_token=create_refresh_token(user.id, settings, db),
        user_id=user.id,
        email=user.email,
        display_name=display_name,
    )


@router.post("/logout")
def logout(
    payload: RefreshRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, str]:
    try:
        decoded = decode_token(payload.refresh_token, settings)
        jti = str(decoded.get("jti", ""))
        rec = db.scalar(select(RefreshTokenRecord).where(RefreshTokenRecord.token_jti == jti))
        if rec:
            rec.revoked = True
            db.commit()
    except HTTPException:
        pass
    return {"status": "logged_out"}


@router.get("/me")
def get_me(user: User = Depends(get_current_user)) -> dict[str, object]:
    return {
        "user_id": user.id,
        "email": user.email,
        "profile": {
            "display_name": user.profile.display_name if user.profile else "ChemLab Researcher",
            "institution": user.profile.institution if user.profile else None,
            "study_level": user.profile.study_level if user.profile else "Undergraduate",
        },
        "preferences": {
            "theme_mode": user.preferences.theme_mode if user.preferences else "dark",
            "haptics_enabled": user.preferences.haptics_enabled if user.preferences else True,
            "preferred_language": user.preferences.preferred_language if user.preferences else "auto",
        },
    }


@router.patch("/profile")
def update_profile(
    payload: ProfileUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    if not user.profile:
        user.profile = UserProfile(user_id=user.id)
    if payload.display_name is not None:
        user.profile.display_name = payload.display_name.strip()
    if payload.institution is not None:
        user.profile.institution = payload.institution.strip() or None
    if payload.study_level is not None:
        user.profile.study_level = payload.study_level.strip()
    db.commit()
    return {
        "display_name": user.profile.display_name,
        "institution": user.profile.institution,
        "study_level": user.profile.study_level,
    }


@router.patch("/preferences")
def update_preferences(
    payload: PreferenceUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    if not user.preferences:
        user.preferences = UserPreference(user_id=user.id)
    if payload.theme_mode is not None:
        user.preferences.theme_mode = payload.theme_mode
    if payload.haptics_enabled is not None:
        user.preferences.haptics_enabled = payload.haptics_enabled
    if payload.preferred_language is not None:
        user.preferences.preferred_language = payload.preferred_language
    db.commit()
    return {
        "theme_mode": user.preferences.theme_mode,
        "haptics_enabled": user.preferences.haptics_enabled,
        "preferred_language": user.preferences.preferred_language,
    }
