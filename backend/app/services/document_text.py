from io import BytesIO
from pathlib import Path

from PIL import Image, UnidentifiedImageError
import pymupdf
import pytesseract


MAX_PDF_PAGES = 15
OCR_DPI = 150


class OCRUnavailableError(RuntimeError):
    pass


def _read_image_text(image: Image.Image) -> str:
    try:
        return pytesseract.image_to_string(image)
    except pytesseract.TesseractNotFoundError as error:
        raise OCRUnavailableError(
            "Tesseract OCR is not installed or is not available on PATH."
        ) from error


def _extract_pdf_text(content: bytes) -> str:
    if not content.startswith(b"%PDF-"):
        raise ValueError("The uploaded file is not a valid PDF.")

    try:
        document = pymupdf.open(stream=content, filetype="pdf")
    except pymupdf.FileDataError as error:
        raise ValueError("The uploaded PDF is invalid or damaged.") from error

    with document:
        if document.page_count > MAX_PDF_PAGES:
            raise ValueError(f"PDFs may contain at most {MAX_PDF_PAGES} pages.")

        pages = list(document)
        text = "\n".join(page.get_text("text") for page in pages).strip()
        if text:
            return text

        return "\n".join(
            _read_image_text(
                Image.open(
                    BytesIO(page.get_pixmap(dpi=OCR_DPI, alpha=False).tobytes("png"))
                )
            )
            for page in pages
        ).strip()


def _extract_image_text(content: bytes) -> str:
    try:
        with Image.open(BytesIO(content)) as image:
            if image.format not in {"JPEG", "PNG"}:
                raise ValueError("Only JPEG and PNG images are supported.")
            image.verify()
        with Image.open(BytesIO(content)) as image:
            return _read_image_text(image).strip()
    except UnidentifiedImageError as error:
        raise ValueError("The uploaded image is invalid or unsupported.") from error


def extract_document_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        text = _extract_pdf_text(content)
    elif suffix in {".jpg", ".jpeg", ".png"}:
        text = _extract_image_text(content)
    else:
        raise ValueError("Upload a PDF, JPG, JPEG, or PNG file.")

    if not text:
        raise ValueError("No readable text was found. Try a clearer or higher-quality scan.")
    return text
