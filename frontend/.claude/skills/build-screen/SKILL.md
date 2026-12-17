---
name: build-screen
description: Build or change one of the six auth screens in this frontend (login, register, forgot-password, verify-code, new-password, welcome) - the workflow, the per-screen spec and its translation keys, the form pattern (the components/form bindings over react-hook-form + zod, validate on blur, never-disabled button, loading state), the shared scene state and the submit seam. Use when creating a screen, its form, or changing a screen's behavior. Load nextjs-best-practices, design-system and i18n with it.
---

# Build a screen

Load `nextjs-best-practices`, `design-system` and `i18n` first. This skill says *what* each screen is and *how* a screen is put together; those say how to write Next.js code, how things look and how text and languages work.

## Workflow

1. **Read the spec** for the screen below. If the local handoff exists, look at its screenshot (`design-handoff/auth-flow/design/screenshots/`) and prototype (`source/<Screen>.dc.html`, `State-*.dc.html`) for exact markup and states. Don't copy prototype syntax (`x-dc`, `sc-if`, `{{ }}`) or inline styles.
2. **Reuse primitives** from `src/components/ui/`. If one is missing, build it there first (generic, no auth knowledge), then use it.
3. **Write the form** in the route's `_components/<screen>-form.tsx` (it has one consumer: its page) with the form pattern below.
4. **Write the page** in `src/app/[lng]/(auth)/<route>/page.tsx` (or `[lng]/(app)/welcome`): a Server Component with `generateMetadata` (translated title) that renders the `Heading` (translated with `getT`) and the form. Nothing else.
5. **Drive the scene** through the scene context (below).
6. **Check every state** in the browser at 375px and 1280px, in English and Arabic: empty, typing, field errors after blur, submit with everything empty (first invalid field gets focus), loading, success navigation, keyboard-only use, Back after submitting (no stale password, no stuck loading state).
7. **Gates:** `npm run lint`, `npx tsc --noEmit`, `npm run build`.

## Screens

Copy lives in `src/i18n/locales/{en,ar}/auth.json`, one object per screen (`login`, `register`, `forgot`, `verifyCode`, `newPassword`, `welcome`) with `title`, `heading`, `intro`, `submit`, `submitting` and the screen's own keys; field labels are in `fields.*`. The English below is for reference: use the keys.

| Route | Group | Scene | Heading | Intro |
| --- | --- | --- | --- | --- |
| `/login` | `(auth)` | `login` | Back again? | Log in to your account. |
| `/register` | `(auth)` | `register` | Begin your path | Three quick details and you’re on your way. |
| `/forgot-password` | `(auth)` | `forgot` | Lost your way? | Tell us your email and we’ll send a code to reset your password. |
| `/verify-code` | `(auth)` | `code` | Check your email | If that address has an account, a 6-digit code is on its way. It works for 10 minutes. |
| `/new-password` | `(auth)` | `newpassword` | Choose a new password | Light all five stones. Type it once, and use Show to check it. |
| `/welcome` | `(app)` | `done` | You’re in | **Welcome to the application.** (exact text required by the brief) |

### `/login`
- Form alert slot (top): "That email and password don’t match. Check them, or reset your password."
- Fields: Email (`type="email"`, `autoComplete="email"`), Password (Show/Hide, `autoComplete="current-password"`).
- Row: "Keep me logged in" checkbox (start), "Forgot password?" link → `/forgot-password` (end), `flex flex-wrap justify-between`.
- Button: "Log in", loading "Logging in…". Success → `/welcome` (`router.replace`).
- Footer: "New here?" + "Register" → `/register`.
- Scene progress: valid email, non-empty password (2 parts). Back to 0 when the mismatch alert shows.

