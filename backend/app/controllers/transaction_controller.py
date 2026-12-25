from app.core.database import ExcelDatabase
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate
from typing import List
from datetime import datetime


def create_transaction(db: ExcelDatabase, user_id: int, tx_in: TransactionCreate):
    tx = Transaction(user_id=user_id, amount=tx_in.amount, category=tx_in.category, description=tx_in.description)
    return db.insert(tx)


def list_transactions(db: ExcelDatabase, user_id: int, start: datetime = None, end: datetime = None, category: str = None):
    transactions = db.filter(Transaction, user_id=user_id)
    if start:
        transactions = [tx for tx in transactions if tx.created_at >= start]
    if end:
        transactions = [tx for tx in transactions if tx.created_at <= end]
    if category:
        transactions = [tx for tx in transactions if tx.category == category]
    return transactions
