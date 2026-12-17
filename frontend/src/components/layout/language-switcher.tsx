"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "next-i18next/client";
import { isLanguage, languages, type Language } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Swap the language segment of a path: /en/login → /ar/login. */
function pathFor(pathname: string, language: Language): string {
  const [, first, ...rest] = pathname.split("/");
  const tail = first && isLanguage(first) ? rest : [first, ...rest].filter(Boolean);
  return `/${[language, ...tail].join("/")}`;
}

/**
 * Plain links, so it works before hydration. Visiting the other language's
 * path makes the proxy remember it in the language cookie.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const { t, i18n } = useT("common", { keyPrefix: "language" });

  return (
    <nav aria-label={t("label")} className={cn("flex gap-4 text-small", className)}>
      {languages.map((language) => {
        const current = i18n.resolvedLanguage === language;
        return (
          <Link
            key={language}
            href={pathFor(pathname, language)}
            hrefLang={language}
            // A prefetch would reach the proxy like a visit; only a click should switch.
            prefetch={false}
            lang={language}
            aria-current={current ? "page" : undefined}
            className={cn(
              "focus-ring inline-flex min-h-touch items-center rounded-stone font-semibold",
              current ? "text-steel" : "text-moss underline underline-offset-3 hover:text-moss-dark",
            )}
          >
            {t(language)}
          </Link>
        );
      })}
    </nav>
  );
}
