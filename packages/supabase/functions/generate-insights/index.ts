// Supabase Edge Function — generate-insights
// Triggered daily at 23h via pg_cron
//
// SQL to schedule:
// SELECT cron.schedule('generate-insights', '0 23 * * *',
//   $$SELECT net.http_post(
//     url:='https://PROJECT.supabase.co/functions/v1/generate-insights',
//     headers:='{"Authorization":"Bearer SERVICE_ROLE_KEY"}'::jsonb
//   )$$
// );

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const WHATSAPP_TOKEN = Deno.env.get('WHATSAPP_TOKEN') ?? '';
const WHATSAPP_PHONE_ID = Deno.env.get('WHATSAPP_PHONE_ID') ?? '';
const UPSTASH_REDIS_REST_URL = Deno.env.get('UPSTASH_REDIS_REST_URL') ?? '';
const UPSTASH_REDIS_REST_TOKEN = Deno.env.get('UPSTASH_REDIS_REST_TOKEN') ?? '';

// ── Inline LLM call (edge functions can't import Node packages) ──

const FALLBACK: Record<string, { title: string; body: string }> = {
  TREND_ALERT: { title: 'Gasto crescente detectado', body: 'Uma categoria de gastos cresceu nos últimos meses. Revise suas despesas.' },
  GOAL_PROGRESS: { title: 'Atualização de meta', body: 'Uma de suas metas financeiras precisa de atenção.' },
  SPENDING_PATTERN: { title: 'Padrão de gasto incomum', body: 'Seus gastos recentes estão acima da média.' },
  PROJECTION: { title: 'Projeção financeira', body: 'Preparamos uma projeção do seu saldo futuro.' },
};

async function generateText(type: string, data: Record<string, unknown>): Promise<{ title: string; body: string }> {
  if (!ANTHROPIC_API_KEY) return FALLBACK[type] ?? FALLBACK.PROJECTION;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 200,
        messages: [{
          role: 'user',
          content: `Gere um insight financeiro em português BR.\nTipo: ${type}. Dados: ${JSON.stringify(data)}.\nRetorne APENAS JSON: {"title":"max 60 chars","body":"max 140 chars, acionável"}\nSem markdown.`,
        }],
      }),
    });

    const json = await res.json();
    const text = json.content?.[0]?.text ?? '';
    return JSON.parse(text);
  } catch {
    return FALLBACK[type] ?? FALLBACK.PROJECTION;
  }
}

// ── Detectors (simplified for edge function) ─────────────────

