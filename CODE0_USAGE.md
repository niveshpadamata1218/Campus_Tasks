# Code0 development evidence

The following activities are documented from the Code0 screenshots supplied for this project. The screenshots are kept in [`docs/code0-evidence/`](./docs/code0-evidence/). Results labelled “Code0 reported” are what the screenshot shows; separate command results below were run in this workspace as follow-up verification.

## Activity 1 — Review task API validation and run tests

- **Code0 task:** Review task API validation and existing backend tests; check invalid-input behavior and run the backend test suite.
- **What Code0 did:** Inspected the task validation and API test files, summarized the validation rules, and reported running the backend suite.
- **Code0-reported result:** Backend tests passed, 9 reported and 0 failures; Code0 also reported 4 frontend utility tests passing.
- **Evidence — prompt:**

  ![Code0 task API validation prompt](./docs/code0-evidence/code0-validation-prompt.png)

- **Evidence — Code0 result:**

  ![Code0 task API validation results](./docs/code0-evidence/code0-validation-results.png)

- **Independent follow-up:** Ran `npm --prefix backend test` after adding explicit blank-title, invalid-priority, and missing-subject assertions: **PASS, 9 tests, 0 failures**.

## Activity 2 — Run frontend utility tests

- **Code0 task:** As part of the validation review, run the frontend utility test suite and report its result.
- **What Code0 did:** Reported the result of the Vitest suite covering overdue detection, combined task filters, sorting, and API date conversion.
- **Code0-reported result:** **PASS, 4 tests**.
- **Evidence:** [Code0 validation results](./docs/code0-evidence/code0-validation-results.png).
- **Independent follow-up:** Ran `npm --prefix frontend test`: **PASS, 4 tests, 0 failures**.

## Activity 3 — Run frontend lint

- **Code0 task:** Run `npm --prefix frontend run lint` and report PASS or FAIL.
- **What Code0 did:** Ran the frontend lint command.
- **Code0-reported result:** PASS.
- **Evidence:**

  ![Code0 frontend lint PASS result](./docs/code0-evidence/code0-frontend-lint.png)

- **Independent follow-up:** Ran `npm --prefix frontend run lint`: **PASS**.

## Activity 4 — Verify the frontend production build

- **Code0 task:** Run `npm --prefix frontend run build`; do not edit files or open/read `.env` files; report PASS or FAIL.
- **What Code0 did:** Ran the frontend production build and reported the exact command and result.
- **Code0-reported result:** **PASS**.
- **Evidence:** ![CodeZero frontend production build PASS result](./docs/code0-evidence/code0-frontend-build.png)
- **Independent follow-up:** Ran `npm --prefix frontend run build` in this workspace: **PASS**, 2,307 modules transformed.

## Assessment evidence status

Four concrete Code0 check categories are documented: backend API validation tests, frontend utility tests, frontend lint, and the production build. The backend and frontend test results were reported within the same validation session; lint and the build have separate task evidence. Keep that distinction clear when describing the activities.

## How to describe the work in an interview

Explain the task you gave Code0, which files or commands it inspected, what result it reported, and how you checked the result yourself. The tests and lint output—not the AI summary alone—are the verification evidence.
