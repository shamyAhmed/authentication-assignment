import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/backend";
import { SESSION_COOKIE } from "./session-cookie";

/** The contract's User. */
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

/** The contract's Session, as sign-up and sign-in return it. */
export interface Session {
  accessToken: string;
  /** Seconds. */
  expiresIn: number;
  user: User;
}

/**
 * Stores the token in an httpOnly cookie: page scripts can't read it, and the
 * browser sends it only to this app, which forwards it to the backend.
 * `persistent: false` makes a browser-session cookie ("Keep me logged in" unticked);
 * the token itself still expires when the backend says.
 */
export async function saveSession(session: Session, persistent: boolean): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, session.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(persistent && { maxAge: session.expiresIn }),
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * The signed-in user, checked with the backend on every request (the token alone
 * says nothing about a deleted user). Redirects to log in when there's no valid
 * session. Reads cookies, so callers render behind <Suspense>.
 */
export const getCurrentUser = cache(async (lng: string): Promise<User> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect(`/${lng}/login`);

  const response = await backendFetch("/users/me", { headers: { authorization: `Bearer ${token}` } });
  if (response.status === 401) redirect(`/${lng}/login`);
  if (!response.ok) throw new Error(`The backend answered ${response.status} for the current user`);
  return (await response.json()) as User;
});
