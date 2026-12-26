import sqlite3
from datetime import datetime

from openpyxl import load_workbook
from fastapi.testclient import TestClient
import pytest

from app.core.database import ExcelDatabase, get_db
from app.main import app
from app.models.expense import Expense, ExpenseItem
from app.models.loan import Loan
from app.models.repayment import RepaymentSchedule
from app.schemas.expense import ExpenseCreate
from app.models.user import User
from app.services.expense_agent import create_expense_save_agent, create_expense_save_tool
from app.services.expense_agent import ExpenseDraft, ExpenseExtractionDraft


@pytest.fixture
def api_client(tmp_path):
    database = ExcelDatabase(tmp_path / "api.xlsx")
    app.dependency_overrides[get_db] = lambda: database
    try:
        with TestClient(app) as client:
            yield client, database
    finally:
        app.dependency_overrides.pop(get_db, None)


def authenticated_headers(client, email="user@example.com"):
    client.post(
        "/users/",
        json={"email": email, "full_name": "Test User", "password": "secure-password"},
    )
    login = client.post(
        "/auth/login",
        data={"username": email, "password": "secure-password"},
    )
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


def test_user_records_persist_and_receive_ids(tmp_path):
    workbook_path = tmp_path / "crediai.xlsx"
    database = ExcelDatabase(workbook_path)

    user = database.insert(User(email="user@example.com", hashed_password="hashed"))
    loaded_user = ExcelDatabase(workbook_path).get(User, user.id)

    assert user.id == 1
    assert loaded_user is not None
    assert loaded_user.email == user.email
    assert abs((loaded_user.created_at - user.created_at).total_seconds()) < 0.001


def test_initialize_does_not_rewrite_a_valid_workbook(tmp_path, monkeypatch):
    database = ExcelDatabase(tmp_path / "crediai.xlsx")

    def unexpected_save(_workbook):
        pytest.fail("valid workbook should not be rewritten during initialization")

    monkeypatch.setattr(database, "_save", unexpected_save)
    database.initialize()


def test_write_reports_when_workbook_is_locked(tmp_path, monkeypatch):
    database = ExcelDatabase(tmp_path / "crediai.xlsx")

    def reject_replace(_source, _destination):
        raise PermissionError("locked")

    monkeypatch.setattr("app.core.database.os.replace", reject_replace)
    with pytest.raises(PermissionError, match="Close the workbook in Excel"):
        database.insert(User(email="user@example.com", hashed_password="hashed"))


def test_loan_and_repayments_are_written_together(tmp_path):
    database = ExcelDatabase(tmp_path / "crediai.xlsx")
    loan = Loan(user_id=1, amount=1000, term_months=2, interest_rate=0)
    repayments = [
        RepaymentSchedule(loan_id=0, due_date=datetime(2026, 1, 1), amount=500),
        RepaymentSchedule(loan_id=0, due_date=datetime(2026, 2, 1), amount=500),
    ]

    database.insert_loan_with_repayments(loan, repayments)

    assert loan.id == 1
    assert [repayment.loan_id for repayment in repayments] == [loan.id, loan.id]
    workbook = load_workbook(database.path, read_only=True, data_only=True)
    try:
        assert workbook["loans"].max_row == 2
        assert workbook["repayments"].max_row == 3
    finally:
        workbook.close()


