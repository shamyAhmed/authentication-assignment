"use client";

import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useT } from "next-i18next/client";
import { Form } from "@/components/form/form";
import { FormPasswordField } from "@/components/form/form-password-field";
import { FormTextField } from "@/components/form/form-text-field";
import { useResetOnHide } from "@/components/form/use-reset-on-hide";
import { SubmitButton } from "@/components/form/submit-button";
import { FormAlert } from "@/components/ui/form-alert";
import { signUp } from "@/features/auth/actions";
import { useSetScene } from "@/features/auth/scene-context";
import { passwordRules, signUpSchema, type SignUpValues } from "@/features/auth/schemas";

export function RegisterForm() {
  const { t, i18n } = useT("auth");
  const { t: tCommon } = useT("common");
  const router = useRouter();
  const setScene = useSetScene();
  /** A form-level failure; a taken email shows on its field instead. */
  const [failure, setFailure] = useState<"tooManyAttempts" | "unknown" | null>(null);

  const form = useForm({
    resolver: zodResolver(signUpSchema),
    mode: "onBlur", // validate when leaving a field, not while typing
    reValidateMode: "onChange", // once shown, an error clears as soon as the field is right
    defaultValues: { name: "", email: "", password: "" },
  });
  // The checklist and the scene's stones use the same rule definitions as the schema.
  const rules = useMemo(
    () =>
      passwordRules.map((rule) => ({
        ...rule,
        label: tCommon(`passwordChecklist.rules.${rule.id}`),
      })),
    [tCommon],
  );

  // Progress: valid name + valid email + each rule met, out of 7. One stone per rule.
  const [name, email, password] = useWatch({
    control: form.control,
    name: ["name", "email", "password"],
  });
  useEffect(() => {
    const runes = {
      length: false,
      upper: false,
      lower: false,
      number: false,
      symbol: false,
    };
    for (const rule of passwordRules) runes[rule.id] = rule.test(password);
    const parts = [
      signUpSchema.shape.name.safeParse(name).success,
      signUpSchema.shape.email.safeParse(email).success,
      ...Object.values(runes),
    ];
    setScene({ progress: parts.filter(Boolean).length / parts.length, runes });
  }, [name, email, password, setScene]);

  // Navigating away hides this page instead of unmounting it: come back to a fresh
  // form, with no errors, no alert and never a password.
  useResetOnHide(form, ["password"]);
  useLayoutEffect(() => () => setFailure(null), []);

  async function onValid(values: SignUpValues) {
    setFailure(null);
    const result = await signUp(values);
    if (!result.ok) {
      if (result.reason === "emailTaken") {
        // A field error, not an alert: it's the email that needs changing.
        form.setError("email", { message: "emailTaken" }, { shouldFocus: true });
      } else {
        setFailure(result.reason === "tooManyAttempts" ? "tooManyAttempts" : "unknown");
      }
      return;
    }
    form.reset();
    router.replace(`/${i18n.resolvedLanguage}/welcome`);
  }

  return (
    <Form form={form} onSubmit={onValid}>
      {failure && (
        <FormAlert>
          {tCommon(failure === "tooManyAttempts" ? "errors.tooManyAttempts" : "errors.unknown")}
        </FormAlert>
      )}
      <FormTextField name="name" label={t("fields.name")} autoComplete="name" />
      <FormTextField
        name="email"
        type="email"
        dir="ltr"
        label={t("fields.email")}
        autoComplete="email"
      />
      <FormPasswordField
        name="password"
        dir="ltr"
        label={t("fields.password")}
        autoComplete="new-password"
        rules={rules}
      />
      <div className="flex flex-col gap-4">
        <SubmitButton loadingText={t("register.submitting")}>{t("register.submit")}</SubmitButton>
        <p className="text-center text-small text-pretty text-ash">{t("register.legal")}</p>
      </div>
    </Form>
  );
}
