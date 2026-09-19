# CrediAI Backend

FastAPI backend scaffold for the CrediAI fintech project.

Run locally:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Notes:
- Uses SQLAlchemy for ORM. Configure `DATABASE_URL` in environment.
- Alembic migrations are recommended (not included here).