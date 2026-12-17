"use client";

import { get, useFormState, type FieldError, type FieldPath, type FieldValues } from "react-hook-form";
import { useT } from "next-i18next/client";
import type { ValidationKey } from "@/i18n/validation";

/**
 * Turns an error message into text. Messages are keys under `validation`
 * (see schemas.ts); anything else (a library default, a stray server message)
 * becomes the generic error, so the user never sees untranslated text.
 */
export function useTranslateError() {
  const { t, i18n } = useT("common");
  return (message: string | undefined) => {
    if (message === undefined) return undefined;
    return i18n.exists(`validation.${message}`, { ns: "common" })
      ? t(`validation.${message as ValidationKey}`)
      : t("errors.unknown");
  };
}

/** The translated error of one field, re-rendering only when that field's state changes. */
export function useFieldError<TValues extends FieldValues>(name: FieldPath<TValues>) {
  const { errors } = useFormState<TValues>({ name, exact: true });
  const translate = useTranslateError();
  const error: FieldError | undefined = get(errors, name);
  return translate(error?.message);
}
