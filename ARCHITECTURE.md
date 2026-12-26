# CrediAI Architecture

## Current system

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    Visitor[User]
  end

  subgraph Frontend["Frontend — Next.js Pages Router"]
    Pages["Pages<br/>Home · Dashboard · Loans · Transactions<br/>Expenses · AI Advisor · Settings · Auth"]
    UI["Shared UI<br/>Layout · StatCard · SectionHeader"]
    Context["AppContext<br/>JWT session + theme"]
    Fixtures["Page-local sample data"]
    Api["services/api.js<br/>HTTP auth + expense calls"]
    Pages --> UI
    Pages --> Context
    Pages --> Fixtures
    Pages --> Api
  end

  subgraph Backend["Backend — FastAPI"]
    App["app.main<br/>FastAPI application"]
    Routes["Route modules<br/>auth · users · expenses<br/>loans · transactions · ml"]
    Controllers["Controllers<br/>request/business logic"]
    Schemas["Pydantic schemas"]
    Models["Dataclass records"]
    Security["Password hashing<br/>JWT creation/verification"]
    Render["PDF pages rendered<br/>as images"]
    Agent["Local vision model<br/>draft extraction"]
    ML["ML service<br/>demo placeholder predictions"]
    Store["ExcelDatabase<br/>openpyxl + in-process lock"]
    Workbook["crediai.xlsx<br/>users · loans · transactions · repayments<br/>expenses · expense_items"]
    Legacy["crediai.db<br/>one-time migration source"]

    App --> Routes
    Routes --> Controllers
    Routes --> Schemas
    Controllers --> Models
    Controllers --> Security
    Controllers --> ML
    Controllers --> Store
    Routes --> Render
    Render --> Agent
    Routes --> Store
    Store --> Workbook
    Legacy -. "copied only when workbook is absent" .-> Store
  end

  Visitor --> Pages
  Api --> App
```

## Frontend

- **Stack:** Next.js Pages Router, React, Tailwind CSS, and Recharts.
- **Pages:** `/`, `/dashboard`, `/loans`, `/transactions`, `/expenses`,
  `/ai-advisor`, `/settings`, and `/auth/{login,signup,forgot-password}`.
- **Shared UI/state:** `components/` contains the layout and reusable cards;
  `context/AppContext.js` resolves the current user from a JWT and manages
  theme state. Protected pages redirect to login when there is no valid token.
- **Live calls:** `services/api.js` connects login, signup, current-user lookup,
  expense listing, draft extraction, and confirmed expense saving to FastAPI.
  Configure `NEXT_PUBLIC_API_BASE_URL` when the backend is not at
  `http://127.0.0.1:8000`.
- **Expense flow:** upload a PDF/JPG/JPEG/PNG (up to 10 MB), edit the extracted
  draft, then explicitly confirm it. PDF pages and uploaded images go directly
  to the local vision model; a separate OCR executable is not used. The browser
  does not persist the uploaded file. The rest of the finance dashboard remains
  sample data.

## Backend

- **Stack:** FastAPI routes delegate to controller functions; Pydantic schemas
  validate API input/output, and dataclass records represent stored entities.
- **Routes:** `/auth/login`, `/auth/me`, `/users/`, `/expenses/`,
  `/expenses/extract`, `/expenses/confirm`, `/loans/`, `/transactions/`, and
  `/ml/`.
- **Authentication:** passwords are hashed with Passlib/bcrypt; login issues
  JWTs using `python-jose`.
- **ML endpoints:** credit-score, fraud, and approval endpoints currently
  return placeholder predictions.

## Persistence and data flow

The local demo stores records in `backend/crediai.xlsx`. The workbook has one
worksheet each for users, loans, transactions, and repayments. The Excel store
assigns IDs, reads/writes records, and saves through a temporary workbook file
before replacing the active file. On first startup, if the workbook does not
exist, the store copies matching rows from the legacy SQLite file when present;
it does not delete or modify the source database.

Typical backend request:

1. FastAPI matches a route and validates the request with its schema.
2. The route calls a controller with the shared Excel store.
3. The controller reads or updates records and returns dataclasses.
4. FastAPI serializes the result into the response.

Excel storage is appropriate only for a local, single-process demo. It does not
provide database-grade concurrency, multi-process transactions, or encryption
for financial data.

## Current integration gap

Authentication and expense upload/review/save are connected to FastAPI.
Dashboard, loans, transactions, AI advisor, and most settings content still
use sample data. The ML endpoints also need a real model/service before they
can provide production predictions. Logout clears the browser token; JWT
revocation and password reset are not implemented server-side.
