# Sweety — Blood Glucose Tracker

Sweety is a small MERN-style web app using **React, Node.js, Express, and PostgreSQL**. A diabetes patient can register, log in, record up to four blood glucose readings per day, and review daily, month-to-date, and previous-month reports.

The interface uses a minimal wellness direction informed by current Dribbble and Behance health-dashboard patterns: calm sage/cream colors, generous whitespace, soft cards, clear data hierarchy, and restrained GSAP motion. No third-party artwork or copied design assets are used.

## Features

- Registration and login with JWT authentication
- Passwords hashed with `bcrypt`
- User-scoped readings: patients only see their own data
- Editable profile details stored per user: phone, birth date, gender, diabetes type, and diagnosis year
- Create, view, edit, and delete glucose readings
- Four supported slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Server-side and client-side validation with clear messages
- One reading per slot per day, maximum four readings per day
- Daily report with individual slot readings
- Month-to-date and previous-month reports
- Highest, lowest, average (1 decimal), and reading count
- Friendly empty states
- Paginated readings API and pagination controls in the UI
- GSAP entrance/ambient motion with reduced-motion support
- React Testing Library tests for the reading form
- Seed script with a demo patient and sample readings

## Tech stack

- **Frontend:** React, Vite, GSAP, React Testing Library
- **Backend:** Node.js, Express, PostgreSQL (`pg`)
- **Auth:** JWT, bcrypt
- **Database:** PostgreSQL

## Project structure

```text
.
├── client/                  # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── api/             # Fetch wrapper
│       ├── components/      # Auth, dashboard, readings, reports
│       └── components/__tests__/
├── server/                  # Express API
│   ├── src/
│   │   ├── config/          # Environment configuration
│   │   ├── db/              # Pool, schema, migration, seed
│   │   ├── middleware/      # JWT auth and error handling
│   │   ├── routes/          # HTTP routes
│   │   ├── services/        # Business logic
│   │   └── utils/           # Dates, validation, errors
│   └── tests/               # Node test runner tests
├── output/playwright/       # Screenshots of the working app
├── .env.example             # Required environment variables
└── package.json             # Convenience scripts
```

## Prerequisites

- Node.js 20+ and npm
- PostgreSQL 14+ running locally or remotely
- A PostgreSQL database and user that the API can access

## Installation

From the repository root:

```bash
npm install --prefix server
npm install --prefix client
```

Create the environment file:

```bash
cp .env.example .env
```

On Windows Command Prompt, use:

```bat
copy .env.example .env
```

Then edit `.env` if your PostgreSQL host, port, username, password, or database name differ.

## Database setup

Example local PostgreSQL setup:

```sql
CREATE USER sweety WITH PASSWORD 'sweety_password';
CREATE DATABASE sweety OWNER sweety;
```

Make sure `DATABASE_URL` in `.env` matches that database. The default example is:

```text
postgres://sweety:sweety_password@localhost:5432/sweety
```

Run the migration:

```bash
npm run migrate
```

Seed demo data:

```bash
npm run seed
```

Demo credentials:

```text
Email: demo@sweety.app
Password: Password123!
```

**Seed note:** the seed script is idempotent. It creates or updates the demo user and replaces only that demo user's readings.

## Run the app

Terminal 1 — API:

```bash
npm run dev:server
```

The API listens on `http://localhost:4000` by default.

Terminal 2 — React client:

```bash
npm run dev:client
```

Open `http://localhost:5173`.

If your API runs on a different port, set the Vite proxy target before starting the client:

```bash
VITE_API_PROXY_TARGET=http://localhost:4100 npm run dev:client
```

## Run tests and production build

Run all tests:

```bash
npm test
```

Run only API tests:

```bash
npm test --prefix server
```

Run only frontend tests:

```bash
npm test --prefix client
```

Build the frontend:

```bash
npm run build
```

## Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | `postgres://sweety:sweety_password@localhost:5432/sweety` |
| `PORT` | API port | `4000` |
| `CLIENT_ORIGIN` | Allowed browser origin for CORS | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign JWTs | long random string |
| `JWT_EXPIRES_IN` | JWT expiry | `12h` |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor | `10` |

Never commit a real `.env` file or production secrets.

## Deployment (Vercel)

Live app: https://sweety-glucose-tracker-lemon.vercel.app
Live API: https://sweety-api-nine.vercel.app/api/health

The repository is deployed as two Vercel projects connected to this GitHub repo:

| Project | Root Directory | Notes |
| --- | --- | --- |
| `sweety-glucose-tracker` | `client` | Vite preset; needs `VITE_API_BASE_URL=https://<api-domain>/api` |
| `sweety-api` | `server` | Express app exported from `server/api/index.js`; `server/vercel.json` rewrites every path to that function |

API environment variables on Vercel: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_SALT_ROUNDS`, `NODE_ENV=production`, and `CLIENT_ORIGIN` set to the exact frontend origin (no trailing slash). Do not set `PORT`.

## API overview

All reading and report endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register and receive a token |
| `POST` | `/api/auth/login` | Log in and receive a token |
| `GET` | `/api/auth/me` | Get the current user and profile |
| `PUT` | `/api/auth/profile` | Update basic profile information |
| `GET` | `/api/readings?page=1&limit=20` | List own readings with pagination |
| `POST` | `/api/readings` | Create a reading |
| `PUT` | `/api/readings/:id` | Update an owned reading |
| `DELETE` | `/api/readings/:id` | Delete an owned reading |
| `GET` | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| `GET` | `/api/reports/month-to-date?date=YYYY-MM-DD` | 1st of month through selected date |
| `GET` | `/api/reports/monthly?date=YYYY-MM-DD` | Whole previous calendar month |

## Validation behavior

The API and UI implement the requested messages:

- Missing value: `Please enter a glucose value.`
- Non-integer or outside 40–600: `Value must be between 40 and 600 mg/dl.`
- Duplicate slot: `You already have an After lunch reading for this date.` (slot name changes as appropriate)
- More than four readings: `You can add only 4 readings per day.`
- Future date: `Date cannot be in the future.`

Database constraints also enforce the glucose range, valid slots, ownership cascade, and one reading per slot per day.

## Screenshots

### Login

![Sweety login screen](output/playwright/login-minimal-wellness.png)

### Dashboard and reports

![Sweety dashboard](output/playwright/dashboard-minimal-wellness.png)

### Validation feedback

![Sweety validation error](output/playwright/validation-error.png)

## Notes

### Assumptions

- A “whole number” means an integer; decimal glucose values are rejected.
- Dates are evaluated using the server's local calendar date. A production healthcare product should store and use each patient's timezone explicitly.
- “Monthly” means the whole previous calendar month, as shown in the assignment example.
- Slots are stored as their human-readable labels because there are exactly four stable slots.
- JWTs are stored in browser local storage to keep the assignment simple. A production app should prefer secure, HTTP-only cookies plus CSRF protection.
- Google Fonts are loaded for the visual design; system fonts are used if the font request is unavailable.

### Implemented optional items

- Pagination on `GET /api/readings` and in the reading history UI
- Frontend tests with React Testing Library for the reading form

Docker was intentionally skipped.

### What I would improve with more time

- Add a line chart and trend comparisons with accessible data-table fallbacks
- Add end-to-end tests for login, CRUD, and report refresh flows
- Move auth tokens to secure HTTP-only cookies and add refresh-token rotation
- Add password reset, email verification, and account settings
- Add per-user timezone support
- Add rate limiting and stronger production security headers
- Add the doctor role and patient-assignment workflow
