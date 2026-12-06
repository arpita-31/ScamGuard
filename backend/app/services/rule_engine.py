import re
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple
from app.schemas import (
    AnalysisReport,
    ConfidenceType,
    DimensionBreakdown,
    ManipulationTactic,
    RiskLevelType,
    ScanType,
    SuspiciousPhrase,
    VerdictType,
)
from app.services.redactor import redact_sensitive_preview
from app.services.url_analyzer import inspect_url_structure

URL_REGEX = re.compile(r"(https?://[^\s<>\"']+|www\.[^\s<>\"']+)", re.IGNORECASE)


@dataclass(frozen=True)
class PatternRule:
    pattern: str
    dimension: str
    reason: str
    tactic: str
    tactic_explanation: str
    category: str
    severity: str
    weight: int


PATTERN_RULES: List[PatternRule] = [
    # 1. Urgency and fear tactics
    PatternRule(
        pattern=r"\b(account\s+(?:will\s+be|has\s+been)\s+(?:blocked|suspended|deactivated|frozen|closed)|kyc\s+(?:expired|pending|suspended)|disconnection\s+tonight|electricity\s+(?:will\s+be\s+)?disconnected|within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|immediately|urgent\s+action|last\s+warning|final\s+notice)\b",
        dimension="Urgency and fear tactics",
        reason="Creates artificial urgency or fear of sudden account/service suspension to pressure quick action without verification.",
        tactic="Fear and Urgency",
        tactic_explanation="Scammers create a fake deadline or threat (such as account blocking or power disconnection) so you panic and act before thinking.",
        category="Fake KYC / Account Suspension",
        severity="high",
        weight=20,
    ),
    PatternRule(
        pattern=r"\b(digital\s+arrest|arrest\s+warrant|cbi|ncb|customs\s+seized|money\s+laundering|legal\s+action\s+will\s+be\s+taken|police\s+case|fir\s+registered)\b",
        dimension="Urgency and fear tactics",
        reason="Uses legal threats or 'digital arrest' intimidation to frighten the recipient into compliance.",
        tactic="Fear and Authority Intimidation",
        tactic_explanation="Attackers impersonate law enforcement or courts to induce panic and isolate victims from seeking help.",
        category="Digital Arrest / Impersonation Scam",
        severity="high",
        weight=26,
    ),
    # 2. Requests for OTPs, PINs, passwords, or personal info
    PatternRule(
        pattern=r"\b(share\s+(?:your\s+)?otp|verify\s+(?:your\s+)?otp|enter\s+(?:your\s+)?(?:otp|upi\s*pin|mpin|cvv|atm\s*pin|password)|send\s+(?:your\s+)?(?:aadhaar|pan\s+card|bank\s+details|card\s+number))\b",
        dimension="Requests for sensitive credentials",
        reason="Requests confidential authentication credentials (OTP, PIN, CVV, or identity documents) that legitimate institutions never ask for.",
        tactic="Trust Exploitation",
        tactic_explanation="Presents a routine verification excuse to trick you into handing over keys to your bank account or identity.",
        category="Credential Theft / Phishing",
        severity="high",
        weight=28,
    ),
    # 3. Suspicious payment requests & UPI collect scams
    PatternRule(
        pattern=r"\b(registration\s+fee|processing\s+fee|security\s+deposit|customs\s+(?:fee|duty|charge)|delivery\s+(?:fee|charge)|redelivery\s+fee|pay\s+₹?\s*\d+\s+to\s+(?:claim|receive|unlock)|collect\s+request|approve\s+(?:the\s+)?(?:upi\s+)?request|enter\s+(?:upi\s+)?pin\s+to\s+receive)\b",
        dimension="Suspicious payment requests",
        reason="Asks for an upfront fee or UPI PIN approval under the pretext of receiving money, a job, or a parcel.",
        tactic="Financial Manipulation",
        tactic_explanation="In UPI, you never need to enter your PIN or approve a collect request to receive money—doing so actually debits your account.",
        category="UPI / Advance-Fee Fraud",
        severity="high",
        weight=25,
    ),
    # 4. Impersonation of trusted organizations
    PatternRule(
        pattern=r"\b(sbi|state\s+bank|hdfc|icici|axis\s+bank|rbi|reserve\s+bank|npci|uidai|aadhaar\s+department|india\s+post|fedex|dhl|bluedart|trai|income\s+tax\s+department|epfo|pm\s*kisan|electricity\s+board)\b",
        dimension="Impersonation of trusted organizations",
        reason="References a well-known bank, courier, or government body, which scammers frequently impersonate to gain instant credibility.",
        tactic="Authority Impersonation",
        tactic_explanation="Using the name of a trusted bank, regulator, or delivery service makes a fraudulent message feel official and urgent.",
        category="Brand / Authority Impersonation",
        severity="medium",
        weight=12,
    ),
    # 6. Unrealistic rewards or financial promises
    PatternRule(
        pattern=r"\b(congratulations[!,\s]+you\s+(?:have\s+)?won|won\s+a?\s*₹?\s*[\d,]+|lottery\s+winner|lucky\s+draw|claim\s+your\s+(?:prize|reward|bonus|cashback)|earn\s+₹?\s*[\d,]+\s*(?:daily|per\s+day|weekly)|guaranteed\s+(?:returns?|profit)|double\s+your\s+money|work[- ]from[- ]home\s+(?:opportunity|job)|part[- ]time\s+job\s+earning)\b",
        dimension="Unrealistic rewards or financial promises",
        reason="Promises unusually high daily earnings, guaranteed investment returns, or unexpected prize money.",
        tactic="Financial Temptation & False Rewards",
        tactic_explanation="High-reward promises lower skepticism by appealing to excitement or financial need before introducing fees or traps.",
        category="Fake Reward / Job / Investment Scam",
        severity="high",
        weight=22,
    ),
    # 8. Social engineering patterns
    PatternRule(
        pattern=r"\b(do\s+not\s+share\s+this\s+with\s+anyone|keep\s+(?:it\s+)?confidential|stay\s+on\s+(?:the\s+)?(?:call|video\s+call)|limited\s+(?:slots?|seats?|time\s+only)|offer\s+expires\s+today|selected\s+for\s+(?:special|exclusive))\b",
        dimension="Social engineering patterns",
        reason="Uses secrecy or artificial scarcity to prevent you from consulting family or verifying independently.",
        tactic="Scarcity & Isolation",
        tactic_explanation="Pressuring you to stay on a call or keep things secret stops you from getting a second opinion.",
        category="Social Engineering",
        severity="medium",
        weight=15,
    ),
    # 9. Requests to install unknown applications
    PatternRule(
        pattern=r"\b(anydesk|teamviewer|quicksupport|rustdesk|screen\s+sharing\s+app|download\s+(?:the\s+)?apk|install\s+(?:this\s+)?app\s+from\s+link)\b",
        dimension="Requests to install unknown applications",
        reason="Asks to install remote-access software or an unverified APK, which gives scammers control over your phone or banking apps.",
        tactic="Technical Exploitation",
        tactic_explanation="Remote-access apps let attackers view your screen, read OTPs, and perform transactions on your behalf.",
        category="Remote Access / Malware Scam",
        severity="high",
        weight=28,
    ),
    # 10. Attempts to move conversations to suspicious channels
    PatternRule(
        pattern=r"\b(message\s+(?:me\s+)?on\s+whatsapp|contact\s+on\s+whatsapp|join\s+(?:our\s+)?telegram|telegram\s+(?:channel|group|id)|dm\s+on\s+telegram|call\s+customer\s+care\s+at\s+\+?\d{8,13})\b",
        dimension="Channel redirection",
        reason="Attempts to move the conversation onto unverified personal WhatsApp/Telegram accounts or unverified phone numbers.",
        tactic="Channel Shifting",
        tactic_explanation="Moving victims off official platforms onto private messaging apps makes tracking and accountability much harder.",
        category="Off-Platform Scam Redirection",
        severity="medium",
        weight=14,
    ),
]


