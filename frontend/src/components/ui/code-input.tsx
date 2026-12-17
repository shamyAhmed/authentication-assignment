"use client";

import {
  useId,
  useMemo,
  useRef,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { FieldError } from "./field-error";
import { cn } from "@/lib/cn";

/** Arabic-Indic (٠-٩) and Eastern Arabic-Indic (۰-۹) digits become 0-9. */
function toAsciiDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf));
}

function digitsOnly(value: string): string {
  return toAsciiDigits(value).replace(/\D/g, "");
}

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Receives the first box, so a form library can focus it on error. */
  ref?: Ref<HTMLInputElement>;
  name?: string;
  /** Number of boxes. Required: the code length is the feature's decision (CODE_LENGTH). */
  length: number;
  label: ReactNode;
  /** Accessible name of each box, e.g. (1, 6) => "Digit 1 of 6". */
  digitLabel: (index: number, total: number) => string;
  error?: ReactNode;
} & Pick<ComponentProps<"input">, "autoFocus">;

/**
 * Six boxes for a one-time code: typing moves to the next box, Backspace on an
 * empty box goes back, pasting fills every box. Controlled, so it works with
 * react-hook-form's Controller / useController.
 */
export function CodeInput({
  value,
  onChange,
  onBlur,
  ref,
  name,
  length,
  label,
  digitLabel,
  error,
  autoFocus,
}: CodeInputProps) {
  const labelId = useId();
  const errorId = `${labelId}-error`;
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  // Empty boxes are stored as spaces, so deleting a middle digit keeps the rest.
  const digits = Array.from({ length }, (_, index) => value[index]?.trim() ?? "");
  const hasError = Boolean(error);

  // Stable ref callbacks (one per box): the first box is also handed to `ref`,
  // so a form library can focus it, without detaching and re-attaching on every render.
  const boxRefs = useMemo(
    () =>
      Array.from({ length }, (_, index) => (node: HTMLInputElement | null) => {
        boxes.current[index] = node;
        if (index !== 0 || !ref) return;
        if (typeof ref === "function") ref(node);
        else ref.current = node;
      }),
    [length, ref],
  );

  function focusBox(index: number) {
    boxes.current[Math.max(0, Math.min(index, length - 1))]?.focus();
  }

  function setDigits(next: string[]) {
    onChange(next.map((digit) => digit || " ").join("").trimEnd());
  }

  function setDigit(index: number, digit: string) {
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
  }

  function fill(start: number, text: string) {
    const next = [...digits];
    text
      .slice(0, length - start)
      .split("")
      .forEach((digit, offset) => (next[start + offset] = digit));
    setDigits(next);
    focusBox(start + text.length);
  }

  /**
   * Keyboard typing is handled here, where the target box is known: a digit
   * replaces the box's content (even if the caret isn't selecting it) and
   * moves on; any other character is ignored.
   */
  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return; // paste, cut, shortcuts

    switch (event.key) {
      case "Backspace": {
        event.preventDefault();
        if (digits[index]) {
          setDigit(index, "");
        } else if (index > 0) {
          setDigit(index - 1, "");
          focusBox(index - 1);
        }
        return;
      }
      case "Delete":
        event.preventDefault();
        setDigit(index, "");
        return;
      case "ArrowLeft":
      case "ArrowRight":
        event.preventDefault();
        focusBox(index + (event.key === "ArrowRight" ? 1 : -1));
        return;
    }

    if (event.key.length === 1) {
      event.preventDefault();
      const digit = toAsciiDigits(event.key);
      if (/^\d$/.test(digit)) {
        setDigit(index, digit);
        focusBox(index + 1);
      }
    }
  }

  /**
   * Input that bypasses keydown: one-time-code autofill, IME, and virtual
   * keyboards that report `key: "Unidentified"` (common on Android).
   */
  function handleInput(index: number, raw: string) {
    if (raw === "") {
      setDigit(index, ""); // Backspace, Delete or Cut that keydown didn't see
      return;
    }
    const typed = digitsOnly(raw);
    if (!typed) return; // only non-digits: the controlled value stays as it was
    const current = digits[index];
    if (typed.length === 1 || (typed.length === 2 && current && typed.includes(current))) {
      // One new digit, possibly typed next to the one already in the box.
      const digit = typed.length === 1 ? typed : typed[0] === current ? typed[1] : typed[0];
      setDigit(index, digit);
      focusBox(index + 1);
      return;
    }
    fill(typed.length >= length ? 0 : index, typed); // autofill or a fast typist
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = digitsOnly(event.clipboardData.getData("text"));
    if (pasted) fill(pasted.length >= length ? 0 : index, pasted);
  }

  return (
    <div className="flex flex-col gap-2">
      <p id={labelId} className="text-small font-semibold text-steel">
        {label}
      </p>
      {/* Codes read left to right in every language. */}
      <div
        role="group"
        aria-labelledby={labelId}
        dir="ltr"
        className="flex gap-2"
        // One blur for the whole code, when focus leaves the group (not between boxes).
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.();
        }}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={boxRefs[index]}
            name={index === 0 ? name : undefined}
            value={digit}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={length}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={index === 0 ? autoFocus : undefined}
            aria-label={digitLabel(index + 1, length)}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : undefined}
            onChange={(event) => handleInput(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.target.select()}
            // Keep the selection made on focus when the box is clicked.
            onMouseUp={(event) => event.preventDefault()}
            className={cn(
              "focus-ring h-code min-w-0 flex-1 rounded-stone border-field bg-white p-0 text-center font-heading text-title text-steel",
              hasError ? "border-error" : "border-outline",
            )}
          />
        ))}
      </div>
      {hasError && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
