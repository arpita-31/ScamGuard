from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from app.config import get_settings
from app.database import get_db
from app.models import ScanRecord
from app.schemas import (
    AnalysisReport,
    EmailAnalyzeRequest,
    TextAnalyzeRequest,
    UrlAnalyzeRequest,
)
from app.services.llm_engine import analyze_content
from app.services.ocr_service import extract_text_from_image_bytes
from app.services.url_analyzer import inspect_url_structure

router = APIRouter(prefix="/api/analyze", tags=["Analyze"])

ALLOWED_IMAGE_TYPES = {"image/png", "image/jpeg", "image/jpg"}


def _persist_report(db: Session, report: AnalysisReport) -> AnalysisReport:
    record = ScanRecord(
        scan_type=report.scan_type,
        content_category=report.content_category,
        redacted_preview=report.redacted_preview,
        risk_score=report.risk_score,
        risk_level=report.risk_level,
        verdict=report.verdict,
        confidence_level=report.confidence_level,
        scam_category=report.scam_category,
        indicator_count=report.indicator_count,
        analysis_source=report.analysis_source,
        report_json=report.model_dump_json(),
        created_at=datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return report.model_copy(update={"id": record.id, "created_at": record.created_at})


@router.post("/text", response_model=AnalysisReport)
async def analyze_text(payload: TextAnalyzeRequest, db: Session = Depends(get_db)):
    report = await analyze_content(
        text=payload.content,
        scan_type="text",
        content_category=payload.content_category,
    )
    return _persist_report(db, report)


@router.post("/url", response_model=AnalysisReport)
async def analyze_url(payload: UrlAnalyzeRequest, db: Session = Depends(get_db)):
    inspection = inspect_url_structure(payload.url)
    if not inspection.is_valid:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=inspection.error_message or "Invalid URL provided.",
        )

    combined = inspection.normalized_url
    if payload.context and payload.context.strip():
        combined = f"{inspection.normalized_url}\nContext: {payload.context.strip()}"

    report = await analyze_content(
        text=combined,
        scan_type="url",
        content_category=payload.content_category or "url",
        explicit_url=inspection.normalized_url,
    )
    return _persist_report(db, report)


@router.post("/image", response_model=AnalysisReport)
async def analyze_image(
    file: UploadFile = File(...),
    content_category: str = Form(default="screenshot"),
    db: Session = Depends(get_db),
):
    settings = get_settings()

    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Please upload a PNG, JPG, or JPEG screenshot.",
        )

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )

    if len(raw_bytes) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the maximum allowed size of {settings.max_upload_size_mb} MB.",
        )

    try:
        extracted_text, ocr_used = extract_text_from_image_bytes(raw_bytes)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    if not extracted_text.strip():
        notice = (
            "OCR could not detect readable text in this screenshot. Try cropping closer to the message or pasting the text directly."
            if ocr_used
            else "OCR engine is unavailable on this server. Please paste the message text into the Text Scanner."
        )
        empty_report = AnalysisReport(
            scan_type="image",
            content_category=content_category,
            redacted_preview=f"[Screenshot: {file.filename or 'uploaded-image'} — no readable text extracted]",
            extracted_text="",
            risk_score=0,
            risk_level="Low Risk",
            verdict="Insufficient Evidence",
            verdict_summary="INSUFFICIENT EVIDENCE — No readable text could be extracted from the uploaded screenshot.",
            confidence_level="Low",
            confidence_reason="No text was extracted for threat inspection.",
            indicator_count=0,
            scam_category="No Scam Category Detected",
            detected_categories=[],
            suspicious_phrases=[],
            manipulation_tactics=[],
            recommended_actions=[
                "Crop the screenshot tightly around the message text and try again.",
                "Or copy and paste the suspicious text directly into the Text Scanner.",
            ],
            ai_explanation=notice,
            dimension_breakdown=[],
            analysis_source="rule_based",
            verification_notice=notice,
        )
        return _persist_report(db, empty_report)

    report = await analyze_content(
        text=extracted_text,
        scan_type="image",
        content_category=content_category,
        extracted_text=extracted_text,
    )
    return _persist_report(db, report)


@router.post("/email", response_model=AnalysisReport)
async def analyze_email(payload: EmailAnalyzeRequest, db: Session = Depends(get_db)):
    parts = []
    if payload.sender and payload.sender.strip():
        parts.append(f"From: {payload.sender.strip()}")
    if payload.subject and payload.subject.strip():
        parts.append(f"Subject: {payload.subject.strip()}")
    if payload.mentioned_attachments and payload.mentioned_attachments.strip():
        parts.append(f"Mentioned Attachments (metadata only): {payload.mentioned_attachments.strip()}")
    parts.append(f"Body:\n{payload.body}")

    combined = "\n".join(parts)
    report = await analyze_content(
        text=combined,
        scan_type="email",
        content_category=payload.content_category or "email",
    )

    # Check suspicious attachment extensions if mentioned
    att = (payload.mentioned_attachments or "").lower()
    risky_exts = (".exe", ".apk", ".scr", ".bat", ".vbs", ".js", ".zip", ".html", ".htm")
    if any(ext in att for ext in risky_exts):
        extra_note = (
            " Note: ScamGuard AI inspects email text and attachment names only—it does not open or sandbox actual attachment files."
        )
        report = report.model_copy(
            update={
                "verification_notice": report.verification_notice + extra_note,
            }
        )

    return _persist_report(db, report)
