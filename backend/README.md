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

On first startup, if `crediai.xlsx` does not exist, the backend copies any
existing SQLite rows from `crediai.db` into the workbook. The SQLite file is
left unchanged. Set `EXCEL_FILE` to choose another workbook path.

Excel storage is intended only for local, single-process demos. It does not
provide database-level concurrency, transactions across multiple processes, or
protection for sensitive workbook contents.
