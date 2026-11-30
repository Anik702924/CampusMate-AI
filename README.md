# CampusMate AI

CampusMate AI is a full-stack academic productivity platform for students. It includes a responsive React workspace, a protected Express API, MongoDB data models, PDF upload and text extraction, and a configurable OpenAI-compatible AI integration.

## Monorepo structure

```text
client/
  src/components/
  src/layouts/
  src/pages/
  src/services/
server/
  src/config/
  src/controllers/
  src/middleware/
  src/models/
  src/routes/
  src/services/
  src/utils/
```

## Prerequisites

- Node.js 22 or newer
- MongoDB Community Server or MongoDB Atlas
- Optional: API key for an OpenAI-compatible provider

## Setup

1. Install dependencies:

```powershell
npm install
npm install --prefix client
npm install --prefix server
```

2. Create the server environment file:

```powershell
Copy-Item .env.example server\.env
```

Edit `server/.env` and set `MONGODB_URI` to a running MongoDB instance and `JWT_SECRET` to a long, random value. Registration and login require both. The server now reports a clear `503` setup error until MongoDB is reachable instead of returning a generic internal server error.

For MongoDB Atlas, `bad auth : authentication failed` means the database user credentials in `MONGODB_URI` are invalid. Reset the database user's password in Atlas Database Access, then update `MONGODB_URI` locally. URL-encode special characters in the password (for example, `@` as `%40`) and ensure your current IP is allowed under Network Access. Never paste the URI or password into chat or commit it.

After changing any value in `server/.env`, restart the server so it loads the new configuration.

The client uses `http://localhost:5000/api` by default. Only if the API URL differs, create `client/.env` containing `VITE_API_URL=http://your-api-host/api`. Never copy server secrets into the client environment.

3. Start both applications:

```powershell
npm run dev
```

The client runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## Available API areas

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET/PATCH /api/auth/me`
- `/api/assignments`
- `/api/notes`
- `/api/study-plans`
- `/api/study-plans/:id/tasks`
- `/api/study-tasks/:id`
- `/api/quizzes`
- `/api/quiz-history`
- `/api/progress`
- `/api/documents`
- `/api/ai/chat`
- `/api/ai/quiz`
- `/api/ai/study-plan`
- `/api/admin/*`

All student-owned resources require the HTTP-only JWT cookie returned by login or registration.

## AI configuration

Set `AI_API_KEY`, `AI_API_BASE_URL`, and `AI_MODEL` in `server/.env`. The AI service uses an OpenAI-compatible chat-completions endpoint. If no key is configured, AI routes return a clear `503` response rather than fake content.

## PDF processing

PDF uploads are limited to 10 MB and application/pdf MIME types. Extracted text is stored with the private document record and is only accessible to that student.

## Security notes

- Passwords use bcrypt
- Sessions use signed JWTs in HTTP-only cookies
- Protected routes verify ownership
- Admin routes require an administrator role
- Helmet, CORS, rate limiting, Zod validation, and schema validation are enabled
- Do not commit `.env` files or credentials

No deployment or security claim is a substitute for a security review and production testing.

## Build

```powershell
npm run build
```

## Deployment

- Build the React client and serve it through a static host or reverse proxy.
- Set `VITE_API_URL` to the deployed API URL before building.
- Deploy the Express server as a Node process.
- Set `NODE_ENV=production`, `JWT_SECRET`, `MONGODB_URI`, `CLIENT_ORIGIN`, and AI variables.
- Use HTTPS and configure secure cookies at the reverse proxy/application layer.
