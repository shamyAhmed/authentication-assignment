import { z } from 'zod';

/*
 * The field rules from the contract in ../.claude/CLAUDE.md, the same as the
 * frontend's. Messages are the frontend's validation keys (common.json →
 * validation.*), so it can translate a server error like one of its own.
 */

export const PASSWORD_MAX_LENGTH = 128;

/** The contract's character classes, exactly. */
const passwordRules = [
  (password: string) => password.length >= 8,
  (password: string) => /[A-Z]/.test(password),
  (password: string) => /[a-z]/.test(password),
  (password: string) => /[0-9]/.test(password),
  // Not a letter (any script), digit (any script), combining mark or whitespace.
  (password: string) => /[^\p{L}\p{N}\p{M}\s]/u.test(password),
];

const email = z.string().trim().toLowerCase().pipe(z.email({ error: 'email' }));

const name = z
  .string()
  .trim()
  .min(1, { error: 'nameRequired', abort: true })
  .min(3, { error: 'nameLength' })
  .max(50, { error: 'nameLength' });

/** Never trimmed. */
const newPassword = z
  .string()
  .max(PASSWORD_MAX_LENGTH, { error: 'passwordTooLong' })
  .refine((password) => passwordRules.every((rule) => rule(password)), { error: 'passwordRules' });

/**
 * Sign-in only checks that a password was sent: rules or limits here would tell
 * a caller something about what passwords are allowed. The HMAC step makes any
 * length cost the same to hash.
 */
const currentPassword = z.string().min(1, { error: 'passwordRequired' });

export const signUpSchema = z.object({ email, name, password: newPassword });
export type SignUp = z.output<typeof signUpSchema>;

export const signInSchema = z.object({ email, password: currentPassword });
export type SignIn = z.output<typeof signInSchema>;