### `/register`
- Fields: Name (`autoComplete="name"`), Email, Password (Show/Hide, `autoComplete="new-password"`) + password checklist.
- Button: "Create account", loading "Creating account…". Success → `/welcome`.
- Legal line under the button, Small, centered, `text-ash`: "By creating an account you agree to the Terms and Privacy Policy." (no Terms/Privacy pages exist: plain text, not dead links).
- Footer: "Already have an account?" + "Log in" → `/login`.
- Scene: progress = (valid name + valid email + rules met) / 7; one `--rune-*` per rule.

### `/forgot-password`
- Back link above the heading: "Back to log in" → `/login`.
- Field: Email.
- Button: "Send code", loading "Sending code…". Success → `/verify-code`. Never reveal whether the account exists.
- Scene: `--lamp` = 1 when the email looks valid; progress = valid email / 1.

### `/verify-code`
- Back link above the heading: "Use a different email" → `/forgot-password`.
- Code input, six boxes. Error: "Enter all 6 digits from the email."
- Button: "Confirm code", loading "Confirming…". Success → `/new-password`.
- Footer: "Nothing yet?" + text button "Send it again". Below it, an always-mounted `<FormAlert tone="status">` that is empty until the button is pressed, then says "New code sent." (a live region inserted with its text is often not announced).
- Scene: `--dial` = 180° + 30° × digits entered.

### `/new-password`
- Field: "New password" (Show/Hide, `autoComplete="new-password"`) + checklist.
- Button: "Save and log in", loading "Saving…". Success → `/welcome`.
- Scene: progress = rules met / 5; `--rune-*` per rule.

### `/welcome`
- Heading "You’re in", intro exactly "Welcome to the application."
- Secondary button "Log out" → full page load to `/{lng}/login` (`window.location.assign`), so no client state survives.
- Scene: progress 1 (full sun).

## Field rules and messages

Defined once in `src/features/auth/schemas.ts`, mirroring the contract in `../.claude/CLAUDE.md`. Ready-made schemas: `signInSchema`, `signUpSchema`, `forgotPasswordSchema`, `verifyCodeSchema`, `newPasswordSchema`, with `*Values` output types. Messages are keys in `common.validation` (see `i18n`):

| Field | Rule | Key | English |
| --- | --- | --- | --- |
| Email | trim, lowercase, valid email | `email` | Enter an email like name@example.com. |
| Name | trim, required | `nameRequired` | Enter your name. |
| Name | 3–50 characters | `nameLength` | Use 3 to 50 characters for your name. |
| Password (log in) | required only | `passwordRequired` | Enter your password. |
| Password (register, new) | 8+ chars, upper, lower, number, symbol | `passwordRules` | Add the items marked in red below. |
| Password (register, new) | at most 128 chars | `passwordTooLong` | Use 128 characters or fewer. |
| Code | exactly 6 digits | `code` | Enter all 6 digits from the email. |

- `passwordRules` (`{ id, test }[]`, checklist order) is exported for the checklist and the scene runes, so all three use the same definitions. Label each rule with `t(`passwordChecklist.rules.${id}`)`.
- Password is never trimmed.

## Form pattern

Screen forms (`_components/*-form.tsx` next to their page, client components) compose the bindings in `src/components/form/`; they don't call `register` or render primitives' error props themselves.

```tsx
'use client'
const form = useForm({
  resolver: zodResolver(signUpSchema),
  mode: 'onBlur',             // validate when leaving a field, not while typing
  reValidateMode: 'onChange', // once shown, an error clears as soon as the field is right
  defaultValues: { name: '', email: '', password: '' },
})

<Form form={form} onSubmit={onValid}>            {/* noValidate, Enter submits, flex-col gap-5 */}
  {failure && <FormAlert>{t(...)}</FormAlert>}   {/* form-level: wrong log in */}
  <FormTextField name="name" label={t('fields.name')} autoComplete="name" />
  <FormTextField name="email" type="email" dir="ltr" label={t('fields.email')} autoComplete="email" />
  <FormPasswordField name="password" dir="ltr" label={t('fields.password')} autoComplete="new-password" rules={rules} />
  <FormCheckbox name="remember" label={t('fields.remember')} />
  <FormCodeInput name="code" length={CODE_LENGTH} />
  <SubmitButton loadingText={t('register.submitting')}>{t('register.submit')}</SubmitButton>
</Form>
```

