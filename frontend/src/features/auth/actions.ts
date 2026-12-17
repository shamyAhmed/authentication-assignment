import type { SignInValues, SignUpValues } from "./schemas";

/** What a submit function tells its form. Forms handle every branch. */
export type AuthResult = { ok: true } | { ok: false; reason: "mismatch" | "unknown" };

const PLACEHOLDER_DELAY_MS = 600;

// Placeholders until the backend is wired: they wait, so the loading state shows,
// then succeed. Wiring changes this file only; the forms depend on the signatures.
async function placeholder(): Promise<AuthResult> {
  await new Promise((resolve) => setTimeout(resolve, PLACEHOLDER_DELAY_MS));
  return { ok: true };
}

export async function signIn(values: SignInValues): Promise<AuthResult> {
  void values;
  return placeholder();
}

export async function signUp(values: SignUpValues): Promise<AuthResult> {
  void values;
  return placeholder();
}
