# SubSense — FastAPI + PostgreSQL + React

AI-powered subscription manager. Migrated from Supabase to a self-hosted FastAPI backend.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, shadcn/ui, Framer Motion |
| Backend | FastAPI, SQLAlchemy, Alembic, Pydantic v2 |
| Database | PostgreSQL 16 |
| Auth | JWT (HS256), stored in localStorage |
| AI | Rule-based insights + Gemini streaming chat (optional) |

## Quick Start (Docker)

```bash
# Clone and enter
cd subsense

# Optional: set your Gemini API key for AI chat
export GEMINI_API_KEY=AIzaSy....

# Start everything
docker compose up --build
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:8000  
- API docs: http://localhost:8000/docs

## Local Development

### Backend

```bash
cd backend

# Create a virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install deps
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env: set DATABASE_URL, SECRET_KEY, GEMINI_API_KEY

# Run (tables are auto-created on startup)
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend

npm install

# Configure API URL
echo "VITE_API_URL=http://localhost:8000" > .env

npm run dev
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | — | PostgreSQL connection string |
| `SECRET_KEY` | — | JWT signing secret (use a long random string) |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `10080` | Token lifetime (7 days) |
| `GEMINI_API_KEY` | *(optional)* | Enables AI chat endpoint (Gemini Free Tier) |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origins |

### Frontend (`frontend/.env`)

| Variable | Default |
|----------|---------|
| `VITE_API_URL` | `http://localhost:8000` |

## API Reference

Full interactive docs at `/docs` (Swagger) or `/redoc`.

### Auth
- `POST /api/auth/register` — register a new user
- `POST /api/auth/login/json` — login, returns JWT
- `GET /api/auth/me` — get current user profile
- `PATCH /api/auth/me` — update profile / preferences

### Subscriptions
- `GET /api/subscriptions/` — list all subscriptions
- `POST /api/subscriptions/` — create subscription
- `PATCH /api/subscriptions/{id}` — update subscription
- `DELETE /api/subscriptions/{id}` — delete subscription

### Notifications
- `GET /api/notifications/` — list notifications
- `PATCH /api/notifications/{id}/read` — mark as read
- `PATCH /api/notifications/read-all` — mark all as read
- `DELETE /api/notifications/{id}` — delete notification

### AI
- `GET /api/ai/insights` — rule-based insights
- `POST /api/ai/chat` — Gemini streaming chat (SSE)

### Audit Logs
- `GET /api/audit-logs/` — list activity log
- `POST /api/audit-logs/` — create log entry

## Project Structure

```
subsense/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── main.py
│       ├── core/          config.py, database.py, security.py
│       ├── models/        user.py, subscription.py, other.py
│       ├── schemas/       schemas.py
│       └── routers/       auth.py, subscriptions.py, notifications.py, audit.py, ai.py
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── App.tsx
        ├── lib/api.ts          ← central API client + TypeScript types
        ├── contexts/           AuthContext.tsx, SubscriptionContext.tsx
        ├── hooks/              useEmailReminders.ts
        ├── types/              subscription.ts
        ├── components/         layout/, dashboard/, subscriptions/, settings/
        └── pages/              Dashboard, Subscriptions, Analytics, Insights,
                                Notifications, AuditLog, Profile, Settings, Auth
```