| Binding | Does |
| --- | --- |
| `Form` | `FormProvider` + `<form noValidate onSubmit={handleSubmit(onValid)}>` |
| `FormTextField`, `FormCheckbox` | `register(name)` on the primitive, translated error, `aria-invalid` / `aria-describedby` |
| `FormPasswordField` | Show/Hide labels translated; with `rules`, the live checklist (red only after blur or a submit attempt) |
| `FormCodeInput` | `useController` over `CodeInput`; focus on error goes to the first box |
| `SubmitButton` | Never disabled; `loadingText` + `aria-busy` while `isSubmitting`; extra clicks ignored |

- Submitting with errors focuses the first invalid field (react-hook-form's `shouldFocusError`, on by default).
- Always pass `defaultValues` (empty strings, `false`), so inputs are controlled from the first render.
- Email and password fields get `dir="ltr"`: in Arabic they'd otherwise show bidi jumps while typing (`name.@` with the dot on the wrong side). Their labels and errors stay in the page direction.
- Form-level failures (wrong log in) go in a `FormAlert` at the top of the form, held in the form component's state, not in a field.
- **Activity (Cache Components):** after success, `form.reset()` before navigating; when the form is hidden, clear password and code fields (cleanup effect). See `nextjs-best-practices` §3.

## Scene state (shared layout ↔ page)

- `src/features/auth/scene-context.tsx` (client): `SceneProvider` holds `{ progress, runes, lamp, digits }` and exposes `useScene()` with setters.
- `SplitLayout` (`src/components/layout/`) is generic: a `scene` slot and the form column, nothing about auth.
- `ScenePanel` lives in `src/features/auth/components/` (it knows the scenes and the scene context, so it can't be in `components/`). It picks the scene with `useSelectedLayoutSegment()` and the phone/desktop variant with CSS (`desktop:` show/hide, no JS media queries), and maps state to the CSS variables from `design-system`.
- The `(auth)` and `(app)` layouts render `<SceneProvider><SplitLayout scene={<ScenePanel />}>{children}</SplitLayout></SceneProvider>`, plus the `LanguageSwitcher`.
- Forms report state with `useScene()` in an effect keyed on the watched values (`useWatch`). Each screen sets every value it uses when it becomes visible, so a scene never shows a previous screen's state.

## The submit seam: `src/features/auth/actions.ts`

Server Actions (`"use server"`), the only code that calls the backend (through `lib/backend.ts`, server-only):

```ts
export type AuthResult = { ok: true } | { ok: false; reason: 'mismatch' | 'emailTaken' | 'unknown' }

export async function signIn(values: SignInValues): Promise<AuthResult>  // 401 → mismatch
export async function signUp(values: SignUpValues): Promise<AuthResult>  // 409 → emailTaken
export async function signOut(): Promise<void>
```

- Each action re-validates its input with the same schema (Server Actions are public endpoints), calls the backend, and on success stores the access token in the httpOnly `session` cookie (`features/auth/session.ts`). "Keep me logged in" unticked makes it a browser-session cookie.
- Forms depend only on these signatures and handle every `AuthResult` branch: mismatch → form alert `auth:login.mismatch` and scene back to 0; emailTaken → error on the email field (`validation.emailTaken`), focused; unknown → form alert `common:errors.unknown`.
- Success navigation keeps the language: `` router.replace(`/${lng}/welcome`) ``.
- Signed-in screens call `getCurrentUser(lng)` (`features/auth/session.ts`) behind `<Suspense>`: it checks the token with the backend and redirects to log in. The proxy also redirects requests without a session cookie for the segments in `PROTECTED_SEGMENTS`; add new signed-in routes there.
