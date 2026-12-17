import type { Metadata } from "next";
import { Suspense } from "react";
import { Heading } from "@/components/ui/heading";
import { getCurrentUser } from "@/features/auth/session";
import { getT } from "@/i18n/server";
import { LogoutButton } from "./_components/logout-button";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT("auth", { keyPrefix: "welcome" });
  return { title: t("title") };
}

export default function WelcomePage() {
  // The session is read per request, so the content streams in behind a boundary:
  // nothing of the page renders before the check passes.
  return (
    <Suspense fallback={null}>
      <Welcome />
    </Suspense>
  );
}

async function Welcome() {
  const { t, lng } = await getT("auth", { keyPrefix: "welcome" });
  await getCurrentUser(lng);

  return (
    <>
      {/* The intro is exactly "Welcome to the application." in English: the brief requires it. */}
      <Heading title={t("heading")} intro={t("intro")} />
      <LogoutButton loadingText={t("loggingOut")}>{t("logout")}</LogoutButton>
    </>
  );
}
