"use client";

import { useFormContext, type FieldPath, type FieldValues } from "react-hook-form";
import { TextField, type TextFieldProps } from "@/components/ui/text-field";
import { useFieldError } from "./use-field-error";

type FormTextFieldProps<TValues extends FieldValues> = Omit<
  TextFieldProps,
  "name" | "error" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"
> & {
  name: FieldPath<TValues>;
};

export function FormTextField<TValues extends FieldValues>({
  name,
  ...props
}: FormTextFieldProps<TValues>) {
  const { register } = useFormContext<TValues>();
  const error = useFieldError<TValues>(name);
  return <TextField {...props} {...register(name)} error={error} />;
}
