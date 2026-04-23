# Zendo — Backend

REST API built with **Node.js**, **Express.js**, and **MongoDB** (via Mongoose).

---

## Prerequisites

- Node.js v18 or higher
- npm v9 or higher
- MongoDB — local install **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

---

## Project Structure

```
backend/
├── src/
│   ├── index.js                  ← Express app, middleware, DB connection
│   ├── models/
│   │   └── Todo.js               ← Mongoose schema and model
│   ├── controllers/
│   │   └── todoController.js     ← CRUD business logic
│   ├── routes/
│   │   └── todos.js              ← Route-to-controller mapping
│   └── middleware/
│       └── errorHandler.js       ← Centralised error response handler
├── .env.example
├── package.json
└── README.md
```

---

## Setup & Run

```bash
# 1. Navigate to the backend directory
cd backend

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Open .env and set your MONGODB_URI (see MongoDB Connection section below)

# 4. Start the development server (auto-restarts on file changes)
npm run dev

# OR start the production server
npm start
```

The API will be available at **http://localhost:5000**.

---

## Environment Variables

Create a `.env` file in the `backend/` directory using `.env.example` as a template:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Port the Express server listens on |
| `MONGODB_URI` | `mongodb://localhost:27017/todoapp` | Full MongoDB connection string |
| `NODE_ENV` | `development` | Set to `production` to hide stack traces in responses |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |

---

## MongoDB Connection

### Option A — Local MongoDB

Make sure the `mongod` daemon is running before starting the server:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu / Debian
sudo systemctl start mongod
```

The default URI in `.env` works as-is — no changes needed:

```env
MONGODB_URI=mongodb://localhost:27017/todoapp
```

### Option B — MongoDB Atlas (free cloud tier)

1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. Go to **Database Access** → create a database user with the *Read and write to any database* role.
3. Go to **Network Access** → add your current IP address (or `0.0.0.0/0` to allow all IPs during development).
4. Click **Connect** → **Drivers** → copy the connection string.
5. Paste it into `backend/.env`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/todoapp?retryWrites=true&w=majority
```

> **Note:** The server calls `mongoose.connect()` at startup and exits with code `1` if the connection fails. If the server won't start, double-check your URI, credentials, and Network Access allow-list.

---

## API Endpoints

| Method | Endpoint | Request Body | Description |
|---|---|---|---|
| `GET` | `/health` | — | Server health check |
| `GET` | `/api/todos` | — | Get all todos (newest first) |
| `POST` | `/api/todos` | `{ title, description?, priority?, due_date? }` | Create a new todo |
| `PUT` | `/api/todos/:id` | `{ title?, description?, priority?, due_date?, status? }` | Update one or more fields |
| `PATCH` | `/api/todos/:id/done` | — | Toggle `active` ↔ `completed` |
| `DELETE` | `/api/todos/:id` | — | Permanently delete a todo |

### Response Format

All endpoints return a consistent JSON envelope:

```json
{ "success": true,  "data": { } }
{ "success": false, "message": "Human-readable error" }
```

### Example — Create a Todo

```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "priority": "high",
    "due_date": "2025-06-01"
  }'
```

---

## Data Model

```
title        String    required, 1–200 characters
description  String    optional, max 1000 characters, default ""
priority     String    "low" | "medium" | "high",  default "medium"
due_date     String    ISO date "YYYY-MM-DD" or null
status       String    "active" | "completed",      default "active"
createdAt    Date      auto-managed by Mongoose
updatedAt    Date      auto-managed by Mongoose
```

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | nodemon — auto-restarts on file changes |
| `npm start` | Production start (plain `node`) |

---

## Assumptions & Limitations

- **No authentication** — all todos are global. Any client can read, create, update, or delete any todo. Authentication/authorization would be the first addition for a multi-user production deployment.
- **No pagination** — `GET /api/todos` returns the entire collection sorted by `createdAt` descending. A `skip`/`limit` query parameter should be added for larger collections.
- **No soft deletes** — `DELETE /api/todos/:id` permanently removes the document from MongoDB. An `archivedAt` timestamp field could be added for recoverability.
- **No rate limiting** — the API does not throttle requests. Add [`express-rate-limit`](https://www.npmjs.com/package/express-rate-limit) before any public deployment.
- **`due_date` stored as a plain string** (`"YYYY-MM-DD"`) rather than a `Date` object, to avoid UTC-midnight timezone shifts for users west of UTC.
- **`status` enum instead of a `done` boolean** — leaves the door open for additional states (e.g. `"archived"`, `"in_progress"`) without a schema migration.
- **No test suite** — the current `npm test` script is a placeholder. Unit tests for controllers and integration tests against a test database are the logical next step.
- **Single-process only** — no PM2, clustering, or worker threads configured. Add process management before deploying to a production server.