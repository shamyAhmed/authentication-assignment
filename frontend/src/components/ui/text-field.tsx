import { useId, type ComponentProps, type ReactNode } from "react";
import { FieldError } from "./field-error";
import { cn } from "@/lib/cn";

const inputClassName =
  "focus-ring h-control w-full rounded-stone border-field bg-white px-4 text-body text-steel";

export type TextFieldProps = Omit<ComponentProps<"input">, "children"> & {
  label: ReactNode;
  /** Shown under the field; also sets aria-invalid. */
  error?: ReactNode;
  /** Classes for the wrapper (label + input + error). */
  wrapperClassName?: string;
  /** Rendered after the input, inside its positioning box (e.g. a toggle button). */
  adornment?: ReactNode;
};

/**
 * A labelled input. Accepts `ref` and every native input prop, so
 * react-hook-form's `register(name)` can be spread onto it directly.
 */
export function TextField({
  label,
  error,
  id,
  className,
  wrapperClassName,
  adornment,
  "aria-describedby": describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(error);

  return (
    <div className={cn("flex flex-col gap-2", wrapperClassName)}>
      <label htmlFor={inputId} className="text-small font-semibold text-steel">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={hasError || undefined}
          aria-describedby={[hasError && errorId, describedBy].filter(Boolean).join(" ") || undefined}
          className={cn(inputClassName, hasError ? "border-error" : "border-outline", className)}
          {...props}
        />
        {adornment}
      </div>
      {hasError && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
