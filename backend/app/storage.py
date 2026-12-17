import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

from app.schemas import (
    ConversationDetail,
    ConversationSummary,
    FeedbackRequest,
    StoredMessage,
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class ConversationRepository:
    """Thread-safe JSON-backed store structured for future PostgreSQL migration."""

    def __init__(self, data_dir: Path | None = None) -> None:
        base = data_dir or (Path(__file__).resolve().parent.parent / "data")
        base.mkdir(parents=True, exist_ok=True)
        self._conv_file = base / "conversations.json"
        self._feedback_file = base / "feedback.json"
        self._lock = threading.Lock()
        if not self._conv_file.exists():
            self._write_json(self._conv_file, {})
        if not self._feedback_file.exists():
            self._write_json(self._feedback_file, [])

    def _read_json(self, path: Path, default: object) -> object:
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return default

    def _write_json(self, path: Path, payload: object) -> None:
        path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    def list_conversations(self, user_id: str | None = None) -> list[ConversationSummary]:
        with self._lock:
            raw = self._read_json(self._conv_file, {})
            assert isinstance(raw, dict)
            items = [
                ConversationSummary(
                    id=cid,
                    title=c.get("title", "Chemistry Session"),
                    preview=c.get("preview", ""),
                    updated_at=c.get("updated_at", ""),
                    message_count=len(c.get("messages", [])),
                )
                for cid, c in raw.items()
                if c.get("user_id") == user_id
            ]
            items.sort(key=lambda x: x.updated_at, reverse=True)
            return items

    def get_conversation(self, cid: str, user_id: str | None = None) -> ConversationDetail | None:
        with self._lock:
            raw = self._read_json(self._conv_file, {})
            assert isinstance(raw, dict)
            c = raw.get(cid)
            if not c or c.get("user_id") != user_id:
                return None
            return ConversationDetail(
                id=cid,
                title=c.get("title", "Chemistry Session"),
                updated_at=c.get("updated_at", ""),
                messages=[StoredMessage(**m) for m in c.get("messages", [])],
            )

    def create_or_append(
        self,
        cid: str | None,
        title_hint: str,
        user_msg: StoredMessage,
        assistant_msg: StoredMessage,
        user_id: str | None = None,
    ) -> ConversationDetail:
        with self._lock:
            raw = self._read_json(self._conv_file, {})
            assert isinstance(raw, dict)
            conv_id = cid or f"conv-{uuid.uuid4().hex[:10]}"
            existing = raw.get(conv_id)
            now = _now_iso()
            if existing and existing.get("user_id") == user_id:
                messages = existing.get("messages", [])
                messages.append(user_msg.model_dump())
                messages.append(assistant_msg.model_dump())
                existing["messages"] = messages
                existing["preview"] = user_msg.content[:80]
                existing["updated_at"] = now
            else:
                if existing and existing.get("user_id") != user_id:
                    conv_id = f"conv-{uuid.uuid4().hex[:10]}"
                raw[conv_id] = {
                    "user_id": user_id,
                    "title": title_hint[:60],
                    "preview": user_msg.content[:80],
                    "updated_at": now,
                    "messages": [user_msg.model_dump(), assistant_msg.model_dump()],
                }
            self._write_json(self._conv_file, raw)
            c = raw[conv_id]
            return ConversationDetail(
                id=conv_id,
                title=c["title"],
                updated_at=c["updated_at"],
                messages=[StoredMessage(**m) for m in c["messages"]],
            )

    def rename_conversation(self, cid: str, new_title: str, user_id: str | None = None) -> ConversationDetail | None:
        with self._lock:
            raw = self._read_json(self._conv_file, {})
            assert isinstance(raw, dict)
            c = raw.get(cid)
            if not c or c.get("user_id") != user_id:
                return None
            c["title"] = new_title.strip()
            c["updated_at"] = _now_iso()
            self._write_json(self._conv_file, raw)
            return ConversationDetail(
                id=cid,
                title=c["title"],
                updated_at=c["updated_at"],
                messages=[StoredMessage(**m) for m in c["messages"]],
            )

    def delete_conversation(self, cid: str, user_id: str | None = None) -> bool:
        with self._lock:
            raw = self._read_json(self._conv_file, {})
            assert isinstance(raw, dict)
            c = raw.get(cid)
            if not c or c.get("user_id") != user_id:
                return False
            del raw[cid]
            self._write_json(self._conv_file, raw)
            return True

    def save_feedback(self, fb: FeedbackRequest) -> None:
        with self._lock:
            raw = self._read_json(self._feedback_file, [])
            assert isinstance(raw, list)
            raw.append({**fb.model_dump(), "created_at": _now_iso()})
            self._write_json(self._feedback_file, raw)
