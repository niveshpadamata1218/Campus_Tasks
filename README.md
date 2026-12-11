# CampusTask

CampusTask is a student assignment and deadline tracker. It gives students one place to record coursework, see deadlines, and keep assignment status up to date.

> **Deployment status:** The app is prepared for local development and deployment, but it has not been published to Vercel or Render. Add the real deployment links below after deploying your own accounts and MongoDB Atlas cluster.

## Features

- Dashboard with total, pending, in-progress, completed, overdue, and upcoming task counts.
- Create, view, edit, delete, and change the status of tasks.
- Search by title; filter by status, priority, and subject; sort by due date; show overdue items.
- Form and API validation with useful error messages.
- Loading indicators, empty states, success/error notifications, and delete confirmation.
- Responsive navigation and layout for desktop and mobile.

## Technology

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router, Axios, Lucide React.
- **Backend:** Node.js, Express, JavaScript, Mongoose.
- **Database:** MongoDB Atlas (MongoDB URI supplied through an environment variable).
- **Tests:** Vitest for frontend utilities; Node's test runner and Supertest for the API, using an in-memory MongoDB for repeatable API tests.
- **Deployment configuration:** Vercel rewrite for the client-side routes and a Render Blueprint for the API.

## Architecture

The browser renders pages and reusable components. Pages call the Axios service layer, which communicates with the REST API. Express routes direct validated requests to controllers. Controllers use the Mongoose `Task` model, and Mongoose persists data in MongoDB. Shared frontend providers load the task list/statistics and display notifications.

```text
Browser
  └── React pages/components
       └── services/taskService.js (Axios)
            └── Express routes → controllers → Mongoose Task model
                                                 └── MongoDB Atlas
```

### Folder structure

```text
Campus_Tasks/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Layout, forms, task cards, badges, feedback UI
│   │   ├── hooks/            # Context access hooks
│   │   ├── pages/            # Dashboard, task list, add/edit/details, 404
│   │   ├── providers/        # Shared task state and toast notifications
│   │   ├── services/         # Axios client and task API functions
│   │   └── utils/            # Task date/filter helpers and tests
│   ├── package.json
│   ├── .env.example
│   └── vercel.json
├── backend/
│   ├── config/               # MongoDB connection
│   ├── controllers/          # CRUD and statistics logic
│   ├── middleware/           # Not-found and centralized error handling
│   ├── models/               # Mongoose Task model
│   ├── routes/               # REST endpoints
│   ├── test/                 # API and database connection tests
│   ├── utils/                # Validation, API errors, async wrapper
│   ├── package.json
│   ├── .env.example
├── README.md
├── TESTING.md
├── CODE0_USAGE.md
├── render.yaml
└── .gitignore
```

## Data model

`Task` uses Mongoose timestamps, so `createdAt` and `updatedAt` are managed automatically.

| Field | Type | Validation |
|---|---|---|
| `title` | String | Required, trimmed, up to 120 characters |
| `subject` | String | Required, trimmed, up to 80 characters |
| `description` | String | Optional, up to 1,000 characters |
| `dueDate` | Date | Required; API accepts a valid `YYYY-MM-DD` |
| `priority` | String | `Low`, `Medium`, or `High`; defaults to `Medium` |
| `status` | String | `Pending`, `In Progress`, or `Completed`; defaults to `Pending` |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Overdue status is calculated from the due date and current task status; it is not duplicated as stored data. The dashboard's upcoming window is today through the next seven days (UTC date boundary), excluding completed tasks.

## API

Base URL in local development: `http://localhost:5000/api`

Successful responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "error": { "message": "..." } }`.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Reports API/database readiness |
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks` | List tasks; supports `search`, `status`, `priority`, `subject`, `sort=asc\|desc`, and `overdue=true\|false` |
| `GET` | `/tasks/stats` | Dashboard counts and up to five upcoming tasks |
| `GET` | `/tasks/:id` | Retrieve one task |
| `PUT` | `/tasks/:id` | Replace editable fields on a task |
| `DELETE` | `/tasks/:id` | Delete a task |

### Example: create a task

```http
POST /api/tasks
Content-Type: application/json
```

```json
{
  "title": "Biology lab report",
  "subject": "Biology",
  "description": "Complete the results and conclusion sections.",
  "dueDate": "2027-01-20",
  "priority": "High",
  "status": "Pending"
}
```

Expected status: `201 Created`.

