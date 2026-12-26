from pydantic import BaseModel, ConfigDict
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
    model_config = ConfigDict(from_attributes=True)


class RepaymentItem(BaseModel):
    due_date: date
    amount: float


class EMIPlan(BaseModel):
    schedule: List[RepaymentItem]
