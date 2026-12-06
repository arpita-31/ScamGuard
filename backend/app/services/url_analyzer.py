import ipaddress
import re
from dataclasses import dataclass, field
from typing import List, Optional
from urllib.parse import urlparse

URL_SHORTENERS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "rb.gy",
    "is.gd",
    "cutt.ly",
    "shorturl.at",
    "ow.ly",
    "tiny.cc",
    "buff.ly",
    "rebrand.ly",
    "surl.li",
    "v.gd",
    "clck.ru",
}

SUSPICIOUS_TLDS = {
    ".xyz",
    ".top",
    ".click",
    ".loan",
    ".win",
    ".gq",
    ".tk",
    ".ml",
    ".cf",
    ".ga",
    ".buzz",
    ".icu",
    ".vip",
    ".work",
    ".support",
    ".cfd",
    ".sbs",
}

TRUSTED_BRAND_KEYWORDS = {
    "sbi": ["sbi.co.in", "onlinesbi.sbi", "statebankofindia.com"],
    "hdfc": ["hdfcbank.com"],
    "icici": ["icicibank.com"],
    "axis": ["axisbank.com"],
    "kotak": ["kotak.com"],
    "pnb": ["pnbindia.in"],
    "paytm": ["paytm.com"],
    "phonepe": ["phonepe.com"],
    "googlepay": ["pay.google.com"],
    "gpay": ["pay.google.com"],
    "npci": ["npci.org.in"],
    "uidai": ["uidai.gov.in"],
    "aadhaar": ["uidai.gov.in"],
    "indiapost": ["indiapost.gov.in"],
    "irctc": ["irctc.co.in"],
    "epfo": ["epfindia.gov.in"],
    "rbi": ["rbi.org.in"],
    "amazon": ["amazon.in", "amazon.com"],
    "flipkart": ["flipkart.com"],
    "whatsapp": ["whatsapp.com"],
    "fedex": ["fedex.com"],
    "dhl": ["dhl.com"],
    "bluedart": ["bluedart.com"],
    "delhivery": ["delhivery.com"],
}

TYPOSQUAT_PATTERNS = [
    (r"amaz[0o]n", "amazon"),
    (r"g[0o]{2}gle", "google"),
    (r"payt[mr]n?", "paytm"),
    (r"sb[1il]", "sbi"),
    (r"hdf[c0]", "hdfc"),
    (r"icic[1i]", "icici"),
    (r"whatsa[p]{1,2}", "whatsapp"),
    (r"micr[0o]s[0o]ft", "microsoft"),
    (r"app[1l]e", "apple"),
    (r"netf[1l]ix", "netflix"),
]

SUSPICIOUS_PATH_TOKENS = [
    "kyc",
    "verify",
    "update-pan",
    "pan-update",
    "account-blocked",
    "unblock",
    "claim-reward",
    "prize",
    "lottery",
    "apk",
    "download-app",
    "collect-request",
    "refund",
    "urgent",
    "login-verify",
    "secure-login",
]


@dataclass
class UrlFinding:
    phrase: str
    reason: str
    dimension: str
    severity: str = "medium"
    weight: int = 12


@dataclass
class UrlInspectionResult:
    normalized_url: str
    is_valid: bool
    hostname: str = ""
    scheme: str = ""
    findings: List[UrlFinding] = field(default_factory=list)
    error_message: Optional[str] = None


def normalize_url_candidate(raw_url: str) -> str:
    candidate = raw_url.strip()
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", candidate):
        candidate = "https://" + candidate
    return candidate


