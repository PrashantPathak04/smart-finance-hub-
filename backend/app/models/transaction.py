from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Transaction:
    user_id: int
    amount: float
    category: str | None = None
    description: str | None = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    id: int = 0
