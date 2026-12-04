import { isIP } from "node:net";

type Bucket = { count: number; resetAt: number };
export type RateLimitResult = { allowed: boolean; retryAfter: number };

/** Best effort per instance only. No timers, eviction of active quotas, or unbounded memory. */
export function createRateLimiter({ maxBuckets = 10000, now = Date.now }: {
  maxBuckets?: number;
  now?: () => number;
} = {}) {
  const buckets = new Map<string, Bucket>();
  let cursor = buckets.entries();
  return (key: string, limit: number, windowMs: number): RateLimitResult => {
    const time = now();
    // Incremental sweep bounds cleanup work to 32 entries per request.
    for (let i = 0; i < 32; i++) {
      const entry = cursor.next();
      if (entry.done) { cursor = buckets.entries(); break; }
      if (entry.value[1].resetAt <= time) buckets.delete(entry.value[0]);
    }
    let bucket = buckets.get(key);
    if (bucket && bucket.resetAt <= time) { buckets.delete(key); bucket = undefined; }
    if (!bucket) {
      if (buckets.size >= maxBuckets) {
        const first = buckets.values().next().value;
        return { allowed: false, retryAfter: Math.max(1, Math.ceil(((first?.resetAt ?? time + windowMs) - time) / 1000)) };
      }
      bucket = { count: 0, resetAt: time + windowMs };
      buckets.set(key, bucket);
    }
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - time) / 1000));
    if (bucket.count >= limit) return { allowed: false, retryAfter };
    bucket.count += 1;
    return { allowed: true, retryAfter: 0 };
  };
}

export const checkRateLimit = createRateLimiter();

/** Vercel overwrites X-Forwarded-For. Other hosts share a conservative fallback. */
export function getClientIp(request: Request, trustedVercel = process.env.VERCEL === "1"): string {
  if (!trustedVercel) return "unknown";
  const ip = request.headers.get("x-forwarded-for")?.trim();
  if (!ip || ip.length > 45 || ip.includes("%") || !isIP(ip)) return "unknown";
  return isIP(ip) === 6 ? new URL(`http://[${ip}]/`).hostname.slice(1, -1) : ip;
}
