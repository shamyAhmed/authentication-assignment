---
name: design-system
description: The auth flow's design system ("the valley") for this frontend - tokens and their Tailwind v4 mapping, fonts, layout and breakpoints, the specs of every UI primitive (button, link, text and password fields, checkbox, code input, password checklist, alerts, heading with ornament), copy and error wording, accessibility rules and how to drive the scene SVGs. Use for any visual work in frontend/src, before writing or changing a component's classes.
---

# Design system: the valley

Self-contained: the original handoff (`design-handoff/auth-flow/`) is local only and not committed. If you have it, its `screenshots/` and `source/*.dc.html` are the visual reference; this file is the rule.

## Tokens → Tailwind

All tokens live in `src/app/globals.css` (`@theme`): **that file is the source of truth**; don't restate values elsewhere. Default Tailwind colors and breakpoints are removed, so only design values exist and an off-palette class produces nothing.

| Group | Utilities |
| --- | --- |
| Colors | `paper` `mist` `steel` `moss` `moss-dark` `ash` `white` `outline` `brass` `error` `error-tint` `rule` `ornament` (`bg-*`, `text-*`, `border-*`, `fill-*`, `stroke-*`) |
| Type | `text-heading` `text-title` `text-body` `text-small` (size + line height), `font-heading` `font-body` |
| Spacing | Tailwind's numeric scale on a 4px base: `p-4` = 16px = `--space-4`. Plus `h-control` (52), `h-code` (64), `min-h-touch` (44), `max-w-form` (408) |
| Shape | `rounded-stone` (2px), `shadow-brass` (the main button's inner brass line) |
| Breakpoints | `tablet:` (600px), `desktop:` (920px) |

Custom utilities, also in `globals.css`:
- `border-field`: the 1.5px field and code-box border width.
- `focus-ring`: the design's focus ring (3px Moss outline, 2px offset, on `:focus-visible`). Every focusable primitive has it.

- No hex values, no arbitrary values (`text-[15px]`), no default palette (`gray-500`). If a value is missing, it's a design question: add a token, don't inline it.
- New custom utilities must be registered in `src/lib/cn.ts` (`extendTailwindMerge`), or `cn()` may drop them when merging (this happened with `border-field`).
- Spacing is always a multiple of 4.
- Logical properties only (`ps-`/`pe-`, `start-`/`end-`): the layout mirrors in Arabic (see `i18n`).

## Typography

| Role | Classes | Use |
| --- | --- | --- |
| Heading | `font-heading text-heading font-normal text-balance` | One per screen (`<h1>`) |
| Title | `font-heading text-title` | Code digits, section titles |
| Body | `text-body text-ash text-pretty` | Intro text |
| Action | `text-body font-bold` | Buttons and main links |
| Label | `text-small font-semibold text-steel` | Field labels |
| Small | `text-small` | Errors, checklist, legal text |

- Body font is Figtree everywhere else; `<body>` gets `font-body bg-paper text-steel` (in `globals.css`).
- Arabic swaps the stacks automatically (`:root:lang(ar)`): Reem Kufi for headings, IBM Plex Sans Arabic for body. Same classes.
- Typed text is always 16px, so iOS doesn't zoom into fields.

## Layout

- **Desktop (≥ 920px):** two columns. Scene panel left (`flex: 1 1 440px`), form column right (`flex: 1 1 480px`), form content `max-w-form`, centered vertically and horizontally, padding `py-8 px-6`.
- **Below 920px:** one column. Scene on top (`min-h-60`, i.e. 240px), form below with 24px side margins. Use the `-phone` scene variants.
- **600–919px:** still one column; the form stops at 408px and is centered.
- Page: `min-h-dvh bg-paper`.
- Inside the form column, vertical rhythm: heading block → form → footer, `gap-7` (28px). Between fields `gap-5` (20px). Label to field `gap-2` (8px). Password field to its checklist `gap-3` (12px).

## Components (`src/components/ui/`)

Built: `Button`, `Heading`, `TextLink`, `TextButton`, `TextField`, `PasswordField`, `Checkbox`, `CodeInput`, `PasswordChecklist`, `FieldError`, `FormAlert`, icons. Read them before adding a new one.

Each primitive: one file, named export, `cn()` for class merging, `cva` for variants, accepts `ref` (React 19: a plain prop) and native props (`...props`). **No app knowledge**: no i18n, no react-hook-form; every string arrives as a prop. The react-hook-form wiring lives in `src/components/form/`.

### Heading block
`<h1>` + divider + intro paragraph, `flex flex-col gap-2`.
- Divider: inline SVG, `aria-hidden`, full width, 12px tall, `mt-2`; viewBox `0 0 408 12`; line `M0 6H188M220 6H408` stroke `rule` 1px; diamond `M204 1L209 6L204 11L199 6Z` fill `ornament`; ticks `M190 6h3M215 6h3` stroke `ornament` 2px. Use `stroke-rule` / `fill-ornament` classes.

### Button
- **Primary:** `bg-steel text-white font-bold w-full min-h-control rounded-stone shadow-brass`. Hover: 30% lighter, as in the prototype: `hover:brightness-130 motion-safe:transition-[filter] motion-safe:duration-150` (keeps the brass line). One per screen, full form width.
- **Secondary:** `bg-white text-steel border-field border-steel`, hover `bg-mist`. For actions that leave or undo (Log out).
- **Never disabled.** Pressing it early shows what's missing.
- **Loading:** label changes to "Logging in…" / "Creating account…" etc. (`…` character), `aria-busy="true"`, extra clicks ignored in the handler (not via `disabled`, which drops focus).
- Text says what happens next: "Create account", "Send code", "Save and log in". Never "Submit", "OK", "Continue".

### Link
- Inline (e.g. "Forgot password?"): `text-moss underline underline-offset-3 font-semibold hover:text-moss-dark`, `inline-flex items-center min-h-touch`.
- Switch screen ("Create an account", "Log in"): same, `font-bold`, centered under the form after a muted lead-in ("New here?") in `text-ash`.
- Back ("Back to log in", "Use a different email"): arrow icon instead of underline, `no-underline gap-2 font-semibold self-start`.
- Internal links use `next/link`.

### Text field
- Label above, always visible: `<label htmlFor>`, Label style. Field and label in `flex flex-col gap-2`.
- Input: `h-control w-full px-4 bg-white text-steel text-body rounded-stone border-field border-outline`; error: `border-error`.
- Error message under the field: `flex gap-2 text-small text-error`, with the circle-exclamation icon (18px, `aria-hidden`), `id` referenced by the input's `aria-describedby`, input gets `aria-invalid="true"`.
- No placeholders as labels.

### Password field
- Text field with an icon toggle inside: input `pe-13` (52px); toggle `absolute end-1 top-1 grid size-11 place-items-center text-moss hover:text-moss-dark bg-transparent rounded-stone` (44px, the minimum touch target). Icons from `icons.tsx`: `EyeIcon` (an almond with the ornament's diamond as pupil) while the password is hidden, `EyeClosedIcon` while it's shown: the icon shows what pressing does. No visible text.
- Toggle is `type="button"`, keeps focus in the input (`onMouseDown` preventDefault), `aria-label="Show password"` / `"Hide password"` (the name says what pressing does). No `aria-pressed`: with a changing name it would state the state twice.
- One field. Never a "confirm password" field.
- `autoComplete="current-password"` on log in, `"new-password"` on register and new password.

### Password checklist
On Register and New password, under the password field (`gap-3`).
- Lead-in "Your password needs:" (Small, `text-ash`), then a wrapping list `flex flex-wrap gap-x-4 gap-y-2`, in this order: **8+ characters, Uppercase, Lowercase, Number, Symbol**.
- Each item: 20px circle icon + text, `gap-2`, Small.
  - Not met: `text-ash`, circle outline, white fill.
  - Met: `text-moss`, circle filled moss, white tick.
  - Not met **after the field was left unfinished**: `text-error`.
- Ticks live while typing. No runes in the checklist.
- A `<ul>` with each item's state in words for screen readers (visually hidden "met" / "not met"). The field's error message ("Add the items marked in red below.") points to it, and the field's `aria-describedby` includes the checklist, so what's missing is read out in words, not only shown in red.

### Checkbox
"Keep me logged in": native checkbox 20px, `accent-steel`, inside its `<label>` (`flex items-center gap-2 min-h-touch`) so the whole line is tappable.

### Code input
- Six boxes in a row, `flex gap-2`, each `flex-1 min-w-0 h-code text-center font-heading text-title border-field border-outline rounded-stone bg-white`; error `border-error`. The row is `dir="ltr"` in every language.
- `inputMode="numeric"`, `autoComplete="one-time-code"` on the first box, `aria-label="Digit N of 6"`, a `role="group"` with a label around them.
- Typing moves to the next box; Backspace clears a box, or on an empty box goes back; pasting fills all six; Arabic-Indic digits become 0-9. Empty boxes are stored as spaces, so the value never shifts. It reports one blur when focus leaves the whole group (validation on blur).

### Alerts
- **Form alert** (top of the form, no single field at fault): `role="alert"`, `flex gap-2 p-4 rounded-stone bg-error-tint text-error text-small`, icon + text.
- **Status** (small change, no action needed, e.g. "New code sent."): `role="status"`, Small, `text-ash`. Keep it **mounted** (empty at first) and change its text: screen readers only announce a live region that existed before its content changed.

## Focus and motion

- Every focusable element: the `focus-ring` utility. It's in the primitives already; add it to any new focusable element.
- Wrap all transitions in `motion-safe:`; under `prefers-reduced-motion` the scenes change without movement.

## Copy and errors

- Say how to fix it: "Enter an email like name@example.com." not "Invalid email."
- Don't blame: "That email and password don't match. Check them, or reset your password." Never say which one is wrong.
- Never reveal whether an account exists on reset: "If that address has an account, a code is on its way."
- Use the typographic apostrophe and ellipsis (’ …) in UI copy. All copy lives in the translation files (see `i18n`).
- No company name or logo anywhere.

## Scenes (the valley pictures)

SVG React components in `src/features/auth/scenes/`, one desktop and one `-phone` variant per scene: `login`, `register`, `forgot`, `code`, `newpassword`, `done`.

- Inline (not `<img>`), `aria-hidden`, `width/height 100%`, inside a panel with `relative overflow-hidden bg-mist`.
- Driven by CSS custom properties set on the panel (the only allowed inline `style`):

| Variable | Value | Screens |
| --- | --- | --- |
| `--sun` | `translate(318px, Ypx)`, Y = 346 − 190 × progress (desktop), 346 − 160 × progress (phone) | Log in, Register, New password, Welcome |
| `--rune-len`, `--rune-upper`, `--rune-lower`, `--rune-num`, `--rune-sym` | `1` when that rule is met, else `0` | Register, New password |
| `--lamp` | `1` when the email looks valid | Forgot password |
| `--dial` | `rotate(calc(180deg + 30deg × digits))`, 180° → 360° | Verify code |

- Progress = correct parts / total parts. Log in: email, password. Register: name, email, five rules. New password: five rules. Forgot: email. Welcome: 1. Back to 0 after a wrong log in.
- Transitions are built into the SVG (sun: 1.1s). Keep them, and disable under reduced motion.
- The picture supports the form and never replaces it: everything it shows is also said in words.

## Accessibility checklist

- Real `<label>` above every field; `aria-invalid` + `aria-describedby` for errors; `role="alert"` on alerts.
- Visible focus ring on everything focusable; tab order follows visual order.
- Text contrast ≥ 4.5:1 (all token pairs above pass on paper/white).
- Touch targets ≥ 44px.
- Scenes `aria-hidden`.
- One `<h1>` per screen; `<main>` wraps the form column.
