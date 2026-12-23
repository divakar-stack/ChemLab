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


class ChemistryHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class ChemistryAIRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=4000)
    mode: Literal["tutor", "mechanism", "mistake-analyzer", "lab-report", "lab-partner"]
    history: list[ChemistryHistoryMessage] = Field(default_factory=list, max_length=6)


class ChemistryMechanismStep(BaseModel):
    stepNumber: int
    title: str
    electronFlow: str
    intermediateOrState: str
    explanation: str


class ChemistryAIResponse(BaseModel):
    text: str
    mode: Literal["tutor", "mechanism", "mistake-analyzer", "lab-report", "lab-partner"]
    model: str
    detected_language: Literal["english", "tamil", "tanglish"] = "english"
    steps: list[ChemistryMechanismStep] = Field(default_factory=list)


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