def inspect_url_structure(raw_url: str) -> UrlInspectionResult:
    """Inspect a URL purely statically (never fetches or opens the URL)."""
    trimmed = raw_url.strip()
    if not trimmed or " " in trimmed:
        return UrlInspectionResult(
            normalized_url=trimmed,
            is_valid=False,
            error_message="Invalid URL format. URLs cannot be empty or contain spaces.",
        )

    normalized = normalize_url_candidate(trimmed)
    parsed = urlparse(normalized)

    if parsed.scheme not in ("http", "https"):
        return UrlInspectionResult(
            normalized_url=normalized,
            is_valid=False,
            error_message="Only http:// and https:// URLs are supported for inspection.",
        )

    hostname = (parsed.hostname or "").lower().strip(".")
    if not hostname or "." not in hostname:
        # Allow raw IP check before rejecting
        try:
            ipaddress.ip_address(hostname)
        except ValueError:
            return UrlInspectionResult(
                normalized_url=normalized,
                is_valid=False,
                error_message="Invalid domain name. Please enter a complete URL (e.g. https://example.com).",
            )

    findings: List[UrlFinding] = []

    # 1. Explicit http:// in user input (not HTTPS)
    if trimmed.lower().startswith("http://"):
        findings.append(
            UrlFinding(
                phrase="http://",
                reason="Uses unencrypted HTTP instead of HTTPS, which legitimate banking and payment portals avoid.",
                dimension="Suspicious URLs and domain patterns",
                severity="medium",
                weight=10,
            )
        )

    # 2. IP address instead of domain
    is_ip = False
    try:
        ipaddress.ip_address(hostname)
        is_ip = True
    except ValueError:
        is_ip = False

    if is_ip:
        findings.append(
            UrlFinding(
                phrase=hostname,
                reason="Uses a raw IP address instead of a registered domain name, a common phishing indicator.",
                dimension="Suspicious URLs and domain patterns",
                severity="high",
                weight=25,
            )
        )

    # 3. @ symbol in authority (user-info redirect trick)
    if "@" in parsed.netloc:
        findings.append(
            UrlFinding(
                phrase=parsed.netloc,
                reason="Contains an '@' symbol in the URL authority, which can disguise the real destination host.",
                dimension="Suspicious URLs and domain patterns",
                severity="high",
                weight=25,
            )
        )

    # 4. Punycode / IDN homograph indicator
    if "xn--" in hostname:
        findings.append(
            UrlFinding(
                phrase=hostname,
                reason="Contains Punycode ('xn--'), which can be used in lookalike homograph domain attacks.",
                dimension="Suspicious URLs and domain patterns",
                severity="high",
                weight=20,
            )
        )

    # 5. URL shorteners
    if hostname in URL_SHORTENERS or any(hostname.endswith("." + s) for s in URL_SHORTENERS):
        findings.append(
            UrlFinding(
                phrase=hostname,
                reason="Uses a URL shortener that hides the true destination website.",
                dimension="Suspicious URLs and domain patterns",
                severity="medium",
                weight=16,
            )
        )

    # 6. Suspicious TLDs
    for tld in SUSPICIOUS_TLDS:
        if hostname.endswith(tld):
            findings.append(
                UrlFinding(
                    phrase=tld,
                    reason=f"Uses the '{tld}' top-level domain, frequently abused in disposable scam domains.",
                    dimension="Suspicious URLs and domain patterns",
                    severity="medium",
                    weight=14,
                )
            )
            break

    # 7. Excessive subdomains or hyphens
    labels = hostname.split(".")
    if len(labels) >= 4 and not is_ip:
        findings.append(
            UrlFinding(
                phrase=hostname,
                reason=f"Has {len(labels)} domain levels (excessive subdomains), often used to mimic trusted brands.",
                dimension="Suspicious URLs and domain patterns",
                severity="medium",
                weight=12,
            )
        )

    if hostname.count("-") >= 3:
        findings.append(
            UrlFinding(
                phrase=hostname,
                reason="Contains multiple hyphens in the domain name, a common pattern in lookalike phishing domains.",
                dimension="Suspicious URLs and domain patterns",
                severity="medium",
                weight=12,
            )
        )

    # 8. Brand impersonation in non-official domains
    for brand, official_domains in TRUSTED_BRAND_KEYWORDS.items():
        if brand in hostname:
            is_official = any(
                hostname == dom or hostname.endswith("." + dom)
                for dom in official_domains
            )
            if not is_official:
                findings.append(
                    UrlFinding(
                        phrase=hostname,
                        reason=f"Mentions '{brand}' in the domain, but does not match official {brand.upper()} domains ({', '.join(official_domains)}).",
                        dimension="Impersonation of trusted organizations",
                        severity="high",
                        weight=28,
                    )
                )
                break

    # 9. Typosquatting checks (e.g. amaz0n, g00gle)
    for pattern, brand in TYPOSQUAT_PATTERNS:
        if re.search(pattern, hostname):
            official = TRUSTED_BRAND_KEYWORDS.get(brand, [])
            is_official = any(hostname == dom or hostname.endswith("." + dom) for dom in official)
            if not is_official and not any(f.dimension == "Impersonation of trusted organizations" for f in findings):
                findings.append(
                    UrlFinding(
                        phrase=hostname,
                        reason=f"Domain spelling resembles '{brand}' using character substitutions (typosquatting).",
                        dimension="Impersonation of trusted organizations",
                        severity="high",
                        weight=26,
                    )
                )
                break

    # 10. Suspicious path/query tokens
    path_and_query = (parsed.path + "?" + parsed.query).lower()
    matched_tokens = [tok for tok in SUSPICIOUS_PATH_TOKENS if tok in path_and_query]
    if matched_tokens:
        findings.append(
            UrlFinding(
                phrase=", ".join(matched_tokens[:3]),
                reason="URL path or parameters contain high-risk keywords commonly used in credential harvesting or fake KYC/APK lures.",
                dimension="Suspicious URLs and domain patterns",
                severity="medium",
                weight=14,
            )
        )

    # 11. Direct APK download link
    if parsed.path.lower().endswith(".apk"):
        findings.append(
            UrlFinding(
                phrase=parsed.path.split("/")[-1],
                reason="Links directly to an Android '.apk' installer file outside official app stores.",
                dimension="Requests to install unknown applications",
                severity="high",
                weight=28,
            )
        )

    return UrlInspectionResult(
        normalized_url=normalized,
        is_valid=True,
        hostname=hostname,
        scheme=parsed.scheme,
        findings=findings,
    )
