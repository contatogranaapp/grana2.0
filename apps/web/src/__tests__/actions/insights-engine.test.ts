import { describe, it, expect, vi, beforeEach } from 'vitest';

// Build a chainable mock that resolves at the terminal call
function createChainMock(resolveData: unknown = { data: null, error: null }) {
  const self: Record<string, any> = {};
  const methods = ['select', 'eq', 'neq', 'in', 'is', 'gte', 'lt', 'order', 'limit', 'single', 'insert', 'update', 'delete'];
  for (const m of methods) {
    self[m] = vi.fn().mockImplementation(() => self);
  }
  // Make it thenable so await resolves
  self.then = (resolve: (v: unknown) => void) => resolve(resolveData);
  return self;
}

const mockFrom = vi.fn();

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({ from: mockFrom })),
}));

vi.mock('@upstash/redis', () => ({
  Redis: vi.fn(() => ({
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue('OK'),
    setex: vi.fn().mockResolvedValue('OK'),
  })),
}));

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = {
      create: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: '{"title":"Alerta de gasto","body":"Categoria cresceu 25%"}' }],
      }),
    };
  },
}));

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
process.env.ANTHROPIC_API_KEY = 'test-key';

const { detectSpendingTrend, detectGoalProgress } = await import('@grana-ai/ai');

describe('InsightsEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('detectSpendingTrend', () => {
    it('detects >20% growth over 2 consecutive months', async () => {
      // First call: monthly_snapshots (3 snapshots with growing Alimentação)
      const snapshotChain = createChainMock({
        data: [
          { year: 2026, month: 3, category_breakdown: { Alimentação: 1000 } },
          { year: 2026, month: 2, category_breakdown: { Alimentação: 800 } },
          { year: 2026, month: 1, category_breakdown: { Alimentação: 640 } },
        ],
      });

      // Second call: duplicate check (insights)
      const duplicateChain = createChainMock({ data: [] });

      // Third call: insert insight
      const insertChain = createChainMock({ error: null });

      let callCount = 0;
      mockFrom.mockImplementation(() => {
        callCount++;
        if (callCount === 1) return snapshotChain;
        if (callCount === 2) return duplicateChain;
        return insertChain;
      });

      const results = await detectSpendingTrend('user-1');

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].type).toBe('TREND_ALERT');
      expect(results[0].severity).toBe('WARNING');
    });

    it('returns empty when insufficient snapshots', async () => {
      mockFrom.mockReturnValue(
        createChainMock({ data: [{ year: 2026, month: 3, category_breakdown: {} }] }),
      );

      const results = await detectSpendingTrend('user-1');
      expect(results).toHaveLength(0);
    });
  });

  describe('detectGoalProgress', () => {
    it('returns INFO when SAVINGS goal is >80% complete', async () => {
      // goals query
      const goalsChain = createChainMock({
        data: [
          { id: 'g1', name: 'Viagem', type: 'SAVINGS', target_amount: 10000, current_amount: 8500, deadline: null },
        ],
      });

      // duplicate check + insert
      const emptyChain = createChainMock({ data: [] });

      let callCount = 0;
      mockFrom.mockImplementation(() => {
        callCount++;
        if (callCount === 1) return goalsChain;
        return emptyChain;
      });

      const results = await detectGoalProgress('user-1');

      const infoInsight = results.find((r) => r.severity === 'INFO');
      expect(infoInsight).toBeDefined();
      expect(infoInsight!.type).toBe('GOAL_PROGRESS');
    });

    it('returns DANGER when SPENDING_LIMIT is exceeded', async () => {
      const goalsChain = createChainMock({
        data: [
          { id: 'g2', name: 'Alimentação', type: 'SPENDING_LIMIT', target_amount: 800, current_amount: 880, deadline: null },
        ],
      });

      const emptyChain = createChainMock({ data: [] });

      let callCount = 0;
      mockFrom.mockImplementation(() => {
        callCount++;
        if (callCount === 1) return goalsChain;
        return emptyChain;
      });

      const results = await detectGoalProgress('user-1');

      const dangerInsight = results.find((r) => r.severity === 'DANGER');
      expect(dangerInsight).toBeDefined();
      expect(dangerInsight!.type).toBe('GOAL_PROGRESS');
    });
  });
});
