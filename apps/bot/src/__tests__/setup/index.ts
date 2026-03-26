import { vi } from 'vitest';

// ── Mock: Supabase ───────────────────────────────────────────

const mockChain = () => ({
  select: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  upsert: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  neq: vi.fn().mockReturnThis(),
  in: vi.fn().mockReturnThis(),
  is: vi.fn().mockReturnThis(),
  gte: vi.fn().mockReturnThis(),
  lte: vi.fn().mockReturnThis(),
  lt: vi.fn().mockReturnThis(),
  ilike: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  range: vi.fn().mockReturnThis(),
  single: vi.fn().mockResolvedValue({ data: null, error: null }),
  rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
});

vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn().mockReturnValue(mockChain()),
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'user-1' } } }),
    },
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  },
}));

// ── Mock: Redis ──────────────────────────────────────────────

vi.mock('../lib/redis', () => ({
  redis: {
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue('OK'),
    setex: vi.fn().mockResolvedValue('OK'),
    del: vi.fn().mockResolvedValue(1),
    ping: vi.fn().mockResolvedValue('PONG'),
  },
}));

vi.mock('../lib/ratelimit', () => ({
  rateLimiter: {
    limit: vi.fn().mockResolvedValue({ success: true, remaining: 59 }),
  },
}));

// ── Mock: WhatsApp ───────────────────────────────────────────

vi.mock('../services/whatsapp', () => ({
  sendText: vi.fn().mockResolvedValue(undefined),
  markAsRead: vi.fn().mockResolvedValue(undefined),
  extractMessage: vi.fn(),
}));

// ── Mock: Anthropic ──────────────────────────────────────────

vi.mock('@anthropic-ai/sdk', () => ({
  default: class Anthropic {
    messages = {
      create: vi.fn().mockResolvedValue({
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              intent: 'REGISTER_EXPENSE',
              data: { amount: 50, description: 'mercado', category: 'Alimentação' },
              confidence: 0.95,
            }),
          },
        ],
      }),
    };
  },
}));
