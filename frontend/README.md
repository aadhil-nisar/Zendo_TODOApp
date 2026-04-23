# Zendo — Frontend

The React 18 client for the Zendo task management app.

---

## Tech Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | React 18 | Component model suits a list-heavy UI; broad ecosystem |
| Styling | CSS Modules | Scoped styles, zero runtime cost, no extra dependency |
| HTTP client | Native `fetch` | Built into every modern browser; a thin wrapper covers all needs |
| State management | Custom `useTodos` hook | Sufficient at this scale; avoids Redux/Zustand boilerplate |

---

## Project Structure

```
frontend/
├── public/
│   └── index.html                  ← HTML shell
├── src/
│   ├── assets/
│   │   └── logo.png                ← App logo / branding asset
│   ├── components/
│   │   ├── AddTodo.jsx             ← Expandable task creation form
│   │   ├── AddTodo.module.css      ← Scoped styles for AddTodo
│   │   ├── FilterBar.jsx           ← Status + priority filter bar
│   │   ├── FilterBar.module.css    ← Scoped styles for FilterBar
│   │   ├── TodoItem.jsx            ← Single task row (view + edit modes)
│   │   ├── TodoItem.module.css     ← Scoped styles for TodoItem
│   │   ├── TodoList.jsx            ← Filtered list with tabs and empty states
│   │   ├── TodoList.module.css     ← Scoped styles for TodoList
│   │   ├── Toast.jsx               ← Auto-dismissing notifications
│   │   └── Toast.module.css        ← Scoped styles for Toast
│   ├── hooks/
│   │   └── useTodos.js             ← All todo state + optimistic CRUD
│   ├── services/
│   │   └── todoService.js          ← fetch() wrapper for the REST API
│   ├── App.js                      ← Root component — layout, calendar, stats
│   ├── App.module.css              ← Scoped styles for App root
│   ├── index.js                    ← React entry point — renders App into DOM
│   └── index.css                   ← Design tokens + global styles
├── .env.example
├── package.json
└── README.md
```

---

## Quick Start

### Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- Backend server running on `http://localhost:5000`

---

### Setup & Run

```bash
# 1. Enter the frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env

# 4. Start the dev server
npm start
```

The app opens at **http://localhost:3000** automatically.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `REACT_APP_API_URL` | `/api` | Base URL for API calls. Change to `http://localhost:5000/api` if you disable the CRA proxy or deploy the frontend separately. |

> **CRA proxy:** `package.json` includes `"proxy": "http://localhost:5000"`, so all `/api/*` requests are forwarded to the backend automatically in development — no CORS configuration needed.

---

## Components

| Component | Description |
|---|---|
| `AddTodo` | Expandable form for creating tasks with title, description, priority, and due date |
| `FilterBar` | Status (All / Active / Completed) and priority filter controls |
| `TodoItem` | Single task row — supports inline editing, toggle complete, and delete |
| `TodoList` | Renders the filtered task list with tabs and empty state messages |
| `Toast` | Auto-dismissing success and error notification banners |

---

## Hooks & Services

| File | Description |
|---|---|
| `hooks/useTodos.js` | Central state hook — manages all todo data, optimistic updates, and API calls |
| `services/todoService.js` | Thin `fetch()` wrapper that maps to every backend REST endpoint |

---

## Available Scripts

| Script | Description |
|---|---|
| `npm start` | Dev server with hot reload at http://localhost:3000 |
| `npm run build` | Production build output in `/build` |
| `npm test` | Run the test suite |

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

## Assumptions & Limitations

- **No authentication** — todos are global and visible to all clients.
- **No offline support** — requires a live connection to the backend.
- **Fonts from Google Fonts CDN** — falls back to system fonts without an internet connection.
- **No test coverage** beyond the CRA scaffold — unit and integration tests are the logical next step.
- **Tested on** Chrome (latest), Firefox (latest), and Safari (latest).