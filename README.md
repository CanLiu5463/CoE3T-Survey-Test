# Co-E3T questionnaire

## Publish on GitHub Pages

1. Extract the ZIP archive and open the extracted folder.
2. In your GitHub repository, choose **Add file**, then **Upload files**.
3. Upload the contents directly to the repository root, with `index.html` at the top level,
   and commit the files to `main`.
4. In **Settings → Pages**, select **Deploy from a branch**, then choose
   **main** and **/ (root)** and save. Open **Visit site** after deployment.

## Local preview

For local testing, run `python3 -m http.server 8000` in this directory and open
`http://localhost:8000`. The page uses JavaScript modules and needs an HTTP server.

## Extension points

- `demographics.js` defines the eight background questions and the demographic payload.
- `questions.js` contains static questions, branching rules, and the demo attention check.
- `survey.js` renders sections and assembles a final response.
- `api.js` connects the front end to the backend. The blank API origin enables demo mode.
  Set it to a deployed HTTPS backend origin for collection.

## Backend contract

Allow CORS from the deployed survey origin. Validate and normalize participant IDs
on the server. Keep invitation codes, database credentials, and admin access on
the server. Treat the front-end duplicate and attention checks as UI and
preview logic. Repeat research-critical validation in the backend.

- `POST /participants/check` accepts `{ participantId }` and returns
  `{ available: boolean }`. This precheck permits a respondent to proceed.
- `POST /scenarios` accepts `{ participantId, trip }`. Compute and store the
  SP-off-RP choice sets from the research inputs and return
  `{ scenarioSetId, tasks: [{ id, options: [{ id, label, minutes, cost }] }] }`.
  Each task and option ID should be unique within its respective scope.
  Return options in display order and bind the scenario set to the participant,
  reference trip, and design version.
- `POST /responses` accepts the payload assembled in `survey.js`. Validate the
  demographic fields, scenario set, selected option IDs, eligibility, and attention check. Enforce
  participant uniqueness in the database, scoped to this survey. A retry with
  the same response ID and payload should return the existing receipt even if
  the participant is now marked used. Return `{ receiptId }` after durable
  storage, or HTTP 409 for a second response with the same participant ID.
- Proposed authenticated admin endpoints are `GET /admin/export/responses.csv`,
  `GET /admin/export/choices.csv`, and `GET /admin/summary`. Export responses by
  response ID and options by response ID, task ID, display order, and selected
  flag. Summary can report submissions, skip counts, and attention-check results.

Version 1.1 adds a `demographics` object to each submission. Birth year and
residence duration are numbers. Household size is a category. A skipped living-area
answer is stored as null. Include demographic columns in the protected response export.

The repository contains the front-end prototype and API contract. Hosting an
API, collecting survey responses, and serving administrative endpoints require
a backend implementation. Demo scenario numbers and attention criteria are
examples for testing. Review them before participant recruitment.
