# Placify

Placify is a full-stack **internship and placement analytics platform** for colleges. It gives students a single place to discover opportunities, apply, and track progress while giving placement administrators the dashboards, eligibility controls, and reports they need to run campus recruiting.

The project is intentionally lightweight: a Node.js/Express API, a PostgreSQL database accessed through Prisma, and a responsive HTML/CSS/JavaScript frontend served by the backend.

## Features

- **Student portal** - browse internships and full-time roles, view eligibility, apply to opportunities, and track application status.
- **Admin dashboard** - live analytics with Chart.js, opportunity CRUD, application status management, student eligibility and blacklist controls, and CSV/Excel-friendly exports.
- **Skill matching** - maintain campus skills, assign student proficiencies, and define weighted skill requirements for opportunities.
- **Placement insights** - placement rates, department breakdowns, company participation, and salary statistics.
- **Indian market ready** - INR (₹) formatting and realistic seed data.
- **Single-container friendly** - the Express server serves the frontend and API from the same origin, with Docker Compose for PostgreSQL and the app.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript, Tailwind CSS (CDN), Chart.js (CDN) |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 15 |
| ORM | Prisma |
| Auth | Signed HMAC bearer tokens with role-based access control |
| Containerization | Docker, Docker Compose |

## Repository Structure

```text
placify/
├── README.md
├── LICENSE
├── .gitignore
├── docs/
│   └── screenshots/              # UI screenshots (add your own after first run)
└── simple-placement-system/
    ├── docker-compose.yml        # PostgreSQL + backend services
    ├── .env.example              # Compose-level environment template
    ├── backend/
    │   ├── .env.example          # Local backend environment template
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── prisma/
    │   │   └── schema.prisma
    │   ├── seed.js
    │   ├── server.js
    │   └── src/
    │       ├── controllers/
    │       ├── middleware/
    │       ├── routes/
    │       ├── services/
    │       └── utils/
    └── frontend/
        ├── index.html
        ├── login.html
        ├── student-dashboard.html
        ├── admin-dashboard.html
        ├── opportunities.html
        ├── script.js
        └── style.css
```

## Screenshots

Add screenshots to `docs/screenshots/` after running the app locally. Suggested captures:

| Screen | Path |
| --- | --- |
| Landing page | `docs/screenshots/landing.png` |
| Login | `docs/screenshots/login.png` |
| Student dashboard | `docs/screenshots/student-dashboard.png` |
| Opportunities | `docs/screenshots/opportunities.png` |
| Admin analytics | `docs/screenshots/admin-dashboard.png` |

```markdown
![Placify landing page](docs/screenshots/landing.png)
![Student dashboard](docs/screenshots/student-dashboard.png)
![Admin analytics dashboard](docs/screenshots/admin-dashboard.png)
```

## Prerequisites

- Node.js 20+ and npm
- PostgreSQL 15+ (or Docker)
- Docker and Docker Compose (optional, for the containerized workflow)

## Environment Setup

Secrets and local connection strings are **not committed**. The repository ignores `.env` and `.env.*` files while keeping `.env.example` templates available.

You must set `JWT_SECRET` and `DB_PASSWORD` yourself in your local `.env` files.

### Compose environment (recommended for Docker)

```bash
cd simple-placement-system
cp .env.example .env
```

Edit `.env`:

```dotenv
DB_PASSWORD=choose-a-strong-database-password
JWT_SECRET=choose-a-long-random-secret
```

### Backend environment (local Node.js)

```bash
cd simple-placement-system/backend
cp .env.example .env
```

Edit `.env` so the password in `DATABASE_URL` matches `DB_PASSWORD`:

```dotenv
DATABASE_URL="postgresql://postgres:your-db-password@localhost:5432/placify?schema=public"
PORT=5000
JWT_SECRET=choose-a-long-random-secret
DB_PASSWORD=your-db-password
```

> Generate a secret with `openssl rand -hex 32` or `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

## Run Locally

### 1. Start PostgreSQL

Use Docker for just the database:

```bash
cd simple-placement-system
docker compose up -d db
```

Or point `DATABASE_URL` in `backend/.env` at an existing PostgreSQL instance.

### 2. Install dependencies and prepare the database

```bash
cd simple-placement-system/backend
npm install
npx prisma generate
npx prisma db push
npm run seed
```

`prisma db push` creates the schema from `prisma/schema.prisma`. `npm run seed` clears existing data and loads realistic demo colleges, departments, students, companies, opportunities, skills, and applications.

### 3. Start the backend and frontend

```bash
npm run dev
```

Open <http://localhost:5000>. Express serves the API under `/api` and the frontend from `frontend/`.

For a production-style start:

```bash
npm start
```

### Seed login credentials

Authentication is role-based and uses seeded emails (no password is required for the demo).

| Role | Email |
| --- | --- |
| Admin | `admin@college.edu` |
| Student | `aditya.sharma@mit.edu.in` |
| Student | `ananya.reddy@mit.edu.in` |
| Student | `sneha.iyer@mit.edu.in` |

Additional student emails are defined in `simple-placement-system/backend/seed.js`.

## Run with Docker Compose

```bash
cd simple-placement-system
cp .env.example .env
```

Set `DB_PASSWORD` and `JWT_SECRET` in `.env`, then:

```bash
docker compose up --build -d
```

The backend container applies the Prisma schema on startup. Load the demo data once:

```bash
docker compose exec backend npm run seed
```

Open <http://localhost:5001>.

Useful commands:

```bash
docker compose logs -f backend   # follow application logs
docker compose down              # stop containers
docker compose down -v           # stop containers and delete the database volume
```

## API Overview

All API routes are prefixed with `/api`.

| Route group | Purpose |
| --- | --- |
| `/api/auth` | Login and token issuance |
| `/api/students` | Student profiles, eligibility, skills, blacklist and placement state |
| `/api/opportunities` | Internship/full-time listings and required skills |
| `/api/applications` | Apply, list applications, update status |
| `/api/analytics` | Admin dashboard metrics |
| `/api/companies` | Company listing and blacklist controls |
| `/api/skills` | Campus skill catalogue |
| `/api/departments` | Department listing |

Admin-only routes require a bearer token from a login with the `Admin` role. Student routes are scoped to the authenticated student unless the caller is an admin.

## Notes for Contributors

- Keep `.env` files local; commit only `.env.example`.
- Do not commit `node_modules`, database dumps, logs, or generated build output.
- If you add Prisma models, run `npx prisma db push` or create a migration and update this README.
- The frontend is served by Express in normal use, so API requests are same-origin in both local and Docker workflows.

## License

Released under the [MIT License](LICENSE).
