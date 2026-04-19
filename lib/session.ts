import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getIronSession, type IronSession } from "iron-session";
import { getSessionOptions, type SessionData } from "./auth";

export async function getSession(): Promise<IronSession<SessionData>> {
  const store = await cookies();
  return getIronSession<SessionData>(store, getSessionOptions());
}

export async function requireAuth(): Promise<IronSession<SessionData>> {
  const session = await getSession();
  if (!session.authenticated) {
    redirect("/login");
  }
  return session;
}
