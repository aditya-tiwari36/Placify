# Placify

Full-stack campus placement management system built with Node.js, Express, Prisma, PostgreSQL, and Docker.

Placify is a lightweight campus placement web app that serves a static HTML/CSS/JavaScript frontend and a JSON API from the same Express server. It uses Prisma to model colleges, departments, students, companies, opportunities, skills, and applications in PostgreSQL, and includes Docker Compose for local containerized setup.

## Architecture and Tech Stack

| Layer | Implementation in this repo |
| --- | --- |
| Frontend | Static HTML pages (`index.html`, `login.html`, `student-dashboard.html`, `admin-dashboard.html`, `opportunities.html`) styled with `style.css`, Tailwind CSS (CDN), and Chart.js (CDN); browser logic in `frontend/script.js` |
| Backend API | Node.js + Express app in `backend/server.js` with route modules mounted under `/api/auth`, `/api/students`, `/api/opportunities`, `/api/applications`, `/api/analytics`, `/api/companies`, `/api/skills`, `/api/departments` |
| Data access | Prisma Client with PostgreSQL schema in `backend/prisma/schema.prisma` |
| Database | PostgreSQL 15 (local install or `postgres:15-alpine` via Docker Compose) |
| Auth | Demo email + role login (`Admin` / `Student`), HMAC-signed bearer tokens (`backend/src/utils/authToken.js`), and role/ownership guards (`backend/src/middleware/authMiddleware.js`) |
| Runtime packaging | Dockerfile for the backend image and `docker-compose.yml` for `db` + `backend` services |

### Request flow

1. The browser loads static pages from Express (`backend/server.js` serves `frontend/`).
2. `frontend/script.js` calls same-origin `/api/...` endpoints (or `http://localhost:5000/api` when opened as a local file) and attaches a bearer token when present.
3. Express middleware attaches the authenticated user, routes dispatch to controllers, and controllers use Prisma/services for data access and business rules.
4. Prisma reads/writes PostgreSQL models such as `Student`, `Company`, `Opportunity`, `Application`, `Skill`, and the join tables for student/opportunity skills.

## Project Structure

```text
placify/
├── README.md
├── LICENSE
├── .gitignore
├── docs/
│   └── screenshots/                      # Add UI screenshots here
│       └── .gitkeep
└── simple-placement-system/
    ├── .env.example                      # Compose env template (DB_PASSWORD, JWT_SECRET)
    ├── docker-compose.yml                # PostgreSQL + backend services
    ├── backend/
    │   ├── .env.example                  # Backend env template (DATABASE_URL, PORT, JWT_SECRET, DB_PASSWORD)
    │   ├── .dockerignore
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── server.js                     # Express app, static frontend hosting, API mounting
    │   ├── seed.js                       # Demo data seeder (clears and repopulates tables)
    │   ├── prisma/
    │   │   └── schema.prisma             # PostgreSQL data model
    │   └── src/
    │       ├── controllers/              # Request handlers (auth, students, opportunities, etc.)
    │       ├── middleware/
    │       │   ├── authMiddleware.js     # Attaches user, enforces auth/role/self-access
    │       │   └── errorHandler.js       # Central JSON error handler
    │       ├── routes/                   # Express route definitions per API area
    │       ├── services/
    │       │   ├── matchingService.js    # Calculates student-opportunity match score
    │       │   └── placementService.js   # Syncs student placement state from selections
    │       └── utils/
    │           ├── authToken.js          # Creates/verifies signed auth tokens (uses JWT_SECRET)
    │           └── serializers.js        # Normalizes Prisma decimal/skill fields for API responses
    └── frontend/
        ├── index.html                    # Landing page
        ├── login.html                    # Demo login page
        ├── student-dashboard.html        # Student view
        ├── admin-dashboard.html          # Admin analytics and management view
        ├── opportunities.html           # Opportunity listing view
        ├── script.js                     # API calls, auth storage, UI rendering/actions
        └── style.css                     # Shared styles
```

## Key Modules

- `backend/server.js`: boots Express, loads env vars, serves `frontend/` as static files, mounts API routes, and applies centralized error handling.
- `backend/src/routes/*` + `backend/src/controllers/*`: define the REST-style API surface for auth, students, opportunities, applications, analytics, companies, skills, and departments.
- `backend/src/middleware/authMiddleware.js`: reads `Authorization: Bearer <token>`, exposes `requireAuth`/`requireAdmin`/`requireAdminOrSelf`, and protects role-sensitive routes.
- `backend/src/utils/authToken.js`: signs and verifies compact HMAC-SHA256 tokens using `JWT_SECRET` (the server fails fast if `JWT_SECRET` is missing).
- `backend/src/services/matchingService.js`: computes a 0-100 match score from required-skill overlap, CGPA fit, and basic eligibility checks.
- `backend/src/services/placementService.js`: updates a student's placed state/company based on selected applications.
- `backend/src/utils/serializers.js`: converts Prisma decimals and nested skill relations into API-friendly fields.
- `backend/prisma/schema.prisma`: source of truth for the database schema (college/department/student/company/opportunity/application/skill models).
- `backend/seed.js`: resets existing data and inserts demo Indian placement data for local development.
- `frontend/script.js`: stores the demo session token/user in `localStorage`, wraps `fetch` to attach auth headers, and implements dashboard/opportunity UI behavior.

