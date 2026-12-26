import base64

import pytest

from app.services.expense_agent import (
    ExpenseDraft,
    ExpenseExtractionDraft,
    extract_expenses,
)


def test_expense_agent_receives_uploaded_images_as_image_url_content(monkeypatch):
    expected = ExpenseExtractionDraft(expenses=[ExpenseDraft(amount=3.5)])
    received = {}

    class AgentStub:
        def invoke(self, request):
            received.update(request)
            return {"structured_response": expected}

    monkeypatch.setattr(
        "app.services.expense_agent.create_expense_agent",
        lambda: AgentStub(),
    )

    result = extract_expenses([("image/png", b"receipt-bytes")])

    assert result == expected
    image_content = received["messages"][0]["content"][1]
    assert image_content["type"] == "image_url"
    assert image_content["image_url"]["url"] == (
        "data:image/png;base64,"
        + base64.b64encode(b"receipt-bytes").decode("ascii")
    )


def test_expense_agent_rejects_empty_image_list():
    with pytest.raises(ValueError, match="At least one document image"):
        extract_expenses([])
