from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class ExpenseItemCreate(BaseModel):
    name: str
    quantity: float
    unit_price: float
    line_total: float
    category: Optional[str] = None


class ExpenseCreate(BaseModel):
    amount: float
    expense_date: datetime
    merchant: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    items: List[ExpenseItemCreate] = Field(default_factory=list)


class ExpenseItemRead(ExpenseItemCreate):
    id: int
    expense_id: int


class ExpenseRead(BaseModel):
    id: int
    user_id: int
    amount: float
    expense_date: datetime
    merchant: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime
    items: List[ExpenseItemRead]

    class Config:
        orm_mode = True
