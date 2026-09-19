from pydantic import BaseModel
from typing import Optional, List
from datetime import date


class LoanCreate(BaseModel):
    amount: float
    term_months: int
    interest_rate: float


class LoanRead(BaseModel):
    id: int
    user_id: int
    amount: float
    term_months: int
    interest_rate: float
    status: str

    class Config:
        orm_mode = True


class RepaymentItem(BaseModel):
    due_date: date
    amount: float


class EMIPlan(BaseModel):
    schedule: List[RepaymentItem]
