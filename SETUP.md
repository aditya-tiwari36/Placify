# Placify - Setup & Run Commands

Run these commands step by step:

## 1. Kill old server (if running)

```bash
lsof -ti:5000 | xargs kill -9 2>/dev/null
```

## 2. Re-seed the database (fresh data)

```bash
cd /home/aditya/Downloads/placify/simple-placement-system/backend
npm run seed
```

## 3. Start the server

```bash
npm run dev
```

## 4. Open in browser

Go to: **http://localhost:5000**

## Login Credentials (no password, just email + role)

- **Admin:** `admin@college.edu` → select "Admin" role
- **Students:** `aditya.sharma@mit.edu.in` → select "Student" role
