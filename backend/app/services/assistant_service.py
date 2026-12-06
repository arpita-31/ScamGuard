import json
import logging
from typing import List
import httpx
from app.config import get_settings
from app.schemas import AssistantChatResponse, ChatMessage

logger = logging.getLogger(__name__)

ASSISTANT_SYSTEM_PROMPT = """You are ScamGuard Assistant, a calm, practical, and trustworthy cybersecurity advisor.
Rules:
1. Give clear, concise, step-by-step safety guidance in simple language.
2. NEVER ask the user to share OTPs, passwords, UPI PINs, CVV, Aadhaar, or full card numbers.
3. NEVER claim that ScamGuard AI can recover lost money, reverse transactions, or guarantee protection.
4. For Indian financial fraud or money loss, advise contacting the bank immediately to freeze/block the account or card, calling the National Cyber Crime Helpline 1930, and filing a report at https://cybercrime.gov.in.
5. Ask 1-2 helpful follow-up questions when context is missing.

Return ONLY valid JSON:
{
  "reply": "<clear conversational response>",
  "immediate_steps": ["<step 1>", "<step 2>"],
  "follow_up_questions": ["<question 1>"]
}"""


def _rule_based_assistant(message: str) -> AssistantChatResponse:
    q = message.lower()

    if any(k in q for k in ("clicked", "opened link", "tapped link", "suspicious link")):
        return AssistantChatResponse(
            reply=(
                "Don't panic—clicking a link alone rarely compromises a device unless you entered details or installed a file. "
                "Take the immediate steps below to secure your accounts."
            ),
            immediate_steps=[
                "Close the webpage immediately and do not enter any username, password, OTP, or card details.",
                "If a file or .apk started downloading, delete it without opening or installing it.",
                "If you entered any password, change it immediately from the official app or website and enable 2FA.",
                "Monitor your bank/UPI statements for any unauthorized activity.",
            ],
            follow_up_questions=[
                "Did you enter any password, OTP, or banking details on that page?",
                "Did the link prompt you to download or install an app?",
            ],
            source="rule_based",
        )

    if any(k in q for k in ("otp", "pin", "mpin", "cvv", "password")):
        return AssistantChatResponse(
            reply=(
                "No—it is NEVER safe to share an OTP, UPI PIN, ATM PIN, CVV, or password with anyone, "
                "even if they claim to be from your bank, RBI, police, or customer support. "
                "Legitimate organizations never ask for OTPs or PINs to 'verify KYC', 'cancel a transaction', or 'send a refund'."
            ),
            immediate_steps=[
                "End the call or chat immediately and do not read out or forward any OTP.",
                "If you already shared an OTP or PIN, call your bank's official helpline right away to block your card/netbanking.",
                "In India, if money was debited, call 1930 immediately and report at cybercrime.gov.in.",
            ],
            follow_up_questions=[
                "Have you already shared the OTP/PIN, or are they still asking for it?",
            ],
            source="rule_based",
        )

    if any(k in q for k in ("transferred money", "sent money", "lost money", "debited", "scammed", "fraud happened")):
        return AssistantChatResponse(
            reply=(
                "Act as quickly as possible—early reporting improves the chances of banks freezing fraudulent funds. "
                "Note that ScamGuard AI cannot reverse transactions or recover funds itself, so you must contact official channels immediately."
            ),
            immediate_steps=[
                "Call your bank's official fraud helpline immediately to freeze your account/card or raise a dispute.",
                "In India, call the National Cyber Crime Helpline 1930 right away.",
                "File a formal complaint at cybercrime.gov.in with transaction IDs, UTR numbers, screenshots, and the scammer's phone/UPI ID.",
                "Save all chat logs, call recordings, and payment receipts as evidence.",
            ],
            follow_up_questions=[
                "How did the payment happen (UPI, bank transfer, or card) and how long ago was it?",
            ],
            source="rule_based",
        )

    if any(k in q for k in ("upi", "collect request", "receive money", "qr code")):
        return AssistantChatResponse(
            reply=(
                "A UPI collect request is a request for YOU to pay money—never a way to receive money. "
                "Scammers often send a collect request or QR code claiming you will receive a refund, prize, or OLX payment once you enter your UPI PIN."
            ),
            immediate_steps=[
                "Never enter your UPI PIN or scan a QR code to receive money.",
                "Decline and report any unexpected UPI collect request inside your UPI app.",
                "Verify the sender's name and amount carefully before approving any UPI prompt.",
            ],
            follow_up_questions=[
                "Did someone ask you to scan a QR code or approve a request to receive a payment?",
            ],
            source="rule_based",
        )

    if any(k in q for k in ("job", "work from home", "part time", "recruitment", "salary")):
        return AssistantChatResponse(
            reply=(
                "Fake job offers often promise high daily pay (like ₹3,000–₹8,000/day) for simple tasks on WhatsApp or Telegram, "
                "then ask for 'registration fees', 'training deposits', or 'task recharge' money."
            ),
            immediate_steps=[
                "Never pay a fee, security deposit, or 'task recharge' to get a job or withdraw earnings.",
                "Verify the company on its official website and LinkedIn page—check that emails come from the official corporate domain.",
                "Be cautious of interviews conducted only via WhatsApp/Telegram text without official verification.",
            ],
            follow_up_questions=[
                "Did the recruiter ask for any upfront fee or move the chat to Telegram/WhatsApp?",
            ],
            source="rule_based",
        )

    if any(k in q for k in ("digital arrest", "police", "cbi", "ncb", "customs", "parcel")):
        return AssistantChatResponse(
            reply=(
                "There is NO such thing as a 'digital arrest' in Indian law. Scammers impersonate police, CBI, NCB, or customs officers "
                "on video calls, claim a parcel with illegal items was found in your name, and demand money to 'clear' the case."
            ),
            immediate_steps=[
                "Disconnect the call immediately and do not transfer any money or share Aadhaar/bank details.",
                "Real law enforcement never conducts interrogations or demands bail/settlement via WhatsApp or Skype.",
                "Report the incident at cybercrime.gov.in or call 1930 if you feel threatened.",
            ],
            follow_up_questions=[
                "Are they currently keeping you on a call or asking you to stay isolated?",
            ],
            source="rule_based",
        )

    return AssistantChatResponse(
        reply=(
            "I'm ScamGuard Assistant. I can help you evaluate suspicious messages, understand UPI or phishing tactics, "
            "and walk you through immediate safety steps if something feels off. Never share OTPs, PINs, or passwords with anyone."
        ),
        immediate_steps=[
            "Pause before clicking links or sending money—scammers rely on urgency.",
            "Verify unexpected claims using an official phone number or website you look up yourself.",
            "You can also paste the suspicious message or URL into ScamGuard's Universal Scanner for a detailed breakdown.",
        ],
        follow_up_questions=[
            "What happened—did you receive a suspicious message, click a link, or get asked for an OTP or payment?",
        ],
        source="rule_based",
    )


async def generate_assistant_reply(
    message: str, history: List[ChatMessage]
) -> AssistantChatResponse:
    settings = get_settings()
    if not settings.ai_configured:
        return _rule_based_assistant(message)

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
    )

    contents = [
        {"role": "user" if m.role == "user" else "model", "parts": [{"text": m.content}]}
        for m in history[-8:]
    ]
    contents.append({"role": "user", "parts": [{"text": message}]})

    body = {
        "system_instruction": {"parts": [{"text": ASSISTANT_SYSTEM_PROMPT}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.3,
            "responseMimeType": "application/json",
        },
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, json=body)
            resp.raise_for_status()
            data = resp.json()
            raw = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(raw)
            return AssistantChatResponse(
                reply=str(parsed.get("reply", "")).strip() or _rule_based_assistant(message).reply,
                immediate_steps=[str(s) for s in parsed.get("immediate_steps", [])[:5]],
                follow_up_questions=[str(q) for q in parsed.get("follow_up_questions", [])[:3]],
                source="ai",
            )
    except Exception as exc:
        logger.warning("Assistant Gemini call failed, using fallback: %s", exc)
        return _rule_based_assistant(message)
