from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
import httpx

from app.controllers import expense_controller
from app.core.auth import get_current_user
from app.core.database import ExcelDatabase, get_db
from app.models.user import User
from app.schemas.expense import ExpenseCreate, ExpenseRead
from app.services.document_text import OCRUnavailableError, extract_document_text
from app.services.expense_agent import (
    ExpenseExtractionDraft,
    create_expense_save_tool,
    extract_expenses,
)

router = APIRouter()
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


@router.get("/", response_model=list[ExpenseRead])
def list_expenses(
    current_user: User = Depends(get_current_user),
    db: ExcelDatabase = Depends(get_db),
):
    return expense_controller.list_expenses(db, current_user.id)


@router.post("/extract", response_model=ExpenseExtractionDraft)
async def extract_uploaded_expenses(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    await file.close()
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File size must not exceed 10 MB.")

    try:
        document_text = extract_document_text(file.filename or "", content)
    except OCRUnavailableError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    try:
        return extract_expenses(document_text)
    except httpx.ConnectError as error:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Ollama. Start Ollama and verify the configured model.",
        ) from error


@router.post("/confirm", response_model=ExpenseRead)
def confirm_expense(
    expense_in: ExpenseCreate,
    current_user: User = Depends(get_current_user),
    db: ExcelDatabase = Depends(get_db),
):
    save_tool = create_expense_save_tool(
        db,
        current_user.id,
        expense_in,
        user_confirmed=True,
    )
    return save_tool.invoke({})
