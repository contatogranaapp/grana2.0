import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { generateInsightText } from './llm-client';

// ── Types ────────────────────────────────────────────────────

interface InsightPayload {
  user_id: string;
  type: string;
  title: string;
  body: string;
  severity: string;
  data?: Record<string, unknown>;
}

interface SnapshotRow {
  year: number;
  month: number;
  total_income: number;
  total_expense: number;
  balance: number;
  category_breakdown: Record<string, number> | null;
}

interface GoalRow {
  id: string;
  type: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  name: string;
}

interface TxRow {
  amount: number;
  date: string;
}

// ── Admin client ─────────────────────────────────────────────

function getAdminClient(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '',
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  );
}

// ── Duplicate check ──────────────────────────────────────────

async function alreadyExistsToday(
  supabase: SupabaseClient,
  userId: string,
  type: string,
): Promise<boolean> {
  const today = new Date().toISOString().split('T')[0];

  const { data } = await (supabase as any)
    .from('insights')
    .select('id')
    .eq('user_id', userId)
    .eq('type', type)
    .gte('created_at', `${today}T00:00:00`)
    .lt('created_at', `${today}T23:59:59`)
    .limit(1);

  return (data?.length ?? 0) > 0;
}

async function saveInsight(supabase: SupabaseClient, insight: InsightPayload) {
  const exists = await alreadyExistsToday(supabase, insight.user_id, insight.type);
  if (exists) return;

  await (supabase as any).from('insights').insert(insight);
}

// ── Detectors ────────────────────────────────────────────────

export async function detectSpendingTrend(userId: string): Promise<InsightPayload[]> {
  const supabase = getAdminClient();
  const results: InsightPayload[] = [];

  const { data } = await (supabase as any)
    .from('monthly_snapshots')
    .select('year, month, category_breakdown')
    .eq('user_id', userId)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  const snapshots = (data ?? []) as SnapshotRow[];
  if (snapshots.length < 3) return results;

  // Reverse to chronological order
  const [oldest, middle, newest] = [...snapshots].reverse();

  if (!oldest.category_breakdown || !middle.category_breakdown || !newest.category_breakdown) {
    return results;
  }

  // Check each category for 2 consecutive months of >20% growth
  const allCategories = new Set([
    ...Object.keys(middle.category_breakdown),
    ...Object.keys(newest.category_breakdown),
  ]);

  for (const cat of allCategories) {
    const v1 = oldest.category_breakdown[cat] ?? 0;
    const v2 = middle.category_breakdown[cat] ?? 0;
    const v3 = newest.category_breakdown[cat] ?? 0;

    if (v1 > 0 && v2 > 0) {
      const growth1 = (v2 - v1) / v1;
      const growth2 = (v3 - v2) / v2;

      if (growth1 > 0.2 && growth2 > 0.2) {
        const text = await generateInsightText('TREND_ALERT', {
          category: cat,
          growth: [Math.round(growth1 * 100), Math.round(growth2 * 100)],
          values: [v1, v2, v3],
        });

        results.push({
          user_id: userId,
          type: 'TREND_ALERT',
          severity: 'WARNING',
          title: text.title,
          body: text.body,
          data: { category: cat, growth: [growth1, growth2] },
        });
      }
    }
  }

  return results;
}

