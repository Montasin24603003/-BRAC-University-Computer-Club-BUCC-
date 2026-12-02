import os
import shutil

# Optional OCR / PDF dependencies — never crash if Poppler or Tesseract aren't installed!
try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None

try:
    import pytesseract
    from PIL import Image
    default_tess = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    if os.path.exists(default_tess):
        pytesseract.pytesseract.tesseract_cmd = default_tess
    elif shutil.which("tesseract"):
        pytesseract.pytesseract.tesseract_cmd = shutil.which("tesseract")
except ImportError:
    pytesseract = None
    Image = None

try:
    from pdf2image import convert_from_path
except ImportError:
    convert_from_path = None

POPPLER_PATH = r"E:\poppler-26.02.0\Library\bin"


def extract_pdf_text(file_path: str) -> str:
    """
    Extract text cleanly from a PDF or image lab report.
    1) Digital PDF text via pypdf (fast, zero external binaries).
    2) Optional OCR fallback via pdf2image + pytesseract if binaries exist.
    3) If empty (e.g., scanned PDF/image without Tesseract), returns '' so
       CuraSense Clinical AI reads the file directly via native multimodal Vision.
    """
    if not file_path or not os.path.exists(file_path):
        return ""

    ext = os.path.splitext(file_path)[1].lower()
    extracted = []

    if ext == ".pdf":
        # Method 1: Native digital PDF extraction
        if PdfReader is not None:
            try:
                reader = PdfReader(file_path)
                for page in reader.pages:
                    txt = page.extract_text() or ""
                    if txt.strip():
                        extracted.append(txt.strip())
            except Exception as exc:
                print(f"[Blood Report] pypdf extraction note: {exc}")

        if extracted:
            return "\n\n".join(extracted)

        # Method 2: OCR fallback if both Poppler and Tesseract are present
        if convert_from_path is not None and pytesseract is not None:
            try:
                kwargs = {"poppler_path": POPPLER_PATH} if os.path.exists(POPPLER_PATH) else {}
                images = convert_from_path(file_path, **kwargs)
                for img in images:
                    txt = pytesseract.image_to_string(img)
                    if txt.strip():
                        extracted.append(txt.strip())
            except Exception as exc:
                print(f"[Blood Report] OCR fallback skipped (will use Gemini Vision): {exc}")
    else:
        # Image upload (.png, .jpg, .jpeg, .webp)
        if pytesseract is not None and Image is not None:
            try:
                tess_bin = getattr(pytesseract.pytesseract, "tesseract_cmd", "")
                if tess_bin and (os.path.exists(tess_bin) or shutil.which(tess_bin)):
                    txt = pytesseract.image_to_string(Image.open(file_path))
                    if txt.strip():
                        extracted.append(txt.strip())
            except Exception as exc:
                print(f"[Blood Report] Image OCR skipped (will use Gemini Vision): {exc}")

    return "\n\n".join(extracted).strip()


def analyze_blood_report(file_path: str) -> str:
    """Backward-compatible wrapper returning extracted text."""
    return extract_pdf_text(file_path)
