from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class User:
    email: str
    hashed_password: str
    full_name: str | None = None
    is_active: bool = True
    is_admin: bool = False
    created_at: datetime = field(default_factory=datetime.utcnow)
    id: int = 0
