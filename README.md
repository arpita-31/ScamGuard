# ScamGuard AI

> **"Don't Trust. Verify. Stay Protected."**

**Competition:** PromptWars × Sphoorthy Engineering College, powered by Hack2Skill  
**Problem Statement:** AI Scam Shield — Detect, Explain & Prevent Digital Scams

ScamGuard AI is an explainable AI-powered cybersecurity web application that detects digital scams, calculates a weighted 0–100 risk score, highlights suspicious phrases, explains psychological manipulation tactics, and provides actionable safety recommendations.

<img width="1522" height="689" alt="image" src="https://github.com/user-attachments/assets/b59a1b10-d1e3-4347-8eec-21076758b369" />


---

## Key Features

- **Universal Scam Scanner**:
  - **Text Scanner**: Analyze SMS, WhatsApp/Telegram messages, job offers, and advertisements.
  - **URL Scanner**: Static structural URL inspection (shorteners, raw IP hostnames, suspicious TLDs, typosquatting, brand impersonation, `.apk` lures) without ever opening or fetching the target URL.
  - **Screenshot Scanner**: Upload PNG/JPG/JPEG screenshots with local OCR text extraction (`RapidOCR`) and threat analysis.
  - **Email Scanner**: Inspect sender, subject, body, and mentioned attachment names (never opens attachments).
- **Explainable Risk Score & Report**:
  - Weighted 0–100 risk score (`Low Risk`, `Moderate Risk`, `High Risk`, `Critical Risk`), evidence-based confidence level, highlighted suspicious phrases, manipulation tactics, and plain-language explanation.
- **Hybrid AI + Deterministic Fallback Engine**:
  - Uses the Gemini API when `GEMINI_API_KEY` is configured, and seamlessly falls back to a deterministic rule-based engine covering 10 threat dimensions and India-specific scam patterns (fake bank KYC, UPI collect-request traps, digital arrest impersonation, courier fees, fake job fees, and investment scams).
- **ScamGuard Assistant**: Conversational safety advisor with India-focused guidance (including Helpline **1930** and `cybercrime.gov.in`).
- **Scan History**: SQLite persistence storing redacted previews and structured reports, with search, filters, detail view, and deletion controls.
- **Awareness Center & Quiz**: 8 interactive cyber-safety guides and a "Test Your Scam Detection Skills" mini quiz.
- **Demonstration Mode**: 5 realistic fictional scam scenarios on the landing page that run through the live backend analysis pipeline.

---

## Project Structure

```text
ScamGuard/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── routers/
│   │   │   ├── analyze.py
│   │   │   ├── assistant.py
│   │   │   ├── health.py
│   │   │   └── history.py
│   │   └── services/
│   │       ├── assistant_service.py
│   │       ├── llm_engine.py
│   │       ├── ocr_service.py
│   │       ├── redactor.py
│   │       ├── rule_engine.py
│   │       └── url_analyzer.py
│   ├── tests/
│   │   └── test_api.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## Setup & Running Locally

### 1. Backend (FastAPI + Python 3.11+)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Optional: edit .env and set GEMINI_API_KEY=your_key_here
# If omitted, ScamGuard AI automatically uses its rule-based detection engine.

uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + TypeScript + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. The Vite dev server proxies `/api/*` requests to `http://127.0.0.1:8000`.

### 3. Running Backend Tests

```bash
backend\.venv\Scripts\pytest.exe backend\tests\test_api.py -v
```

---

## API Endpoints

- `POST /api/analyze/text`
- `POST /api/analyze/url`
- `POST /api/analyze/image`
- `POST /api/analyze/email`
- `GET /api/history`
- `GET /api/history/{id}`
- `DELETE /api/history/{id}`
- `DELETE /api/history`
- `POST /api/assistant/chat`
- `GET /api/health`