def test_expense_and_items_use_separate_sheets_and_preserve_defaults(tmp_path):
    database = ExcelDatabase(tmp_path / "expenses.xlsx")
    expense = Expense(
        user_id=1,
        amount=12.5,
        expense_date=datetime(2026, 12, 26),
        merchant="Corner Shop",
    )
    database.insert(expense)

    item = ExpenseItem(
        expense_id=expense.id,
        name="Coffee",
        quantity=1,
        unit_price=12.5,
        line_total=12.5,
    )
    database.insert(item)

    loaded_expense = database.get(Expense, expense.id)
    loaded_items = database.filter(ExpenseItem, expense_id=expense.id)

    assert loaded_expense is not None
    assert loaded_expense.expense_date == expense.expense_date
    assert loaded_expense.items == []
    assert len(loaded_items) == 1
    assert loaded_items[0].name == "Coffee"

    migrated_expense = database._record_from_row(
        Expense,
        {
            "id": 2,
            "user_id": 1,
            "amount": 12.5,
            "expense_date": "2026-12-26T00:00:00",
            "created_at": "2026-12-26T00:00:00",
        },
    )
    assert migrated_expense.expense_date == expense.expense_date
    assert migrated_expense.items == []

    workbook = load_workbook(database.path, read_only=True, data_only=True)
    try:
        assert "items" not in [cell.value for cell in workbook["expenses"][1]]
    finally:
        workbook.close()


def test_expense_list_endpoint_returns_only_authenticated_user_bill_items(api_client):
    client, database = api_client
    headers = authenticated_headers(client)
    bill = Expense(user_id=1, amount=9.5, expense_date=datetime(2026, 12, 26))
    items = [
        ExpenseItem(expense_id=0, name="Coffee", quantity=1, unit_price=4.5, line_total=4.5),
        ExpenseItem(expense_id=0, name="Sandwich", quantity=1, unit_price=5.0, line_total=5.0),
    ]
    database.insert_expense_with_items(bill, items)

    assert client.get("/expenses/").status_code == 401
    listed = client.get("/expenses/", headers=headers)
    assert listed.status_code == 200
    response_bill = listed.json()[0]
    assert response_bill["id"] == bill.id
    assert len(response_bill["items"]) == 2
    assert {item["expense_id"] for item in response_bill["items"]} == {bill.id}

    assert client.post("/expenses/", headers=headers, json={}).status_code == 405


def test_expense_extract_requires_auth_and_returns_extraction_draft(api_client, monkeypatch):
    client, _ = api_client
    headers = authenticated_headers(client)
    expected_draft = ExpenseExtractionDraft(
        expenses=[
            ExpenseDraft(
                amount=12.5,
                expense_date="2026-12-26",
                merchant="Corner Shop",
            )
        ]
    )
    monkeypatch.setattr(
        "app.routes.expenses.load_document_images",
        lambda filename, content: [("image/png", b"document-image")],
    )
    monkeypatch.setattr(
        "app.routes.expenses.extract_expenses",
        lambda document_images: expected_draft,
    )

    upload = {"file": ("bill.pdf", b"%PDF-test", "application/pdf")}
    assert client.post("/expenses/extract", files=upload).status_code == 401
    response = client.post("/expenses/extract", headers=headers, files=upload)

    assert response.status_code == 200
    assert response.json()["expenses"][0]["merchant"] == "Corner Shop"
    assert response.json()["expenses"][0]["amount"] == 12.5


def test_expense_confirm_saves_reviewed_bill_for_authenticated_user(api_client):
    client, database = api_client
    headers = authenticated_headers(client)

    response = client.post(
        "/expenses/confirm",
        headers=headers,
        json={
            "amount": 7.5,
            "expense_date": "2026-12-26T00:00:00",
            "merchant": "Cafe",
            "items": [
                {
                    "name": "Tea",
                    "quantity": 1,
                    "unit_price": 7.5,
                    "line_total": 7.5,
                }
            ],
        },
    )

    assert response.status_code == 200
    assert response.json()["user_id"] == 1
    assert response.json()["items"][0]["name"] == "Tea"
    assert len(database.all(Expense)) == 1


