# Authentication assignment

A small sign-up and sign-in module. You can create an account, log in, see a page that only signed-in users can open, and log out. It's available in English and Arabic.

## What's inside

| Folder | What it is |
| --- | --- |
| `frontend/` | The website (Next.js). It shows the screens and talks to the backend for you. |
| `backend/` | The API (NestJS). It stores users in MongoDB, checks passwords and hands out sign-in tokens. |

How it fits together, in plain terms:

- Your browser only ever talks to the website. The website's server calls the backend on your behalf.
- When you sign in, the backend gives back a token that proves who you are. The website keeps it in a cookie your browser can't read from JavaScript, and sends it along whenever it asks the backend something about you.
- Passwords are never stored as typed. Each one is mixed with a server secret (the "pepper") and then hashed with argon2, a slow, salted algorithm made for passwords.
- Too many sign-in attempts in a short time are refused for a while (rate limiting, counted in Redis), so passwords can't be guessed by brute force.

## Start it (Docker, recommended)

You need Docker with Docker Compose.

1. Create your settings file and fill in the secrets:

   ```bash
   cp .env.example .env
   ```

   Open `.env` and replace every `change-me`:

   - `MONGO_ROOT_PASSWORD` and `REDIS_PASSWORD`: generate each one with `openssl rand -hex 24` (letters and digits only, since they go into connection URLs).
   - `JWT_SECRET` and `PASSWORD_PEPPER_V1`: generate each one with `openssl rand -base64 48`. They must be different from each other.

2. Start everything:

   ```bash
   docker compose up --build
   ```

3. Open <http://localhost:3000>. You'll land on the log-in page; use "Register" to create an account first.

This starts four containers: MongoDB, Redis, the backend (on port 3001) and the frontend (on port 3000). Code changes reload on their own.

If you change dependencies (`package.json`), restart with fresh dependency volumes:

```bash
docker compose up --build --renew-anon-volumes
```

## Start it without Docker

You need Node.js 24 or newer, plus MongoDB and Redis running somewhere you can reach. The easiest way to get those two is still Docker: `docker compose up mongo redis`.

```bash
# Backend, on port 3001
cd backend
cp .env.example .env    # then fill in the values (see the comments in the file)
npm install
npm run start:dev

# Frontend, on port 3000 (in another terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Checks

Run these from `backend/` or `frontend/`:

| | Backend | Frontend |
| --- | --- | --- |
| Tests | `npm test` | none yet |
| Lint | `npm run lint` | `npm run lint` |
| Type check | `npx tsc --noEmit` | `npx tsc --noEmit` |
| Build | `npm run build` | `npm run build` |

## The API

| Call | Who can use it | What it does |
| --- | --- | --- |
| `POST /auth/sign-up` | Anyone | Creates an account from `{ email, name, password }` and signs you in |
| `POST /auth/sign-in` | Anyone | Signs you in with `{ email, password }` |
| `GET /users/me` | Signed in (`Authorization: Bearer <token>`) | Returns your account |

The full agreement between the two apps (field rules, response shapes, errors, limits) is in the "Contract" section of [`.claude/CLAUDE.md`](.claude/CLAUDE.md).

### Field rules

- **Email:** a valid address; stored trimmed and lowercase; one account per email.
- **Name:** 3 to 50 characters.
- **Password:** 8 to 128 characters, with an uppercase letter, a lowercase letter, a number and a symbol.
