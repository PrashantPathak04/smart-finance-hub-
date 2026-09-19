from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate
from app.core import security


def create_user(db: Session, user_in: UserCreate):
    user = User(email=user_in.email, full_name=user_in.full_name, hashed_password=security.get_password_hash(user_in.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def get_user(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()


def update_user(db: Session, user_id: int, data: dict):
    user = get_user(db, user_id)
    if not user:
        return None
    for k, v in data.items():
        setattr(user, k, v)
    db.commit()
    db.refresh(user)
    return user


def delete_user(db: Session, user_id: int):
    user = get_user(db, user_id)
    if not user:
        return None
    db.delete(user)
    db.commit()
    return True
