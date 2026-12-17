"use client";

import { useTransition, type ReactNode } from "react";
import { useT } from "next-i18next/client";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";

export function LogoutButton({ children, loadingText }: { children: ReactNode; loadingText: string }) {
  const { i18n } = useT();
  const [pending, startTransition] = useTransition();

  function logOut() {
    startTransition(async () => {
      await signOut();
      // A full page load, not a client navigation: no state from the session
      // survives, including pages React keeps hidden.
      window.location.assign(new URL(`/${i18n.resolvedLanguage}/login`, window.location.origin));
    });
  }

  return (
    <Button type="button" variant="secondary" loading={pending} loadingText={loadingText} onClick={logOut}>
      {children}
    </Button>
  );
}
