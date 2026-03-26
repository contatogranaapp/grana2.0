'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// ── Types ────────────────────────────────────────────────────

export interface InsightRow {
  id: string;
  type: string;
  title: string;
  body: string | null;
  severity: string;
  read_at: string | null;
  data: Record<string, unknown> | null;
  created_at: string;
}

export interface ProjectionPoint {
  month: number;
  label: string;
  balance: number;
}

export interface FinancialScore {
  total: number;
  goalsScore: number;
  trendScore: number;
  reserveScore: number;
}

// ── Actions ──────────────────────────────────────────────────

export async function getInsights(): Promise<InsightRow[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data } = await supabase
    .from('insights')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  return (data ?? []) as InsightRow[];
}

export async function dismissInsight(id: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  await supabase
    .from('insights')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id);

  revalidatePath('/dashboard/insights');
  revalidatePath('/dashboard');
}

export async function getBalanceProjection(): Promise<ProjectionPoint[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data } = await supabase
    .from('monthly_snapshots')
    .select('year, month, balance')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  const snapshots = (data ?? []) as { year: number; month: number; balance: number }[];
  if (snapshots.length === 0) return [];

  const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  // Historical points (reversed to chronological)
  const historical: ProjectionPoint[] = [...snapshots].reverse().map((s) => ({
    month: s.month,
    label: MONTHS[s.month - 1],
    balance: Number(s.balance),
  }));

  // Project 3 months forward
  const avgBalance = snapshots.reduce((s, r) => s + Number(r.balance), 0) / snapshots.length;
  const lastSnapshot = snapshots[0];
  let cumulative = Number(lastSnapshot.balance);

  for (let i = 1; i <= 3; i++) {
    cumulative += avgBalance;
    const futureMonth = ((lastSnapshot.month - 1 + i) % 12);
    historical.push({
      month: futureMonth + 1,
      label: `${MONTHS[futureMonth]}*`,
      balance: Math.round(cumulative * 100) / 100,
    });
  }

  return historical;
}

export async function getFinancialScore(): Promise<FinancialScore> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  // 1) Goals score (40 pts): % of active goals on track
  const { data: goals } = await supabase
    .from('goals')
    .select('target_amount, current_amount, deadline, type')
    .eq('status', 'ACTIVE');

  let goalsScore = 40; // Full score if no goals
  const goalRows = (goals ?? []) as { target_amount: number; current_amount: number; deadline: string | null; type: string }[];

  if (goalRows.length > 0) {
    let onTrack = 0;
    for (const g of goalRows) {
      const pct = Number(g.target_amount) > 0 ? Number(g.current_amount) / Number(g.target_amount) : 0;
      if (g.type === 'SPENDING_LIMIT') {
        if (pct <= 1) onTrack++;
      } else {
        if (pct >= 0.3) onTrack++;
      }
    }
    goalsScore = Math.round((onTrack / goalRows.length) * 40);
  }

  // 2) Trend score (30 pts): expense trend stable or decreasing
  const { data: snapshots } = await supabase
    .from('monthly_snapshots')
    .select('total_expense')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  let trendScore = 30;
  const expenseRows = (snapshots ?? []) as { total_expense: number }[];

  if (expenseRows.length >= 2) {
    const [recent, prev] = expenseRows;
    const change = Number(recent.total_expense) - Number(prev.total_expense);
    if (change > 0) {
      const pctIncrease = change / Number(prev.total_expense);
      trendScore = Math.max(0, Math.round(30 * (1 - pctIncrease * 2)));
    }
  }

  // 3) Reserve score (30 pts): has positive balance
  let reserveScore = 0;
  if (expenseRows.length > 0) {
    const { data: balanceData } = await supabase
      .from('monthly_snapshots')
      .select('balance')
      .order('year', { ascending: false })
      .order('month', { ascending: false })
      .limit(1);

    const latest = (balanceData ?? [])[0] as { balance: number } | undefined;
    if (latest) {
      const bal = Number(latest.balance);
      const avgExpense = expenseRows.reduce((s, r) => s + Number(r.total_expense), 0) / expenseRows.length;
      // Score based on months of reserve
      const monthsOfReserve = avgExpense > 0 ? bal / avgExpense : 0;
      reserveScore = Math.min(30, Math.round(monthsOfReserve * 10));
    }
  }

  const total = Math.min(100, Math.max(0, goalsScore + trendScore + reserveScore));

  return { total, goalsScore, trendScore, reserveScore };
}
