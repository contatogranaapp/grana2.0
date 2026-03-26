'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { Redis } from '@upstash/redis';

// ── Types ────────────────────────────────────────────────────

export interface TransactionRow {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  date: string;
  source: string;
  category_id: string | null;
  created_at: string;
  categories: { id: string; name: string; icon: string | null; color: string | null } | null;
}

export interface TransactionFilters {
  type?: 'INCOME' | 'EXPENSE';
  categoryIds?: string[];
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  count: number;
}

export interface CreateTransactionInput {
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description?: string;
  category_id?: string;
  date: string;
  source?: 'WEB' | 'WHATSAPP' | 'IMPORT';
}

// ── Helpers ──────────────────────────────────────────────────

function getRedis() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
}

async function getUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

function revalidate() {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/transactions');
}

// ── Actions ──────────────────────────────────────────────────

export async function getTransactions(
  filters: TransactionFilters = {},
  cursor: number = 0,
  pageSize: number = 20,
): Promise<{ data: TransactionRow[]; nextCursor: number | null; total: number }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  let query = supabase
    .from('transactions')
    .select('id, type, amount, description, date, source, category_id, created_at, categories(id, name, icon, color)', { count: 'exact' })
    .is('deleted_at', null);

  if (filters.type) {
    query = query.eq('type', filters.type);
  }

  if (filters.categoryIds && filters.categoryIds.length > 0) {
    query = query.in('category_id', filters.categoryIds);
  }

  if (filters.search) {
    query = query.ilike('description', `%${filters.search}%`);
  }

  if (filters.dateFrom) {
    query = query.gte('date', filters.dateFrom);
  }

  if (filters.dateTo) {
    query = query.lte('date', filters.dateTo);
  }

  query = query
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(cursor, cursor + pageSize - 1);

  const { data, count, error } = await query;

  if (error) {
    console.error('getTransactions error:', error);
    return { data: [], nextCursor: null, total: 0 };
  }

  const rows: TransactionRow[] = data ?? [];
  const total = count ?? 0;
  const nextCursor = cursor + pageSize < total ? cursor + pageSize : null;

  return { data: rows, nextCursor, total };
}

export async function createTransaction(input: CreateTransactionInput) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const userId = await getUserId();
  if (!userId) return { error: 'Não autenticado' };

  const { data: tx, error } = await supabase
    .from('transactions')
    .insert({
      user_id: userId,
      type: input.type,
      amount: input.amount,
      description: input.description || null,
      category_id: input.category_id || null,
      date: input.date,
      source: input.source ?? 'WEB',
    })
    .select('*, categories(*)')
    .single();

  if (error) return { error: error.message };

  // Post-insert: check spending limit goals
  if (input.type === 'EXPENSE' && input.category_id) {
    await checkSpendingLimits(supabase, userId, input.category_id, input.date);
  }

  // Invalidate cache
  const redis = getRedis();
  if (redis) {
    const d = new Date(input.date);
    await redis.del(`overview:${userId}:${d.getMonth() + 1}:${d.getFullYear()}`).catch(() => {});
  }

  revalidate();
  return { data: tx };
}

export async function updateTransaction(
  id: string,
  input: Partial<CreateTransactionInput>,
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const updatePayload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.type !== undefined) updatePayload.type = input.type;
  if (input.amount !== undefined) updatePayload.amount = input.amount;
  if (input.description !== undefined) updatePayload.description = input.description || null;
  if (input.category_id !== undefined) updatePayload.category_id = input.category_id || null;
  if (input.date !== undefined) updatePayload.date = input.date;

  const { data, error } = await supabase
    .from('transactions')
    .update(updatePayload)
    .eq('id', id)
    .select('*, categories(*)')
    .single();

  if (error) return { error: error.message };

  revalidate();
  return { data };
}

export async function deleteTransaction(id: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { error } = await supabase
    .from('transactions')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidate();
  return { success: true };
}

export async function getTransactionSummary(
  month: number = new Date().getMonth() + 1,
  year: number = new Date().getFullYear(),
): Promise<TransactionSummary> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = month === 12
    ? `${year + 1}-01-01`
    : `${year}-${String(month + 1).padStart(2, '0')}-01`;

  const { data } = await supabase
    .from('transactions')
    .select('type, amount')
    .is('deleted_at', null)
    .gte('date', startDate)
    .lt('date', endDate);

  const rows: { type: string; amount: number }[] = data ?? [];

  let totalIncome = 0;
  let totalExpense = 0;

  for (const row of rows) {
    const amt = Number(row.amount);
    if (row.type === 'INCOME') totalIncome += amt;
    else totalExpense += amt;
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    count: rows.length,
  };
}

export async function getCategories() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data } = await supabase
    .from('categories')
    .select('id, name, icon, color, type')
    .order('name');

  return (data ?? []) as { id: string; name: string; icon: string | null; color: string | null; type: string }[];
}

// ── Internal helpers ─────────────────────────────────────────

async function checkSpendingLimits(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  categoryId: string,
  dateStr: string,
) {
  const d = new Date(dateStr);
  const startDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  const endMonth = d.getMonth() + 2;
  const endDate = endMonth > 12
    ? `${d.getFullYear() + 1}-01-01`
    : `${d.getFullYear()}-${String(endMonth).padStart(2, '0')}-01`;

  // Get category budget
  const { data: cat } = await supabase
    .from('categories')
    .select('name, monthly_budget')
    .eq('id', categoryId)
    .single();

  if (!cat?.monthly_budget) return;

  // Sum expenses this month for this category
  const { data: txs } = await supabase
    .from('transactions')
    .select('amount')
    .eq('category_id', categoryId)
    .eq('type', 'EXPENSE')
    .is('deleted_at', null)
    .gte('date', startDate)
    .lt('date', endDate);

  const total = (txs ?? []).reduce((s: number, t: { amount: number }) => s + Number(t.amount), 0);
  const pct = total / Number(cat.monthly_budget);

  if (pct >= 0.8) {
    const severity = pct >= 1 ? 'DANGER' : 'WARNING';
    const pctLabel = Math.round(pct * 100);

    await supabase.from('insights').insert({
      user_id: userId,
      type: 'SPENDING_PATTERN',
      title: `${cat.name}: ${pctLabel}% do orçamento`,
      body: `Você já gastou ${pctLabel}% do limite de ${cat.name} este mês.`,
      severity,
    });
  }

  // Update spending limit goal if exists
  const { data: goals } = await supabase
    .from('goals')
    .select('id')
    .eq('user_id', userId)
    .eq('type', 'SPENDING_LIMIT')
    .eq('status', 'ACTIVE');

  if (goals && goals.length > 0) {
    for (const goal of goals) {
      await supabase
        .from('goals')
        .update({ current_amount: total, updated_at: new Date().toISOString() })
        .eq('id', goal.id);
    }
  }
}