def _score_to_risk_level(score: int) -> RiskLevelType:
    if score <= 24:
        return "Low Risk"
    if score <= 49:
        return "Moderate Risk"
    if score <= 74:
        return "High Risk"
    return "Critical Risk"


def _compute_grammar_anomalies(text: str) -> Optional[SuspiciousPhrase]:
    exclamations = text.count("!")
    words = [w for w in re.findall(r"[A-Za-z]{3,}", text)]
    all_caps_words = [w for w in words if w.isupper()]
    caps_ratio = (len(all_caps_words) / len(words)) if words else 0.0

    if exclamations >= 3 or (len(words) >= 6 and caps_ratio >= 0.45):
        return SuspiciousPhrase(
            phrase=f"{exclamations} exclamation marks / {len(all_caps_words)} ALL-CAPS words",
            reason="Excessive capitalization or punctuation is commonly used in mass-produced scam messages to grab attention.",
            dimension="Grammar and formatting anomalies",
            severity="low",
        )
    return None


def _build_recommended_actions(
    verdict: VerdictType,
    categories: List[str],
    has_urls: bool,
    has_remote_app: bool,
    has_upi_or_payment: bool,
) -> List[str]:
    if verdict == "Likely Safe":
        return [
            "No strong scam indicators were detected, but always verify unexpected requests through official channels.",
            "Avoid sharing OTPs, PINs, or passwords even with contacts you recognize.",
        ]
    if verdict == "Insufficient Evidence":
        return [
            "Provide the full message, sender details, or complete URL for a more thorough assessment.",
            "Do not click unfamiliar links or share sensitive details until you can verify the source.",
        ]

    actions = [
        "Do not share OTPs, UPI PINs, passwords, or CVV numbers with anyone.",
    ]
    if has_urls:
        actions.append("Do not click or open any links from this message. Visit the organization's official website directly.")
    if has_upi_or_payment:
        actions.append("Do not pay any registration/delivery fee or approve any UPI collect request to 'receive' money.")
    if has_remote_app:
        actions.append("Do not install AnyDesk, TeamViewer, or unknown APK files requested by strangers.")
    if any("Digital Arrest" in c for c in categories):
        actions.append("Hang up immediately—Indian law enforcement agencies do not conduct 'digital arrests' over video calls.")

    actions.append("Verify independently using an official phone number from the organization's verified website or the back of your bank card.")
    actions.append("If you suspect financial fraud or already lost money in India, call 1930 immediately and report at cybercrime.gov.in.")
    return actions


