from pydantic import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "CrediAI"
    DATABASE_URL: str = "sqlite:///./crediai.db"
    SECRET_KEY: str = "CHANGE_ME"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    class Config:
        env_file = ".env"


settings = Settings()
