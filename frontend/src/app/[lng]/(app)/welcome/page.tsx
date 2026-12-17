import type { Metadata } from "next";
import { Heading } from "@/components/ui/heading";
import { getT } from "@/i18n/server";
import { LogoutButton } from "./_components/logout-button";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT("auth", { keyPrefix: "welcome" });
  return { title: t("title") };
}

export default async function WelcomePage() {
  const { t } = await getT("auth", { keyPrefix: "welcome" });

  return (
    <>
      {/* The intro is exactly "Welcome to the application." in English: the brief requires it. */}
      <Heading title={t("heading")} intro={t("intro")} />
      <LogoutButton>{t("logout")}</LogoutButton>
    </>
  );
}