async function detectAndSaveInsights(supabase: any, userId: string) {
  const today = new Date().toISOString().split('T')[0];

  // 1) Spending trend
  const { data: snapshots } = await supabase
    .from('monthly_snapshots')
    .select('year, month, category_breakdown, total_income, total_expense, balance')
    .eq('user_id', userId)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(3);

  if (snapshots && snapshots.length >= 3) {
    const [newest, middle, oldest] = snapshots;
    if (oldest.category_breakdown && middle.category_breakdown && newest.category_breakdown) {
      for (const cat of Object.keys(newest.category_breakdown)) {
        const v1 = oldest.category_breakdown[cat] ?? 0;
        const v2 = middle.category_breakdown[cat] ?? 0;
        const v3 = newest.category_breakdown[cat] ?? 0;
        if (v1 > 0 && v2 > 0 && (v2 - v1) / v1 > 0.2 && (v3 - v2) / v2 > 0.2) {
          const text = await generateText('TREND_ALERT', { category: cat });
          await insertIfNew(supabase, userId, 'TREND_ALERT', text, 'WARNING', today);
        }
      }
    }
  }

  // 2) Goal progress
  const { data: goals } = await supabase
    .from('goals')
    .select('id, name, type, target_amount, current_amount, deadline')
    .eq('user_id', userId)
    .eq('status', 'ACTIVE');

  for (const g of (goals ?? [])) {
    const pct = Number(g.target_amount) > 0 ? Number(g.current_amount) / Number(g.target_amount) : 0;
    if (g.type === 'SPENDING_LIMIT' && pct >= 1) {
      const text = await generateText('GOAL_PROGRESS', { goal: g.name, type: 'exceeded' });
      await insertIfNew(supabase, userId, 'GOAL_PROGRESS', text, 'DANGER', today);
    } else if (g.deadline) {
      const daysLeft = Math.ceil((new Date(g.deadline).getTime() - Date.now()) / 86400000);
      if (daysLeft < 30 && pct < 0.5) {
        const text = await generateText('GOAL_PROGRESS', { goal: g.name, type: 'behind', daysLeft });
        await insertIfNew(supabase, userId, 'GOAL_PROGRESS', text, 'WARNING', today);
      }
    }
  }

  // 3) Spending pattern — week vs 4-week avg
  const oneWeekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
  const fiveWeeksAgo = new Date(Date.now() - 35 * 86400000).toISOString().split('T')[0];

  const { data: thisWeek } = await supabase
    .from('transactions').select('amount')
    .eq('user_id', userId).eq('type', 'EXPENSE').is('deleted_at', null)
    .gte('date', oneWeekAgo);

  const { data: prevWeeks } = await supabase
    .from('transactions').select('amount')
    .eq('user_id', userId).eq('type', 'EXPENSE').is('deleted_at', null)
    .gte('date', fiveWeeksAgo).lt('date', oneWeekAgo);

  const twTotal = (thisWeek ?? []).reduce((s: number, t: any) => s + Number(t.amount), 0);
  const pwTotal = (prevWeeks ?? []).reduce((s: number, t: any) => s + Number(t.amount), 0);
  const weeklyAvg = pwTotal / 4;

  if (weeklyAvg > 0 && twTotal > weeklyAvg * 1.3) {
    const text = await generateText('SPENDING_PATTERN', { thisWeek: twTotal, avg: weeklyAvg });
    await insertIfNew(supabase, userId, 'SPENDING_PATTERN', text, 'WARNING', today);
  }

  // 4) Projection
  if (snapshots && snapshots.length >= 2) {
    const avgBal = snapshots.reduce((s: number, r: any) => s + Number(r.balance), 0) / snapshots.length;
    const text = await generateText('PROJECTION', { avgMonthly: avgBal });
    await insertIfNew(supabase, userId, 'PROJECTION', text, 'INFO', today);
  }

  // Return WARNING/DANGER insights created today for WhatsApp
  const { data: urgent } = await supabase
    .from('insights')
    .select('title, body, severity')
    .eq('user_id', userId)
    .in('severity', ['WARNING', 'DANGER'])
    .gte('created_at', `${today}T00:00:00`)
    .is('read_at', null);

  return urgent ?? [];
}

async function insertIfNew(
  supabase: any,
  userId: string,
  type: string,
  text: { title: string; body: string },
  severity: string,
  today: string,
) {
  const { data: existing } = await supabase
    .from('insights').select('id')
    .eq('user_id', userId).eq('type', type)
    .gte('created_at', `${today}T00:00:00`)
    .lt('created_at', `${today}T23:59:59`)
    .limit(1);

  if (existing && existing.length > 0) return;

  await supabase.from('insights').insert({
    user_id: userId,
    type,
    title: text.title,
    body: text.body,
    severity,
  });
}

// ── WhatsApp sender ──────────────────────────────────────────

async function sendWhatsApp(phone: string, message: string) {
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID || !phone) return;

  await fetch(`https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${WHATSAPP_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phone,
      type: 'text',
      text: { body: message },
    }),
  });
}

// ── Handler ──────────────────────────────────────────────────

Deno.serve(async (req) => {
  try {
    // Verify service role
    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader.includes(SUPABASE_SERVICE_ROLE_KEY)) {
      return new Response('Unauthorized', { status: 401 });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get eligible users: not FREE, whatsapp verified
    const { data: users } = await supabase
      .from('profiles')
      .select('id, phone')
      .neq('plan', 'FREE')
      .eq('whatsapp_verified', true);

    const results = [];

    for (const user of (users ?? [])) {
      const urgent = await detectAndSaveInsights(supabase, user.id);

      // Send WhatsApp for WARNING/DANGER
      if (urgent.length > 0 && user.phone) {
        const lines = urgent.map(
          (i: any) => `${i.severity === 'DANGER' ? '🚨' : '⚠️'} ${i.title}\n${i.body}`,
        );
        const msg = `📊 *Grana.AI — Alertas do dia*\n\n${lines.join('\n\n')}`;
        await sendWhatsApp(user.phone, msg);
      }

      results.push({ userId: user.id, insights: urgent.length });
    }

    return new Response(JSON.stringify({ ok: true, processed: results.length, results }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
