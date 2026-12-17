import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { I18nProvider } from "next-i18next/client";
import { defaultLanguage, getDirection, isLanguage, languages } from "@/i18n/config";
import { generateI18nStaticParams, getResources, getT } from "@/i18n/server";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export function generateStaticParams() {
  return generateI18nStaticParams();
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT("common", { keyPrefix: "meta" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lng]">) {
  const { lng } = await params;
  if (!isLanguage(lng)) notFound();

  const { i18n } = await getT();
  // Ship the active language plus the fallback, which the client uses for any
  // missing key, the same way the server does.
  const resources = getResources(i18n, undefined, [...new Set([lng, defaultLanguage])]);

  return (
    <html lang={lng} dir={getDirection(lng)} className={fontVariables}>
      <body>
        <I18nProvider
          language={lng}
          resources={resources}
          fallbackLng={defaultLanguage}
          supportedLngs={[...languages]}
        >
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
