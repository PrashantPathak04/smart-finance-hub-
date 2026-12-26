from fastapi import APIRouter, Depends

from app.controllers import expense_controller
from app.core.database import ExcelDatabase, get_db
from app.schemas.expense import ExpenseRead

router = APIRouter()


@router.get("/", response_model=list[ExpenseRead])
def list_expenses(user_id: int, db: ExcelDatabase = Depends(get_db)):
    return expense_controller.list_expenses(db, user_id)