## Environment Setup

Local secrets are **not committed**. `.gitignore` ignores `.env` and `.env.*` files, while `.env.example` templates are tracked.

You must set `JWT_SECRET` and `DB_PASSWORD` locally before running the app.

### 1. Docker Compose environment

```bash
cd simple-placement-system
cp .env.example .env
```

Edit `simple-placement-system/.env`:

```dotenv
DB_PASSWORD=choose-a-strong-database-password
JWT_SECRET=choose-a-long-random-secret
```

### 2. Backend environment (for local Node.js runs)

```bash
cd simple-placement-system/backend
cp .env.example .env
```

Edit `simple-placement-system/backend/.env`:

```dotenv
DATABASE_URL="postgresql://postgres:your-db-password@localhost:5432/placify?schema=public"
PORT=5000
JWT_SECRET=choose-a-long-random-secret
DB_PASSWORD=your-db-password
```

Use the same password in `DB_PASSWORD` and in `DATABASE_URL`. You can generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Run Locally

### Prerequisites

- Node.js 20+ and npm
- PostgreSQL 15+ (or Docker for the database container)
- Docker / Docker Compose (optional)

### 1. Start PostgreSQL

Option A: start only the database with Docker Compose:

```bash
cd simple-placement-system
# create .env first if you have not already
docker compose up -d db
```

Option B: use an existing local PostgreSQL instance and make sure `backend/.env` points to it.

### 2. Install backend dependencies

```bash
cd simple-placement-system/backend
npm install
```

### 3. Set up Prisma and the database

```bash
npx prisma generate
npx prisma db push
npm run seed
```

- `npx prisma generate` generates the Prisma client.
- `npx prisma db push` applies the schema from `prisma/schema.prisma` to the configured PostgreSQL database (this repo uses schema push; no migration history is committed).
- `npm run seed` clears existing data and loads demo data.

### 4. Start the app

```bash
npm run dev
```

Or for a non-watch start:

```bash
npm start
```

Open <http://localhost:5000>. The Express server serves the frontend and the API from the same origin.

### Demo login credentials (from `backend/seed.js`)

| Role | Email |
| --- | --- |
| Admin | `admin@college.edu` |
| Student | `aditya.sharma@mit.edu.in` |
| Student | `ananya.reddy@mit.edu.in` |
| Student | `sneha.iyer@mit.edu.in` |

Login is demo-only (email + role selection, no password).

## Run with Docker Compose

1. Create the compose env file and set secrets:

   ```bash
   cd simple-placement-system
   cp .env.example .env
   # edit .env to set DB_PASSWORD and JWT_SECRET
   ```

2. Build and start the services:

   ```bash
   docker compose up --build -d
   ```

3. Seed demo data (first run):

   ```bash
   docker compose exec backend npm run seed
   ```

4. Open the app:

   - App (frontend + API): <http://localhost:5001>
   - PostgreSQL: `localhost:5432` (mapped by Compose)

Useful commands:

```bash
docker compose logs -f backend   # follow backend logs
docker compose down              # stop containers
docker compose down -v           # stop containers and remove the database volume
```

Notes:
- `docker-compose.yml` passes `JWT_SECRET` and `DATABASE_URL` to the backend container and runs `npx prisma db push && npm start` on startup.
- The checked-in `.env.example` files use `changeme` placeholders; replace them with real local values.

## Screenshots

Add screenshots to `docs/screenshots/` to showcase the UI.

| View | Suggested file |
| --- | --- |
| Landing page | `docs/screenshots/landing.png` |
| Login | `docs/screenshots/login.png` |
| Student dashboard | `docs/screenshots/student-dashboard.png` |
| Opportunities | `docs/screenshots/opportunities.png` |
| Admin dashboard | `docs/screenshots/admin-dashboard.png` |

```md
![Landing page](docs/screenshots/landing.png)
![Student dashboard](docs/screenshots/student-dashboard.png)
![Admin dashboard](docs/screenshots/admin-dashboard.png)
```

## Notes

- The repository does not include automated tests or lint scripts; the `backend/package.json` scripts are `dev`, `start`, and `seed`.
- API route groups present in code: `auth`, `students`, `opportunities`, `applications`, `analytics`, `companies`, `skills`, `departments`.
- Keep real `.env` files local; only commit `.env.example` templates.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
