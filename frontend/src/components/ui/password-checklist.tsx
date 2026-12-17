import type { ReactNode } from "react";
import { RuleIcon } from "./icons";
import { cn } from "@/lib/cn";

export type ChecklistItem = {
  id: string;
  label: ReactNode;
  met: boolean;
};

type PasswordChecklistProps = {
  id?: string;
  title: ReactNode;
  items: ChecklistItem[];
  /** Turn unmet items red: only after the field was left unfinished. */
  showUnmetAsError?: boolean;
  /** Words for screen readers, e.g. "met" / "not met". */
  metText: string;
  notMetText: string;
};

/** Ticks live as each rule is met: neutral, then Moss; red only after leaving it unfinished. */
export function PasswordChecklist({
  id,
  title,
  items,
  showUnmetAsError = false,
  metText,
  notMetText,
}: PasswordChecklistProps) {
  return (
    <div id={id} className="flex flex-col gap-2 text-small">
      <p className="text-ash">{title}</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex items-center gap-2",
              item.met ? "text-moss" : showUnmetAsError ? "text-error" : "text-ash",
            )}
          >
            <RuleIcon met={item.met} />
            <span>{item.label}</span>
            <span className="sr-only">({item.met ? metText : notMetText})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
