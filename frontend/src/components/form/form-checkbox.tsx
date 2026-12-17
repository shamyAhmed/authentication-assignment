"use client";

import type { ComponentProps } from "react";
import { useFormContext, type FieldPath, type FieldValues } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";

type FormCheckboxProps<TValues extends FieldValues> = Omit<
  ComponentProps<typeof Checkbox>,
  "name" | "checked" | "defaultChecked" | "onChange" | "onBlur" | "ref"
> & {
  name: FieldPath<TValues>;
};

export function FormCheckbox<TValues extends FieldValues>({
  name,
  ...props
}: FormCheckboxProps<TValues>) {
  const { register } = useFormContext<TValues>();
  return <Checkbox {...props} {...register(name)} />;
}
