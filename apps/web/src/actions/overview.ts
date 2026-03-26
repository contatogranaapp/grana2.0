'use server';

import { createClient } from '@/lib/supabase/server';
import { cache, CACHE_KEYS, CACHE_TTL } from '@grana-ai/shared';

export interface OverviewData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  trend: number;
  categoryBreakdown: { name: string; icon: string | null; color: string | null; total: number }[];
  monthlyHistory: { year: number; month: number; income: number; expense: number }[];
  activeGoals: { id: string; name: string; icon: string | null; target_amount: number; current_amount: number; deadline: string | null }[];
  alerts: { id: string; type: string; title: string; body: string | null; severity: string; created_at: string }[];
}

interface TxRow {
  type: string;
  amount: number;
  category_id: string | null;
  categories: { name: string; icon: string | null; color: string | null } | null;
}

interface SnapshotRow {
  year: number;
  month: number;
  total_income: number;
  total_expense: number;
}

interface GoalRow {
  id: string;
  name: string;
  icon: string | null;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
}

interface InsightRow {
  id: string;
  type: string;
  title: string;
  body: string | null;
  severity: string;
  created_at: string;
}

export async function getOverviewData(
  month: number = new Date().getMonth() + 1,
  year: number = new Date().getFullYear(),
): Promise<OverviewData> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  // Get userId for cache key
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const cacheKey = CACHE_KEYS.overview(user.id, year, month);
    return cache.getOrSet(cacheKey, () => fetchOverviewData(supabase, month, year), CACHE_TTL.OVERVIEW);
  }

  return fetchOverviewData(supabase, month, year);
}

async function fetchOverviewData(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  month: number,
  year: number,
): Promise<OverviewData> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate =
    month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, '0')}-01`;

  const [transactionsRes, snapshotsRes, goalsRes, insightsRes] =
    await Promise.all([
      supabase
        .from('transactions')
        .select('type, amount, category_id, categories(name, icon, color)')
        .gte('date', startDate)
        .lt('date', endDate)
        .is('deleted_at', null),

      supabase
        .from('monthly_snapshots')
        .select('year, month, total_income, total_expense')
        .order('year', { ascending: true })
        .order('month', { ascending: true })
        .limit(6),

      supabase
        .from('goals')
        .select('id, name, icon, target_amount, current_amount, deadline')
        .eq('status', 'ACTIVE')
        .order('current_amount', { ascending: false })
        .limit(3),

      supabase
        .from('insights')
        .select('id, type, title, body, severity, created_at')
        .is('read_at', null)
        .neq('severity', 'INFO')
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

  const transactions: TxRow[] = transactionsRes.data ?? [];
  const snapshots: SnapshotRow[] = snapshotsRes.data ?? [];
  const goals: GoalRow[] = goalsRes.data ?? [];
  const alerts: InsightRow[] = insightsRes.data ?? [];

  let totalIncome = 0;
  let totalExpense = 0;
  const categoryMap = new Map<
    string,
    { name: string; icon: string | null; color: string | null; total: number }
  >();

  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === 'INCOME') {
      totalIncome += amount;
    } else {
      totalExpense += amount;
      const cat = tx.categories;
      if (cat) {
        const existing = categoryMap.get(cat.name);
        if (existing) {
          existing.total += amount;
        } else {
          categoryMap.set(cat.name, { name: cat.name, icon: cat.icon, color: cat.color, total: amount });
        }
      }
    }
  }

  const balance = totalIncome - totalExpense;

  let trend = 0;
  if (snapshots.length >= 2) {
    const prev = snapshots[snapshots.length - 2];
    const prevExpense = Number(prev.total_expense);
    if (prevExpense > 0) {
      trend = ((totalExpense - prevExpense) / prevExpense) * 100;
    }
  }

  const categoryBreakdown = Array.from(categoryMap.values()).sort(
    (a, b) => b.total - a.total,
  );

  const monthlyHistory = snapshots.map((s) => ({
    year: s.year,
    month: s.month,
    income: Number(s.total_income),
    expense: Number(s.total_expense),
  }));

  return {
    totalIncome,
    totalExpense,
    balance,
    trend,
    categoryBreakdown,
    monthlyHistory,
    activeGoals: goals.map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon,
      target_amount: Number(g.target_amount),
      current_amount: Number(g.current_amount),
      deadline: g.deadline,
    })),
    alerts,
  };
}

export async function dismissInsight(insightId: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  await supabase
    .from('insights')
    .update({ read_at: new Date().toISOString() })
    .eq('id', insightId);
}
