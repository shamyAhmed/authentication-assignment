import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "children"> & {
  label: ReactNode;
};

/** The whole line is tappable, not just the box. Accepts `register(name)`. */
export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label
      htmlFor={inputId}
      className={cn("flex min-h-touch cursor-pointer items-center gap-2 text-steel", className)}
    >
      <input id={inputId} type="checkbox" className="focus-ring m-0 size-5 accent-steel" {...props} />
      {label}
    </label>
  );
}
