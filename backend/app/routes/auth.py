from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm

from app.core.auth import get_current_user
from app.core.database import ExcelDatabase, get_db
from app.controllers import auth_controller
from app.schemas.auth import Token
from app.models.user import User
from app.schemas.user import UserRead

router = APIRouter()


@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: ExcelDatabase = Depends(get_db)):
    return auth_controller.login_for_access_token(db, form_data)


@router.get("/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(get_current_user)):
    return current_user
