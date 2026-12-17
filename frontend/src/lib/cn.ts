import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the design's custom utilities. Otherwise it guesses
// their group from the prefix and drops one of two "conflicting" classes:
// `text-small` (a size) vs `text-ash` (a color), `border-field` (a width)
// vs `border-outline` (a color).
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["heading", "title", "body", "small"] }],
      "border-w": ["border-field"],
    },
  },
});

/** Merge class names, letting later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
