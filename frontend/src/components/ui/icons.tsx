import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type IconProps = Omit<ComponentProps<"svg">, "children">;

/** Circle with an exclamation mark: field errors and alerts. */
export function AlertIcon({ className, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={cn("mt-px flex-none", className)}
      {...props}
    >
      <circle cx="9" cy="9" r="7.5" />
      <path d="M9 5v4.5M9 12.6v.1" />
    </svg>
  );
}

/** Back arrow; points the other way in right-to-left languages. */
export function ArrowBackIcon({ className, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("flex-none rtl:-scale-x-100", className)}
      {...props}
    >
      <path d="M15 9H3M8 4L3 9l5 5" />
    </svg>
  );
}

/** Open eye, carved: an almond with a diamond pupil (the heading ornament's shape). */
export function EyeIcon({ className, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("flex-none", className)}
      {...props}
    >
      <path d="M2 11Q11 3 20 11Q11 19 2 11Z" />
      <path d="M11 8l3 3-3 3-3-3Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Closed eye: the lower lid with three lashes. */
export function EyeClosedIcon({ className, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("flex-none", className)}
      {...props}
    >
      <path d="M2 9Q11 17 20 9" />
      <path d="M5.5 12.6l-1.4 2.2M11 14.4V17M16.5 12.6l1.4 2.2" />
    </svg>
  );
}

/** Checklist circle: an outline when not met, filled with a tick when met. */
export function RuleIcon({ met, className, ...props }: IconProps & { met: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("flex-none", className)}
      {...props}
    >
      <circle
        cx="10"
        cy="10"
        r="8.5"
        stroke="currentColor"
        strokeWidth="1.5"
        className={met ? "fill-moss" : "fill-white"}
      />
      {met && <path d="M6.2 10.3l2.6 2.6 5-5.4" strokeWidth="2" className="stroke-white" />}
    </svg>
  );
}
