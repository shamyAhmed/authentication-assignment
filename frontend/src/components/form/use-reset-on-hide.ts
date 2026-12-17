import { useLayoutEffect, useRef } from "react";
import type { FieldPath, FieldValues, PathValue, UseFormReturn } from "react-hook-form";

/**
 * With Cache Components, navigating away hides a page (React Activity) instead of
 * unmounting it, and Activity runs effect cleanups when it hides. This resets the
 * form there, so coming back shows a fresh form: no errors, nothing marked as
 * touched or submitted (which would turn the password checklist red), and the
 * `secretFields` emptied. Other typed values (email, name) are kept.
 *
 * A layout effect, so the reset lands in the same commit that hides the page.
 */
export function useResetOnHide<TValues extends FieldValues>(
  form: UseFormReturn<TValues, unknown, unknown>,
  secretFields: readonly FieldPath<TValues>[],
) {
  const { reset, setValue } = form;
  // Read once: a new array on each render must not re-run the effect (its cleanup would reset mid-typing).
  const secrets = useRef(secretFields);

  useLayoutEffect(
    () => () => {
      // Order matters. setValue writes to the inputs while they're still registered;
      // a reset with new values would drop the registrations first, and the hidden
      // DOM would keep the password. Then keepValues resets only the state:
      // errors, touched, dirty and submitted.
      for (const field of secrets.current) {
        setValue(field, "" as PathValue<TValues, FieldPath<TValues>>);
      }
      reset(undefined, { keepValues: true, keepDefaultValues: true });
    },
    [reset, setValue],
  );
}
