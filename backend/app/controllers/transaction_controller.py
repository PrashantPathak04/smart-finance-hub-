from sqlalchemy.orm import Session
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate
from typing import List
from datetime import datetime


def create_transaction(db: Session, user_id: int, tx_in: TransactionCreate):
    tx = Transaction(user_id=user_id, amount=tx_in.amount, category=tx_in.category, description=tx_in.description)
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


def list_transactions(db: Session, user_id: int, start: datetime = None, end: datetime = None, category: str = None):
    q = db.query(Transaction).filter(Transaction.user_id == user_id)
    if start:
        q = q.filter(Transaction.created_at >= start)
    if end:
        q = q.filter(Transaction.created_at <= end)
    if category:
        q = q.filter(Transaction.category == category)
    return q.all()
