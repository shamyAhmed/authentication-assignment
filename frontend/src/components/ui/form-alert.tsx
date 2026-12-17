import type { ReactNode } from "react";
import { AlertIcon } from "./icons";
import { cn } from "@/lib/cn";

type FormAlertProps = {
  /**
   * `error`: no single field is at fault (wrong log in); render it when needed.
   * `status`: a small change, no action needed. Keep it mounted (empty at first)
   * and change its text: screen readers only announce a live region that
   * already existed when its content changed.
   */
  tone?: "error" | "status";
  className?: string;
  children?: ReactNode;
};

export function FormAlert({ tone = "error", className, children }: FormAlertProps) {
  if (tone === "status") {
    return (
      <p role="status" className={cn("text-small text-ash", className)}>
        {children}
      </p>
    );
  }

  return (
    <div
      role="alert"
      className={cn("flex gap-2 rounded-stone bg-error-tint p-4 text-small text-error", className)}
    >
      <AlertIcon />
      <span>{children}</span>
    </div>
  );
}
