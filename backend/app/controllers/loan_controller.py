from app.core.database import ExcelDatabase
from app.models.loan import Loan
from app.models.repayment import RepaymentSchedule
from app.schemas.loan import LoanCreate
from datetime import datetime, timedelta
from typing import List


def apply_for_loan(db: ExcelDatabase, user_id: int, loan_in: LoanCreate):
    loan = Loan(user_id=user_id, amount=loan_in.amount, term_months=loan_in.term_months, interest_rate=loan_in.interest_rate, status="Pending")
    schedule = generate_emi_schedule(loan.amount, loan.term_months, loan.interest_rate)
    repayments = [
        RepaymentSchedule(loan_id=0, due_date=due_date, amount=amount)
        for due_date, amount in schedule
    ]
    db.insert_loan_with_repayments(loan, repayments)
    return loan


def change_loan_status(db: ExcelDatabase, loan_id: int, status: str):
    loan = db.get(Loan, loan_id)
    if not loan:
        return None
    loan.status = status
    return loan if db.update(loan) else None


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
