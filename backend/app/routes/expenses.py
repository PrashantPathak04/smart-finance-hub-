from fastapi import APIRouter, Depends

from app.controllers import expense_controller
from app.core.database import ExcelDatabase, get_db
from app.schemas.expense import ExpenseCreate, ExpenseRead

router = APIRouter()


@router.post("/", response_model=ExpenseRead)
def create_expense(
    user_id: int,
    expense_in: ExpenseCreate,
    db: ExcelDatabase = Depends(get_db),
):
    return expense_controller.create_expense(db, user_id, expense_in)


@router.get("/", response_model=list[ExpenseRead])
def list_expenses(user_id: int, db: ExcelDatabase = Depends(get_db)):
    return expense_controller.list_expenses(db, user_id)
