import type { ComponentProps } from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowBackIcon } from "./icons";
import { cn } from "@/lib/cn";

export const textLinkVariants = cva(
  "focus-ring inline-flex min-h-touch items-center rounded-stone text-moss hover:text-moss-dark",
  {
    variants: {
      variant: {
        // In a sentence or a row: "Forgot password?"
        inline: "font-semibold underline underline-offset-3",
        // Switches screen, below the form: "Create an account"
        switch: "font-bold underline underline-offset-3",
        // Goes back: an arrow instead of the underline
        back: "gap-2 self-start font-semibold no-underline",
      },
    },
    defaultVariants: { variant: "inline" },
  },
);

type TextLinkProps = ComponentProps<typeof Link> & VariantProps<typeof textLinkVariants>;

export function TextLink({ variant, className, children, ...props }: TextLinkProps) {
  return (
    <Link className={cn(textLinkVariants({ variant }), className)} {...props}>
      {variant === "back" && <ArrowBackIcon />}
      {children}
    </Link>
  );
}
