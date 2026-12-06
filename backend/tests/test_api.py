import asyncio
import io
import os
import sys
from pathlib import Path
import httpx
from PIL import Image, ImageDraw
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
os.environ["DATABASE_URL"] = "sqlite:///./test_scamguard_run.db"
os.environ["GEMINI_API_KEY"] = ""

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


def _request(method: str, url: str, **kwargs):
    async def _do():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            return await client.request(method, url, **kwargs)

    return asyncio.run(_do())


def test_health_endpoint():
    res = _request("GET", "/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["database_connected"] is True
    assert data["ai_provider_configured"] is False


def test_analyze_text_scam_and_benign_and_short():
    scam_res = _request(
        "POST",
        "/api/analyze/text",
        json={
            "content": "URGENT: Your SBI account will be blocked today! Complete KYC immediately at http://sbi-kyc-verify.xyz or share your OTP.",
            "content_category": "sms",
        },
    )
    assert scam_res.status_code == 200
    scam_data = scam_res.json()
    assert scam_data["risk_score"] >= 50
    assert scam_data["verdict"] == "High Risk"
    assert scam_data["indicator_count"] >= 3
    assert len(scam_data["suspicious_phrases"]) >= 3
    assert len(scam_data["manipulation_tactics"]) >= 1
    assert scam_data["analysis_source"] == "rule_based"

    safe_res = _request(
        "POST",
        "/api/analyze/text",
        json={
            "content": "Hey, are we still meeting at the college library at 4 PM to review our project slides?",
            "content_category": "whatsapp",
        },
    )
    assert safe_res.status_code == 200
    safe_data = safe_res.json()
    assert safe_data["risk_score"] <= 24
    assert safe_data["verdict"] == "Likely Safe"

    short_res = _request(
        "POST",
        "/api/analyze/text",
        json={"content": "Hello there"},
    )
    assert short_res.status_code == 200
    assert short_res.json()["verdict"] == "Insufficient Evidence"


def test_analyze_url_valid_phishing_and_invalid():
    phish = _request(
        "POST",
        "/api/analyze/url",
        json={"url": "http://hdfc-kyc-update.xyz/login-verify"},
    )
    assert phish.status_code == 200
    pdata = phish.json()
    assert pdata["risk_score"] >= 45
    assert pdata["verdict"] in ("Suspicious", "High Risk")

    safe = _request(
        "POST",
        "/api/analyze/url",
        json={"url": "https://www.wikipedia.org"},
    )
    assert safe.status_code == 200
    assert safe.json()["verdict"] == "Likely Safe"

    bad = _request(
        "POST",
        "/api/analyze/url",
        json={"url": "not a valid url"},
    )
    assert bad.status_code == 422


def test_analyze_email_and_history_crud():
    email_res = _request(
        "POST",
        "/api/analyze/email",
        json={
            "sender": "support@fedex-customs-clearance.top",
            "subject": "URGENT: Parcel held at customs",
            "body": "Dear customer, pay ₹2,500 customs fee immediately to release your parcel or legal action will be taken.",
            "mentioned_attachments": "invoice.apk",
        },
    )
    assert email_res.status_code == 200
    record_id = email_res.json()["id"]
    assert record_id

    hist = _request("GET", "/api/history")
    assert hist.status_code == 200
    assert hist.json()["total"] == 1

    detail = _request("GET", f"/api/history/{record_id}")
    assert detail.status_code == 200
    assert detail.json()["id"] == record_id

    del_one = _request("DELETE", f"/api/history/{record_id}")
    assert del_one.status_code == 200
    assert _request("GET", "/api/history").json()["total"] == 0

    _request(
        "POST",
        "/api/analyze/text",
        json={"content": "Congratulations! You won a ₹50,000 reward. Claim now!"},
    )
    assert _request("GET", "/api/history").json()["total"] == 1
    clear = _request("DELETE", "/api/history")
    assert clear.status_code == 200
    assert _request("GET", "/api/history").json()["total"] == 0


def test_analyze_image_upload():
    img = Image.new("RGB", (600, 160), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    draw.text((20, 40), "URGENT: Share your OTP now or account blocked", fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)

    res = _request(
        "POST",
        "/api/analyze/image",
        files={"file": ("scam_screenshot.png", buf, "image/png")},
    )
    assert res.status_code == 200
    assert res.json()["scan_type"] == "image"

    bad_res = _request(
        "POST",
        "/api/analyze/image",
        files={"file": ("doc.txt", io.BytesIO(b"hello"), "text/plain")},
    )
    assert bad_res.status_code == 400


def test_assistant_chat():
    res = _request(
        "POST",
        "/api/assistant/chat",
        json={"message": "I transferred money to a scammer via UPI. What should I do?"},
    )
    assert res.status_code == 200
    data = res.json()
    assert "1930" in data["reply"] or any("1930" in s for s in data["immediate_steps"])
    assert len(data["immediate_steps"]) >= 2