def run_rule_based_analysis(
    text: str,
    scan_type: ScanType,
    content_category: Optional[str] = None,
    explicit_url: Optional[str] = None,
    extracted_text: Optional[str] = None,
) -> AnalysisReport:
    """Deterministic, explainable threat analysis engine."""
    combined_text = text.strip()
    phrases: List[SuspiciousPhrase] = []
    tactics_map: Dict[str, str] = {}
    categories: List[str] = []
    dimension_weights: Dict[str, int] = {}
    dimension_evidence: Dict[str, str] = {}

    # 1. Pattern matching across text
    for rule in PATTERN_RULES:
        match = re.search(rule.pattern, combined_text, flags=re.IGNORECASE)
        if match:
            matched_str = match.group(0).strip()
            phrases.append(
                SuspiciousPhrase(
                    phrase=matched_str,
                    reason=rule.reason,
                    dimension=rule.dimension,
                    severity=rule.severity,  # type: ignore[arg-type]
                )
            )
            tactics_map[rule.tactic] = rule.tactic_explanation
            if rule.category not in categories:
                categories.append(rule.category)
            # Keep max weight per dimension so repeated keywords don't inflate unfairly
            if rule.weight > dimension_weights.get(rule.dimension, 0):
                dimension_weights[rule.dimension] = rule.weight
                dimension_evidence[rule.dimension] = matched_str

    # 2. Grammar & formatting anomalies
    grammar_finding = _compute_grammar_anomalies(combined_text)
    if grammar_finding:
        phrases.append(grammar_finding)
        dimension_weights["Grammar and formatting anomalies"] = 8
        dimension_evidence["Grammar and formatting anomalies"] = grammar_finding.phrase

    # 3. URL inspection (either explicit_url or URLs embedded in text)
    urls_to_check: List[str] = []
    if explicit_url:
        urls_to_check.append(explicit_url)
    for found in URL_REGEX.findall(combined_text):
        if found not in urls_to_check:
            urls_to_check.append(found)

    has_urls = len(urls_to_check) > 0
    for u in urls_to_check[:3]:
        inspection = inspect_url_structure(u)
        if inspection.is_valid:
            for finding in inspection.findings:
                phrases.append(
                    SuspiciousPhrase(
                        phrase=finding.phrase,
                        reason=finding.reason,
                        dimension=finding.dimension,
                        severity=finding.severity,  # type: ignore[arg-type]
                    )
                )
                if finding.dimension == "Suspicious URLs and domain patterns":
                    prev_w = dimension_weights.get(finding.dimension, 0)
                    dimension_weights[finding.dimension] = min(50, prev_w + finding.weight)
                    if finding.dimension not in dimension_evidence:
                        dimension_evidence[finding.dimension] = finding.phrase
                elif finding.weight > dimension_weights.get(finding.dimension, 0):
                    dimension_weights[finding.dimension] = finding.weight
                    dimension_evidence[finding.dimension] = finding.phrase
                if "Impersonation" in finding.dimension:
                    tactics_map["Authority Impersonation"] = (
                        "Lookalike domains imitate trusted brands to trick users into entering credentials."
                    )
                    if "Phishing URL" not in categories:
                        categories.append("Phishing URL")
                else:
                    tactics_map["Deceptive Linking"] = (
                        "Shortened, IP-based, or unusual domains obscure where a link actually leads."
                    )
                    if "Suspicious Link" not in categories:
                        categories.append("Suspicious Link")

    # 4. Calculate deterministic risk score (capped at 100)
    raw_score = sum(dimension_weights.values())
    # Slight synergy bonus if multiple high-risk dimensions trigger together
    if len(dimension_weights) >= 3:
        raw_score += 8
    risk_score = min(100, max(0, raw_score))
    risk_level = _score_to_risk_level(risk_score)

    # 5. Determine verdict & confidence (strength of evidence)
    indicator_count = len(phrases)
    is_very_short = len(combined_text) < 18 and not explicit_url and indicator_count == 0

    if is_very_short:
        verdict: VerdictType = "Insufficient Evidence"
        confidence: ConfidenceType = "Low"
        confidence_reason = (
            "The submitted snippet is very brief and lacks enough context or indicators for a reliable assessment."
        )
        verdict_summary = "INSUFFICIENT EVIDENCE — More context is needed to evaluate this content reliably."
    elif risk_score >= 50:
        verdict = "High Risk"
        confidence = "High" if indicator_count >= 3 else "Moderate"
        confidence_reason = (
            f"Based on {indicator_count} distinct threat indicator(s) detected across {len(dimension_weights)} risk dimension(s)."
        )
        verdict_summary = (
            f"HIGH RISK — Detected {indicator_count} strong scam indicator(s) commonly associated with digital fraud."
        )
    elif risk_score >= 25:
        verdict = "Suspicious"
        confidence = "Moderate" if indicator_count >= 2 else "Low"
        confidence_reason = (
            f"Based on {indicator_count} suspicious signal(s); additional context such as sender identity may clarify intent."
        )
        verdict_summary = (
            "SUSPICIOUS — Contains warning signs that warrant independent verification before taking action."
        )
    else:
        verdict = "Likely Safe"
        confidence = "Moderate" if len(combined_text) >= 25 or explicit_url else "Low"
        confidence_reason = (
            "No strong phishing, urgency, credential-harvesting, or fraudulent URL indicators were found in the provided text."
        )
        verdict_summary = (
            "LIKELY SAFE — No obvious scam patterns detected, though you should still stay cautious with unexpected requests."
        )

    primary_category = categories[0] if categories else (
        "General / Unclassified" if verdict != "Likely Safe" else "No Scam Category Detected"
    )

    manipulation_tactics = [
        ManipulationTactic(tactic=k, explanation=v) for k, v in tactics_map.items()
    ]

    all_dimensions = [
        "Urgency and fear tactics",
        "Requests for sensitive credentials",
        "Suspicious payment requests",
        "Impersonation of trusted organizations",
        "Suspicious URLs and domain patterns",
        "Unrealistic rewards or financial promises",
        "Grammar and formatting anomalies",
        "Social engineering patterns",
        "Requests to install unknown applications",
        "Channel redirection",
    ]
    breakdown = [
        DimensionBreakdown(
            dimension=dim,
            triggered=dim in dimension_weights,
            weight=dimension_weights.get(dim, 0),
            evidence=dimension_evidence.get(dim),
        )
        for dim in all_dimensions
    ]

    has_remote = "Requests to install unknown applications" in dimension_weights
    has_payment = "Suspicious payment requests" in dimension_weights

    recommended_actions = _build_recommended_actions(
        verdict=verdict,
        categories=categories,
        has_urls=has_urls,
        has_remote_app=has_remote,
        has_upi_or_payment=has_payment,
    )

    if verdict == "Likely Safe":
        ai_explanation = (
            "Our automated pattern analysis did not find typical scam triggers such as urgent threats, "
            "OTP/PIN requests, suspicious lookalike links, or unrealistic prize claims. Even so, never share "
            "sensitive credentials if you did not initiate the conversation."
        )
    elif verdict == "Insufficient Evidence":
        ai_explanation = (
            "There is not enough text or context here to determine whether this content is safe or malicious. "
            "Try pasting the full message, email header, or complete URL."
        )
    else:
        tactic_names = ", ".join(tactics_map.keys()) if tactics_map else "suspicious patterns"
        ai_explanation = (
            f"This content shows signs of {primary_category.lower()} using {tactic_names.lower()}. "
            f"Scammers rely on these cues to push you into clicking links, sharing OTPs/PINs, or sending money "
            f"before you have time to verify. Pause and confirm through an official channel you look up yourself."
        )

    return AnalysisReport(
        scan_type=scan_type,
        content_category=content_category,
        redacted_preview=redact_sensitive_preview(explicit_url or combined_text),
        extracted_text=extracted_text,
        risk_score=risk_score,
        risk_level=risk_level,
        verdict=verdict,
        verdict_summary=verdict_summary,
        confidence_level=confidence,
        confidence_reason=confidence_reason,
        indicator_count=indicator_count,
        scam_category=primary_category,
        detected_categories=categories,
        suspicious_phrases=phrases,
        manipulation_tactics=manipulation_tactics,
        recommended_actions=recommended_actions,
        ai_explanation=ai_explanation,
        dimension_breakdown=breakdown,
        analysis_source="rule_based",
        verification_notice=(
            "Assessed using ScamGuard AI's deterministic pattern and structural URL engine. "
            "No external live domain reputation lookup or URL fetching was performed."
        ),
    )
