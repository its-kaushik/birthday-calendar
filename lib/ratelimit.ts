import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export interface RatelimitResult {
  success: boolean;
  /** Epoch millis at which the bucket resets. */
  reset: number;
}

type Limiter = (key: string) => Promise<RatelimitResult>;

function buildUpstashLimiter(): Limiter | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  const redis = new Redis({ url, token });
  const rl = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(MAX_ATTEMPTS, "15 m"),
    analytics: false,
    prefix: "bc:rl:login",
  });
  return async (key: string) => {
    const r = await rl.limit(key);
    return { success: r.success, reset: r.reset };
  };
}

function buildMemoryLimiter(): Limiter {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return async (key: string) => {
    const now = Date.now();
    const entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
      return { success: true, reset: now + WINDOW_MS };
    }
    if (entry.count >= MAX_ATTEMPTS) {
      return { success: false, reset: entry.resetAt };
    }
    entry.count += 1;
    return { success: true, reset: entry.resetAt };
  };
}

let limiter: Limiter | null = null;
function getLoginLimiter(): Limiter {
  if (!limiter) {
    limiter = buildUpstashLimiter() ?? buildMemoryLimiter();
  }
  return limiter;
}

export async function checkLoginRateLimit(
  ip: string,
): Promise<RatelimitResult> {
  return getLoginLimiter()(`ip:${ip}`);
}

export function clientIpFromHeaders(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}

export function ratelimitBackend(): "upstash" | "memory" {
  return process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
    ? "upstash"
    : "memory";
}
