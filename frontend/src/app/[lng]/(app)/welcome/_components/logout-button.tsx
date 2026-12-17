"use client";

import type { ReactNode } from "react";
import { useT } from "next-i18next/client";
import { Button } from "@/components/ui/button";

export function LogoutButton({ children }: { children: ReactNode }) {
  const { i18n } = useT();

  // A full page load, not a client navigation: no state from the session survives,
  // including pages React keeps hidden. Clearing the session goes here once it exists.
  function logOut() {
    window.location.assign(new URL(`/${i18n.resolvedLanguage}/login`, window.location.origin));
  }

  return (
    <Button type="button" variant="secondary" onClick={logOut}>
      {children}
    </Button>
  );
}
