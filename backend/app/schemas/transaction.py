from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class TransactionCreate(BaseModel):
    amount: float
    category: Optional[str] = None
    description: Optional[str] = None


class TransactionRead(TransactionCreate):
    id: int
    user_id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
