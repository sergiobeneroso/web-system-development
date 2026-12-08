# Workout Journal

Full-stack strength-training journal. Each user registers, logs in and keeps a private log of their workouts and of the exercises in each one (sets, reps and weight).

Final project for **Web System Development** (Universidad Loyola, 2026/2027).

## Features

- Registration and login with JWT authentication; passwords hashed with bcrypt.
- Full CRUD of **workouts** (title, date, optional duration and notes).
- Full CRUD of **exercises** inside each workout (name, sets, reps, optional weight and notes).
- Each user only sees and edits their own data (authorization is checked in every SQL query).
- Validation on both sides: Zod in the backend, custom validation in the frontend.
- Loading, error and empty states on every page; expired sessions redirect to the login page.
- Responsive, mobile-first design with plain CSS.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router 7, axios, plain CSS |
| Backend | Node.js, Express 5 (ES modules), MVC structure |
| Database | PostgreSQL 17 (Docker), `pg` driver with hand-written parameterized SQL (no ORM) |
| Validation | Zod (backend), custom validators (frontend) |
| Auth | jsonwebtoken (HS256, 1 h expiry), bcrypt |

## Project structure

```
final-project/
├── docker-compose.yml        PostgreSQL 17 container
├── backend/
│   ├── index.js              Express app: middleware order and routes
│   ├── db/                   init.sql (schema), seed.sql (demo data), pool.js (connection)
│   ├── routes/               URL -> controller
│   ├── controllers/          request handling: validation, status codes, responses
│   ├── models/               SQL queries
│   ├── schemas/              Zod schemas
│   ├── middlewares/          authenticate, requestLogger, unknownEndpoint, errorHandler
│   └── utils/                validation helpers
└── frontend/
    └── src/
        ├── main.jsx, router.jsx
        ├── api/              axios client (interceptors) and services
        ├── context/          AuthContext + AuthProvider
        ├── components/       Layout, ProtectedRoute, ExerciseForm
        ├── pages/            Login, Register, Dashboard, WorkoutForm, WorkoutDetail, NotFound
        └── utils/            validators, API error helpers
```

## Getting started

### Prerequisites

- **Node.js 22.12 or newer** (Vite requires `^20.19.0 || >=22.12.0`; the backend uses `--env-file`).
- **Docker** with Docker Compose.
- Ports **5173** (frontend), **3001** (backend) and **5432** (PostgreSQL) free.

### 1. Start the database

From the `final-project/` folder:

```bash
docker compose up -d
```

The first time the volume is empty, PostgreSQL runs `backend/db/init.sql` (tables) and then `backend/db/seed.sql` (demo data) automatically.

> **Port 5432 already in use?** (for example, a local PostgreSQL installation) Choose another host port and use the same value as `DB_PORT` in `backend/.env`:
>
> ```bash
> POSTGRES_PORT=5436 docker compose up -d                       # bash
> $env:POSTGRES_PORT=5436; docker compose up -d                 # PowerShell
> ```

To reset the database to the seed data: `docker compose down -v` and then `docker compose up -d` again (`-v` deletes the volume).

### 2. Start the backend

```bash
cd backend
cp .env.example .env      # then edit .env: set JWT_SECRET (and DB_PORT if you changed it)
npm install
npm run dev               # http://localhost:3001
```

Generate a random `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Check that the API and the database are connected: http://localhost:3001/api/health

### 3. Start the frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Open http://localhost:5173 and log in with the demo user.

### Demo user

| Username | Email | Password |
|---|---|---|
| `demo` | `demo@example.com` | `Password123` |

It has three workouts (Legs, Upper A, Upper B) with their exercises. You can log in with the username or the email.

### Scripts

| Folder | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Starts the API and restarts it on file changes (`node --watch`) |
| backend | `npm start` | Starts the API without watching (production-like) |
| frontend | `npm run dev` | Vite dev server with hot reload |
| frontend | `npm run build` | Production build in `frontend/dist/` (uses `.env.production`) |
| frontend | `npm run preview` | Serves the production build locally |
| frontend | `npm run lint` | Lints the code with oxlint |

## Environment variables

### Backend (`backend/.env`, not committed; template in `backend/.env.example`)

| Variable | Example | Description |
|---|---|---|
| `PORT` | `3001` | Port the API listens on |
| `NODE_ENV` | `development` | `production` hides error details (500 responses and stack traces) |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port (must match the host port in Docker Compose) |
| `DB_USER` | `workout` | Database user (as in `docker-compose.yml`) |
| `DB_PASSWORD` | `workout` | Database password (as in `docker-compose.yml`) |
| `DB_NAME` | `workout_journal` | Database name |
| `CORS_ORIGIN` | `http://localhost:5173` | The only origin allowed by CORS (the frontend) |
| `JWT_SECRET` | *(long random string)* | Secret used to sign and verify the tokens |

### Frontend (`frontend/.env.development` and `frontend/.env.production`, committed)

