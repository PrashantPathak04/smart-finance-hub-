from io import BytesIO

from PIL import Image
import pymupdf
import pytest

from app.services.document_images import load_document_images


def test_render_pdf_pages_for_vision_model():
    document = pymupdf.open()
    page = document.new_page()
    page.insert_text((72, 72), "Coffee total 3.50")
    content = document.tobytes()
    document.close()

    images = load_document_images("receipt.pdf", content)

    assert len(images) == 1
    mime_type, image_bytes = images[0]
    assert mime_type == "image/png"
    with Image.open(BytesIO(image_bytes)) as rendered_page:
        assert rendered_page.format == "PNG"


def test_validate_uploaded_jpeg_and_preserve_image_bytes():
    image = Image.new("RGB", (10, 10), color="white")
    buffer = BytesIO()
    image.save(buffer, format="JPEG")

    images = load_document_images("receipt.jpg", buffer.getvalue())

    assert images == [("image/jpeg", buffer.getvalue())]


def test_reject_unsupported_document_type():
    with pytest.raises(ValueError, match="Upload a PDF"):
        load_document_images("receipt.txt", b"receipt")
