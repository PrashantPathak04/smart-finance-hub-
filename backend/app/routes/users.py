from fastapi import APIRouter, Depends, HTTPException
from app.core.database import ExcelDatabase, get_db
from app.controllers import user_controller
from app.models.user import User
from app.schemas.user import UserCreate, UserRead

router = APIRouter()


@router.post("/", response_model=UserRead)
def create_user(user_in: UserCreate, db: ExcelDatabase = Depends(get_db)):
    if db.find_one(User, email=user_in.email):
        raise HTTPException(status_code=409, detail="A user with this email already exists")
    return user_controller.create_user(db, user_in)


@router.get("/{user_id}", response_model=UserRead)
def read_user(user_id: int, db: ExcelDatabase = Depends(get_db)):
    user = user_controller.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
