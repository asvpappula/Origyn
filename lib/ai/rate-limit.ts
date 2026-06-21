/**
 * Rate-limit placeholder. In-memory token bucket keyed by client id.
 * TODO(security): replace with a durable store (Upstash/Redis) and a real
 * client identity (authed user id), and apply before any AI provider call.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;

export function rateLimit(key: string): { ok: boolean; remaining: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, remaining: MAX_PER_WINDOW - 1 };
  }
  if (b.count >= MAX_PER_WINDOW) return { ok: false, remaining: 0 };
  b.count += 1;
  return { ok: true, remaining: MAX_PER_WINDOW - b.count };
}
