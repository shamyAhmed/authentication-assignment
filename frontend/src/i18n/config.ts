// Edge-safe: imported by the proxy, so only the type comes from next-i18next/proxy.
import type { I18nConfig } from "next-i18next/proxy";

export const languages = ["en", "ar"] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = "en";

export const namespaces = ["common", "auth"] as const;
export type Namespace = (typeof namespaces)[number];

/** Remembers the user's language. Written by src/proxy.ts, read by the library's detection. */
export const LANGUAGE_COOKIE = "lang";

const rtlLanguages: ReadonlySet<Language> = new Set(["ar"]);

export function isLanguage(value: string): value is Language {
  return (languages as readonly string[]).includes(value);
}

export function getDirection(language: Language): "ltr" | "rtl" {
  return rtlLanguages.has(language) ? "rtl" : "ltr";
}

/**
 * Locale in every path (/en/login, /ar/login). The proxy detects the language
 * from the cookie, then Accept-Language, then falls back to English, and
 * redirects bare paths to the prefixed one. src/proxy.ts writes the cookie.
 */
const i18nConfig: I18nConfig = {
  supportedLngs: [...languages],
  fallbackLng: defaultLanguage,
  defaultNS: "common",
  ns: [...namespaces],
  localeInPath: true,
  cookieName: LANGUAGE_COOKIE,
  // src/proxy.ts writes it, from the visited path rather than the Referer.
  persistCookie: false,
  // Bundled with the app (works on any host), instead of read from public/.
  resourceLoader: (language, namespace) => import(`./locales/${language}/${namespace}.json`),
};

export default i18nConfig;
