from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.routes import auth, users, loans, transactions, ml, expenses

app = FastAPI(title="CrediAI Backend")


@app.exception_handler(PermissionError)
async def handle_storage_permission_error(_, error: PermissionError):
    return JSONResponse(
        status_code=503,
        content={"detail": str(error)},
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN, "http://127.0.0.1:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(loans.router, prefix="/loans", tags=["loans"])
app.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
app.include_router(expenses.router, prefix="/expenses", tags=["expenses"])
app.include_router(ml.router, prefix="/ml", tags=["ml"])

@app.get("/")
def root():
    return {"app": "CrediAI Backend", "status": "ok"}