```json
{
  "success": true,
  "data": {
    "_id": "TASK_OBJECT_ID",
    "title": "Biology lab report",
    "subject": "Biology",
    "description": "Complete the results and conclusion sections.",
    "dueDate": "2027-01-20T00:00:00.000Z",
    "priority": "High",
    "status": "Pending",
    "createdAt": "2026-12-11T00:00:00.000Z",
    "updatedAt": "2026-12-11T00:00:00.000Z"
  }
}
```

The ID and timestamps above illustrate the response shape; use values returned by your API.

## Local setup

Requirements: Node.js `20.19+` and npm. Create a MongoDB Atlas cluster or use a local MongoDB instance.

1. Copy `backend/.env.example` to `backend/.env`, then set `MONGODB_URI` to your own connection string. Never commit the real `.env`.
2. Copy `frontend/.env.example` to `frontend/.env`.
3. Install and start the backend:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. In a second terminal, install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Open the Vite URL (normally `http://localhost:5173`). The backend health endpoint is `http://localhost:5000/api/health`.

The backend exits with an explicit startup error if `MONGODB_URI` is missing or MongoDB cannot be reached. The frontend displays an API connection error until the backend is available.

## Environment variables

### Backend (`backend/.env`)

| Name | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | Local API port; Render supplies its own port |
| `MONGODB_URI` | Atlas connection URI | MongoDB connection; secret |
| `CLIENT_URL` | `http://localhost:5173` | Allowed browser origin(s), comma-separated |
| `NODE_ENV` | `development` | Environment mode |

### Frontend (`frontend/.env`)

| Name | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API base URL |

Only `VITE_` variables are exposed to browser code. Do not put database credentials in frontend variables.

## Tests

See [TESTING.md](./TESTING.md) for scenario coverage, Postman request examples, and expected responses.

```bash
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

## Deployment

### Render API

Create a Render Blueprint from the root `render.yaml` or create a Node web service with `backend` as its root directory. Set `MONGODB_URI` to the Atlas connection string and `CLIENT_URL` to the deployed Vercel origin. Keep the database URI private.

### Vercel frontend

Import the project and set the Vercel project root to `frontend`. Configure `VITE_API_URL` to the deployed Render API URL followed by `/api` (for example `https://your-service.onrender.com/api`). The frontend's `vercel.json` rewrites browser routes to `index.html`.

### Live links

- Frontend: not deployed yet.
- Backend: not deployed yet.

### Screenshots

The images below were captured from the running frontend connected to the temporary in-memory API used for local verification. Their task records are test data and are not included in the repository database.

![CampusTask dashboard](./frontend/public/campustask-dashboard.png)

![CampusTask task list and filters](./frontend/public/campustask-tasks.png)

## Common local issues

- **`MONGODB_URI is not configured`:** Copy `backend/.env.example` to `backend/.env` and set your own Atlas or local MongoDB URI.
- **MongoDB connection timeout:** Check that the URI, username, password, and database name are correct. In Atlas, allow the development machine's IP in Network Access; for deployment, configure Atlas access for the Render service.
- **Frontend shows a network/CORS error:** Start the backend and check that `VITE_API_URL` points to its `/api` URL and `CLIENT_URL` matches the frontend origin exactly.
- **Port already in use:** Set a free `PORT` in `backend/.env`. If changing the backend port, update `VITE_API_URL` to match.
- **First backend test run takes longer:** `mongodb-memory-server` downloads its MongoDB test binary once, then reuses the local cache.

## AI-assisted development record

Code0 was used to review task API validation and run tests, and to run frontend lint. Evidence screenshots: [validation prompt](./docs/code0-evidence/code0-validation-prompt.png), [validation results](./docs/code0-evidence/code0-validation-results.png), and [frontend lint result](./docs/code0-evidence/code0-frontend-lint.png). The activity details and independent verification are in [CODE0_USAGE.md](./CODE0_USAGE.md). Two activities are currently evidenced; the assessment asks for 3–5, so record at least one additional real Code0 activity before submission. Do not claim suggested or unperformed work.

## Known limitations and submission status

- No authentication or multi-user task ownership is implemented; this is a single-user assessment project.
- The automated API suite uses an in-memory MongoDB. Configure and verify your own Atlas URI before relying on hosted persistence.
- The Vercel and Render configuration is prepared, but public deployment URLs and a public GitHub repository still need to be created and added here.
- Code0 evidence currently documents two activities; add at least one more performed and verified activity to meet the requested 3–5.
