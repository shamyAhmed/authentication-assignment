---
name: i18n
description: Internationalization in this frontend with next-i18next v16 (App Router) - English and Arabic, the /{lng} route prefix, the proxy and the language cookie, getT in Server Components and useT in Client Components, typed translation keys, translated validation messages, the language switcher, right-to-left layout and Arabic fonts. Use for any user-facing text, link, layout direction or file in src/i18n.
---

# Internationalization

Languages: **English (`en`, default)** and **Arabic (`ar`, right to left)**. Library: `next-i18next` v16 (thin layer over `i18next` + `react-i18next`). Setup docs: https://www.i18next.com/next/app-router/setup

## How a request finds its language

1. `src/proxy.ts` wraps the library's `createProxy`. For an unprefixed path (`/`, `/login`) the library picks a language (cookie `lang` → `Accept-Language` → `en`) and redirects to `/{lng}/...`.
2. Every page lives under `src/app/[lng]/`. `[lng]/layout.tsx` is the root layout: it rejects unknown languages with `notFound()`, sets `<html lang dir>` and wraps the app in `I18nProvider`.
3. **The cookie** is written by our wrapper, not the library (`persistCookie: false`): on every real page visit, the language in the path is saved (`lang`, 1 year, `httpOnly`, `SameSite=Lax`, `Secure` when the visit was over HTTPS, directly or per `x-forwarded-proto`). The library would save the *Referer's* language, which lags one click behind after a switch.
   A prefix in the wrong case (`/EN/login`) is redirected to lowercase first; the library matches it case-insensitively but our `[lng]` layout wouldn't.
4. **Prefetches never reach the proxy** (`missing` conditions in its matcher). Next.js hides `next-router-prefetch` inside the proxy, so this is the only place they can be excluded. Otherwise prefetching a link to the other language would switch the user's language without a click.

## Files

| File | Holds |
| --- | --- |
| `src/i18n/config.ts` | `languages`, `defaultLanguage`, `isLanguage`, `getDirection`, `LANGUAGE_COOKIE`, the `I18nConfig`. Edge-safe: imported by the proxy, so it imports only *types* from `next-i18next/proxy`. |
| `src/i18n/server.ts` | `getT`, `getResources`, `generateI18nStaticParams` from `createServerI18next`. `server-only`. |
| `src/i18n/locales/{en,ar}/{common,auth}.json` | Translations, bundled via the config's `resourceLoader` (works on any host). |
| `src/i18n/i18next.d.ts` | Typed keys: English files are the source of truth, so `t('missing.key')` is a type error. |
| `src/i18n/validation.ts` | `ValidationKey`: the error keys schemas may use. Type-only, so no locale file reaches the client bundle. |

Namespaces: **`common`** (shared UI: validation messages, field controls, checklist, language names, 404, metadata) and **`auth`** (screen copy, grouped by screen: `login.*`, `register.*`, ...; field labels in `fields.*`).

## Using translations

- **Server Components** (pages, layouts, `generateMetadata`): `const { t, lng } = await getT('auth', { keyPrefix: 'login' })` from `@/i18n/server`. `getT` reads the `[lng]` root param, so routes stay statically prerendered per language.
- **Client Components**: `const { t } = useT('auth', { keyPrefix: 'login' })` from `next-i18next/client`.
- Prefer translating in the Server Component page and passing strings down; use `useT` only inside components that are client components anyway (forms).
- **Never** hard-code user-facing text, including `aria-label`, `title`, `alt` and metadata.
- Interpolation: `t('digit', { index, count })` with `{{index}}` in the JSON.
- Typographic punctuation in the JSON (`’`, `…`, Arabic `،` and `؟`).

## Adding or changing text

1. Add the key to `locales/en/<ns>.json` first (it defines the type), then the same key to `locales/ar/<ns>.json`.
2. Keep both files' key sets identical. Check with:
   ```bash
   python3 -c "import json;k=lambda d,p='':[x for a,v in d.items() for x in (k(v,p+a+'.') if isinstance(v,dict) else [p+a])];[print(ns,set(k(json.load(open(f'src/i18n/locales/en/{ns}.json'))))^set(k(json.load(open(f'src/i18n/locales/ar/{ns}.json'))))or'ok') for ns in ['common','auth']]"
   ```
3. Arabic copy should read naturally (not word-for-word), keep the design's tone (calm, never blaming) and its rules (never say which of email/password is wrong; never reveal whether an account exists).
4. The brief requires the exact English text "Welcome to the application." (`auth.welcome.intro`). Don't reword it.

## Validation messages

zod schemas (`src/features/auth/schemas.ts`) use **keys** from `common.validation` as messages: `z.string().min(1, { error: 'nameRequired' })`. The `components/form/` bindings translate them when rendering (`useFieldError` / `useTranslateError`, checked with `i18n.exists`), so a language switch also translates errors already on screen. A message that isn't a key (a library default, a raw server message) shows as `errors.unknown`, never as untranslated text. New message → add it to `validation` in both languages; the `ValidationKey` type picks it up.
- Don't name an interpolation variable `count` unless you mean plurals: i18next then looks for plural keys first (`_one`, `_few`, ... in Arabic). Use e.g. `total`.

## Links and navigation

- Every internal `href` includes the language: `` `/${lng}/register` ``. Get `lng` from `getT()` (server) or `useT().i18n.resolvedLanguage` (client).
- The `LanguageSwitcher` (`components/layout/`) renders plain links to the same path in the other language, with `prefetch={false}`, `hrefLang` and `lang`. Following one makes the proxy save the new language. It uses `usePathname()`, which suspends on `[lng]/[...rest]`: place it in the `(auth)` / `(app)` layouts, or wrap it in `<Suspense>`. It doesn't carry the query string (none of our screens use one).
- Don't use `useChangeLanguage()`: it's for cookie-only mode, not locale-in-path.

## Right to left

- `<html dir>` comes from `getDirection(lng)`. Everything else mirrors through CSS: use logical utilities only (`ps-`/`pe-`, `ms-`/`me-`, `start-`/`end-`, `text-start`, `rounded-s-`/`rounded-e-`, `border-s-`/`border-e-`).
- Icons that point a direction flip with `rtl:-scale-x-100` (see `ArrowBackIcon`).
- Content that's left to right in every language gets `dir="ltr"` locally: the code boxes, the **email and password inputs** (otherwise `name.@` shows bidi jumps while typing in Arabic), and emails if ever shown inline.
- `CodeInput` accepts Arabic-Indic digits (٠-٩, ۰-۹) and stores them as 0-9.
- Check every screen in Arabic in the browser.

## Fonts

`src/lib/fonts.ts` loads four `next/font/google` fonts as CSS variables; `globals.css` picks the stack per language with `:root:lang(ar)`:

| Role | English | Arabic |
| --- | --- | --- |
| Heading (`font-heading`) | Marcellus | Reem Kufi: Kufic, the script carved in stone, matching the design's "carved" heading |
| Body (`font-body`) | Figtree 400/600/700 | IBM Plex Sans Arabic 400/600/700 |

Arabic fonts have `preload: false`: English pages never download them.
