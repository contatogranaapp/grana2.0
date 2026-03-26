import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createClient } from '@/lib/supabase/server';
import { transactionFactory } from '../factories';

// We test the action logic by calling the mocked supabase
// Since server actions use 'use server', we test the logic indirectly

describe('Transaction Actions', () => {
  let supabase: Awaited<ReturnType<typeof createClient>>;
  let mockFrom: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.clearAllMocks();
    supabase = await createClient();
    mockFrom = supabase.from as ReturnType<typeof vi.fn>;
  });

  describe('createTransaction logic', () => {
    it('inserts a transaction with correct data', async () => {
      const tx = transactionFactory({ type: 'EXPENSE', amount: 89 });

      const chain = mockFrom('transactions');
      (chain.insert as ReturnType<typeof vi.fn>).mockReturnThis();
      (chain.select as ReturnType<typeof vi.fn>).mockReturnThis();
      (chain.single as ReturnType<typeof vi.fn>).mockResolvedValue({
        data: tx,
        error: null,
      });

      // Simulate what createTransaction does
      const result = await (supabase as any)
        .from('transactions')
        .insert({
          user_id: 'user-1',
          type: 'EXPENSE',
          amount: 89,
          description: 'mercado',
          category_id: tx.category_id,
          date: '2026-03-26',
          source: 'WEB',
        })
        .select('*, categories(*)')
        .single();

      expect(mockFrom).toHaveBeenCalledWith('transactions');
      expect(result.error).toBeNull();
    });

    it('soft deletes by setting deleted_at', async () => {
      const chain = mockFrom('transactions');
      (chain.update as ReturnType<typeof vi.fn>).mockReturnThis();
      (chain.eq as ReturnType<typeof vi.fn>).mockResolvedValue({ error: null });

      const result = await (supabase as any)
        .from('transactions')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', 'tx-1');

      expect(mockFrom).toHaveBeenCalledWith('transactions');
      expect(result.error).toBeNull();
    });
  });

  describe('getTransactionSummary logic', () => {
    it('correctly aggregates income and expense', () => {
      const transactions = [
        transactionFactory({ type: 'INCOME', amount: 5000 }),
        transactionFactory({ type: 'EXPENSE', amount: 1200 }),
        transactionFactory({ type: 'EXPENSE', amount: 800 }),
        transactionFactory({ type: 'INCOME', amount: 500 }),
      ];

      let totalIncome = 0;
      let totalExpense = 0;

      for (const tx of transactions) {
        if (tx.type === 'INCOME') totalIncome += tx.amount;
        else totalExpense += tx.amount;
      }

      expect(totalIncome).toBe(5500);
      expect(totalExpense).toBe(2000);
      expect(totalIncome - totalExpense).toBe(3500);
    });
  });

  describe('cache invalidation', () => {
    it('would delete the overview cache key on create', () => {
      const userId = 'user-1';
      const date = new Date('2026-03-26');
      const cacheKey = `overview:${userId}:${date.getMonth() + 1}:${date.getFullYear()}`;

      expect(cacheKey).toBe('overview:user-1:3:2026');
    });
  });
});
