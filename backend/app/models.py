import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer, String, Text
from app.database import Base


class ScanRecord(Base):
    """Persisted scan summary and structured risk report.

    For privacy, we store a redacted/truncated preview rather than full raw
    user submissions, along with the structured analysis report JSON.
    """

    __tablename__ = "scan_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    scan_type = Column(String(20), nullable=False, index=True)  # text | url | image | email
    content_category = Column(String(64), nullable=True)
    redacted_preview = Column(String(240), nullable=False)
    risk_score = Column(Integer, nullable=False, index=True)
    risk_level = Column(String(32), nullable=False, index=True)  # Low Risk | Moderate Risk | High Risk | Critical Risk
    verdict = Column(String(32), nullable=False, index=True)  # Likely Safe | Suspicious | High Risk | Insufficient Evidence
    confidence_level = Column(String(32), nullable=False)
    scam_category = Column(String(64), nullable=False, index=True)
    indicator_count = Column(Integer, nullable=False, default=0)
    analysis_source = Column(String(32), nullable=False)  # ai_hybrid | rule_based
    report_json = Column(Text, nullable=False)
