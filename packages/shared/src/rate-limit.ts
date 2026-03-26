import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

let _redis: Redis | null = null;

function getRedis(): Redis {
  if (!_redis) {
    _redis = Redis.fromEnv();
  }
  return _redis;
}

/**
 * Pre-configured rate limiters for different endpoints.
 */
export const rateLimiters = {
  /** API routes: 100 req/min per IP */
  api: () =>
    new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(100, '1 m'),
      prefix: 'rl:api',
      analytics: true,
    }),

  /** AI assistant: 50 req/hour per userId */
  assistant: () =>
    new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(50, '1 h'),
      prefix: 'rl:assistant',
      analytics: true,
    }),

  /** Auth register: 10 req/hour per IP */
  authRegister: () =>
    new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(10, '1 h'),
      prefix: 'rl:auth:register',
      analytics: true,
    }),

  /** WhatsApp bot: 60 msgs/hour per phone */
  whatsapp: () =>
    new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(60, '1 h'),
      prefix: 'rl:whatsapp',
      analytics: true,
    }),
};
