'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// ── Types ────────────────────────────────────────────────────

export interface GoalRow {
  id: string;
  name: string;
  icon: string | null;
  type: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface GoalProjection {
  projectedDate: string | null;
  monthsToGoal: number | null;
  confidence: 'high' | 'medium' | 'low';
}

export interface GoalHistoryPoint {
  date: string;
  amount: number;
}

export interface CreateGoalInput {
  name: string;
  icon?: string;
  type: 'SAVINGS' | 'SPENDING_LIMIT';
  target_amount: number;
  deadline?: string;
}

// ── Helpers ──────────────────────────────────────────────────

async function getUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

function revalidate() {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/goals');
}

// ── Actions ──────────────────────────────────────────────────

export async function getGoals(): Promise<GoalRow[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data } = await supabase
    .from('goals')
    .select('*')
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false });

  return (data ?? []).map((g: Record<string, unknown>) => ({
    ...g,
    target_amount: Number(g.target_amount),
    current_amount: Number(g.current_amount),
  })) as GoalRow[];
}

export async function getGoalById(id: string): Promise<GoalRow | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data } = await supabase
    .from('goals')
    .select('*')
    .eq('id', id)
    .single();

  if (!data) return null;

  return {
    ...data,
    target_amount: Number(data.target_amount),
    current_amount: Number(data.current_amount),
  } as GoalRow;
}

export async function getGoalHistory(goalId: string): Promise<GoalHistoryPoint[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  // Build history from monthly snapshots (balance accumulation over time)
  const { data: goal } = await supabase
    .from('goals')
    .select('user_id, created_at')
    .eq('id', goalId)
    .single();

  if (!goal) return [];

  const { data: snapshots } = await supabase
    .from('monthly_snapshots')
    .select('year, month, balance')
    .eq('user_id', goal.user_id)
    .order('year', { ascending: true })
    .order('month', { ascending: true })
    .limit(12);

  if (!snapshots || snapshots.length === 0) return [];

  let cumulative = 0;
  return (snapshots as { year: number; month: number; balance: number }[]).map((s) => {
    cumulative += Number(s.balance);
    return {
      date: `${s.year}-${String(s.month).padStart(2, '0')}`,
      amount: cumulative,
    };
  });
}

export async function getGoalTransactions(goalId: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  // Get the goal to check type
  const { data: goal } = await supabase
    .from('goals')
    .select('user_id, type')
    .eq('id', goalId)
    .single();

  if (!goal) return [];

  // For SAVINGS, show income transactions; for SPENDING_LIMIT, show expenses
  const txType = goal.type === 'SAVINGS' ? 'INCOME' : 'EXPENSE';

  const { data } = await supabase
    .from('transactions')
    .select('id, type, amount, description, date, categories(name, icon)')
    .eq('type', txType)
    .is('deleted_at', null)
    .order('date', { ascending: false })
    .limit(20);

  return (data ?? []) as {
    id: string;
    type: string;
    amount: number;
    description: string | null;
    date: string;
    categories: { name: string; icon: string | null } | null;
  }[];
}

export async function getGoalProjection(goalId: string): Promise<GoalProjection> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data: goal } = await supabase
    .from('goals')
    .select('type, target_amount, current_amount, user_id')
    .eq('id', goalId)
    .single();

  if (!goal) {
    return { projectedDate: null, monthsToGoal: null, confidence: 'low' };
  }

  const target = Number(goal.target_amount);
  const current = Number(goal.current_amount);

  // Fetch last 3 monthly snapshots
  const { data: snapshots } = await supabase
    .from('monthly_snapshots')
    .select('total_income, total_expense')
    .eq('user_id', goal.user_id)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  const rows = (snapshots ?? []) as { total_income: number; total_expense: number }[];

  if (rows.length === 0) {
    return { projectedDate: null, monthsToGoal: null, confidence: 'low' };
  }

  const confidence = rows.length >= 3 ? 'high' : rows.length >= 2 ? 'medium' : 'low';

  if (goal.type === 'SAVINGS') {
    const avgSavings =
      rows.reduce((sum, r) => sum + (Number(r.total_income) - Number(r.total_expense)), 0) /
      rows.length;

    if (avgSavings <= 0) {
      return { projectedDate: null, monthsToGoal: null, confidence };
    }

    const remaining = target - current;
    const monthsToGoal = Math.ceil(remaining / avgSavings);

    const projected = new Date();
    projected.setMonth(projected.getMonth() + monthsToGoal);

    return {
      projectedDate: projected.toISOString().split('T')[0],
      monthsToGoal,
      confidence,
    };
  }

  // SPENDING_LIMIT: compare average spending vs target
  const avgExpense =
    rows.reduce((sum, r) => sum + Number(r.total_expense), 0) / rows.length;

  if (avgExpense <= target) {
    return { projectedDate: null, monthsToGoal: 0, confidence };
  }

  const excessPerMonth = avgExpense - target;
  const monthsToGoal = Math.ceil(current / excessPerMonth);

  const projected = new Date();
  projected.setMonth(projected.getMonth() + monthsToGoal);

  return {
    projectedDate: projected.toISOString().split('T')[0],
    monthsToGoal,
    confidence,
  };
}

export async function createGoal(input: CreateGoalInput) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const userId = await getUserId();
  if (!userId) return { error: 'Não autenticado' };

  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: userId,
      name: input.name,
      icon: input.icon || null,
      type: input.type,
      target_amount: input.target_amount,
      current_amount: 0,
      deadline: input.deadline || null,
      status: 'ACTIVE',
    })
    .select('*')
    .single();

  if (error) return { error: error.message };

  revalidate();
  return { data };
}

export async function updateGoal(id: string, input: Partial<CreateGoalInput>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.name !== undefined) payload.name = input.name;
  if (input.icon !== undefined) payload.icon = input.icon || null;
  if (input.type !== undefined) payload.type = input.type;
  if (input.target_amount !== undefined) payload.target_amount = input.target_amount;
  if (input.deadline !== undefined) payload.deadline = input.deadline || null;

  const { data, error } = await supabase
    .from('goals')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) return { error: error.message };

  revalidate();
  revalidatePath(`/dashboard/goals/${id}`);
  return { data };
}

export async function deleteGoal(id: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { error } = await supabase
    .from('goals')
    .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidate();
  return { success: true };
}
