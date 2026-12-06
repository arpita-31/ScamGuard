import io
from typing import Tuple
from PIL import Image, UnidentifiedImageError

try:
    from rapidocr_onnxruntime import RapidOCR

    _ocr_engine = RapidOCR()
    OCR_AVAILABLE = True
except Exception:
    _ocr_engine = None
    OCR_AVAILABLE = False


def extract_text_from_image_bytes(image_bytes: bytes) -> Tuple[str, bool]:
    """Extract text from uploaded PNG/JPG/JPEG bytes using RapidOCR.

    Returns (extracted_text, ocr_used).
    Raises ValueError if the image cannot be decoded.
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        image.verify()
        # Re-open after verify()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except (UnidentifiedImageError, Exception) as exc:
        raise ValueError("Uploaded file is not a valid PNG or JPEG image.") from exc

    if not OCR_AVAILABLE or _ocr_engine is None:
        return "", False

    buf = io.BytesIO()
    image.save(buf, format="PNG")
    result, _ = _ocr_engine(buf.getvalue())
    if not result:
        return "", True

    lines = [entry[1].strip() for entry in result if len(entry) >= 2 and entry[1].strip()]
    return "\n".join(lines), True
