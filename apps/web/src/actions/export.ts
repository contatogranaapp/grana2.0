'use server';

import { createClient } from '@/lib/supabase/server';

interface ExportFilters {
  type?: 'INCOME' | 'EXPENSE';
  dateFrom?: string;
  dateTo?: string;
  categoryIds?: string[];
}

export async function exportTransactionsCSV(filters: ExportFilters = {}): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = (await createClient()) as any;

  let query = supabase
    .from('transactions')
    .select('date, type, amount, description, categories(name), source')
    .is('deleted_at', null)
    .order('date', { ascending: false });

  if (filters.type) query = query.eq('type', filters.type);
  if (filters.dateFrom) query = query.gte('date', filters.dateFrom);
  if (filters.dateTo) query = query.lte('date', filters.dateTo);
  if (filters.categoryIds?.length) query = query.in('category_id', filters.categoryIds);

  const { data } = await query.limit(5000);

  const rows = (data ?? []) as {
    date: string;
    type: string;
    amount: number;
    description: string | null;
    categories: { name: string } | null;
    source: string;
  }[];

  const header = 'Data,Tipo,Valor,Descrição,Categoria,Fonte';
  const lines = rows.map((r) => {
    const desc = (r.description ?? '').replace(/"/g, '""');
    const cat = r.categories?.name ?? '';
    return `${r.date},${r.type === 'INCOME' ? 'Receita' : 'Despesa'},${Number(r.amount).toFixed(2)},"${desc}",${cat},${r.source}`;
  });

  return [header, ...lines].join('\n');
}

export async function exportTransactionsPDFUrl(filters: ExportFilters = {}): Promise<string | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = (await createClient()) as any;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  let query = supabase
    .from('transactions')
    .select('date, type, amount, description, categories(name)')
    .is('deleted_at', null)
    .order('date', { ascending: false });

  if (filters.type) query = query.eq('type', filters.type);
  if (filters.dateFrom) query = query.gte('date', filters.dateFrom);
  if (filters.dateTo) query = query.lte('date', filters.dateTo);

  const { data } = await query.limit(500);
  const rows = (data ?? []) as {
    date: string; type: string; amount: number;
    description: string | null; categories: { name: string } | null;
  }[];

  // Generate simple text-based report for storage
  let totalIncome = 0;
  let totalExpense = 0;
  const lines = rows.map((r) => {
    const amt = Number(r.amount);
    if (r.type === 'INCOME') totalIncome += amt;
    else totalExpense += amt;
    return `${r.date} | ${r.type === 'INCOME' ? 'Receita' : 'Despesa'} | R$ ${amt.toFixed(2)} | ${r.description ?? '-'} | ${r.categories?.name ?? '-'}`;
  });

  const report = [
    `Relatório Grana.AI — ${new Date().toLocaleDateString('pt-BR')}`,
    ``,
    `Receitas: R$ ${totalIncome.toFixed(2)}`,
    `Despesas: R$ ${totalExpense.toFixed(2)}`,
    `Saldo: R$ ${(totalIncome - totalExpense).toFixed(2)}`,
    ``,
    `Data | Tipo | Valor | Descrição | Categoria`,
    `${'─'.repeat(60)}`,
    ...lines,
  ].join('\n');

  const fileName = `relatorio-${Date.now()}.txt`;
  const blob = new Blob([report], { type: 'text/plain' });
  const buffer = Buffer.from(await blob.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from('exports')
    .upload(`${user.id}/${fileName}`, buffer, { contentType: 'text/plain' });

  if (uploadError) {
    console.error('Upload error:', uploadError);
    return null;
  }

  const { data: signedUrl } = await supabase.storage
    .from('exports')
    .createSignedUrl(`${user.id}/${fileName}`, 3600);

  return signedUrl?.signedUrl ?? null;
}
