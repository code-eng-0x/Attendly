# Attendly

Attendly is a student-focused attendance planner and academic calendar. It is organized as a small monorepo with a React/Vite frontend, an Express REST API, and a PostgreSQL schema.

## Project tree

```text
Attendly/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment and PostgreSQL pool
│   │   ├── controllers/     # Auth, account, and resource handlers
│   │   ├── middleware/      # Authentication and request validation
│   │   ├── routes/          # REST endpoints
│   │   └── utils/           # Errors, validation, attendance calculations
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql
├── docs/
│   └── SRS.md
├── shared/
│   └── attendance.js       # Calculation engine used by web and API
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   └── utils/
    ├── .env.example
    └── package.json
```

## Requirements

- Node.js 20 or newer and npm
- PostgreSQL 14 or newer (or a Neon PostgreSQL database)
- `psql` for applying the schema

## Run locally

1. Create a PostgreSQL database, then apply the schema from the repository root:

   ```bash
   createdb attendly
   psql "postgresql://postgres:YOUR_PASSWORD@localhost:5432/attendly" -f database/schema.sql
   ```

2. Configure and start the API:

   ```bash
   cd backend
   cp .env.example .env
   # Set DATABASE_URL and replace JWT_SECRET with a long random value.
   npm install
   npm run dev
   ```

   Example secret generator: `openssl rand -base64 48`. The API listens on `http://localhost:4000`; `GET /health` checks server readiness.

3. In a second terminal, configure and start the web app:

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

   Open the Vite URL (normally `http://localhost:5173`). The frontend's `VITE_API_URL` must point to the API's `/api` base URL.

## Environment variables

### `backend/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production` (default: `development`) |
| `PORT` | No | API port (default: `4000`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Signing secret, at least 32 characters |
| `JWT_EXPIRES_IN` | No | JWT lifetime accepted by `jsonwebtoken` (default: `7d`) |
| `FRONTEND_ORIGIN` | No | Exact allowed browser origin (default: `http://localhost:5173`) |
| `DB_SSL` | No | Set `true` for a TLS PostgreSQL connection |

### `frontend/.env`

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | API base URL including `/api` (default: `http://localhost:4000/api`) |

Do not commit either `.env` file. Only `.env.example` files belong in source control.

## API

All JSON responses with a body use `{ "data": ... }`. Errors use `{ "error": { "code": "...", "message": "..." } }`. Authenticated requests require `Authorization: Bearer <token>`. Dates use `YYYY-MM-DD`; times use `HH:mm` in 24-hour form; day-of-week is Sunday `0` through Saturday `6`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Health check |
| `POST` | `/api/auth/register` | No | Create account and session |
| `POST` | `/api/auth/login` | No | Sign in |
| `POST` | `/api/auth/logout` | Yes | Revoke current session |
| `GET` | `/api/account` | Yes | Get profile |
| `PATCH` | `/api/account` | Yes | Update display name |
| `PATCH` | `/api/account/password` | Yes | Change password |
| `GET, POST` | `/api/semesters` | Yes | List/create semesters |
| `PUT, DELETE` | `/api/semesters/:id` | Yes | Update/delete semester |
| `GET, POST` | `/api/subjects` | Yes | List/create subjects (`?semesterId=` filter supported) |
| `PUT, DELETE` | `/api/subjects/:id` | Yes | Update/delete subject |
| `GET, POST` | `/api/timetable` | Yes | List/create weekly class slots |
| `PUT, DELETE` | `/api/timetable/:id` | Yes | Update/delete a class slot |
| `GET, POST` | `/api/attendance` | Yes | List/create or re-mark an attendance record |
| `GET` | `/api/attendance/summary` | Yes | Per-subject counts and calculated status |
| `PUT, DELETE` | `/api/attendance/:id` | Yes | Update/delete an attendance record |
| `GET, POST` | `/api/events` | Yes | List/create academic events (`?from=&to=` date filters supported) |
| `PUT, DELETE` | `/api/events/:id` | Yes | Update/delete an event |
| `GET` | `/api/dashboard` | Yes | Dashboard attendance, today's classes, warnings, and upcoming events |

Supported event types are `holiday`, `exam`, `assignment`, and `personal`; attendance statuses are `present`, `absent`, and `cancelled`. A cancelled class is excluded from both attended and conducted counts. Reposting the same subject/date/slot updates that existing record; the database also enforces uniqueness for both scheduled and ad-hoc records.

### Example requests

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Sam Student","email":"sam@example.edu","password":"a-long-password"}'
```

Use the returned token for protected calls:

```bash
curl http://localhost:4000/api/subjects \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

## Tests and production builds

```bash
cd backend && npm test
cd ../frontend && npm run build
```

## Deployment

- **Neon:** Create the database, set the backend `DATABASE_URL`, apply `database/schema.sql` with `psql`, and set `DB_SSL=true`.
- **Render:** Create a Node web service with `backend` as the root directory, build command `npm install`, and start command `npm start`. Set the backend environment variables in Render; set `FRONTEND_ORIGIN` to the deployed Vercel origin.
- **Vercel:** Import the repository with `frontend` as the root directory and set `VITE_API_URL` to the deployed API URL ending in `/api`. The included Vercel rewrite supports React Router deep links.
- Use HTTPS in production and never expose database credentials or `JWT_SECRET` to the frontend.

See [docs/SRS.md](docs/SRS.md) for MVP requirements and boundaries.
