"use client";

import { useId, type ComponentProps } from "react";
import {
  get,
  useFormContext,
  useFormState,
  useWatch,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { useT } from "next-i18next/client";
import { PasswordChecklist } from "@/components/ui/password-checklist";
import { PasswordField } from "@/components/ui/password-field";
import { useFieldError } from "./use-field-error";

export type PasswordRule = { id: string; label: string; test: (password: string) => boolean };

type FormPasswordFieldProps<TValues extends FieldValues> = Omit<
  ComponentProps<typeof PasswordField>,
  | "name"
  | "error"
  | "value"
  | "defaultValue"
  | "onChange"
  | "onBlur"
  | "ref"
  | "showLabel"
  | "hideLabel"
> & {
  name: FieldPath<TValues>;
  /** Shows the live checklist under the field (register and new password). */
  rules?: readonly PasswordRule[];
};

export function FormPasswordField<TValues extends FieldValues>({
  name,
  rules,
  ...props
}: FormPasswordFieldProps<TValues>) {
  const { register, control } = useFormContext<TValues>();
  const { t } = useT("common");
  const error = useFieldError<TValues>(name);
  const checklistId = useId();

  return (
    <div className="flex flex-col gap-3">
      <PasswordField
        {...props}
        {...register(name)}
        error={error}
        aria-describedby={rules ? checklistId : undefined}
        showLabel={t("passwordField.showLabel")}
        hideLabel={t("passwordField.hideLabel")}
      />
      {rules && <Checklist id={checklistId} name={name} control={control} rules={rules} />}
    </div>
  );
}

function Checklist<TValues extends FieldValues>({
  id,
  name,
  control,
  rules,
}: {
  id: string;
  name: FieldPath<TValues>;
  control: ReturnType<typeof useFormContext<TValues>>["control"];
  rules: readonly PasswordRule[];
}) {
  const { t } = useT("common", { keyPrefix: "passwordChecklist" });
  const value = useWatch({ control, name });
  const password = typeof value === "string" ? value : "";
  // Red only after the field was left unfinished (or a submit was attempted).
  const { touchedFields, isSubmitted } = useFormState({ control, name });
  const touched = isSubmitted || Boolean(get(touchedFields, name));

  return (
    <PasswordChecklist
      id={id}
      title={t("title")}
      metText={t("met")}
      notMetText={t("notMet")}
      showUnmetAsError={touched}
      items={rules.map((rule) => ({ id: rule.id, label: rule.label, met: rule.test(password) }))}
    />
  );
}
