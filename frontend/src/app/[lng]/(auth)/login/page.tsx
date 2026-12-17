import type { Metadata } from "next";
import { Heading } from "@/components/ui/heading";
import { TextLink } from "@/components/ui/text-link";
import { getT } from "@/i18n/server";
import { LoginForm } from "./_components/login-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT("auth", { keyPrefix: "login" });
  return { title: t("title") };
}

export default async function LoginPage() {
  const { t, lng } = await getT("auth", { keyPrefix: "login" });

  return (
    <>
      <Heading title={t("heading")} intro={t("intro")} />
      <LoginForm />
      <p className="flex flex-wrap items-center justify-center gap-x-2 text-ash">
        {t("footerLead")}
        <TextLink variant="switch" href={`/${lng}/register`}>
          {t("footerLink")}
        </TextLink>
      </p>
    </>
  );
}
