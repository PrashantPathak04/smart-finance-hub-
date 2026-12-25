from app.core.database import ExcelDatabase
from app.models.user import User
from app.schemas.user import UserCreate
from app.core import security


def create_user(db: ExcelDatabase, user_in: UserCreate):
    user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=security.get_password_hash(user_in.password),
    )
    return db.insert(user)


def get_user(db: ExcelDatabase, user_id: int):
    return db.get(User, user_id)


def update_user(db: ExcelDatabase, user_id: int, data: dict):
    user = get_user(db, user_id)
    if not user:
        return None
    for k, v in data.items():
        setattr(user, k, v)
    return user if db.update(user) else None


def delete_user(db: ExcelDatabase, user_id: int):
    return db.delete(User, user_id)
