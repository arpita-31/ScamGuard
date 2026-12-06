from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


ScanType = Literal["text", "url", "image", "email"]
VerdictType = Literal[
    "Likely Safe",
    "Suspicious",
    "High Risk",
    "Insufficient Evidence",
]
RiskLevelType = Literal[
    "Low Risk",
    "Moderate Risk",
    "High Risk",
    "Critical Risk",
]
ConfidenceType = Literal["Low", "Moderate", "High"]


class SuspiciousPhrase(BaseModel):
    phrase: str = Field(..., description="Exact or close phrase from submitted content")
    reason: str = Field(..., description="Why this phrase is suspicious")
    dimension: str = Field(..., description="Threat dimension matched")
    severity: Literal["low", "medium", "high"] = "medium"


class ManipulationTactic(BaseModel):
    tactic: str = Field(..., description="Name of the psychological manipulation tactic")
    explanation: str = Field(..., description="Plain-language explanation of how it works")


class DimensionBreakdown(BaseModel):
    dimension: str
    triggered: bool
    weight: int
    evidence: Optional[str] = None


class AnalysisReport(BaseModel):
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    scan_type: ScanType
    content_category: Optional[str] = None
    redacted_preview: str
    extracted_text: Optional[str] = None
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: RiskLevelType
    verdict: VerdictType
    verdict_summary: str
    confidence_level: ConfidenceType
    confidence_reason: str
    indicator_count: int = Field(..., ge=0)
    scam_category: str
    detected_categories: List[str] = Field(default_factory=list)
    suspicious_phrases: List[SuspiciousPhrase] = Field(default_factory=list)
    manipulation_tactics: List[ManipulationTactic] = Field(default_factory=list)
    recommended_actions: List[str] = Field(default_factory=list)
    ai_explanation: str
    dimension_breakdown: List[DimensionBreakdown] = Field(default_factory=list)
    analysis_source: Literal["ai_hybrid", "rule_based"]
    verification_notice: str


class TextAnalyzeRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=12000)
    content_category: Optional[str] = Field(default="auto", max_length=64)

    @field_validator("content")
    @classmethod
    def strip_and_validate(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Please enter a message or text to analyze.")
        return cleaned


class UrlAnalyzeRequest(BaseModel):
    url: str = Field(..., min_length=3, max_length=2048)
    context: Optional[str] = Field(default="", max_length=1000)
    content_category: Optional[str] = Field(default="url", max_length=64)

    @field_validator("url")
    @classmethod
    def validate_url_not_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Please provide a URL to inspect.")
        return cleaned


class EmailAnalyzeRequest(BaseModel):
    sender: Optional[str] = Field(default="", max_length=320)
    subject: Optional[str] = Field(default="", max_length=500)
    body: str = Field(..., min_length=1, max_length=15000)
    mentioned_attachments: Optional[str] = Field(default="", max_length=500)
    content_category: Optional[str] = Field(default="email", max_length=64)

    @field_validator("body")
    @classmethod
    def validate_body_not_empty(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Please paste the email body content to analyze.")
        return cleaned


class HistoryItemSummary(BaseModel):
    id: str
    created_at: datetime
    scan_type: ScanType
    content_category: Optional[str] = None
    redacted_preview: str
    risk_score: int
    risk_level: RiskLevelType
    verdict: VerdictType
    confidence_level: ConfidenceType
    scam_category: str
    indicator_count: int
    analysis_source: Literal["ai_hybrid", "rule_based"]


class HistoryListResponse(BaseModel):
    items: List[HistoryItemSummary]
    total: int


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    history: List[ChatMessage] = Field(default_factory=list, max_length=20)

    @field_validator("message")
    @classmethod
    def validate_message(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Please enter a question for ScamGuard Assistant.")
        return cleaned


class AssistantChatResponse(BaseModel):
    reply: str
    follow_up_questions: List[str] = Field(default_factory=list)
    immediate_steps: List[str] = Field(default_factory=list)
    source: Literal["ai", "rule_based"]


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    ai_provider_configured: bool
    ocr_available: bool
    database_connected: bool
