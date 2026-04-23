# Zendo — Full-Stack Task Management App

A clean, production-quality task management app built with **React 18**, **Express.js**, and **MongoDB**.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)

---

## Features

| Feature | Details |
|---|---|
| ✅ View Tasks | Filterable list (All / Active / Completed) with live counts |
| ✅ Create Task | Expandable form with title, description, priority, and due date |
| ✅ Edit Task | Inline editing — click the edit icon to update any field in-place |
| ✅ Mark Complete | Toggle checkbox with immediate visual feedback |
| ✅ Delete Task | One-click delete with success toast confirmation |
| ✅ Priority System | High / Medium / Low tags with colour-coded badges |
| ✅ Due Dates | Overdue detection with ⚠ badge on past-due tasks |
| ✅ Interactive Calendar | Monthly calendar with priority-coloured task dots |
| ✅ Optimistic UI | All actions update instantly before the server round-trip |
| ✅ Toast Notifications | Auto-dismissing success and error messages |
| ✅ Loading Skeletons | Shimmer placeholders during the initial data fetch |
| ✅ Live Stats | Total / Active / Completed / High-priority counts in the header |
| ✅ Responsive | Works on mobile and desktop |

---

## Project Structure

```
todo-app/
├── package.json                    ← Monorepo root (concurrently scripts)
│
├── backend/
│   ├── src/
│   │   ├── index.js                ← Express app + MongoDB connection
│   │   ├── models/
│   │   │   └── Todo.js             ← Mongoose schema & model
│   │   ├── controllers/
│   │   │   └── todoController.js   ← CRUD business logic
│   │   ├── routes/
│   │   │   └── todos.js            ← RESTful route definitions
│   │   └── middleware/
│   │       └── errorHandler.js     ← Centralised error handler
│   ├── .env.example
│   ├── package.json
│   └── README.md                   ← Backend setup & API docs
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── assets/
    │   │   └── logo.png            ← App logo / branding asset
    │   ├── components/
    │   │   ├── AddTodo.jsx          ← Expandable task creation form
    │   │   ├── AddTodo.module.css   ← Scoped styles for AddTodo
    │   │   ├── FilterBar.jsx        ← Status + priority filter bar
    │   │   ├── FilterBar.module.css ← Scoped styles for FilterBar
    │   │   ├── TodoItem.jsx         ← Single task row (view + edit modes)
    │   │   ├── TodoItem.module.css  ← Scoped styles for TodoItem
    │   │   ├── TodoList.jsx         ← Filtered list with tabs and empty states
    │   │   ├── TodoList.module.css  ← Scoped styles for TodoList
    │   │   ├── Toast.jsx            ← Auto-dismissing notifications
    │   │   └── Toast.module.css     ← Scoped styles for Toast
    │   ├── hooks/
    │   │   └── useTodos.js          ← All todo state + optimistic CRUD
    │   ├── services/
    │   │   └── todoService.js       ← fetch() wrapper for the REST API
    │   ├── App.js                   ← Root component — layout, calendar, stats
    │   ├── App.module.css           ← Scoped styles for App root
    │   ├── index.js                 ← React entry point — renders App into DOM
    │   └── index.css                ← Design tokens + global styles
    ├── .env.example
    ├── package.json
    └── README.md                    ← Frontend setup docs
```

---

