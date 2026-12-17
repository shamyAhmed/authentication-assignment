import type { ReactNode } from "react";
import { AlertIcon } from "./icons";

/** The message under a field. Its id goes in the field's aria-describedby. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex gap-2 text-small text-error">
      <AlertIcon />
      <span>{children}</span>
    </p>
  );
}
