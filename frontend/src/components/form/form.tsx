"use client";

import type { ComponentProps } from "react";
import {
  FormProvider,
  type FieldValues,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import { cn } from "@/lib/cn";

type FormProps<TValues extends FieldValues, TOutput> = Omit<ComponentProps<"form">, "onSubmit"> & {
  form: UseFormReturn<TValues, unknown, TOutput>;
  onSubmit: SubmitHandler<TOutput>;
};

/**
 * A <form> wired to react-hook-form: provides the form to the Form* fields,
 * uses our messages instead of the browser's (noValidate), and submits on Enter.
 */
export function Form<TValues extends FieldValues, TOutput>({
  form,
  onSubmit,
  className,
  children,
  ...props
}: FormProps<TValues, TOutput>) {
  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn("flex flex-col gap-5", className)}
        {...props}
      >
        {children}
      </form>
    </FormProvider>
  );
}
