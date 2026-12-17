"use client";

import type { ComponentProps, MouseEvent } from "react";
import { useFormState } from "react-hook-form";
import { Button } from "@/components/ui/button";

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, "type" | "loading"> & {
  loadingText: string;
};

/** The form's main button: never disabled, shows `loadingText` while submitting and ignores extra clicks. */
export function SubmitButton({ onMouseDown, ...props }: SubmitButtonProps) {
  const { isSubmitting } = useFormState();

  // Pressing the mouse would blur the focused field first, and validation on blur
  // can insert an error above this button, moving it before the mouse is released:
  // the browser then fires no click and the submit is lost. Keeping focus in the
  // field until the click lands avoids that; the submit validates every field and
  // focuses the first invalid one. Keyboard focus is unaffected.
  function keepFieldFocus(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    onMouseDown?.(event);
  }

  return <Button {...props} type="submit" loading={isSubmitting} onMouseDown={keepFieldFocus} />;
}
