/**
 * Basic in-memory sliding-window rate limiter.
 * Note: This is intended for single-instance / assignment protection and is NOT
 * a distributed production-grade rate limiter across serverless cold starts.
 */
interface RateLimitEntry {
  timestamps: number[];
}

const store = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 15;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds?: number;
}

export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const entry = store.get(identifier) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = entry.timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000)
    );
    store.set(identifier, entry);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  entry.timestamps.push(now);
  store.set(identifier, entry);

  // Periodic cleanup to prevent unbounded memory growth
  if (store.size > 1000) {
    for (const [key, val] of store.entries()) {
      const active = val.timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        store.delete(key);
      }
    }
  }

  return {
    allowed: true,
    remaining: MAX_REQUESTS_PER_WINDOW - entry.timestamps.length,
  };
}
