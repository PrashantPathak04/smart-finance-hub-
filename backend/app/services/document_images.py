from io import BytesIO
from pathlib import Path

from PIL import Image, UnidentifiedImageError
import pymupdf


MAX_PDF_PAGES = 15
PDF_RENDER_DPI = 150


def _render_pdf_pages(content: bytes) -> list[tuple[str, bytes]]:
    if not content.startswith(b"%PDF-"):
        raise ValueError("The uploaded file is not a valid PDF.")

    try:
        document = pymupdf.open(stream=content, filetype="pdf")
    except pymupdf.FileDataError as error:
        raise ValueError("The uploaded PDF is invalid or damaged.") from error

    with document:
        if document.page_count > MAX_PDF_PAGES:
            raise ValueError(f"PDFs may contain at most {MAX_PDF_PAGES} pages.")
        if document.page_count == 0:
            raise ValueError("The uploaded PDF does not contain any pages.")

        return [
            ("image/png", page.get_pixmap(dpi=PDF_RENDER_DPI, alpha=False).tobytes("png"))
            for page in document
        ]


def _validate_image(content: bytes) -> tuple[str, bytes]:
    try:
        with Image.open(BytesIO(content)) as image:
            image_format = image.format
            if image_format not in {"JPEG", "PNG"}:
                raise ValueError("Only JPEG and PNG images are supported.")
            image.verify()
    except UnidentifiedImageError as error:
        raise ValueError("The uploaded image is invalid or unsupported.") from error

    mime_type = "image/jpeg" if image_format == "JPEG" else "image/png"
    return mime_type, content


def load_document_images(filename: str, content: bytes) -> list[tuple[str, bytes]]:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        return _render_pdf_pages(content)
    elif suffix in {".jpg", ".jpeg", ".png"}:
        return [_validate_image(content)]
    else:
        raise ValueError("Upload a PDF, JPG, JPEG, or PNG file.")
