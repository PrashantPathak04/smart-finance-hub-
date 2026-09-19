from pydantic import BaseModel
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

    class Config:
        orm_mode = True
