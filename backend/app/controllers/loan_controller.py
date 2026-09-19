from sqlalchemy.orm import Session
from app.models.loan import Loan
from app.models.repayment import RepaymentSchedule
from app.schemas.loan import LoanCreate
from datetime import datetime, timedelta
from typing import List


def apply_for_loan(db: Session, user_id: int, loan_in: LoanCreate):
    loan = Loan(user_id=user_id, amount=loan_in.amount, term_months=loan_in.term_months, interest_rate=loan_in.interest_rate, status="Pending")
    db.add(loan)
    db.commit()
    db.refresh(loan)
    # generate EMI schedule
    schedule = generate_emi_schedule(loan.amount, loan.term_months, loan.interest_rate)
    for item in schedule:
        rp = RepaymentSchedule(loan_id=loan.id, due_date=item[0], amount=item[1])
        db.add(rp)
    db.commit()
    return loan


def change_loan_status(db: Session, loan_id: int, status: str):
    loan = db.query(Loan).filter(Loan.id == loan_id).first()
    if not loan:
        return None
    loan.status = status
    db.commit()
    db.refresh(loan)
    return loan


def generate_emi_schedule(amount: float, months: int, annual_rate: float) -> List[tuple]:
    # Simple fixed EMI calculation
    monthly_rate = annual_rate / 12.0 / 100.0
    if monthly_rate == 0:
        emi = amount / months
    else:
        emi = amount * (monthly_rate * (1 + monthly_rate) ** months) / ((1 + monthly_rate) ** months - 1)
    schedule = []
    start = datetime.utcnow()
    for i in range(1, months + 1):
        due = start + timedelta(days=30 * i)
        schedule.append((due, round(emi, 2)))
    return schedule
