from fastapi import FastAPI
from app.routes import auth, users, loans, transactions, ml
from app.core.database import engine, Base

app = FastAPI(title="CrediAI Backend")

# Create DB tables (for demo; use migrations in prod)
Base.metadata.create_all(bind=engine)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(loans.router, prefix="/loans", tags=["loans"])
app.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
app.include_router(ml.router, prefix="/ml", tags=["ml"])

@app.get("/")
def root():
    return {"app": "CrediAI Backend", "status": "ok"}
