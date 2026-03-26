# User Management REST API (Express + SQLite)

This project exposes a small REST API for managing users.

## Requirements

- Node.js (LTS recommended)

## Endpoints

- `GET /users?search=...&sort=name&order=asc|desc`
- `GET /users/:id`
- `POST /users` (body: `{ "name": "...", "email": "..." }`)
- `PUT /users/:id` (body: `{ "name": "...", "email": "..." }`)
- `DELETE /users/:id`

## Run Locally

```bash
npm install
npm run dev
```

Server starts at `http://localhost:3000`.

## Response Shape

All successful responses are JSON (except `DELETE`, which returns `204 No Content`).

User:

```json
{
  "id": 1,
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "createdAt": 1710000000000
}
```

## Database

SQLite database file is created automatically at `data.sqlite` on first run.

