# Simple Tasks

A minimal full-stack task manager. Users register, log in and manage their own private list of tasks.

Final project for **Web System Development** (Universidad Loyola, 2026/2027).

## Features

- Register, log in and log out with JWT authentication (token valid for 1 hour).
- Secure passwords: at least 8 characters with an uppercase letter, a lowercase letter and a number; stored hashed with bcrypt.
- Dashboard with full CRUD of tasks: create, list, edit the title, mark as done and delete.
- Each user only sees and changes their own tasks.
- Validation on the client and on the server, with clear error messages and loading states.
- Expired or invalid sessions are sent back to the login page.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, `fetch`, plain CSS |
| Backend | Node.js, Express 5, `cors`, `jsonwebtoken`, `bcryptjs` |
| Database | SQLite through Node's built-in `node:sqlite` module (no installation needed) |

```
simple-tasks/
├── backend/
│   ├── index.js       Express server: logging, CORS, routes, error handling
│   ├── routes.js      API endpoints, validation and the authentication middleware
│   ├── db.js          Opens the database and runs schema.sql
│   └── schema.sql     Database initialization file (tables)
└── frontend/
    └── src/
        ├── main.jsx       Client-side routes and protected route
        ├── api.js         Calls to the API and token storage
        ├── AuthPage.jsx   Login and register page
        ├── Dashboard.jsx  Task CRUD
        └── index.css      Styles
```

## Local setup

Requirements: **Node.js 22.13 or newer** (for the built-in `node:sqlite` module).

```bash
# 1. Backend (terminal 1)
cd backend
cp .env.example .env        # on Windows: copy .env.example .env
npm install
npm run dev                 # API at http://localhost:3001

# 2. Frontend (terminal 2)
cd frontend
npm install
npm run dev                 # app at http://localhost:5173
```

The database file (`backend/tasks.sqlite`) and its tables are created automatically on the first start.

| Command | Development | Production |
|---|---|---|
| Backend | `npm run dev` (restarts on changes) | `npm start` with `NODE_ENV=production` |
| Frontend | `npm run dev` (uses `.env.development`) | `npm run build` (uses `.env.production`) |

## Environment variables

**Backend** (`backend/.env`, see `.env.example`):

| Variable | Example | Description |
|---|---|---|
| `PORT` | `3001` | Port of the API |
| `NODE_ENV` | `development` | In `production`, internal error details are hidden |
| `DB_FILE` | `tasks.sqlite` | SQLite database file |
| `JWT_SECRET` | a long random string | Key used to sign the tokens |
| `CORS_ORIGIN` | `http://localhost:5173` | Frontend allowed to call the API |

**Frontend** (`frontend/.env.development` and `frontend/.env.production`):

| Variable | Example | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001/api` | Base URL of the API |

## Database schema

```mermaid
erDiagram
    users ||--o{ tasks : has
    users {
        INTEGER id PK
        TEXT email "UNIQUE, NOT NULL"
        TEXT password_hash "NOT NULL"
    }
    tasks {
        INTEGER id PK
        INTEGER user_id FK "NOT NULL, ON DELETE CASCADE"
        TEXT title "NOT NULL, 1-100 chars"
        INTEGER done "0 or 1, default 0"
    }
```

All queries are parameterized (`?` placeholders) to prevent SQL injection.

## API documentation

Base URL: `http://localhost:3001/api`. Bodies are JSON. Errors always return `{ "error": "message" }`.

| Method | Endpoint | Auth | Request body | Success response |
|---|---|---|---|---|
| POST | `/auth/register` | No | `{ "email": "a@b.com", "password": "Strong123" }` | `201` `{ "token": "..." }` |
| POST | `/auth/login` | No | `{ "email": "a@b.com", "password": "Strong123" }` | `200` `{ "token": "..." }` |
| GET | `/tasks` | Yes | — | `200` `[{ "id": 1, "title": "Buy milk", "done": false }]` |
| POST | `/tasks` | Yes | `{ "title": "Buy milk" }` | `201` `{ "id": 1, "title": "Buy milk", "done": false }` |
| PUT | `/tasks/:id` | Yes | `{ "title": "Buy bread", "done": true }` | `200` `{ "id": 1, "title": "Buy bread", "done": true }` |
| DELETE | `/tasks/:id` | Yes | — | `204` (no body) |

Protected endpoints need the header `Authorization: Bearer <token>`.

| Status | When |
|---|---|
| `400` | Invalid data (email, password rules, title, malformed JSON) |
| `401` | Wrong email or password, or missing, invalid or expired token |
| `404` | Task not found or owned by another user, or unknown endpoint |
| `409` | Email already registered |
| `500` | Unexpected server error |
