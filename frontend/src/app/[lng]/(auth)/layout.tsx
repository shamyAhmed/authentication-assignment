import type { ReactNode } from "react";
import { AuthShell } from "@/features/auth/components/auth-shell";

/** Shared by the sign-in screens. It persists across them, so the scene animates between pages. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
