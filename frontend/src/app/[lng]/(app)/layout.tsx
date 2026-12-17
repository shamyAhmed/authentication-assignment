import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthShell } from "@/features/auth/components/auth-shell";

// Screens for signed-in users are never indexed.
export const metadata: Metadata = { robots: { index: false } };

/** Screens for signed-in users. Route protection belongs here once sessions exist. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
