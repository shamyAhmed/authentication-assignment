import type { ComponentProps } from "react";
import { textLinkVariants } from "./text-link";
import { cn } from "@/lib/cn";

/** A button that looks like a switch link, for in-place actions ("Send it again"). */
export function TextButton({ className, type = "button", ...props }: ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={cn(textLinkVariants({ variant: "switch" }), "cursor-pointer px-1", className)}
      {...props}
    />
  );
}
