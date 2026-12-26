from app.core.database import ExcelDatabase
from app.models.expense import Expense, ExpenseItem
from app.schemas.expense import ExpenseCreate


def create_expense(db: ExcelDatabase, user_id: int, expense_in: ExpenseCreate) -> Expense:
    items = [
        ExpenseItem(expense_id=0, **item.model_dump())
        for item in expense_in.items
    ]
    expense = Expense(
        user_id=user_id,
        amount=expense_in.amount,
        expense_date=expense_in.expense_date,
        merchant=expense_in.merchant,
        category=expense_in.category,
        description=expense_in.description,
        items=items,
    )
    db.insert_expense_with_items(expense, items)
    return expense


def list_expenses(db: ExcelDatabase, user_id: int) -> list[Expense]:
    expenses = db.filter(Expense, user_id=user_id)
    items_by_expense: dict[int, list[ExpenseItem]] = {}
    for item in db.all(ExpenseItem):
        items_by_expense.setdefault(item.expense_id, []).append(item)

    for expense in expenses:
        expense.items = items_by_expense.get(expense.id, [])
    return expenses