| Variable | Example | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001/api` | Base URL of the API used by axios |

Everything prefixed with `VITE_` ends up in the JavaScript sent to the browser, so these files must never contain secrets.

## Data model

```mermaid
erDiagram
    USERS ||--o{ WORKOUTS : "logs"
    WORKOUTS ||--o{ EXERCISES : "contains"

    USERS {
        serial id PK
        varchar username UK "3-30 chars"
        varchar email UK "stored in lowercase"
        text password_hash "bcrypt"
        timestamptz created_at
    }
    WORKOUTS {
        serial id PK
        integer user_id FK "ON DELETE CASCADE"
        varchar title "max 100"
        date workout_date
        integer duration_min "optional, > 0"
        text notes "optional"
        timestamptz created_at
        timestamptz updated_at
    }
    EXERCISES {
        serial id PK
        integer workout_id FK "ON DELETE CASCADE"
        varchar name "max 100"
        integer sets "> 0"
        integer reps "> 0"
        numeric weight_kg "0 = bodyweight"
        text notes "optional"
    }
```

- A user has many workouts, and a workout has many exercises (two one-to-many relationships).
- Deleting a user deletes their workouts, and deleting a workout deletes its exercises (`ON DELETE CASCADE`).
- `CHECK` constraints enforce positive sets, reps and duration and a non-negative weight. An index on `workouts (user_id, workout_date)` speeds up each user's list.

## API

Base URL: `http://localhost:3001/api`. Requests and responses use JSON.

Protected endpoints (🔒) require the header `Authorization: Bearer <token>`, where `<token>` is the one returned by register or login.

| Method | Endpoint | 🔒 | Description | Success |
|---|---|---|---|---|
| GET | `/health` | | API and database status | 200 |
| POST | `/auth/register` | | Create an account; returns a token | 201 |
| POST | `/auth/login` | | Log in with username or email; returns a token | 200 |
| GET | `/auth/me` | 🔒 | Current user from the token | 200 |
| GET | `/workouts` | 🔒 | List the user's workouts (newest first, with `exercise_count`) | 200 |
| GET | `/workouts/:id` | 🔒 | One workout with its `exercises` array | 200 |
| POST | `/workouts` | 🔒 | Create a workout | 201 |
| PUT | `/workouts/:id` | 🔒 | Replace a workout | 200 |
| DELETE | `/workouts/:id` | 🔒 | Delete a workout and its exercises | 204 |
| POST | `/workouts/:id/exercises` | 🔒 | Add an exercise to a workout | 201 |
| PUT | `/exercises/:id` | 🔒 | Replace an exercise | 200 |
| DELETE | `/exercises/:id` | 🔒 | Delete an exercise | 204 |

### Request bodies

**Register**: `POST /auth/register`

```json
{ "username": "alice", "email": "alice@example.com", "password": "Secret123" }
```

- `username`: 3–30 characters.
- `email`: a valid email address.
- `password`: 8–72 characters, with at least one uppercase letter, one lowercase letter and one number.

**Login**: `POST /auth/login`

```json
{ "identifier": "alice", "password": "Secret123" }
```

`identifier` is the username or the email.

Register and login both respond with:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": 2, "username": "alice", "email": "alice@example.com" }
}
```

Register also includes `created_at` in `user`. The token contains `{ id, username }` and expires after 1 hour.

**Workout**: `POST /workouts` and `PUT /workouts/:id`

```json
{ "title": "Legs", "workout_date": "2026-12-01", "duration_min": 70, "notes": "Felt strong" }
```

- `title`: required, at most 100 characters.
- `workout_date`: required, in `YYYY-MM-DD` format.
- `duration_min`: optional; an integer from 1 to 1440, or `null`.
- `notes`: optional; at most 1000 characters, or `null`.

**Exercise**: `POST /workouts/:id/exercises` and `PUT /exercises/:id`

```json
{ "name": "Squat", "sets": 5, "reps": 5, "weight_kg": 100, "notes": null }
```

- `name`: required, at most 100 characters.
- `sets`: an integer from 1 to 100.
- `reps`: an integer from 1 to 1000.
- `weight_kg`: optional; from 0 to 9999.99. It defaults to 0, which means bodyweight.
- `notes`: optional.

Example response of `GET /workouts/1`:

```json
{
  "id": 1,
  "title": "Legs",
  "workout_date": "2026-12-01",
  "duration_min": 70,
  "notes": "Felt strong on squats",
  "created_at": "2026-12-08T18:11:33.358Z",
  "updated_at": "2026-12-08T18:11:33.358Z",
  "exercises": [
    { "id": 1, "workout_id": 1, "name": "Squat", "sets": 5, "reps": 5, "weight_kg": 100, "notes": null }
  ]
}
```

### Errors

All errors are returned as JSON with an `error` field. Validation errors also list the problem in each field:

```json
{
  "error": "Username must be at least 3 characters long",
  "details": [{ "field": "username", "message": "Username must be at least 3 characters long" }]
}
```

| Status | When |
|---|---|
| 400 | Invalid body (Zod), malformed JSON or malformed id |
| 401 | Missing, invalid or expired token; wrong login credentials |
| 404 | The resource does not exist **or belongs to another user** (the API does not reveal which), or the endpoint does not exist |
| 409 | Username or email already registered |
| 500 | Unexpected server error (details hidden when `NODE_ENV=production`) |

## Security notes

- Passwords are stored only as bcrypt hashes (cost 10); the hash is never returned by the API.
- Every query uses parameters (`$1`, `$2`…), never string concatenation, so SQL injection is not possible.
- The owner of a new workout is always the user in the token, never a `user_id` sent in the body. Every read, update and delete filters by `user_id`. Exercises are checked through their parent workout with a `JOIN`.
- CORS only allows the frontend origin defined in `CORS_ORIGIN`.
- The JWT is stored in `localStorage` and sent as a Bearer token. Logout removes it on the client, since the server keeps no sessions. A `401` on any protected request logs the user out and redirects to `/login`.
- Hiding protected pages in the frontend (`ProtectedRoute`) only improves the user experience. The real protection is the `authenticate` middleware in the backend.
- `.env` files with secrets are ignored by git.
