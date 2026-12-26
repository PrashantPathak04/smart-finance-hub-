# CrediAI Backend

FastAPI backend for the CrediAI fintech project. Local data is stored in
`crediai.xlsx`, with one worksheet per entity.

## Run locally on Windows

From PowerShell:

```powershell
cd C:\Users\patha\code\smart-finance-hub-\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open <http://127.0.0.1:8000/docs> for the API docs.

## Frontend login and expense upload

Start the frontend from `frontend` with `npm run dev`. By default it calls
`http://127.0.0.1:8000`; set `NEXT_PUBLIC_API_BASE_URL` before starting Next.js
to use a different backend URL. The backend allows `http://localhost:3000` by
default; set `FRONTEND_ORIGIN` in the backend `.env` if the frontend uses a
different origin.

The expense page accepts PDF, JPG, JPEG, and PNG files up to 10 MB. Scanned
documents use the Tesseract executable in addition to the Python dependencies
installed from `requirements.txt`. Install Tesseract separately and make sure
its executable is available on `PATH`. Text-based PDFs do not require OCR.
Uploads are extracted into editable drafts and are saved only after the user
confirms them.

## Local expense draft agent

Install and start Ollama, then download the configured model:

```powershell
ollama pull qwen2.5:7b
```

Optionally set `OLLAMA_MODEL` and `OLLAMA_BASE_URL` in `.env`. The defaults are
`qwen2.5:7b` and `http://localhost:11434`.

`app.services.expense_agent.extract_expenses(document_text)` accepts text that
has already been extracted from a bill or statement and returns draft expenses.
It does not read files or save expenses; review the returned drafts before
passing them to the expense API.

For an explicitly confirmed bill, `create_expense_save_tool` binds the reviewed
bill and user ID into a save tool. Pass it to `create_expense_save_agent` only
after the user confirms; the tool saves the bound bill and its items to Excel.

On first startup, if `crediai.xlsx` does not exist, the backend copies any
existing SQLite rows from `crediai.db` into the workbook. The SQLite file is
left unchanged. Set `EXCEL_FILE` to choose another workbook path.

Excel storage is intended only for local, single-process demos. It does not
provide database-level concurrency, transactions across multiple processes, or
protection for sensitive workbook contents.
