import { supabase } from '../lib/supabase';
import { redis } from '../lib/redis';
import { formatBRL } from '../lib/format';
import * as response from '../services/response-builder';
import type { ParsedMessage } from '../services/message-parser';

export async function handleExpense(userId: string, parsed: ParsedMessage): Promise<string> {
  const amount = parsed.data.amount;
  if (!amount || amount <= 0) {
    return '❌ Não consegui identificar o valor. Tente: "gastei 50 no mercado"';
  }

  const description = parsed.data.description ?? null;
  const date = parsed.data.date ?? new Date().toISOString().split('T')[0];

  // Find matching category
  const categoryId = await inferCategory(userId, parsed.data.category, description, 'EXPENSE');
  const categoryName = await getCategoryName(categoryId);

  // Insert transaction
  const { error } = await (supabase as any)
    .from('transactions')
    .insert({
      user_id: userId,
      type: 'EXPENSE',
      amount,
      description,
      category_id: categoryId,
      date,
      source: 'WHATSAPP',
      raw_message: `${parsed.data.description ?? ''} ${amount}`,
    });

  if (error) {
    console.error('Insert expense error:', error);
    return '❌ Erro ao registrar. Tente novamente.';
  }

  // Calculate budget percentage
  const budgetPct = categoryId ? await getBudgetPercentage(userId, categoryId, date) : null;

  // Invalidate overview cache
  const d = new Date(date);
  await redis.del(`overview:${userId}:${d.getMonth() + 1}:${d.getFullYear()}`).catch(() => {});

  return response.expenseRegistered(amount, categoryName, description, budgetPct);
}

export async function handleIncome(userId: string, parsed: ParsedMessage): Promise<string> {
  const amount = parsed.data.amount;
  if (!amount || amount <= 0) {
    return '❌ Não consegui identificar o valor. Tente: "recebi 5000 salário"';
  }

  const description = parsed.data.description ?? null;
  const date = parsed.data.date ?? new Date().toISOString().split('T')[0];

  const categoryId = await inferCategory(userId, parsed.data.category, description, 'INCOME');
  const categoryName = await getCategoryName(categoryId);

  const { error } = await (supabase as any)
    .from('transactions')
    .insert({
      user_id: userId,
      type: 'INCOME',
      amount,
      description,
      category_id: categoryId,
      date,
      source: 'WHATSAPP',
      raw_message: `${parsed.data.description ?? ''} ${amount}`,
    });

  if (error) {
    console.error('Insert income error:', error);
    return '❌ Erro ao registrar. Tente novamente.';
  }

  const d = new Date(date);
  await redis.del(`overview:${userId}:${d.getMonth() + 1}:${d.getFullYear()}`).catch(() => {});

  return response.incomeRegistered(amount, categoryName);
}

// ── Helpers ──────────────────────────────────────────────────

async function inferCategory(
  userId: string,
  hintCategory: string | undefined,
  description: string | null,
  type: 'INCOME' | 'EXPENSE',
): Promise<string | null> {
  // Fetch user's categories
  const { data: categories } = await (supabase as any)
    .from('categories')
    .select('id, name, type')
    .eq('user_id', userId)
    .in('type', [type, 'BOTH']);

  if (!categories || categories.length === 0) return null;

  const cats = categories as { id: string; name: string; type: string }[];

  // Try matching by hint first
  if (hintCategory) {
    const hint = hintCategory.toLowerCase();
    const match = cats.find((c) => c.name.toLowerCase().includes(hint));
    if (match) return match.id;
  }

  // Try matching by description keywords
  if (description) {
    const desc = description.toLowerCase();
    const KEYWORD_MAP: Record<string, string[]> = {
      'alimentação': ['mercado', 'supermercado', 'almoço', 'jantar', 'restaurante', 'lanche', 'padaria', 'comida', 'ifood', 'pizza'],
      'transporte': ['uber', 'gasolina', 'combustível', 'estacionamento', 'ônibus', 'metrô', 'pedágio', 'transporte'],
      'moradia': ['aluguel', 'condomínio', 'luz', 'água', 'internet', 'gás', 'iptu'],
      'saúde': ['farmácia', 'remédio', 'médico', 'dentista', 'hospital', 'plano de saúde', 'exame'],
      'lazer': ['cinema', 'netflix', 'spotify', 'jogo', 'bar', 'festa', 'show', 'viagem'],
      'salário': ['salário', 'salario', 'pagamento'],
      'freelance': ['freelance', 'freela', 'projeto', 'consultoria'],
    };

    for (const [catName, keywords] of Object.entries(KEYWORD_MAP)) {
      if (keywords.some((kw) => desc.includes(kw))) {
        const match = cats.find((c) => c.name.toLowerCase() === catName);
        if (match) return match.id;
      }
    }
  }

  // Default: first category of the matching type
  return cats[0]?.id ?? null;
}

async function getCategoryName(categoryId: string | null): Promise<string> {
  if (!categoryId) return 'Sem categoria';

  const { data } = await (supabase as any)
    .from('categories')
    .select('name')
    .eq('id', categoryId)
    .single();

  return data?.name ?? 'Sem categoria';
}

async function getBudgetPercentage(
  userId: string,
  categoryId: string,
  dateStr: string,
): Promise<number | null> {
  // Get category budget
  const { data: cat } = await (supabase as any)
    .from('categories')
    .select('monthly_budget')
    .eq('id', categoryId)
    .single();

  if (!cat?.monthly_budget) return null;

  const d = new Date(dateStr);
  const startDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  const endMonth = d.getMonth() + 2;
  const endDate = endMonth > 12
    ? `${d.getFullYear() + 1}-01-01`
    : `${d.getFullYear()}-${String(endMonth).padStart(2, '0')}-01`;

  const { data: txs } = await (supabase as any)
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .eq('category_id', categoryId)
    .eq('type', 'EXPENSE')
    .is('deleted_at', null)
    .gte('date', startDate)
    .lt('date', endDate);

  const total = (txs ?? []).reduce((s: number, t: { amount: number }) => s + Number(t.amount), 0);
  return Math.round((total / Number(cat.monthly_budget)) * 100);
}
