# Smart Internship & Placement Analytics System

A complete, market-ready placement analytics website for colleges.

## Tech Stack
- Frontend: HTML + CSS + JS, Tailwind CSS, Chart.js
- Backend: Node.js + Express.js
- Database: PostgreSQL, Prisma ORM

## Key Features
- **Student Portal**: View available internships and full-time jobs, apply, and track application status.
- **Admin Dashboard**: Real-time analytics charts (Chart.js), manage opportunities (CRUD), manage student eligibility.
- **Skill Management**: Add and manage campus skills required by companies.
- **Excel Exports**: Generate and download Excel reports (CSV) for Students, Applications, and Overview statistics.
- **Indian Market Ready**: Full ₹ (Rupee) formatting support and realistic data.
- **Unified Branding**: Consistent 'Placify' green branding.

## How to Run

1. Make sure you have Docker installed (or a running PostgreSQL instance).
2. Start the database (and optional backend) using:
   ```bash
   docker-compose up -d db
   ```
3. Setup the Backend:
   ```bash
   cd backend
   npm install
   npx prisma db push --accept-data-loss
   npx prisma generate
   npm run seed
   npm run dev
   ```
4. Open the Frontend:
   - Simply double click `frontend/index.html` or run a local static server inside the `frontend` folder (e.g. `npx serve .`).

## Default Logins (From Seed Data)

**Admin:**
Email: admin@college.edu
(No strict auth implemented, role-based checks logic only)

**Student (Examples):**
- Email: aditya.sharma@mit.edu.in
- Email: ananya.reddy@mit.edu.in
- Email: sneha.iyer@mit.edu.in
(You can use any of the emails located in `backend/seed.js`)
