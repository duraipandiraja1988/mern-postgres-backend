# MERN Postgres Backend — Task Manager API

Node.js + Express + PostgreSQL REST API with JWT authentication.
Part of a 3-repository system (frontend / backend / playwright-tests).

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Health + database check |
| POST | `/api/auth/register` | No | Register user, returns JWT |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/tasks` | JWT | List my tasks |
| POST | `/api/tasks` | JWT | Create task |
| PUT | `/api/tasks/:id` | JWT | Update title/completed |
| DELETE | `/api/tasks/:id` | JWT | Delete task |

## Run locally

```bash
npm install
cp .env.example .env
# create database, then apply schema:
psql "$DATABASE_URL" -f db/schema.sql
npm run dev            # http://localhost:5000
```

Seed the demo user once (used by the Playwright tests):

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo User","email":"demo@example.com","password":"Demo@123"}'
```

## Environments: SQA vs UAT

| | SQA | UAT |
|---|---|---|
| Purpose | QA team testing; every merge to main deploys here first | Business/user acceptance; promoted only after SQA smoke tests pass |
| NODE_ENV | `sqa` | `uat` |
| Database | Separate SQA PostgreSQL database | Separate UAT PostgreSQL database |
| JWT_SECRET | Unique secret per environment | Unique secret per environment |
| Tests after deploy | Smoke suite (fast, critical paths) | Full regression suite |
| Approval | Automatic on merge to main | Manual approval (GitHub Environment protection) |

Each environment has its own `DATABASE_URL` and `JWT_SECRET`, stored as
GitHub Environment secrets / hosting dashboard variables — never in code.

## CI/CD

`.github/workflows/ci-cd.yml`: CI with a PostgreSQL 16 service container
and `/api/health` check -> deploy SQA -> trigger smoke tests -> deploy
UAT (approval) -> trigger regression tests.
