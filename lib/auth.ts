import type { SessionOptions } from "iron-session";

export interface SessionData {
  authenticated?: true;
  loggedInAt?: number;
}

export const SESSION_COOKIE_NAME = "bc_session";

const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

export function getSessionOptions(): SessionOptions {
  const password = process.env.SESSION_PASSWORD;
  if (!password || password.length < 32) {
    throw new Error(
      "SESSION_PASSWORD must be set and at least 32 characters long"
    );
  }
  return {
    cookieName: SESSION_COOKIE_NAME,
    password,
    ttl: THIRTY_DAYS_SECONDS,
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    },
  };
}
