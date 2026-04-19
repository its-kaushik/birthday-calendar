import { timingSafeEqual } from "node:crypto";
import { getSession } from "@/lib/session";
import { checkLoginRateLimit, clientIpFromHeaders } from "@/lib/ratelimit";

export const runtime = "nodejs";

function constantTimeEquals(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, "utf8");
  const bBuf = Buffer.from(b, "utf8");
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export async function POST(request: Request) {
  const appPassword = process.env.APP_PASSWORD;
  if (!appPassword) {
    return new Response("APP_PASSWORD not configured", { status: 500 });
  }

  const ip = clientIpFromHeaders(request.headers);
  const rl = await checkLoginRateLimit(ip);
  if (!rl.success) {
    const retryAfter = Math.max(1, Math.ceil((rl.reset - Date.now()) / 1000));
    return new Response("Too many attempts. Try again later.", {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const submitted =
    body && typeof body === "object" && "password" in body
      ? (body as { password: unknown }).password
      : undefined;

  if (typeof submitted !== "string" || submitted.length === 0) {
    return new Response("Missing password", { status: 400 });
  }

  if (!constantTimeEquals(submitted, appPassword)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const session = await getSession();
  session.authenticated = true;
  session.loggedInAt = Date.now();
  await session.save();

  return new Response(null, { status: 204 });
}
