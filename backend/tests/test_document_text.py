import pymupdf
import pytest

from app.services.document_text import extract_document_text


def test_extract_text_from_text_based_pdf():
    document = pymupdf.open()
    page = document.new_page()
    page.insert_text((72, 72), "Coffee total 3.50")
    content = document.tobytes()
    document.close()

    text = extract_document_text("receipt.pdf", content)

    assert "Coffee total 3.50" in text


def test_reject_unsupported_document_type():
    with pytest.raises(ValueError, match="Upload a PDF"):
        extract_document_text("receipt.txt", b"receipt")
