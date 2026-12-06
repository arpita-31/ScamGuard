import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import ScanRecord
from app.schemas import AnalysisReport, HistoryItemSummary, HistoryListResponse

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("", response_model=HistoryListResponse)
def list_history(
    search: Optional[str] = Query(default=None, max_length=100),
    risk_level: Optional[str] = Query(default=None, max_length=32),
    scan_type: Optional[str] = Query(default=None, max_length=20),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(ScanRecord)

    if risk_level and risk_level != "all":
        query = query.filter(ScanRecord.risk_level == risk_level)
    if scan_type and scan_type != "all":
        query = query.filter(ScanRecord.scan_type == scan_type)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            (ScanRecord.redacted_preview.ilike(term))
            | (ScanRecord.scam_category.ilike(term))
            | (ScanRecord.verdict.ilike(term))
        )

    total = query.count()
    rows = query.order_by(desc(ScanRecord.created_at)).limit(limit).all()

    items = [
        HistoryItemSummary(
            id=r.id,
            created_at=r.created_at,
            scan_type=r.scan_type,  # type: ignore[arg-type]
            content_category=r.content_category,
            redacted_preview=r.redacted_preview,
            risk_score=r.risk_score,
            risk_level=r.risk_level,  # type: ignore[arg-type]
            verdict=r.verdict,  # type: ignore[arg-type]
            confidence_level=r.confidence_level,  # type: ignore[arg-type]
            scam_category=r.scam_category,
            indicator_count=r.indicator_count,
            analysis_source=r.analysis_source,  # type: ignore[arg-type]
        )
        for r in rows
    ]
    return HistoryListResponse(items=items, total=total)


@router.get("/{record_id}", response_model=AnalysisReport)
def get_history_item(record_id: str, db: Session = Depends(get_db)):
    record = db.query(ScanRecord).filter(ScanRecord.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan record not found.",
        )
    data = json.loads(record.report_json)
    data["id"] = record.id
    data["created_at"] = record.created_at
    return AnalysisReport(**data)


@router.delete("/{record_id}")
def delete_history_item(record_id: str, db: Session = Depends(get_db)):
    record = db.query(ScanRecord).filter(ScanRecord.id == record_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan record not found.",
        )
    db.delete(record)
    db.commit()
    return {"deleted": True, "id": record_id}


@router.delete("")
def clear_history(db: Session = Depends(get_db)):
    deleted_count = db.query(ScanRecord).delete()
    db.commit()
    return {"cleared": True, "deleted_count": deleted_count}
