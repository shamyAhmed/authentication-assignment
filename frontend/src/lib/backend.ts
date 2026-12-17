import "server-only";

/** A backend that doesn't answer in this time fails the request instead of hanging it. */
const TIMEOUT_MS = 10_000;

/**
 * Calls the backend, server to server. The browser never talks to it: Next.js is
 * its only client (see the contract in ../.claude/CLAUDE.md).
 */
export async function backendFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const baseUrl = process.env.BACKEND_URL;
  if (!baseUrl) throw new Error("BACKEND_URL is not set");
  return fetch(new URL(path, baseUrl), {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}
