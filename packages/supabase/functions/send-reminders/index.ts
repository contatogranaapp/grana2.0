// Supabase Edge Function — send-reminders
// Cron every hour:
// SELECT cron.schedule('send-reminders', '0 * * * *',
//   $$SELECT net.http_post(
//     url:='https://PROJECT.supabase.co/functions/v1/send-reminders',
//     headers:='{"Authorization":"Bearer SERVICE_ROLE_KEY"}'::jsonb
//   )$$
// );

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const WHATSAPP_TOKEN = Deno.env.get('WHATSAPP_TOKEN') ?? '';
const WHATSAPP_PHONE_ID = Deno.env.get('WHATSAPP_PHONE_ID') ?? '';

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
    const now = new Date();
    const in30min = new Date(now.getTime() + 30 * 60 * 1000);

    // Appointments starting in the next 30 minutes
    const { data: appointments } = await supabase
      .from('appointments')
      .select('id, title, start_at, user_id')
      .gte('start_at', now.toISOString())
      .lte('start_at', in30min.toISOString());

    let sent = 0;

    for (const apt of (appointments ?? [])) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('phone, whatsapp_verified')
        .eq('id', apt.user_id)
        .single();

      if (!profile?.phone || !profile.whatsapp_verified) continue;

      const time = new Date(apt.start_at).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Sao_Paulo',
      });

      await sendWhatsApp(
        profile.phone,
        `⏰ *Lembrete!*\n\n📌 ${apt.title}\n🕐 ${time}\n\nEm aproximadamente 30 minutos.`,
      );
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
