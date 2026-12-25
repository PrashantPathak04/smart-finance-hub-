# CrediAI Architecture

## Current system

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    Visitor[User]
  end

  subgraph Frontend["Frontend — Next.js Pages Router"]
    Pages["Pages<br/>Home · Dashboard · Loans · Transactions<br/>AI Advisor · Settings · Auth"]
    UI["Shared UI<br/>Layout · StatCard · SectionHeader"]
    Context["AppContext<br/>mock user + theme"]
    Fixtures["Page-local sample data"]
    MockApi["services/api.js<br/>canned mock responses"]
    Pages --> UI
    Pages --> Context
    Pages --> Fixtures
    MockApi -. "not currently called by pages" .-> Pages
  end

  subgraph Backend["Backend — FastAPI"]
    App["app.main<br/>FastAPI application"]
    Routes["Route modules<br/>auth · users · loans<br/>transactions · ml"]
    Controllers["Controllers<br/>request/business logic"]
    Schemas["Pydantic schemas"]
    Models["Dataclass records"]
    Security["Password hashing<br/>JWT creation/verification"]
    ML["ML service<br/>demo placeholder predictions"]
    Store["ExcelDatabase<br/>openpyxl + in-process lock"]
    Workbook["crediai.xlsx<br/>users · loans · transactions · repayments"]
    Legacy["crediai.db<br/>one-time migration source"]

    App --> Routes
    Routes --> Controllers
    Routes --> Schemas
    Controllers --> Models
    Controllers --> Security
    Controllers --> ML
    Controllers --> Store
    Store --> Workbook
    Legacy -. "copied only when workbook is absent" .-> Store
  end

  Visitor --> Pages
  Pages -. "live HTTP integration is not wired yet" .-> App
```

## Frontend

- **Stack:** Next.js Pages Router, React, Tailwind CSS, and Recharts.
- **Pages:** `/`, `/dashboard`, `/loans`, `/transactions`, `/ai-advisor`,
  `/settings`, and `/auth/{login,signup,forgot-password}`.
- **Shared UI/state:** `components/` contains the layout and reusable cards;
  `context/AppContext.js` holds demo user and theme state.
- **Data:** most page data is hard-coded. `services/api.js` returns mock
  promises and is not currently used by the pages. Login and signup navigate
  to the dashboard without calling the backend.

## Backend

- **Stack:** FastAPI routes delegate to controller functions; Pydantic schemas
  validate API input/output, and dataclass records represent stored entities.
- **Routes:** `/auth/login`, `/users/`, `/loans/`, `/transactions/`, and `/ml/`.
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

The frontend is a visual prototype and does not send requests to FastAPI yet.
To connect it, replace the mock API functions with HTTP calls, configure the
backend URL and CORS policy, then wire login, signup, dashboard, loans, and
transactions pages to their corresponding endpoints. The ML pages also need a
real model/service before they can provide production predictions.
