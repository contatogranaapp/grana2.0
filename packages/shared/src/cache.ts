import { Redis } from '@upstash/redis';

let _redis: Redis | null = null;

function getRedis(): Redis {
  if (!_redis) {
    _redis = Redis.fromEnv();
  }
  return _redis;
}

export const cache = {
  get: <T>(key: string) => getRedis().get<T>(key),

  set: (key: string, value: unknown, ttl: number) =>
    getRedis().setex(key, ttl, value),

  del: (...keys: string[]) => getRedis().del(...keys),

  /**
   * Get from cache or compute and store.
   * Returns cached value if exists, otherwise calls factory, caches result, and returns it.
   */
  getOrSet: async <T>(
    key: string,
    factory: () => Promise<T>,
    ttl: number,
  ): Promise<T> => {
    try {
      const cached = await getRedis().get<T>(key);
      if (cached !== null && cached !== undefined) return cached;
    } catch {
      // Cache miss or connection error — fall through to factory
    }

    const fresh = await factory();
    await getRedis().setex(key, ttl, fresh).catch(() => {});
    return fresh;
  },
};

// ── Cache key builders ───────────────────────────────────────

export const CACHE_KEYS = {
  overview: (userId: string, year: number, month: number) =>
    `overview:${userId}:${year}:${month}`,
  goals: (userId: string) => `goals:${userId}`,
  insights: (userId: string) => `insights:${userId}`,
  chatHistory: (userId: string) => `chat:history:${userId}`,
  session: (phone: string) => `session:${phone}`,
  insightText: (hash: string) => `insight:text:${hash}`,
} as const;

export const CACHE_TTL = {
  OVERVIEW: 3600,       // 1 hour
  GOALS: 1800,          // 30 min
  INSIGHTS: 86400,      // 24h
  CHAT_HISTORY: 86400,  // 24h
  SESSION: 86400,       // 24h
  INSIGHT_TEXT: 604800,  // 7 days
} as const;
