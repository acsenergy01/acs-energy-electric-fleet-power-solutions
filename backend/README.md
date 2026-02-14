# ACS Energy Backend API

Express + TypeScript backend aligned with `database_schema.sql`, `acs_energy_system_architecture.md`, and `sample_api_routes.ts`.

## Prerequisites

- Node.js 18+
- PostgreSQL 15+ (run `database_schema.sql` from project root)

## Setup

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, JWT_SECRET, etc.
npm install
```

## Database

From project root:

```bash
psql -U postgres -d acs_energy -f database_schema.sql
```

Default admin (change after first login):

- Email: `admin@acsenergy.com`
- Password: `Admin@123`

## Run

```bash
npm run dev   # tsx watch on port 4000
# or
npm run build && npm start
```

## API Base: `http://localhost:4000/api`

### Public (no auth)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/public/assessment/start` | Start assessment (multipart: state, discom, consumerNumber?, billFile?) |
| POST | `/api/public/assessment/site-details` | Update site details + get savings preview |
| GET | `/api/public/assessment/:id/preview` | Get assessment preview |
| POST | `/api/public/assessment/unlock-report` | Lead capture + unlock report |
| GET | `/api/public/config/:type` | Config for dropdowns (`states` or `discoms`; discoms support `?parent=MH`) |

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Body: `{ email, password }` |
| POST | `/api/auth/register` | Body: `{ email, password, fullName?, phone?, company? }` |

### Admin (Bearer token required)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/leads` | List leads (query: status, stage, assignedTo, fromDate, toDate, page, limit) |
| GET | `/api/admin/leads/:id` | Lead detail + files, activities, communications, reports |
| PUT | `/api/admin/leads/:id` | Update lead (status, stage, priority, assigned_to, notes, internal_notes) |
| GET | `/api/admin/analytics/overview` | Dashboard metrics, leads by status/stage, trends, top states |

### Health

- `GET /health` → `{ status: "ok", timestamp }`

## Project structure

```
backend/
├── src/
│   ├── config/          # Env and config
│   ├── lib/              # db, auth, validation, file-storage, calculations, email
│   ├── middleware/       # auth, errorHandler, validate, upload
│   ├── controllers/      # public assessment, config, auth, admin leads/analytics
│   ├── services/        # assessment, config, auth, leads, analytics
│   ├── routes/           # Mounted under /api
│   ├── types/            # DB row types
│   ├── app.ts
│   └── index.ts
├── .env.example
├── package.json
└── tsconfig.json
```

## Environment (.env)

- `DATABASE_URL` – PostgreSQL connection string
- `PORT` – API port (default 4000)
- `FRONTEND_URL` – CORS origin (e.g. http://localhost:3000)
- `JWT_SECRET`, `JWT_EXPIRY` – Auth
- `UPLOAD_DIR` – Local uploads (default ./uploads)
