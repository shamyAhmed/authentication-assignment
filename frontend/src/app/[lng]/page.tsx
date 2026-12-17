import { redirect } from "next/navigation";

export default async function LanguageRoot({ params }: PageProps<"/[lng]">) {
  const { lng } = await params;
  redirect(`/${lng}/login`);
}
