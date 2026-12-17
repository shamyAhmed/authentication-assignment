"use client";

import { useState, type MouseEvent } from "react";
import { TextField, type TextFieldProps } from "./text-field";
import { EyeClosedIcon, EyeIcon } from "./icons";
import { cn } from "@/lib/cn";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "adornment"> & {
  /** Accessible toggle names, e.g. "Show password" / "Hide password". The toggle shows an icon only. */
  showLabel: string;
  hideLabel: string;
};

/** One password field with a show/hide eye toggle. Never paired with a "confirm password" field. */
export function PasswordField({
  showLabel,
  hideLabel,
  className,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  // Keep the caret in the input when the toggle is clicked.
  function keepFocus(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
  }

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      className={cn("pe-13", className)}
      adornment={
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => setVisible((current) => !current)}
          // The name says what pressing does; no aria-pressed, which would state it twice.
          aria-label={visible ? hideLabel : showLabel}
          className="focus-ring absolute end-1 top-1 grid size-11 cursor-pointer place-items-center rounded-stone bg-transparent text-moss hover:text-moss-dark"
        >
          {/* The icon shows what pressing does: an open eye reveals, a closed eye hides. */}
          {visible ? <EyeClosedIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
}
