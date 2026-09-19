from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.controllers import loan_controller
from app.schemas.loan import LoanCreate, LoanRead

router = APIRouter()


@router.post("/apply", response_model=LoanRead)
def apply_loan(user_id: int, loan_in: LoanCreate, db: Session = Depends(get_db)):
    loan = loan_controller.apply_for_loan(db, user_id, loan_in)
    return loan


@router.post("/{loan_id}/status")
def set_status(loan_id: int, status: str, db: Session = Depends(get_db)):
    loan = loan_controller.change_loan_status(db, loan_id, status)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    return loan
