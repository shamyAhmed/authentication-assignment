import { z } from "zod";
import type { ValidationKey } from "@/i18n/validation";

/*
 * The field rules from the contract in ../.claude/CLAUDE.md. Error messages
 * are translation keys (common.json → validation.*), translated when shown.
 */

const message = (key: ValidationKey) => ({ error: key });

export type PasswordRuleId = "length" | "upper" | "lower" | "number" | "symbol";

/**
 * The five password rules, in checklist order. Shared by the schema, the
 * checklist and the scene. The character classes are part of the contract
 * (../.claude/CLAUDE.md): the backend must use exactly the same ones.
 */
export const passwordRules: readonly { id: PasswordRuleId; test: (password: string) => boolean }[] = [
  { id: "length", test: (password) => password.length >= 8 },
  { id: "upper", test: (password) => /[A-Z]/.test(password) },
  { id: "lower", test: (password) => /[a-z]/.test(password) },
  { id: "number", test: (password) => /[0-9]/.test(password) },
  // Not a letter (any script), digit (any script), combining mark or whitespace.
  { id: "symbol", test: (password) => /[^\p{L}\p{N}\p{M}\s]/u.test(password) },
];

export const PASSWORD_MAX_LENGTH = 128;
export const CODE_LENGTH = 6;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email(message("email")));

const name = z
  .string()
  .trim()
  .min(1, message("nameRequired"))
  .min(3, message("nameLength"))
  .max(50, message("nameLength"));

/** Log in only checks that a password was typed: the rules are the server's business there. */
const currentPassword = z.string().min(1, message("passwordRequired"));

/** Never trimmed. */
const newPassword = z
  .string()
  .max(PASSWORD_MAX_LENGTH, message("passwordTooLong"))
  .refine((password) => passwordRules.every((rule) => rule.test(password)), message("passwordRules"));

const code = z.string().regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), message("code"));

export const signInSchema = z.object({
  email,
  password: currentPassword,
  remember: z.boolean(),
});

export const signUpSchema = z.object({ name, email, password: newPassword });

export const forgotPasswordSchema = z.object({ email });

export const verifyCodeSchema = z.object({ code });

export const newPasswordSchema = z.object({ password: newPassword });

export type SignInValues = z.output<typeof signInSchema>;
export type SignUpValues = z.output<typeof signUpSchema>;
export type ForgotPasswordValues = z.output<typeof forgotPasswordSchema>;
export type VerifyCodeValues = z.output<typeof verifyCodeSchema>;
export type NewPasswordValues = z.output<typeof newPasswordSchema>;
