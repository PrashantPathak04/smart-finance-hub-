from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Loan:
    user_id: int
    amount: float
    term_months: int
    interest_rate: float
    status: str = "Pending"
    created_at: datetime = field(default_factory=datetime.utcnow)
    id: int = 0
