'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// ── Types ────────────────────────────────────────────────────

export interface CategoryBudget {
  id: string;
  name: string;
  icon: string | null;
  type: string;
  monthly_budget: number | null;
}

// ── Helpers ──────────────────────────────────────────────────

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ── Actions ──────────────────────────────────────────────────

export async function generateWhatsAppCode() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado' };

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 min

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  const { error } = await sb
    .from('whatsapp_sessions')
    .upsert(
      {
        phone: `PENDING_${user.id}`,
        state: 'AWAITING_CODE',
        verification_code: code,
        code_expires_at: expiresAt,
        user_id: user.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'phone' },
    );

  if (error) return { error: error.message };

  return { code };
}

export async function getOnboardingCategories(): Promise<CategoryBudget[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data } = await supabase
    .from('categories')
    .select('id, name, icon, type, monthly_budget')
    .eq('is_default', true)
    .order('name');

  return (data ?? []).map((c: Record<string, unknown>) => ({
    ...c,
    monthly_budget: c.monthly_budget ? Number(c.monthly_budget) : null,
  })) as CategoryBudget[];
}

export async function updateCategoryBudgets(
  budgets: { id: string; monthly_budget: number | null }[],
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  for (const b of budgets) {
    await supabase
      .from('categories')
      .update({ monthly_budget: b.monthly_budget })
      .eq('id', b.id);
  }

  revalidatePath('/dashboard');
  return { success: true };
}

export async function createOnboardingGoal(input: {
  name: string;
  icon: string;
  type: 'SAVINGS' | 'SPENDING_LIMIT';
  target_amount: number;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado' };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  const { error } = await sb.from('goals').insert({
    user_id: user.id,
    name: input.name,
    icon: input.icon,
    type: input.type,
    target_amount: input.target_amount,
    current_amount: 0,
    status: 'ACTIVE',
  });

  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  return { success: true };
}

export async function sendWelcomeWhatsApp() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  const { data: profile } = await sb
    .from('profiles')
    .select('phone, name')
    .eq('id', user.id)
    .single();

  if (!profile?.phone) return;

  // Call bot to send welcome message via a simple fetch
  // In production, this would call the bot's internal API
  // For now, we use the WhatsApp API directly via admin
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId) return;

  const msg =
    `🎉 *Bem-vindo ao Grana.AI, ${profile.name}!*\n\n` +
    `Seu WhatsApp está conectado. Agora você pode:\n\n` +
    `💸 Registrar gastos: "gastei 50 no mercado"\n` +
    `💰 Registrar receitas: "recebi 5000 salário"\n` +
    `📊 Ver saldo: "meu saldo"\n` +
    `🎯 Ver metas: "minhas metas"\n\n` +
    `É só me mandar uma mensagem natural! 💬`;

  await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: profile.phone,
      type: 'text',
      text: { body: msg },
    }),
  }).catch(() => {});
}
