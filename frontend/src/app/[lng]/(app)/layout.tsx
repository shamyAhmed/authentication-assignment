import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthShell } from "@/features/auth/components/auth-shell";

// Screens for signed-in users are never indexed.
export const metadata: Metadata = { robots: { index: false } };

/**
 * Screens for signed-in users. Not the auth check: layouts don't re-render on
 * navigation. Each page checks with getCurrentUser(); the proxy turns away
 * requests without a session cookie before anything renders.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