## Quick Start

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **MongoDB** — local install **or** a free [Atlas](https://mongodb.com/cloud/atlas) cluster

---

### Option A — Run both servers together (recommended)

```bash
# 1. Enter the project root
cd todo-app

# 2. Install root tooling (concurrently)
npm install

# 3. Install backend and frontend dependencies
npm run install:all

# 4. Configure the backend environment
cp backend/.env.example backend/.env
# Open backend/.env and set your MONGODB_URI

# 5. Start both servers with one command
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |

---

### Option B — Run each service separately

**Backend** (terminal 1)
```bash
cd backend
npm install
cp .env.example .env    # then set MONGODB_URI
npm run dev             # nodemon — auto-restarts on changes
```

**Frontend** (terminal 2)
```bash
cd frontend
npm install
npm start               # opens http://localhost:3000
```

---

## MongoDB Setup

### Local MongoDB

Make sure `mongod` is running before starting the backend:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu / Debian
sudo systemctl start mongod
```

The default URI in `backend/.env` works without any changes:

```env
MONGODB_URI=mongodb://localhost:27017/todoapp
```

### MongoDB Atlas (free cloud tier)

1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. **Database Access** → create a user with the *Read and write to any database* role.
3. **Network Access** → add your IP address (or `0.0.0.0/0` for all IPs in development).
4. Click **Connect** → **Drivers** → copy the connection string.
5. Paste it into `backend/.env`:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/todoapp?retryWrites=true&w=majority
```

> **Note:** The server exits with code `1` if MongoDB is unreachable at startup. Double-check your URI, credentials, and Network Access allow-list if it won't start.

---

## Environment Variables

### Backend — `backend/.env`

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Port the Express server listens on |
| `MONGODB_URI` | `mongodb://localhost:27017/todoapp` | Full MongoDB connection string |
| `NODE_ENV` | `development` | Set to `production` to suppress stack traces in error responses |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |

### Frontend — `frontend/.env`

| Variable | Default | Description |
|---|---|---|
| `REACT_APP_API_URL` | `/api` | Base URL for API calls. Change to `http://localhost:5000/api` if you disable the CRA proxy or deploy the frontend separately. |

> **CRA proxy:** `frontend/package.json` includes `"proxy": "http://localhost:5000"`, so all `/api/*` requests are forwarded to the backend automatically in development — no CORS configuration needed.

---

## API Reference

| Method | Endpoint | Request Body | Description |
|---|---|---|---|
| `GET` | `/health` | — | Server health check |
| `GET` | `/api/todos` | — | Return all todos (newest first) |
| `POST` | `/api/todos` | `{ title, description?, priority?, due_date? }` | Create a new todo |
| `PUT` | `/api/todos/:id` | `{ title?, description?, priority?, due_date?, status? }` | Update any fields |
| `PATCH` | `/api/todos/:id/done` | — | Toggle `active` ↔ `completed` |
| `DELETE` | `/api/todos/:id` | — | Permanently delete a todo |

All endpoints return a consistent JSON envelope:

```json
{ "success": true,  "data": { } }
{ "success": false, "message": "Human-readable error" }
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

### Root

| Script | Description |
|---|---|
| `npm run install:all` | Install dependencies for both backend and frontend |
| `npm run dev` | Start both servers concurrently |
| `npm run dev:backend` | Start only the backend |
| `npm run dev:frontend` | Start only the frontend |
| `npm run build` | Production build of the frontend |
| `npm start` | Start the backend in production mode |

### Backend

| Script | Description |
|---|---|
| `npm run dev` | nodemon — auto-restarts on file changes |
| `npm start` | Production start (plain `node`) |

### Frontend

| Script | Description |
|---|---|
| `npm start` | Dev server with hot reload |
| `npm run build` | Production build in `/build` |
| `npm test` | Run the test suite |

---

## Tech Stack

| Concern | Choice | Reason |
|---|---|---|
| Frontend framework | React 18 | Component model suits a list-heavy UI; broad ecosystem |
| Styling | CSS Modules | Scoped styles, zero runtime cost, no extra dependency |
| HTTP client | Native `fetch` | Built into every modern browser; a thin wrapper covers all needs |
| State management | Custom `useTodos` hook | Sufficient at this scale; avoids Redux/Zustand boilerplate |
| Backend framework | Express.js | Minimal, flexible, well-documented |
| ODM | Mongoose | Schema validation at the data layer; Atlas-compatible |
| Dev tooling | concurrently | Single command to run both servers with colour-coded output |

---

## Assumptions & Limitations

- **No authentication** — todos are global and visible to all clients. There is no login or per-user data isolation.
- **No pagination** — `GET /api/todos` returns the full collection. Fine for personal use; add `skip`/`limit` query params for larger datasets.
- **No offline support** — requires a live network connection to the backend at all times.
- **No soft deletes** — deletion is immediate and permanent with no undo.
- **No rate limiting** — add [`express-rate-limit`](https://www.npmjs.com/package/express-rate-limit) before any public deployment.
- **Fonts from Google Fonts CDN** — an internet connection is required on first load for the typeface to render; the app falls back to system fonts without it.
- **No test coverage** beyond the CRA scaffold — unit and integration tests are the logical next step.
- **Tested on** Chrome (latest), Firefox (latest), and Safari (latest). Not tested on Internet Explorer or legacy mobile browsers.

---

## Submission Checklist

- [x] View all tasks
- [x] Create a task (title, description, priority, due date)
- [x] Edit a task inline
- [x] Toggle done / active
- [x] Delete a task
- [x] RESTful API — GET / POST / PUT / PATCH / DELETE
- [x] MongoDB persistence via Mongoose
- [x] Loading & error state handling
- [x] Client-side and server-side form validation
- [x] Optimistic UI updates
- [x] Monorepo with concurrently
- [x] Frontend README
- [x] Backend README
- [x] Demo video
- [x] Code walkthrough video
- [x] Submission form 
 