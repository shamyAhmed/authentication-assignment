"use client";

import { useController, useFormContext, type FieldPath, type FieldValues } from "react-hook-form";
import { useT } from "next-i18next/client";
import { CodeInput } from "@/components/ui/code-input";
import { useTranslateError } from "./use-field-error";

type FormCodeInputProps<TValues extends FieldValues> = {
  name: FieldPath<TValues>;
  length: number;
  autoFocus?: boolean;
};

/** The six-box code input, controlled by react-hook-form. */
export function FormCodeInput<TValues extends FieldValues>({
  name,
  length,
  autoFocus,
}: FormCodeInputProps<TValues>) {
  const { control } = useFormContext<TValues>();
  // Destructured so the lint rule for refs only sees `ref` as a ref.
  const {
    field: { ref, name: fieldName, value, onChange, onBlur },
    fieldState,
  } = useController({ name, control });
  const { t } = useT("common", { keyPrefix: "codeInput" });
  const translate = useTranslateError();

  return (
    <CodeInput
      ref={ref}
      name={fieldName}
      value={typeof value === "string" ? value : ""}
      onChange={onChange}
      onBlur={onBlur}
      length={length}
      autoFocus={autoFocus}
      label={t("label")}
      digitLabel={(index, total) => t("digit", { index, total })}
      error={translate(fieldState.error?.message)}
    />
  );
}
