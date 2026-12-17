# Authentication assignment

Full-stack take-home: a module that lets a user sign up, sign in and see a protected page. Monorepo with two independent apps.

| Folder | What | Stack |
| --- | --- | --- |
| `frontend/` | Web app | Next.js (App Router), React, TypeScript |
| `backend/` | REST API | NestJS, MongoDB, TypeScript |
| `design-handoff/` | Design reference: screens, tokens, scenes. **Local only, git-ignored** | — |
| `requirements/` | The brief (PDF). **Local only, git-ignored** | — |

## Scope

Build what the brief asks for, nothing more, unless the user says otherwise. Delivery speed is scored.

**Frontend**
- Sign up: email, name, password, validated per [Field rules](#field-rules).
- Sign in: email, password.
- Application page: shows exactly "Welcome to the application." plus a logout button.

**Backend**
- NestJS + MongoDB.
- Sign up and sign in endpoints that enforce the same field rules as the frontend.
- At least one protected endpoint.

**Deliverables**
- `README.md`: how to install, configure and run the repo.
- `AI.md` (mandatory): which parts were AI-assisted, which prompts and approaches worked, what had to be corrected, and where we decided differently from the AI's suggestion.

**Bonus, once the core works:** logging, error handling, tests, basic CI, API docs.

**Out of scope:** the handoff also designs forgot password, verify code and new password screens. Don't build them unless the user asks.

Scored on: functionality, production-readiness (security, maintainability), code quality, delivery speed.

## Working in the apps

- Before reading, planning or editing anything in `frontend/` or `backend/`, read that folder's `CLAUDE.md` first, plus any files it imports (`@AGENTS.md`). Those files hold the stack-specific rules; this file only covers what spans both.
- If a task touches both apps (for example a new endpoint and the screen that calls it), read both folders' `CLAUDE.md` before starting.
- Run commands from the app's own folder (`cd frontend` / `cd backend`). Each app has its own `package.json` and lockfile; there is no root workspace.
- `design-handoff/` and `requirements/` are not committed. Never import from or link to them in app code; copy any asset the app needs (tokens, SVGs) into the app.

## Contract between frontend and backend

This section is the single source of truth for what both apps must agree on. There is no shared package, so this is what keeps them in sync.

### Topology

- The browser only talks to the Next.js app. Next.js is a backend-for-frontend: its server calls the backend server to server (`BACKEND_URL`), so there is one origin and no CORS.
- Sessions: the backend issues a stateless access token (JWT, HS256, payload `{ sub: userId }` only). Next.js stores it in an httpOnly, `SameSite=Lax` cookie (Secure in production) and sends it to the backend as `Authorization: Bearer <token>`. The browser never reads the token; Next.js stores no session.
- The backend is private in deployment, but it still validates, authenticates and rate-limits every request as if it were public. Never rely on "only Next.js can reach it".
- Next.js forwards the client IP in `X-Forwarded-For` (the last entry it received, the address the nearest proxy saw); the backend trusts the header only from the addresses in `TRUST_PROXY`, for rate limiting and logs. In production, Next.js sits behind a proxy that appends to `X-Forwarded-For`, so clients can't forge it.

### Response shape

- Success responses return the resource itself as JSON, with no `{ data: ... }` wrapper.
- User: `{ "id": string, "email": string, "name": string, "createdAt": string /* ISO 8601 */ }`. Never include the password or its hash.
- JSON keys are camelCase.
- Session: `{ "accessToken": string, "expiresIn": number /* seconds */, "user": User }`.
- Errors: Nest's shape, `{ "statusCode": number, "message": string | string[], "error": string }`. For a 400, `message` lists `"<field>: <key>"` entries, where `<key>` is a frontend validation key (`common.json` → `validation.*`), e.g. `"password: passwordRules"`.

### Endpoints

| Method and path | Auth | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST /auth/sign-up` | Public | `{ email, name, password }`, full field rules | 201 Session (signed in at once) | 400 invalid, 409 email taken, 429 |
| `POST /auth/sign-in` | Public | `{ email, password }`; password only required | 200 Session | 400 invalid, 401 any wrong email or password (never says which), 429 |
| `GET /users/me` | Bearer | none | 200 User | 401 missing, invalid or expired token, or deleted user |

Every route needs a bearer token unless the backend marks it `@Public()`.

Rate limits (fixed windows, counted in Redis; every attempt counts): sign-in 20 per 15 minutes per IP and 10 per 15 minutes per email; sign-up 10 per hour per IP. Past a limit: 429 with `Retry-After` (seconds). If Redis is down, requests go through unlimited and the backend logs it.

### Field rules

Same rules, same messages, in both apps. The frontend validates for the user's experience; the backend validates for security and is the authority.

| Field | Rule |
| --- | --- |
| Email | Trimmed and lowercased before validating and storing. Valid email format. Unique (database index, not just a check in code). |
| Name | Trimmed. 3–50 characters. |
| Password | Not trimmed. 8–128 characters, with at least one uppercase letter, one lowercase letter, one number and one special character, as defined below. |

The password rules are stricter than the brief (which asks for a letter, a number and a special character); they still satisfy it. Both apps use exactly these character classes (JavaScript regex syntax):

| Rule | Pattern | Notes |
| --- | --- | --- |
| Length | 8–128 characters | Length in UTF-16 code units (`string.length`) |
| Uppercase | `/[A-Z]/` | Latin only: Arabic has no letter case |
| Lowercase | `/[a-z]/` | Latin only |
| Number | `/[0-9]/` | ASCII digits only; Arabic-Indic digits (٠-٩) don't count |
| Symbol | `/[^\p{L}\p{N}\p{M}\s]/u` | Anything that isn't a letter, digit or combining mark (any script) or whitespace |

### Local environment

| App | Port | Variables |
| --- | --- | --- |
| `frontend/` | 3000 | `BACKEND_URL` (server-only, used by the proxy; never `NEXT_PUBLIC_`) |
| `backend/` | 3001 | `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PASSWORD_PEPPER_V<n>` (one per pepper version, at least `_V1`), `REDIS_URL`, `TRUST_PROXY` (optional) |

Each app has a committed `.env.example` listing every variable it reads, with safe placeholder values. Real `.env` files are never committed.

### Changing the contract

Any change to this section means updating both apps in the same commit and updating this section. If the code and this section disagree, this section is right and the code is a bug.

## Commits

### One unit of work per commit

- A commit holds exactly one logically related unit of work: one feature slice, one fix, one refactor, one config change. Everything in it changes for the same reason.
- Never put more than one unit in a commit. If the staged changes need "and" to describe them, split them (`git add -p` or by path).
- Keep a unit whole: the code, its tests and the docs it changes go in the same commit. A contract change updates both apps in one commit (see [Changing the contract](#changing-the-contract)).
- Every commit leaves the touched app building, linting and passing its tests.
- Formatting-only or file-move changes go in their own commit, never mixed with behavior changes.
- Before committing, review `git diff --staged`: no stray files, debug code, secrets or `.env` files.

### Message format

[Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary>

<body: optional>
```

- **type**: `feat` (new behavior), `fix` (bug fix), `refactor` (no behavior change), `test`, `docs`, `style` (formatting only), `build` (dependencies, Docker, build tooling), `ci`, `chore` (anything else).
- **scope**: `frontend`, `backend`, or `repo` for root-level changes. Leave it out only when a change truly spans everything.
- **summary**: imperative mood ("add", not "added"), lowercase, no trailing period, at most 72 characters. Say what changes, not how.
- **body**: wrap at 72 characters. Explain why, and anything a reviewer could not tell from the diff. A list is fine.

Examples:

```
feat(backend): add sign-up endpoint with field validation
fix(frontend): keep focus on first invalid field after submit
build(backend): remove hosted telemetry packages
docs(repo): add setup steps to README
```
