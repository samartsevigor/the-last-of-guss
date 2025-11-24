# Deployment

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm

## Installation

### 1. Install dependencies

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Database setup

Create database:
```bash
psql -U postgres
CREATE DATABASE guss_db;
\q
```

Create `backend/.env`:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/guss_db"
ROUND_DURATION=60
COOLDOWN_DURATION=30
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Run migrations

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate:dev
```

## Run

### Terminal 1 - Backend
```bash
cd backend
npm run start:dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

Open http://localhost:5173
