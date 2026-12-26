from dataclasses import dataclass, field
from datetime import datetime

@dataclass
class ExpenseItem:
    expense_id: int
    name: str
    quantity: float
    unit_price: float
    line_total: float
    category: str | None = None
    id: int = 0


@dataclass
class Expense:
    user_id: int
    amount: float
    expense_date: datetime
    merchant: str | None = None
    category: str | None = None
    description: str | None = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    id: int = 0
    items: list[ExpenseItem] = field(default_factory=list)