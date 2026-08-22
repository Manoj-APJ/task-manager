# Taskie — Task Manager

A MERN stack task management app. Create tasks, filter by status or priority, and see a chart of how many tasks you completed each day.

**Live demo:** https://task-manager-gilt-one-15.vercel.app

---

## Table of Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [API reference](#api-reference)
7. [Design choices](#design-choices)
8. [Deployment](#deployment)

---

## Features

- Sign up and log in with email and password.
- Create, edit, and delete tasks with a title, description, status, priority, and due date.
- Filter tasks by status (`Todo`, `In Progress`, `Done`) or priority (`Low`, `Medium`, `High`). Search by title.
- Switch between a **Table view** and a **Board (Kanban) view**.
- Toggle a task as done — the UI updates immediately without waiting for the server (optimistic update).
- **Analytics view** — a bar chart showing how many tasks you completed per day over the last 7 days.

---

## Tech stack

| Layer | What's used |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, React Router v6 |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB Atlas (or local MongoDB) |
| Auth | JWT, bcrypt |

---

## Project structure

```
task-manager/
├── backend/
│   └── src/
│       ├── config/db.js                  # MongoDB connection
│       ├── controllers/
│       │   ├── authController.js         # Signup, login, get profile
│       │   ├── taskController.js         # CRUD + toggle complete
│       │   └── analyticsController.js    # Summary stats + daily counts
│       ├── middleware/
│       │   ├── authMiddleware.js         # JWT verification
│       │   └── errorMiddleware.js        # Central error handler
│       ├── models/
│       │   ├── User.js
│       │   └── Task.js                   # Task schema + compound indexes
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── taskRoutes.js
│       │   └── analyticsRoutes.js
│       └── server.js
├── frontend/
│   └── src/
│       ├── api/client.js                 # fetch wrapper — injects auth header
│       ├── components/
│       │   ├── BoardView.jsx             # Kanban columns
│       │   ├── CompletionChart.jsx       # 7-day bar chart
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx              # Total / completed / pending today cards
│       │   ├── TableView.jsx
│       │   ├── TaskModal.jsx             # Create + edit modal
│       │   ├── Toast.jsx
│       │   └── Skeletons.jsx             # Loading placeholders
│       ├── context/
│       │   ├── AuthContext.jsx           # Token + user state
│       │   └── ThemeContext.jsx          # Dark / light mode
│       ├── hooks/
│       │   ├── useApi.js
│       │   └── useDebounce.js            # 300 ms delay for search
│       └── pages/
│           ├── DashboardPage.jsx
│           ├── LoginPage.jsx
│           └── SignupPage.jsx
├── vercel.json
└── README.md
```

---

## Getting started

**Prerequisites:** Node.js v18+, and a MongoDB Atlas account or local MongoDB.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env   # fill in the values below
npm run dev            # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev            # http://localhost:5173
```

---

## Environment variables

### `backend/.env`

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign tokens. Use a long random string. |
| `PORT` | No | Defaults to `5000` |
| `CORS_ORIGIN` | No | Allowed frontend origin(s), comma-separated. Defaults to localhost and the Vercel URL. |

### `frontend/.env`

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | No | Backend API URL, e.g. `https://your-api.onrender.com/api`. If omitted, defaults to `/api`. |

---

## API reference

Protected routes require an `Authorization: Bearer <token>` header.

All errors return:
```json
{ "error": { "message": "...", "code": "..." } }
```

---

### Auth — `/api/auth`

#### `POST /api/auth/signup`

**Body:**
```json
{ "name": "Jane", "email": "jane@example.com", "password": "mypassword123" }
```

- `email` — required, valid format, stored as lowercase
- `password` — required, min 8 characters, stored as bcrypt hash
- `name` — optional

**201 response:**
```json
{
  "token": "eyJ...",
  "user": { "id": "...", "name": "Jane", "email": "jane@example.com", "createdAt": "..." }
}
```

**Errors:** `INVALID_EMAIL` (400), `INVALID_PASSWORD` (400), `EMAIL_EXISTS` (400)

---

#### `POST /api/auth/login`

**Body:** `{ "email": "...", "password": "..." }`

**200 response:** same shape as signup.

**Errors:** `MISSING_CREDENTIALS` (400), `INVALID_CREDENTIALS` (401)

> Both "email not found" and "wrong password" return the same `INVALID_CREDENTIALS` error to avoid leaking which emails exist.

---

#### `GET /api/auth/me` 🔒

Returns the current user's profile. Called on app load to validate a stored token.

**200 response:**
```json
{ "user": { "id": "...", "name": "...", "email": "...", "createdAt": "..." } }
```

**Errors:** `UNAUTHORIZED` (401), `TOKEN_EXPIRED` (401), `NOT_FOUND` (404)

---

### Tasks — `/api/tasks` 🔒

All task routes are scoped to the logged-in user.

---

#### `POST /api/tasks`

**Body:**
```json
{
  "title": "Write tests",
  "description": "...",
  "status": "Todo",
  "priority": "High",
  "dueDate": "2026-08-31"
}
```

| Field | Required | Values |
|---|---|---|
| `title` | Yes | Non-empty string, max 200 chars |
| `status` | No | `Todo` (default), `In Progress`, `Done` |
| `priority` | No | `Low`, `Medium` (default), `High` |
| `dueDate` | No | ISO date string or `null` |

If `status` is `Done`, `completedAt` is set to the current time automatically.

**201 response:** the created task object.

---

#### `GET /api/tasks`

**Query params:**

| Param | Default | Description |
|---|---|---|
| `status` | — | `Todo`, `In Progress`, or `Done`. Omit for all. |
| `priority` | — | `Low`, `Medium`, or `High`. Omit for all. |
| `search` | — | Case-insensitive title match |
| `dueToday` | — | `true` to return only incomplete tasks due today |
| `page` | `1` | Page number |
| `limit` | `10` | Tasks per page, max 100 |
| `sortBy` | `createdAt` | `createdAt`, `dueDate`, or `priority` |
| `order` | `desc` | `asc` or `desc` |

**200 response:**
```json
{ "tasks": [...], "totalCount": 42, "page": 1, "totalPages": 3 }
```

---

#### `PUT /api/tasks/:id`

Send only the fields you want to update.

Changing `status` to `Done` sets `completedAt`. Changing it away from `Done` clears `completedAt`.

**200 response:** the updated task object.

**Errors:** `INVALID_ID` (400), `INVALID_TITLE` (400), `NOT_FOUND` (404)

---

#### `DELETE /api/tasks/:id`

**200 response:** `{ "message": "Task deleted successfully", "id": "..." }`

**Errors:** `INVALID_ID` (400), `NOT_FOUND` (404)

---

#### `PATCH /api/tasks/:id/complete`

Toggles the task between `Done` and `Todo`. No request body needed.

- Not done → sets `status: Done` and records `completedAt`
- Done → sets `status: Todo` and clears `completedAt`

**200 response:** the updated task object.

---

### Analytics — `/api/tasks/analytics` 🔒

---

#### `GET /api/tasks/analytics/summary`

Returns overall task counts for the stat cards on the dashboard.

**200 response:**
```json
{
  "total": 25,
  "completed": 10,
  "pending": 15,
  "completionPercentage": 40,
  "pendingToday": 3
}
```

`pendingToday` = incomplete tasks whose `dueDate` is today.

---

#### `GET /api/tasks/analytics/daily?days=7`

Returns completed task counts per day for the last N days (max 30). Always returns exactly `days` entries — days with no completions are included with `completedCount: 0`.

**200 response:**
```json
[
  { "date": "2026-08-16", "completedCount": 0 },
  { "date": "2026-08-17", "completedCount": 2 },
  ...
]
```

---

### Health — `GET /api/health`

Public. Returns server and database status.

```json
{ "status": "ok", "database": "connected", "timestamp": "..." }
```

---

### Error codes

| Code | Status | Meaning |
|---|---|---|
| `UNAUTHORIZED` | 401 | Token missing or invalid |
| `TOKEN_EXPIRED` | 401 | Token has expired (7-day lifetime) |
| `NOT_FOUND` | 404 | Resource not found or belongs to another user |
| `INVALID_ID` | 400 | URL ID is not a valid MongoDB ObjectId |
| `VALIDATION_ERROR` | 400 | Mongoose schema validation failed |
| `DUPLICATE_KEY` | 400 | Unique constraint violated (e.g. email already in use) |
| `DATABASE_UNAVAILABLE` | 503 | MongoDB not connected |

---

## Design choices

**JWT auth** — tokens are self-contained so the server doesn't need to store session state. Tokens expire after 7 days; an expired token triggers auto-logout on the next page load.

**bcrypt** — passwords are hashed before saving (10 salt rounds). Login errors never say whether the email or password was wrong specifically — that would let someone enumerate registered emails.

**Optimistic UI** — toggling complete or deleting a task updates the UI immediately. The previous state is kept in memory and restored if the server request fails.

**Compound indexes** — the `Task` model indexes `{ userId, status }`, `{ userId, priority }`, `{ userId, dueDate }`, and `{ userId, createdAt }`. Since every query filters by `userId` first, these indexes let MongoDB skip full collection scans.

**`$facet` for analytics** — the summary endpoint gets total, completed, pending, and pendingToday counts in a single MongoDB aggregation query instead of four separate queries.

**Debounced search** — the search input waits 300 ms after you stop typing before hitting the API, so it doesn't fire a request on every keystroke.

**Route order matters** — in `server.js`, `/api/tasks/analytics` is mounted before `/api/tasks`. If it were the other way around, Express would match `analytics` as a task `/:id` and throw an `INVALID_ID` error.

---

## Deployment

### Frontend (Vercel)

1. Import the repo. Set **Root Directory** to `frontend`.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add env var: `VITE_API_BASE_URL` = `https://your-backend.com/api`
4. Deploy.

The `vercel.json` rewrite rule redirects all paths to `index.html` so React Router works on page refresh.

### Backend (Render / Railway / Fly.io)

1. Deploy the `backend/` folder. Start command: `npm start`.
2. Set env vars: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN` (your Vercel URL).
3. Check it's running at `/api/health`.

> On Render's free tier the server sleeps after inactivity. Use a cron ping to `/api/health` every few minutes to keep it awake.
