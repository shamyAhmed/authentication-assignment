import "server-only";
import { headers } from "next/headers";

/** A backend that doesn't answer in this time fails the request instead of hanging it. */
const TIMEOUT_MS = 10_000;

/**
 * Calls the backend, server to server. The browser never talks to it: Next.js is
 * its only client (see the contract in ../.claude/CLAUDE.md).
 */
export async function backendFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const baseUrl = process.env.BACKEND_URL;
  if (!baseUrl) throw new Error("BACKEND_URL is not set");
  const forwarded = new Headers(init.headers);
  const clientIp = await clientAddress();
  if (clientIp) forwarded.set("x-forwarded-for", clientIp);
  return fetch(new URL(path, baseUrl), {
    ...init,
    headers: forwarded,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

/**
 * The browser's address, for the backend's rate limits. Next.js sets
 * X-Forwarded-For to the socket address unless the request already has one; the
 * last entry is the address the nearest proxy saw, which a client can't forge
 * when a proxy that appends to the header sits in front of this app.
 */
async function clientAddress(): Promise<string | undefined> {
  const chain = (await headers()).get("x-forwarded-for");
  return chain?.split(",").at(-1)?.trim() || undefined;
}
