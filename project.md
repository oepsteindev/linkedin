# Project: LinkedIn Scammer Reporting App (No Scraping)

You are building a small web app where users manually report scammers they met on LinkedIn. Important: **Do not** scrape or automate linkedin.com in any way (no content scripts, no DOM parsing, no LinkedIn API calls). All data comes from user input only, to avoid violating LinkedIn’s rules against automated tools and scraping.[web:13][web:17]

---

## 1. Tech stack and structure

Create a single repository with this structure:

```text
root/
  README.md
  server/   (Node + Express + Prisma + SQLite, TypeScript)
  client/   (React + Vite, TypeScript)
Requirements:

server/: Node.js + Express + TypeScript, Prisma ORM with SQLite.

client/: Vue using Vite.

Provide npm scripts so I can run:

cd server && npm install

cd client && npm install

cd server && npm run dev

cd client && npm run dev

Include .env.example for the server with at least:

DATABASE_URL (SQLite file path)

ADMIN_KEY (string used for a simple admin API key)

Document setup and run instructions clearly in README.md.

2. Data model (Prisma + SQLite)
Use a single ScamReport model in server/prisma/schema.prisma:

text
model ScamReport {
  id                   Int      @id @default(autoincrement())
  reported_profile_url String
  reported_name        String
  message_excerpt      String?
  notes                String?
  reporter_identifier  String?
  status               String   @default("new") // "new" | "verified" | "rejected"
  created_at           DateTime @default(now())
  updated_at           DateTime @updatedAt
}
Implement Prisma migrations so the database can be initialized with a single documented command (for example, npx prisma migrate dev), and ensure the server uses this SQLite DB.

3. Backend API (server/)
Build an Express app (TypeScript) that exposes a JSON API under /api. Enable CORS so the React client can call it from a different port in dev.

3.1 POST /api/reports
Create a new scam report.

Request body (JSON):

json
{
  "reported_profile_url": "https://www.linkedin.com/in/example",
  "reported_name": "John Doe",
  "message_excerpt": "Pasted scammy message...",
  "notes": "Asked for crypto.",
  "reporter_identifier": "user@example.com"
}
Validation:

reported_profile_url: required, must be a valid URL, must start with https://www.linkedin.com/

reported_name: required, non‑empty string

message_excerpt, notes, reporter_identifier: optional

Responses:

201 Created with JSON:

json
{
  "id": 1,
  "status": "new"
}
400 Bad Request with JSON describing validation errors, e.g.:

json
{
  "errors": {
    "reported_profile_url": "Must be a valid LinkedIn URL."
  }
}
3.2 GET /api/reports
List scam reports with basic pagination and optional status filter.

Query parameters (optional):

status: "new" | "verified" | "rejected"

page: integer, default 1

pageSize: integer, default 20

Response (200 OK):

json
{
  "items": [
    {
      "id": 1,
      "reported_profile_url": "https://www.linkedin.com/in/example",
      "reported_name": "John Doe",
      "message_excerpt": "Pasted scammy message...",
      "notes": "Asked for crypto.",
      "reporter_identifier": "user@example.com",
      "status": "new",
      "created_at": "2026-01-30T12:00:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
3.3 PATCH /api/reports/:id/status
Update the status of a report (simple moderation).

Request body (JSON):

json
{
  "status": "verified"
}
Allowed values: "new", "verified", "rejected".

Auth:

Read ADMIN_KEY from environment.

Require header x-admin-key: <ADMIN_KEY> on this endpoint.

If missing or incorrect, return 401 Unauthorized with a simple error JSON.

Response (200 OK):

json
{
  "id": 1,
  "status": "verified"
}
4. Frontend (client/)
Build a React + TypeScript app (Vite) with two main routes: / and /admin. You can use React Router or a simple router of your choice.

4.1 Route / – Submit report
Create a page that contains a form to submit a scam report.

Form fields:

“Scammer LinkedIn profile URL” (text input, required)

“Scammer name” (text input, required)

“What happened?” (textarea, required, stores into notes)

“Message excerpt” (textarea, optional)

“Your identifier (email or handle)” (text input, optional)

Behavior:

Client‑side validation mirroring backend rules:

Require non‑empty name and a URL starting with https://www.linkedin.com/.

On submit:

Send a POST request to /api/reports.

On success (201), show a success message and clear the form.

On error, display a user‑friendly error message, showing field-level errors if provided.

Disclaimers (visible on the page):

“This tool is not affiliated with or endorsed by LinkedIn.”

“Do not paste sensitive personal or confidential information.”

“We do not automatically collect data from LinkedIn; everything you submit here is entered manually by you.”

4.2 Route /admin – List & moderate
Create an admin page for reviewing and moderating reports.

Functionality:

On load, prompt the user once for an admin key:

Simple input form: “Enter admin key”.

Store the entered key in localStorage.

Use this value in the x-admin-key header for moderation requests.

Fetch reports from GET /api/reports (with optional status filter).

Display a table with columns:

ID

Scammer name

LinkedIn profile URL (clickable link opening in a new tab)

Status

Created date (formatted)

Reporter identifier

Provide controls:

Dropdown or buttons to filter by status (all, new, verified, rejected).

For each row, buttons to set status:

“Mark as new”

“Mark as verified”

“Mark as rejected”

These buttons call PATCH /api/reports/:id/status with the appropriate status value and include x-admin-key.

If a 401 response is returned from a moderation request:

Clear the stored admin key.

Prompt the user again for a valid admin key.

UI/UX:

Keep styling simple but readable (basic CSS is fine).

Show loading indicators while fetching.

Show error messages if API calls fail.

5. Non‑functional requirements and compliance notes
Use TypeScript on both client and server with clear types and interfaces.

Handle errors gracefully on both frontend and backend (no unhandled promise rejections).

Keep dependencies minimal and mainstream (Express, Prisma, React, etc.).

In README.md, clearly state:

The app does not scrape, automate, or integrate directly with LinkedIn.

All scammer data is submitted manually by users.

This design is intended to stay within LinkedIn’s rules around prohibited automated tools and extensions.[web:13][web:17]

Do not implement any of the following:

Browser content scripts that read data from linkedin.com.

Headless browser automation or LinkedIn API usage.

Any automatic reading of LinkedIn messages, profiles, or DOM elements.

The result should be a working codebase that I can clone, configure .env, run migrations, and then start both server and client in development mode to use the app.