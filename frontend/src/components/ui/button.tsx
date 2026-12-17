import type { ComponentProps, MouseEvent } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "focus-ring inline-flex min-h-control w-full cursor-pointer items-center justify-center rounded-stone px-4 font-bold",
  {
    variants: {
      variant: {
        // Steel with a thin brass line. One per screen.
        primary:
          "bg-steel text-white shadow-brass hover:brightness-130 motion-safe:transition-[filter] motion-safe:duration-150",
        // For actions that leave or undo.
        secondary: "border-field border-steel bg-white text-steel hover:bg-mist",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Shows `loadingText` and ignores clicks. The button is never `disabled`, so it keeps focus. */
    loading?: boolean;
    loadingText?: string;
  };

export function Button({
  variant,
  loading = false,
  loadingText,
  className,
  children,
  onClick,
  type = "button",
  ...props
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault(); // also stops a second form submission
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant }), className)}
      onClick={handleClick}
      {...props}
    >
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
