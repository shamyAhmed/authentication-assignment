import { TextLink } from "@/components/ui/text-link";
import { Heading } from "@/components/ui/heading";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const { t, lng } = await getT("common", { keyPrefix: "notFound" });

  return (
    <main className="mx-auto flex min-h-dvh max-w-form flex-col justify-center gap-7 px-6 py-8">
      <title>{t("title")}</title>
      <Heading title={t("heading")} intro={t("intro")} />
      <TextLink href={`/${lng}/login`} variant="back">
        {t("back")}
      </TextLink>
    </main>
  );
}
