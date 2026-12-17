import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The divider under every heading: a line with a brass diamond. */
function HeadingDivider() {
  return (
    <svg aria-hidden="true" viewBox="0 0 408 12" className="mt-2 block h-3 w-full">
      <path d="M0 6H188M220 6H408" strokeWidth="1" className="stroke-rule" />
      <path d="M204 1L209 6L204 11L199 6Z" className="fill-ornament" />
      <path d="M190 6h3M215 6h3" strokeWidth="2" className="stroke-ornament" />
    </svg>
  );
}

type HeadingProps = {
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
};

/** The screen's one <h1>, its divider and intro line. */
export function Heading({ title, intro, className }: HeadingProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <h1 className="font-heading text-heading font-normal text-balance">{title}</h1>
      <HeadingDivider />
      {intro && <p className="text-body text-pretty text-ash">{intro}</p>}
    </div>
  );
}
