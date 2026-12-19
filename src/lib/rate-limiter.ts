/**
 * Lightweight in-memory sliding window rate limiter for API routes.
 * Protects server-side AI and external API endpoints from abuse and flooding.
 *
 * SERVERLESS LIMITATION:
 * Because state is stored in process memory, limits are enforced per serverless
 * instance and reset on cold starts. For strict multi-region enforcement in
 * production, swap this store for a shared backend (e.g., Upstash Redis / Vercel KV).
 */

interface RateLimitRecord {
  timestamps: number[];
}

const MAX_STORE_ENTRIES = 5000;

class InMemoryRateLimiter {
  private store: Map<string, RateLimitRecord> = new Map();
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = 20, windowMs: number = 60 * 1000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  private prune(now: number, window: number): void {
    if (this.store.size <= MAX_STORE_ENTRIES) return;
    const threshold = now - window;
    for (const [k, rec] of this.store.entries()) {
      const kept = rec.timestamps.filter((t) => t > threshold);
      if (kept.length === 0) {
        this.store.delete(k);
      } else {
        rec.timestamps = kept;
      }
    }
  }

  /**
   * Evaluates if a given identifier (IP or User ID) is within rate limits.
   */
  public check(
    key: string,
    customMax?: number,
    customWindowMs?: number
  ): { isAllowed: boolean; current: number; limit: number; remaining: number; resetMs: number } {
    const limit = customMax ?? this.maxRequests;
    const window = customWindowMs ?? this.windowMs;
    const now = Date.now();
    const threshold = now - window;

    this.prune(now, window);

    let record = this.store.get(key);
    if (!record) {
      record = { timestamps: [] };
      this.store.set(key, record);
    }

    record.timestamps = record.timestamps.filter((t) => t > threshold);

    if (record.timestamps.length >= limit) {
      const oldestTimestamp = record.timestamps[0];
      const resetMs = Math.max(0, oldestTimestamp + window - now);
      return {
        isAllowed: false,
        current: record.timestamps.length,
        limit,
        remaining: 0,
        resetMs,
      };
    }

    record.timestamps.push(now);

    return {
      isAllowed: true,
      current: record.timestamps.length,
      limit,
      remaining: Math.max(0, limit - record.timestamps.length),
      resetMs: window,
    };
  }

  /**
   * Resets rate limit records (useful for test runs)
   */
  public reset(key?: string): void {
    if (key) {
      this.store.delete(key);
    } else {
      this.store.clear();
    }
  }
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export const diagnoseRateLimiter = new InMemoryRateLimiter(12, 60 * 1000);  // 12 diagnoses / min
export const assistantRateLimiter = new InMemoryRateLimiter(25, 60 * 1000); // 25 messages / min
export const mandiRateLimiter = new InMemoryRateLimiter(40, 60 * 1000);     // 40 queries / min
export const weatherRateLimiter = new InMemoryRateLimiter(40, 60 * 1000);   // 40 queries / min
export const healthRateLimiter = new InMemoryRateLimiter(60, 60 * 1000);    // 60 checks / min
