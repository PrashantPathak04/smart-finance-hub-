import os
import sqlite3
import threading
from dataclasses import fields
from datetime import datetime
from pathlib import Path
from typing import Any, TypeVar
from uuid import uuid4

from openpyxl import Workbook, load_workbook

from app.core.config import settings
from app.models.loan import Loan
from app.models.repayment import RepaymentSchedule
from app.models.transaction import Transaction
from app.models.user import User
from app.models.expense import Expense, ExpenseItem

Record = TypeVar("Record")

BACKEND_DIR = Path(__file__).resolve().parents[2]
WORKBOOK_PATH = Path(settings.EXCEL_FILE)
if not WORKBOOK_PATH.is_absolute():
    WORKBOOK_PATH = BACKEND_DIR / WORKBOOK_PATH

LEGACY_DATABASE_PATH = BACKEND_DIR / "crediai.db"

TABLES = {
    "users": User,
    "loans": Loan,
    "transactions": Transaction,
    "repayments": RepaymentSchedule,
    "expenses": Expense,
    "expense_items": ExpenseItem,
}
MODEL_TO_SHEET = {model: sheet for sheet, model in TABLES.items()}
SHEET_HEADERS = {
    "users": ("id", "email", "full_name", "hashed_password", "is_active", "is_admin", "created_at"),
    "loans": ("id", "user_id", "amount", "term_months", "interest_rate", "status", "created_at"),
    "transactions": ("id", "user_id", "amount", "category", "description", "created_at"),
    "repayments": ("id", "loan_id", "due_date", "amount", "paid", "status"),
    "expenses": (
        "id",
        "user_id",
        "amount",
        "expense_date",
        "merchant",
        "category",
        "description",
        "created_at",
    ),
    "expense_items": (
        "id",
        "expense_id",
        "name",
        "quantity",
        "unit_price",
        "line_total",
        "category",
    ),
}
DATETIME_FIELDS = {"created_at", "due_date", "expense_date"}
BOOLEAN_FIELDS = {"is_active", "is_admin"}


