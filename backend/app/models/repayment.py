from dataclasses import dataclass
from datetime import datetime


@dataclass
class RepaymentSchedule:
    loan_id: int
    due_date: datetime
    amount: float
    paid: float = 0.0
    status: str = "Pending"
    id: int = 0
