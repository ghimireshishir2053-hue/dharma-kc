// In-memory fixed-window limiter. The app runs as a single Node process behind
// Caddy, so process memory is sufficient; counters reset on restart.
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 50_000;

function sweep(now: number) {
  for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  // Still full of live entries (a very wide attack): drop the oldest.
  for (const k of buckets.keys()) {
    if (buckets.size <= MAX_BUCKETS) break;
    buckets.delete(k);
  }
}

/** Counts one attempt. Returns seconds to wait when over the limit, else 0. */
export function hit(key: string, limit: number, windowMs: number): number {
  const now = Date.now();
  if (buckets.size >= MAX_BUCKETS) sweep(now);
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return 0;
  }
  b.count += 1;
  return b.count > limit ? Math.ceil((b.resetAt - now) / 1000) : 0;
}

/**
 * Client address as set by our own reverse proxy, which overwrites X-Real-IP.
 * X-Forwarded-For is deliberately not consulted: clients can forge it.
 * IPv6 is grouped by /64, since one visitor controls that whole range.
 */
export function clientIp(req: Request): string {
  const ip = req.headers.get("x-real-ip")?.trim() || "unknown";
  if (!ip.includes(":") || ip.startsWith("::ffff:")) return ip;
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return full.slice(0, 4).join(":") + "::/64";
}