class ExcelDatabase:
    _lock = threading.RLock()

    def __init__(self, path: Path, legacy_database_path: Path | None = None):
        self.path = Path(path)
        self.legacy_database_path = legacy_database_path
        self.initialize()

    def initialize(self) -> None:
        with self._lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            if self.path.exists():
                workbook = load_workbook(self.path)
                try:
                    if self._ensure_sheets(workbook):
                        self._save(workbook)
                finally:
                    workbook.close()
                return

            workbook = self._new_workbook()
            try:
                if self.legacy_database_path and self.legacy_database_path.exists():
                    self._copy_sqlite_data(workbook, self.legacy_database_path)
                self._save(workbook)
            finally:
                workbook.close()

    def all(self, model: type[Record]) -> list[Record]:
        sheet_name = self._sheet_for(model)
        with self._lock:
            workbook = load_workbook(self.path, read_only=True, data_only=True)
            try:
                worksheet = workbook[sheet_name]
                return [
                    self._record_from_row(model, dict(zip(SHEET_HEADERS[sheet_name], row)))
                    for row in worksheet.iter_rows(min_row=2, values_only=True)
                    if row and row[0] is not None
                ]
            finally:
                workbook.close()

    def filter(self, model: type[Record], **criteria: Any) -> list[Record]:
        return [
            record
            for record in self.all(model)
            if all(getattr(record, name) == value for name, value in criteria.items())
        ]

    def find_one(self, model: type[Record], **criteria: Any) -> Record | None:
        return next(iter(self.filter(model, **criteria)), None)

    def get(self, model: type[Record], record_id: int) -> Record | None:
        return self.find_one(model, id=record_id)

    def insert(self, record: Record) -> Record:
        self.insert_many([record])
        return record

    def insert_many(self, records: list[Record]) -> None:
        if not records:
            return

        with self._lock:
            workbook = load_workbook(self.path)
            try:
                self._append_records(workbook, records)
                self._save(workbook)
            finally:
                workbook.close()

    def insert_loan_with_repayments(self, loan: Loan, repayments: list[RepaymentSchedule]) -> None:
        with self._lock:
            workbook = load_workbook(self.path)
            try:
                loan.id = self._next_id(workbook["loans"])
                for repayment in repayments:
                    repayment.loan_id = loan.id
                self._append_records(workbook, [loan, *repayments])
                self._save(workbook)
            finally:
                workbook.close()

    def insert_expense_with_items(self, expense: Expense, items: list[ExpenseItem]) -> None:
        with self._lock:
            workbook = load_workbook(self.path)
            try:
                expense.id = self._next_id(workbook["expenses"])
                expense.items = items
                for item in items:
                    item.expense_id = expense.id
                self._append_records(workbook, [expense, *items])
                self._save(workbook)
            finally:
                workbook.close()

    def update(self, record: Record) -> bool:
        sheet_name = self._sheet_for(type(record))
        with self._lock:
            workbook = load_workbook(self.path)
            try:
                worksheet = workbook[sheet_name]
                headers = SHEET_HEADERS[sheet_name]
                for row_index in range(2, worksheet.max_row + 1):
                    if worksheet.cell(row=row_index, column=1).value == record.id:
                        for column_index, value in enumerate(self._row_values(record, headers), start=1):
                            worksheet.cell(row=row_index, column=column_index, value=value)
                        self._save(workbook)
                        return True
                return False
            finally:
                workbook.close()

    def delete(self, model: type[Record], record_id: int) -> bool:
        sheet_name = self._sheet_for(model)
        with self._lock:
            workbook = load_workbook(self.path)
            try:
                worksheet = workbook[sheet_name]
                for row_index in range(2, worksheet.max_row + 1):
                    if worksheet.cell(row=row_index, column=1).value == record_id:
                        worksheet.delete_rows(row_index)
                        self._save(workbook)
                        return True
                return False
            finally:
                workbook.close()

    def _new_workbook(self) -> Workbook:
        workbook = Workbook()
        workbook.active.title = "users"
        for sheet_name in TABLES:
            worksheet = workbook[sheet_name] if sheet_name == "users" else workbook.create_sheet(sheet_name)
            worksheet.append(SHEET_HEADERS[sheet_name])
        return workbook

    def _ensure_sheets(self, workbook: Workbook) -> bool:
        changed = False
        for sheet_name, headers in SHEET_HEADERS.items():
            if sheet_name not in workbook.sheetnames:
                worksheet = workbook.create_sheet(sheet_name)
                worksheet.append(headers)
                changed = True
                continue
            worksheet = workbook[sheet_name]
            actual_headers = tuple(cell.value for cell in worksheet[1][: len(headers)])
            if actual_headers == (None,) * len(headers):
                worksheet.append(headers)
                changed = True
            elif actual_headers != headers:
                raise ValueError(
                    f"Unexpected headers in Excel sheet '{sheet_name}': {actual_headers!r}"
                )
        return changed

    def _copy_sqlite_data(self, workbook: Workbook, database_path: Path) -> None:
        database_uri = database_path.resolve().as_uri() + "?mode=ro"
        connection = sqlite3.connect(database_uri, uri=True)
        connection.row_factory = sqlite3.Row
        try:
            for sheet_name, model in TABLES.items():
                exists = connection.execute(
                    "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?",
                    (sheet_name,),
                ).fetchone()
                if not exists:
                    continue
                headers = SHEET_HEADERS[sheet_name]
                rows = connection.execute(f'SELECT * FROM "{sheet_name}"').fetchall()
                worksheet = workbook[sheet_name]
                for row in rows:
                    values = {name: row[name] for name in headers if name in row.keys()}
                    record = self._record_from_row(model, values)
                    worksheet.append(self._row_values(record, headers))
        finally:
            connection.close()

    def _record_from_row(self, model: type[Record], values: dict[str, Any]) -> Record:
        normalized = {}
        for item in fields(model):
            if item.name not in values:
                continue
            value = values[item.name]
            if value is not None and item.name in DATETIME_FIELDS and isinstance(value, str):
                value = datetime.fromisoformat(value)
            elif value is not None and item.name in BOOLEAN_FIELDS:
                value = bool(value)
            normalized[item.name] = value
        return model(**normalized)

    def _row_values(self, record: Record, headers: tuple[str, ...]) -> list[Any]:
        return [getattr(record, name) for name in headers]

    def _append_records(self, workbook: Workbook, records: list[Record]) -> None:
        next_ids: dict[str, int] = {}
        for record in records:
            sheet_name = self._sheet_for(type(record))
            worksheet = workbook[sheet_name]
            headers = SHEET_HEADERS[sheet_name]
            row_ids = [
                int(row[0])
                for row in worksheet.iter_rows(min_row=2, max_col=1, values_only=True)
                if row[0] is not None
            ]
            next_id = next_ids.get(sheet_name, max(row_ids, default=0) + 1)
            if not getattr(record, "id", 0):
                record.id = next_id
                next_ids[sheet_name] = next_id + 1
            elif record.id in row_ids:
                raise ValueError(f"Duplicate {sheet_name} id: {record.id}")
            else:
                next_ids[sheet_name] = max(next_id, record.id + 1)
            worksheet.append(self._row_values(record, headers))

    def _next_id(self, worksheet: Any) -> int:
        row_ids = [
            int(row[0])
            for row in worksheet.iter_rows(min_row=2, max_col=1, values_only=True)
            if row[0] is not None
        ]
        return max(row_ids, default=0) + 1

    def _save(self, workbook: Workbook) -> None:
        temporary_path = self.path.with_name(f".{self.path.stem}.{uuid4().hex}.tmp.xlsx")
        try:
            workbook.save(temporary_path)
            try:
                os.replace(temporary_path, self.path)
            except PermissionError as error:
                raise PermissionError(
                    f"Cannot update '{self.path}'. Close the workbook in Excel and verify "
                    "that this folder is writable, then retry."
                ) from error
        finally:
            if temporary_path.exists():
                temporary_path.unlink()

    def _sheet_for(self, model: type[Any]) -> str:
        try:
            return MODEL_TO_SHEET[model]
        except KeyError as error:
            raise TypeError(f"Unsupported Excel record type: {model!r}") from error


excel_database = ExcelDatabase(WORKBOOK_PATH, LEGACY_DATABASE_PATH)


def get_db() -> ExcelDatabase:
    return excel_database
