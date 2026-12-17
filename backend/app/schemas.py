from typing import Literal
from pydantic import BaseModel, Field

LanguageOption = Literal["auto", "english", "tamil", "tanglish"]


class SourceReference(BaseModel):
    title: str
    url: str
    published_at: str | None = None
    source_type: Literal["web_grounding", "curated_database"] = "web_grounding"


class ToolExecutionResult(BaseModel):
    tool_name: str
    summary: str
    data: dict[str, object] = Field(default_factory=dict)


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    message: str = Field(..., min_length=1, max_length=4000)
    language: LanguageOption = "auto"
    enable_grounding: bool = True
    paper_mode: bool = False


class StoredMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    equations: list[str] = Field(default_factory=list)
    tool_results: list[ToolExecutionResult] = Field(default_factory=list)
    sources: list[SourceReference] = Field(default_factory=list)
    model_used: str | None = None
    detected_language: str | None = None
    uncertainty_note: str | None = None
    timestamp: str


class ChatResponse(BaseModel):
    conversation_id: str
    message: StoredMessage
    latency_ms: int


class ConversationSummary(BaseModel):
    id: str
    title: str
    preview: str
    updated_at: str
    message_count: int


class ConversationDetail(BaseModel):
    id: str
    title: str
    updated_at: str
    messages: list[StoredMessage]


class RenameConversationRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)


class FeedbackRequest(BaseModel):
    conversation_id: str
    message_id: str
    rating: Literal["up", "down"]
    comment: str | None = Field(default=None, max_length=500)


class FeedbackResponse(BaseModel):
    status: str
    message: str
