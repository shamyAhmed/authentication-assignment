"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useT } from "next-i18next/client";
import { Form } from "@/components/form/form";
import { FormCheckbox } from "@/components/form/form-checkbox";
import { FormPasswordField } from "@/components/form/form-password-field";
import { FormTextField } from "@/components/form/form-text-field";
import { useResetOnHide } from "@/components/form/use-reset-on-hide";
import { SubmitButton } from "@/components/form/submit-button";
import { FormAlert } from "@/components/ui/form-alert";
import { signIn, type AuthResult } from "@/features/auth/actions";
import { useSetScene } from "@/features/auth/scene-context";
import { signInSchema, type SignInValues } from "@/features/auth/schemas";

type Failure = Extract<AuthResult, { ok: false }>["reason"];

export function LoginForm() {
  const { t, i18n } = useT("auth");
  const { t: tCommon } = useT("common");
  const router = useRouter();
  const setScene = useSetScene();
  const [failure, setFailure] = useState<Failure | null>(null);

  const form = useForm({
    resolver: zodResolver(signInSchema),
    mode: "onBlur", // validate when leaving a field, not while typing
    reValidateMode: "onChange", // once shown, an error clears as soon as the field is right
    defaultValues: { email: "", password: "", remember: false },
  });
  // The sun rises with each correct part (email, password) and sets after a wrong log in.
  const [email, password] = useWatch({ control: form.control, name: ["email", "password"] });
  useEffect(() => {
    const parts = [signInSchema.shape.email.safeParse(email).success, password.length > 0];
    const progress = failure ? 0 : parts.filter(Boolean).length / parts.length;
    setScene({ progress });
  }, [email, password, failure, setScene]);

  // Navigating away hides this page instead of unmounting it: come back to a fresh
  // form, with no errors, no alert and never a password.
  useResetOnHide(form, ["password"]);
  useLayoutEffect(() => () => setFailure(null), []);

  async function onValid(values: SignInValues) {
    setFailure(null);
    const result = await signIn(values);
    if (!result.ok) {
      setFailure(result.reason);
      return;
    }
    form.reset();
    router.replace(`/${i18n.resolvedLanguage}/welcome`);
  }

  return (
    <Form form={form} onSubmit={onValid}>
      {failure && (
        <FormAlert>
          {failure === "mismatch"
            ? t("login.mismatch")
            : failure === "tooManyAttempts"
              ? tCommon("errors.tooManyAttempts")
              : tCommon("errors.unknown")}
        </FormAlert>
      )}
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
        autoComplete="current-password"
      />
      <FormCheckbox name="remember" label={t("fields.remember")} />
      <SubmitButton loadingText={t("login.submitting")}>{t("login.submit")}</SubmitButton>
    </Form>
  );
}
