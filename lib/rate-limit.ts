// ponytail: in-memory per-instance rate limit; move to Redis/Upstash if deployed on many instances.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;

/** Records a hit for `key` and reports whether it is over `max` hits in the last 10 minutes. */
export function rateLimited(key: string, max = 5) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
