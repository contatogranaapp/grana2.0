// Supabase Edge Function — daily-summary
// Cron daily 7h:
// SELECT cron.schedule('daily-summary', '0 7 * * *',
//   $$SELECT net.http_post(
//     url:='https://PROJECT.supabase.co/functions/v1/daily-summary',
//     headers:='{"Authorization":"Bearer SERVICE_ROLE_KEY"}'::jsonb
//   )$$
// );

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const WHATSAPP_TOKEN = Deno.env.get('WHATSAPP_TOKEN') ?? '';
const WHATSAPP_PHONE_ID = Deno.env.get('WHATSAPP_PHONE_ID') ?? '';

function formatBRL(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

async function sendWhatsApp(to: string, message: string) {
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID) return;
  await fetch(`https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${WHATSAPP_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: message },
    }),
  });
}

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader.includes(SUPABASE_SERVICE_ROLE_KEY)) {
      return new Response('Unauthorized', { status: 401 });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get verified users
    const { data: users } = await supabase
      .from('profiles')
      .select('id, phone, name')
      .eq('whatsapp_verified', true);

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

    let sent = 0;

    for (const user of (users ?? [])) {
      if (!user.phone) continue;

      // Today's appointments
      const { data: appointments } = await supabase
        .from('appointments')
        .select('title, start_at, all_day')
        .eq('user_id', user.id)
        .gte('start_at', startOfDay)
        .lt('start_at', endOfDay)
        .order('start_at');

      // Today's financial summary
      const now = new Date();
      const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      const monthEnd = now.getMonth() === 11
        ? `${now.getFullYear() + 1}-01-01`
        : `${now.getFullYear()}-${String(now.getMonth() + 2).padStart(2, '0')}-01`;

      const { data: transactions } = await supabase
        .from('transactions')
        .select('type, amount')
        .eq('user_id', user.id)
        .is('deleted_at', null)
        .gte('date', monthStart)
        .lt('date', monthEnd);

      let income = 0;
      let expense = 0;
      for (const tx of (transactions ?? [])) {
        if (tx.type === 'INCOME') income += Number(tx.amount);
        else expense += Number(tx.amount);
      }

      // Build message
      const parts: string[] = [];
      parts.push(`☀️ *Bom dia, ${user.name}!*\n`);

      // Appointments
      if (appointments && appointments.length > 0) {
        parts.push('📅 *Compromissos de hoje:*');
        for (const apt of appointments) {
          const time = apt.all_day
            ? 'Dia inteiro'
            : new Date(apt.start_at).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'America/Sao_Paulo',
              });
          parts.push(`  • ${time} — ${apt.title}`);
        }
        parts.push('');
      } else {
        parts.push('📅 Nenhum compromisso hoje.\n');
      }

      // Financial
      const balance = income - expense;
      parts.push(`💰 *Saldo do mês:* ${formatBRL(balance)}`);
      parts.push(`📈 Receitas: ${formatBRL(income)}`);
      parts.push(`📉 Gastos: ${formatBRL(expense)}`);

      await sendWhatsApp(user.phone, parts.join('\n'));
      sent++;
    }

    return new Response(JSON.stringify({ ok: true, sent }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