export async function detectGoalProgress(userId: string): Promise<InsightPayload[]> {
  const supabase = getAdminClient();
  const results: InsightPayload[] = [];

  const { data } = await (supabase as any)
    .from('goals')
    .select('id, name, type, target_amount, current_amount, deadline')
    .eq('user_id', userId)
    .eq('status', 'ACTIVE');

  const goals = (data ?? []) as GoalRow[];

  for (const goal of goals) {
    const target = Number(goal.target_amount);
    const current = Number(goal.current_amount);
    const pct = target > 0 ? current / target : 0;

    let severity: string | null = null;
    let insightData: Record<string, unknown> = {};

    if (goal.type === 'SPENDING_LIMIT' && pct >= 1) {
      severity = 'DANGER';
      insightData = { goal: goal.name, pct: Math.round(pct * 100), type: 'exceeded' };
    } else if (goal.type === 'SAVINGS' && pct >= 0.8) {
      severity = 'INFO';
      insightData = { goal: goal.name, pct: Math.round(pct * 100), type: 'almost_done' };
    } else if (goal.deadline) {
      const daysLeft = Math.ceil(
        (new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      );
      if (daysLeft < 30 && pct < 0.5) {
        severity = 'WARNING';
        insightData = { goal: goal.name, pct: Math.round(pct * 100), daysLeft, type: 'behind' };
      }
    }

    if (severity) {
      const text = await generateInsightText('GOAL_PROGRESS', insightData);
      results.push({
        user_id: userId,
        type: 'GOAL_PROGRESS',
        severity,
        title: text.title,
        body: text.body,
        data: insightData,
      });
    }
  }

  return results;
}

export async function detectSpendingPattern(userId: string): Promise<InsightPayload[]> {
  const supabase = getAdminClient();
  const results: InsightPayload[] = [];

  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fiveWeeksAgo = new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000);

  // This week's expenses
  const { data: thisWeek } = await (supabase as any)
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .eq('type', 'EXPENSE')
    .is('deleted_at', null)
    .gte('date', oneWeekAgo.toISOString().split('T')[0]);

  // Previous 4 weeks' expenses
  const { data: prevWeeks } = await (supabase as any)
    .from('transactions')
    .select('amount, date')
    .eq('user_id', userId)
    .eq('type', 'EXPENSE')
    .is('deleted_at', null)
    .gte('date', fiveWeeksAgo.toISOString().split('T')[0])
    .lt('date', oneWeekAgo.toISOString().split('T')[0]);

  const thisWeekTotal = (thisWeek ?? []).reduce(
    (s: number, t: TxRow) => s + Number(t.amount), 0,
  );
  const prevTotal = (prevWeeks ?? []).reduce(
    (s: number, t: TxRow) => s + Number(t.amount), 0,
  );
  const weeklyAvg = prevTotal / 4;

  if (weeklyAvg > 0 && thisWeekTotal > weeklyAvg * 1.3) {
    const pctAbove = Math.round(((thisWeekTotal - weeklyAvg) / weeklyAvg) * 100);

    const text = await generateInsightText('SPENDING_PATTERN', {
      thisWeek: thisWeekTotal,
      weeklyAvg,
      pctAbove,
    });

    results.push({
      user_id: userId,
      type: 'SPENDING_PATTERN',
      severity: 'WARNING',
      title: text.title,
      body: text.body,
      data: { thisWeek: thisWeekTotal, weeklyAvg, pctAbove },
    });
  }

  return results;
}

export async function generateProjection(userId: string): Promise<InsightPayload[]> {
  const supabase = getAdminClient();
  const results: InsightPayload[] = [];

  const { data } = await (supabase as any)
    .from('monthly_snapshots')
    .select('year, month, total_income, total_expense, balance')
    .eq('user_id', userId)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  const snapshots = (data ?? []) as SnapshotRow[];
  if (snapshots.length < 2) return results;

  const avgBalance =
    snapshots.reduce((s, r) => s + Number(r.balance), 0) / snapshots.length;

  // Project 3 months forward
  const currentBalance = Number(snapshots[0].balance);
  const projected = [1, 2, 3].map((m) => ({
    month: m,
    balance: currentBalance + avgBalance * m,
  }));

  const text = await generateInsightText('PROJECTION', {
    currentBalance,
    avgMonthly: avgBalance,
    projected,
  });

  results.push({
    user_id: userId,
    type: 'PROJECTION',
    severity: 'INFO',
    title: text.title,
    body: text.body,
    data: { currentBalance, avgMonthly: avgBalance, projected },
  });

  return results;
}

// ── Runner ───────────────────────────────────────────────────

export async function runAll(userId: string): Promise<InsightPayload[]> {
  const supabase = getAdminClient();

  const [trends, goals, patterns, projections] = await Promise.all([
    detectSpendingTrend(userId),
    detectGoalProgress(userId),
    detectSpendingPattern(userId),
    generateProjection(userId),
  ]);

  const all = [...trends, ...goals, ...patterns, ...projections];

  for (const insight of all) {
    await saveInsight(supabase, insight);
  }

  return all;
}
