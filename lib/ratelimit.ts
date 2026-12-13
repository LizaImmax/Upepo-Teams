/**
 * Small fixed-window rate limiter kept in memory.
 *
 * It protects each server instance, which is enough to stop casual password
 * guessing and signup floods. On Cloudflare, add a rate-limiting rule at the
 * edge as well (see README), because Workers run many instances.
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
let lastSweep = 0;

/** perIp limits can be raised for test runs, where everything comes from one address. */
export type Limit = { limit: number; windowMs: number; perIp?: boolean };

export const LIMITS = {
  signinPerEmail: { limit: 5, windowMs: 15 * 60_000 },
  signinPerIp: { limit: 30, windowMs: 15 * 60_000, perIp: true },
  signupPerIp: { limit: 5, windowMs: 60 * 60_000, perIp: true },
  writePerUser: { limit: 60, windowMs: 60_000 },
} satisfies Record<string, Limit>;

export type RateResult = { ok: boolean; remaining: number; retryAfter: number };

/** Test runs log in many times from one address; CI raises per-IP limits with RATE_LIMIT_MULTIPLIER. */
function multiplier() {
  const m = Number(process.env.RATE_LIMIT_MULTIPLIER);
  return Number.isFinite(m) && m >= 1 ? m : 1;
}

export function hit(key: string, { limit: base, windowMs, perIp }: Limit, now = Date.now()): RateResult {
  const limit = perIp ? base * multiplier() : base;
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    buckets.forEach((b, k) => {
      if (b.resetAt <= now) buckets.delete(k);
    });
  }
  let b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + windowMs };
    buckets.set(key, b);
  }
  b.count++;
  return {
    ok: b.count <= limit,
    remaining: Math.max(0, limit - b.count),
    retryAfter: Math.ceil((b.resetAt - now) / 1000),
  };
}

/** Forget a key, e.g. after a successful sign-in. */
export function reset(key: string) {
  buckets.delete(key);
}

/** Test helper. */
export function resetAll() {
  buckets.clear();
}

type HeaderSource = Headers | Record<string, string | string[] | undefined> | undefined;

/**
 * The caller's IP, read only from the header the host's proxy sets, so a client
 * can't pick its own. Vercel sets x-real-ip (the default). On Cloudflare set
 * CLIENT_IP_HEADER=cf-connecting-ip.
 */
export function clientIp(headers: HeaderSource): string {
  const get = (name: string): string | undefined => {
    if (!headers) return undefined;
    if (headers instanceof Headers) return headers.get(name) ?? undefined;
    const v = headers[name] ?? headers[name.toLowerCase()];
    return Array.isArray(v) ? v[0] : v;
  };
  const names = (process.env.CLIENT_IP_HEADER || "x-real-ip,x-forwarded-for").split(",").map((h) => h.trim().toLowerCase());
  for (const name of names) {
    const v = get(name)?.split(",")[0]?.trim();
    if (v) return v;
  }
  return "unknown";
}
