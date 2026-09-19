from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.controllers import transaction_controller
from app.schemas.transaction import TransactionCreate, TransactionRead

router = APIRouter()


@router.post("/", response_model=TransactionRead)
def create_tx(user_id: int, tx_in: TransactionCreate, db: Session = Depends(get_db)):
    return transaction_controller.create_transaction(db, user_id, tx_in)


@router.get("/")
def list_tx(user_id: int, db: Session = Depends(get_db)):
    return transaction_controller.list_transactions(db, user_id)
