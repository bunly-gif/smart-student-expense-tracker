# Smart Student Expense Tracker

A student-focused application for managing income, expenses, budgets, savings goals, and CSV imports.

## Project Structure

- `vue-project/` — Vue 3 frontend
- `api/` — NestJS backend
- `api/prisma/` — Prisma schema, migrations, and seed
- `docs/database/` — Database ERD
- `docs/wireframes/` — UI wireframes

## Requirements

- Node.js and npm
- Docker Desktop

## Backend Setup

From the project root, configure environment files:

```bash
cp .env.example .env
cp api/.env.example api/.env
```

Ensure the database credentials match in both files.

Start PostgreSQL:

```bash
docker compose up -d
```

Install backend dependencies:

```bash
cd api
npm install
```

Run database migrations:

```bash
npx prisma migrate dev --config prisma7.config.ts
```

Seed the database:

```bash
npx prisma db seed --config prisma7.config.ts
```

Start the backend:

```bash
npm run start:dev
```

API URL: `http://localhost:3000`

## Frontend Setup

Open a separate terminal:

```bash
cd vue-project
npm install
npm run api
```

Open another terminal:

```bash
cd vue-project
npm run dev
```

## Backend Features

- Category management
- Income and expense transactions
- Split transaction allocations
- Monthly budgets
- Savings goals and contributions
- CSV transaction imports
- PostgreSQL persistence using Prisma

## Demo Account

- Email: `student@example.com`
- Password: `Student123!`

For local development and demonstration only.

## Notes

- Never commit real `.env` files or credentials.
- `.env.example` files are configuration templates.
- Database migrations are stored in `api/prisma/migrations/`.
- Production authentication is not yet implemented.