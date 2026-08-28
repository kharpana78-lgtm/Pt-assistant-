/**
 * SECURITY LAYER — brute-force protection, request throttling and hardened
 * response headers. Rate limiting is in-memory per server instance.
 */

interface Bucket { count: number; resetAt: number }

const buckets = new Map<string, Bucket>();
const SWEEP_INTERVAL = 60_000;
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < SWEEP_INTERVAL) return;
  lastSweep = now;
  for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
}

/** Returns true when the request is ALLOWED. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  sweep(now);
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

/** Defense-in-depth headers applied to every response. */
export function applySecurityHeaders(res: { headers: Headers }) {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "geolocation=(), payment=(), usb=()");
  res.headers.set("X-Download-Options", "noopen");
}

export function isSecureRequest(req: Request): boolean {
  const url = new URL(req.url);
  return url.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
}
