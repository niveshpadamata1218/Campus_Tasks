# CampusTask testing

## Automated commands

Run commands from the project root:

```bash
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend audit
npm --prefix frontend audit
```

The backend API tests use Supertest with an in-memory MongoDB, so they do not need an Atlas account. The test dependency downloads its MongoDB binary on the first run. The separate database failure test attempts a local connection with a short timeout and confirms the connection error is surfaced.

## Automated coverage

| Scenario | Automated coverage |
|---|---|
| Create a valid task | `POST /api/tasks` returns `201` and a persisted task |
| Create without title | Returns `400` with a title validation message |
| Create with whitespace-only title | Returns `400` |
| Create without subject | Returns `400` with a subject validation message |
| Create without due date | Returns `400` with a due-date validation message |
| Create with invalid priority | Returns `400` |
| Create with impossible date | Returns `400` |
| Retrieve all tasks | `GET /api/tasks` returns an array |
| Retrieve one valid task | `GET /api/tasks/:id` returns the task |
| Retrieve an invalid ID | Returns `400` |
| Update a task | `PUT /api/tasks/:id` returns the updated values |
| Reject an invalid status | Returns `400` |
| Delete a task | `DELETE /api/tasks/:id` succeeds; later lookup returns `404` |
| Filter by status/priority/subject/title | Combined query returns only matching tasks |
| Dashboard statistics | Counts match inserted task statuses |
| Overdue filtering and stats | Past-due unfinished task is returned and counted |
| Upcoming deadline count | Task due tomorrow is returned and counted |
| Empty database | Task list is `[]`; counts are zero |
| Database connection failure | Connection helper rejects rather than reporting success |
| Health check | Returns `200` with database connected |
| Client task filtering | Search, subject, due-date order, and overdue behavior |

## Assessment requirement status

| Requirement/scenario | Result | Evidence or limitation |
|---|---|---|
| Practical student assignment/deadline tracker | PASS | Dashboard and task workflows are implemented. |
| React frontend and responsive pages | PASS | Dashboard, task list, create/edit, details, and not-found routes are implemented; manual browser checks covered the core task flow. |
| Express REST API and CRUD | PASS | Supertest exercises create, read, update, and delete endpoints. |
| MongoDB data model and persistence | PASS (automated) | API suite uses MongoDB Memory Server; a real MongoDB Atlas connection has not been verified here. |
| Required fields and invalid date/value rejection | PASS | API tests cover missing title, subject, due date, whitespace-only title, impossible date, invalid priority, and invalid status. |
| Invalid ID and missing task responses | PASS | API tests assert `400` for malformed IDs and `404` for missing records. |
| Search, filters, sorting, overdue, and statistics | PASS | API and utility tests cover these behaviors. |
| Build, lint, and automated tests | PASS | Current results are listed below. |
| Public GitHub repository | PASS | [niveshpadamata1218/Campus_Tasks](https://github.com/niveshpadamata1218/Campus_Tasks) exists and the `main` branch is pushed. |
| Live deployment URLs | NOT REQUIRED | The supplied assessment email asks for a public GitHub repository but does not require deployment links. |
| Code0 activity evidence | PASS | Four check categories are documented: backend API validation tests, frontend utility tests, frontend lint, and frontend production build. Backend and frontend test results were reported within the same validation session; lint and build have separate task evidence. |
| Configured MongoDB connection health | PASS | Started the backend from the local environment and `/api/health` returned `200` with database status `ok`; automated CRUD tests use MongoDB Memory Server, so Atlas persistence across restarts is not covered. |

## Manual browser walkthrough

The frontend was run against a temporary Express API backed by MongoDB Memory Server. A task was created, its status changed, the task edited, search and status filters applied, and deletion confirmed. The task list returned to its empty state afterward.

| Browser scenario | Result |
|---|---|
| Create task and open details | PASS |
| Change task status | PASS |
| Edit task title and save | PASS |
| Search and filter by status | PASS |
| Confirm deletion and return to empty list | PASS |
| Open an unknown route and show Not Found page | PASS |
| Mobile menu opens/closes at 390px viewport | PASS |
| Horizontal overflow at 390px viewport | PASS (none observed) |

## Postman collection setup

Set a Postman environment variable:

```text
baseUrl = http://localhost:5000/api
```

Use the following requests. For requests needing an ID, copy `_id` from the create response into `taskId`.

### 1. Create a valid task

`POST {{baseUrl}}/tasks`

```json
{
  "title": "Biology lab report",
  "subject": "Biology",
  "description": "Write the results section",
  "dueDate": "2027-01-20",
  "priority": "High",
  "status": "Pending"
}
```

Expected: `201 Created`, `{ "success": true, "data": { "_id": "...", "title": "Biology lab report", ... } }`.

### 2. Create without a title

`POST {{baseUrl}}/tasks`

```json
{
  "subject": "Biology",
  "dueDate": "2027-01-20"
}
```

Expected: `400 Bad Request`, `{ "success": false, "error": { "message": "title is required." } }`.

### 3. Create without a due date

`POST {{baseUrl}}/tasks`

```json
{
  "title": "Biology lab report",
  "subject": "Biology"
}
```

Expected: `400 Bad Request`, error message states that `dueDate` is required.

### 4. Retrieve all and filter tasks

`GET {{baseUrl}}/tasks`

Expected: `200 OK`, `data` is an array (empty when no tasks exist).

Filter example:

`GET {{baseUrl}}/tasks?status=Pending&priority=High&subject=Biology&search=lab&sort=asc`

Expected: `200 OK`, `data` contains matching tasks ordered by due date. `GET {{baseUrl}}/tasks?overdue=true` lists past-due tasks that are not completed.

### 5. Retrieve a task by ID

`GET {{baseUrl}}/tasks/{{taskId}}`

Expected: `200 OK`, task object in `data`. A malformed ID returns `400`; a well-formed ID for a missing task returns `404`.

### 6. Update a task

`PUT {{baseUrl}}/tasks/{{taskId}}`

```json
{
  "title": "Biology lab report",
  "subject": "Biology",
  "description": "Results and conclusion",
  "dueDate": "2027-01-22",
  "priority": "Medium",
  "status": "In Progress"
}
```

Expected: `200 OK`, updated task in `data`.

### 7. Dashboard statistics

`GET {{baseUrl}}/tasks/stats`

Expected: `200 OK`, `data` includes `total`, `pending`, `inProgress`, `completed`, `overdue`, `upcoming`, and up to five `upcomingTasks`.

### 8. Delete a task

`DELETE {{baseUrl}}/tasks/{{taskId}}`

Expected: `200 OK`, `{ "success": true, "message": "Task deleted successfully." }`. Retrieving the deleted ID then returns `404`.

### 9. Health and database failure

- `GET {{baseUrl}}/health` returns `200` when the API is connected to MongoDB.
- To check startup failure manually, stop or misconfigure MongoDB and run `npm --prefix backend run dev`. The server should print a startup error and exit rather than accept requests with a fake success response.

## Results

Results are recorded after running the checks in the current workspace:

| Check | Result |
|---|---|
| Backend Supertest/API suite | Passed: 9 tests, 0 failures |
| Frontend Vitest utility suite | Passed: 4 tests, 0 failures |
| Frontend lint | Passed |
| Frontend production build | Passed |
| Backend dependency audit | Passed: 0 vulnerabilities |
| Frontend dependency audit | Passed: 0 vulnerabilities |

