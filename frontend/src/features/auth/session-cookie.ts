/**
 * The httpOnly cookie that holds the backend's access token. Its own module so
 * the proxy can read the name without importing server-only code.
 */
export const SESSION_COOKIE = "session";
