"use server";

import { backendFetch } from "@/lib/backend";
import { signInSchema, signUpSchema, type SignInValues, type SignUpValues } from "./schemas";
import { clearSession, saveSession, type Session } from "./session";

/** What a submit function tells its form. Forms handle every branch. */
export type AuthResult =
  | { ok: true }
  | { ok: false; reason: "mismatch" | "emailTaken" | "tooManyAttempts" | "unknown" };

type FailureReason = Extract<AuthResult, { ok: false }>["reason"];

const UNKNOWN: AuthResult = { ok: false, reason: "unknown" };

export async function signIn(values: SignInValues): Promise<AuthResult> {
  // Server Actions are public endpoints: never trust what the form sent.
  const parsed = signInSchema.safeParse(values);
  if (!parsed.success) return UNKNOWN;
  const { remember, ...credentials } = parsed.data;
  return authenticate("/auth/sign-in", credentials, remember, { 401: "mismatch", 429: "tooManyAttempts" });
}

export async function signUp(values: SignUpValues): Promise<AuthResult> {
  const parsed = signUpSchema.safeParse(values);
  if (!parsed.success) return UNKNOWN;
  return authenticate("/auth/sign-up", parsed.data, true, { 409: "emailTaken", 429: "tooManyAttempts" });
}

export async function signOut(): Promise<void> {
  // The token is stateless: dropping the cookie is the sign-out.
  await clearSession();
}

async function authenticate(
  path: string,
  body: object,
  persistent: boolean,
  failures: Partial<Record<number, FailureReason>>,
): Promise<AuthResult> {
  let response: Response;
  try {
    response = await backendFetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    console.error(`POST ${path} failed`, error);
    return UNKNOWN;
  }

  if (response.ok) {
    await saveSession((await response.json()) as Session, persistent);
    return { ok: true };
  }
  const reason = failures[response.status];
  if (!reason) console.error(`POST ${path} answered ${response.status}`);
  return { ok: false, reason: reason ?? "unknown" };
}