def test_expense_save_tool_requires_confirmation_and_saves_once(tmp_path):
    database = ExcelDatabase(tmp_path / "agent-expenses.xlsx")
    expense = ExpenseCreate(
        amount=7.5,
        expense_date=datetime(2026, 12, 26),
        merchant="Cafe",
        items=[
            {
                "name": "Tea",
                "quantity": 1,
                "unit_price": 7.5,
                "line_total": 7.5,
            }
        ],
    )

    with pytest.raises(PermissionError, match="reviewed and confirmed"):
        create_expense_save_tool(
            database,
            user_id=1,
            confirmed_expense=expense,
            user_confirmed=False,
        )

    save_tool = create_expense_save_tool(
        database,
        user_id=1,
        confirmed_expense=expense,
        user_confirmed=True,
    )
    save_agent = create_expense_save_agent(save_tool)
    first_result = save_tool.invoke({})
    second_result = save_tool.invoke({})

    assert save_agent is not None
    assert first_result == second_result
    assert first_result["items"][0]["expense_id"] == first_result["id"]
    assert len(database.all(Expense)) == 1
    assert len(database.all(ExpenseItem)) == 1


def test_existing_sqlite_rows_are_migrated(tmp_path):
    sqlite_path = tmp_path / "crediai.db"
    connection = sqlite3.connect(sqlite_path)
    connection.execute(
        "CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, full_name TEXT, "
        "hashed_password TEXT, is_active BOOLEAN, is_admin BOOLEAN, created_at DATETIME)"
    )
    connection.execute(
        "INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?)",
        (7, "saved@example.com", "Saved User", "hashed", 1, 0, "2025-01-02 03:04:05"),
    )
    connection.commit()
    connection.close()

    database = ExcelDatabase(tmp_path / "crediai.xlsx", sqlite_path)

    user = database.get(User, 7)
    assert user is not None
    assert user.email == "saved@example.com"
    assert user.created_at == datetime(2025, 1, 2, 3, 4, 5)
    assert database.path.exists()


def test_user_creation_and_login_use_excel_storage(api_client):
    client, database = api_client

    created = client.post(
        "/users/",
        json={"email": "user@example.com", "full_name": "Test User", "password": "secure-password"},
    )
    assert created.status_code == 200
    assert created.json()["id"] == 1
    assert database.get(User, 1).email == "user@example.com"

    duplicate = client.post(
        "/users/",
        json={"email": "user@example.com", "full_name": "Test User", "password": "secure-password"},
    )
    assert duplicate.status_code == 409

    login = client.post(
        "/auth/login",
        data={"username": "user@example.com", "password": "secure-password"},
    )
    assert login.status_code == 200
    assert login.json()["access_token"]
    current_user = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {login.json()['access_token']}"},
    )
    assert current_user.status_code == 200
    assert current_user.json()["email"] == "user@example.com"


def test_user_creation_reports_locked_workbook_as_service_unavailable(api_client, monkeypatch):
    client, database = api_client

    def reject_save(_workbook):
        raise PermissionError(
            "Cannot update the workbook. Close it in Excel and retry."
        )

    monkeypatch.setattr(database, "_save", reject_save)
    response = client.post(
        "/users/",
        json={
            "email": "locked@example.com",
            "full_name": "Locked Workbook",
            "password": "secure-password",
        },
    )

    assert response.status_code == 503
    assert "Close it in Excel" in response.json()["detail"]


def test_loan_and_transaction_endpoints_write_excel_rows(api_client):
    client, database = api_client

    loan_response = client.post(
        "/loans/apply?user_id=1",
        json={"amount": 1000, "term_months": 2, "interest_rate": 0},
    )
    assert loan_response.status_code == 200
    loan_id = loan_response.json()["id"]
    repayments = database.filter(RepaymentSchedule, loan_id=loan_id)
    assert len(repayments) == 2

    transaction_response = client.post(
        "/transactions/?user_id=1",
        json={"amount": 25, "category": "food", "description": "lunch"},
    )
    assert transaction_response.status_code == 200
    transactions = client.get("/transactions/?user_id=1")
    assert transactions.status_code == 200
    assert transactions.json()[0]["amount"] == 25
