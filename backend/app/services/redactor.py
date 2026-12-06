import re


def redact_sensitive_preview(text: str, max_length: int = 220) -> str:
    """Create a short, privacy-safe preview for database history storage.

    Masks long digit sequences (potential card/account/Aadhaar/OTP numbers)
    and truncates to `max_length`.
    """
    collapsed = " ".join(text.split())
    # Mask 8+ digit sequences (e.g., account numbers, card numbers, Aadhaar)
    masked = re.sub(r"\b\d{8,19}\b", "[REDACTED-NUMBER]", collapsed)
    # Mask 4-6 digit codes if preceded by otp/pin/cvv keywords
    masked = re.sub(
        r"(?i)\b(otp|pin|cvv|mpin|upi\s*pin)\s*[:\-]?\s*\d{4,8}\b",
        r"\1 [REDACTED]",
        masked,
    )
    if len(masked) > max_length:
        return masked[: max_length - 3].rstrip() + "..."
    return masked
