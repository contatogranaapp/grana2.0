import { supabase } from '../lib/supabase';
import * as response from '../services/response-builder';

export async function handleBalance(userId: string): Promise<string> {
  const now = new Date();
  const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const endMonth = now.getMonth() + 2;
  const endDate = endMonth > 12
    ? `${now.getFullYear() + 1}-01-01`
    : `${now.getFullYear()}-${String(endMonth).padStart(2, '0')}-01`;

  const { data } = await (supabase as any)
    .from('transactions')
    .select('type, amount')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .gte('date', startDate)
    .lt('date', endDate);

  const rows = (data ?? []) as { type: string; amount: number }[];

  let totalIncome = 0;
  let totalExpense = 0;

  for (const row of rows) {
    const amt = Number(row.amount);
    if (row.type === 'INCOME') totalIncome += amt;
    else totalExpense += amt;
  }

  // Simple projection: average savings * remaining months
  const { data: snapshots } = await (supabase as any)
    .from('monthly_snapshots')
    .select('balance')
    .eq('user_id', userId)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  let projection: number | null = null;
  if (snapshots && snapshots.length > 0) {
    const avgBalance = snapshots.reduce((s: number, r: { balance: number }) => s + Number(r.balance), 0) / snapshots.length;
    projection = (totalIncome - totalExpense) + avgBalance;
  }

  return response.balanceResponse(totalIncome, totalExpense, projection);
}

export async function handleSummary(userId: string): Promise<string> {
  const now = new Date();
  const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const endMonth = now.getMonth() + 2;
  const endDate = endMonth > 12
    ? `${now.getFullYear() + 1}-01-01`
    : `${now.getFullYear()}-${String(endMonth).padStart(2, '0')}-01`;

  const { data } = await (supabase as any)
    .from('transactions')
    .select('type, amount, categories(name)')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .gte('date', startDate)
    .lt('date', endDate);

  const rows = (data ?? []) as {
    type: string;
    amount: number;
    categories: { name: string } | null;
  }[];

  let totalIncome = 0;
  let totalExpense = 0;
  const catMap = new Map<string, number>();

  for (const row of rows) {
    const amt = Number(row.amount);
    if (row.type === 'INCOME') {
      totalIncome += amt;
    } else {
      totalExpense += amt;
      const catName = row.categories?.name ?? 'Outros';
      catMap.set(catName, (catMap.get(catName) ?? 0) + amt);
    }
  }

  const topCategories = Array.from(catMap.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total);

  return response.summaryResponse(totalIncome, totalExpense, topCategories);
}

export async function handleGoals(userId: string): Promise<string> {
  const { data } = await (supabase as any)
    .from('goals')
    .select('name, icon, target_amount, current_amount')
    .eq('user_id', userId)
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false });

  const goals = (data ?? []).map((g: { name: string; icon: string | null; target_amount: number; current_amount: number }) => ({
    name: g.name,
    icon: g.icon,
    pct: Number(g.target_amount) > 0
      ? Math.round((Number(g.current_amount) / Number(g.target_amount)) * 100)
      : 0,
  }));

  return response.goalsResponse(goals);
}
