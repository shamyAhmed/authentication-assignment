import type { Metadata } from "next";
import { Heading } from "@/components/ui/heading";
import { TextLink } from "@/components/ui/text-link";
import { getT } from "@/i18n/server";
import { RegisterForm } from "./_components/register-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT("auth", { keyPrefix: "register" });
  return { title: t("title") };
}

export default async function RegisterPage() {
  const { t, lng } = await getT("auth", { keyPrefix: "register" });

  return (
    <>
      <Heading title={t("heading")} intro={t("intro")} />
      <RegisterForm />
      <p className="flex flex-wrap items-center justify-center gap-x-2 text-ash">
        {t("footerLead")}
        <TextLink variant="switch" href={`/${lng}/login`}>
          {t("footerLink")}
        </TextLink>
      </p>
    </>
  );
}
