@AGENTS.md

# Frontend

Next.js 16 (App Router, `src/`), React 19, TypeScript (strict), Tailwind CSS v4, next-i18next (English + Arabic), react-hook-form + zod. Read the repo-wide rules in `../.claude/CLAUDE.md` too; the field rules and contract there apply here.

## Skills: load before working

| Skill | Load when |
| --- | --- |
| [`nextjs-best-practices`](.claude/skills/nextjs-best-practices/SKILL.md) | Writing or reviewing any code in `src/`: routing, layouts, server/client components, fonts, metadata, error pages, config. |
| [`design-system`](.claude/skills/design-system/SKILL.md) | Touching anything visual: tokens, Tailwind classes, components in `src/components/ui/`, copy, accessibility. |
| [`i18n`](.claude/skills/i18n/SKILL.md) | Any user-facing text, links, the language cookie, right-to-left layout, or `src/i18n/`. |
| [`build-screen`](.claude/skills/build-screen/SKILL.md) | Building or changing one of the six screens, or a form on it. Uses the three skills above. |

The installed Next.js version is newer than most training data. When a skill and the bundled docs (`node_modules/next/dist/docs/`) disagree, the docs win; fix the skill in the same commit.

## Libraries

Tailwind, `clsx` + `tailwind-merge`, `class-variance-authority`, `react-hook-form` + `zod` + `@hookform/resolvers`, `next-i18next` (+ `i18next`, `react-i18next`), `server-only`. Ask before adding anything else.

## Routes

Every route is prefixed with the language: `/en/login`, `/ar/login`.

`/` → `/{lng}` (the proxy picks the language) → `/{lng}/login`. The welcome screen must show the exact text **"Welcome to the application."** in English (the brief requires it) as the intro line under its heading.

## Where code goes

Place code by **who uses it**, not by what kind of file it is. Start as close to the consumer as possible and move it up only when a second consumer appears.

| Used by | Goes in | Example |
| --- | --- | --- |
| One route | That route's private `_components/` (or `_lib/`, `_hooks/`) folder, next to its `page.tsx`. The `_` prefix keeps it out of routing. | `app/[lng]/(auth)/login/_components/login-form.tsx` |
| Several routes of one feature | `features/<feature>/`: its components, schemas, hooks, state and submit functions | `features/auth/schemas.ts`, `features/auth/scene-context.tsx` |
| Several features, or the whole app | The shared areas: `components/` for React, `lib/` for plain helpers, `i18n/` for translations | `components/ui/button.tsx`, `lib/cn.ts` |

- **Move code up when a second consumer appears,** not before. A shared abstraction with one user is a guess. When you move it, move it whole (with its tests and types) and update the imports in the same change.
- **`app/` is for routing.** Route files (`page`, `layout`, `not-found`, `error`, `loading`) stay thin: params, metadata, and rendering a component. Logic and markup beyond that go in a private folder or a feature.
- **Shared components are split by what they know:**
  - `components/ui/`: design-system primitives. They know nothing about the app: no i18n, no form library, no features. Text arrives through props.
  - `components/form/`: react-hook-form bindings over the primitives.
  - `components/layout/`: page frames that take slots.
- **Dependencies point one way:** `app/` → `features/` → `components/` and `lib/`. A shared area never imports from a feature or a route. Features don't import each other; what two features share moves down to a shared area.
- **Server-only modules** (anything reading secrets or calling the backend) import `server-only`, so importing one into a client component fails the build.
- **Global styles** live only in `app/globals.css` (Tailwind and design tokens).
- One component per file, named exports, file name in kebab-case (`text-field.tsx` exports `TextField`). Exception: small icon components share `icons.tsx`.
- Import with the `@/` alias, never long `../../` paths. No barrel `index.ts` files: they hide dependencies and make circular imports easy.

## Code rules

- Server Components by default. `'use client'` only on the leaf that needs state, effects or event handlers, never on a layout or page.
- No hard-coded user-facing text: every string comes from the translation files (see `i18n`).
- Style with Tailwind utilities that map to design tokens. No hex values, no arbitrary values (`w-[408px]`), no inline `style` except the scene CSS variables. No CSS Modules unless Tailwind truly can't express it.
- Use logical utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`), never `pl-`/`pr-`/`left-`/`right-`, so layouts mirror in Arabic.
- Compose classes with `cn()`; component variants with `cva`.
- Types: no `any`, no non-null `!` to silence errors. Infer form types from the zod schemas (`z.output`).
- Forms use the `components/form/` bindings, never raw `register` spread in feature code.
- Every interactive element is reachable and usable by keyboard, with the design's focus ring.

## Commands

Run from `frontend/`:

| Command | What |
| --- | --- |
| `npm run dev` | Dev server on :3000 (or `docker compose up frontend` from the root) |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check |
| `npm run build` | Production build: run before calling a UI task done |

Before calling a task done: lint, type check and build pass, and the screen has been checked in a browser at a phone width (375px) and a desktop width (1280px), in English **and** Arabic.
