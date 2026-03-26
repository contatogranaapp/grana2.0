import cron from 'node-cron';
import { supabase } from '../lib/supabase';
import { sendText } from '../services/whatsapp';

// Check for upcoming appointments every 15 minutes
export function startReminderJob() {
  cron.schedule('*/15 * * * *', async () => {
    try {
      const now = new Date();
      const in30min = new Date(now.getTime() + 30 * 60 * 1000);

      // Find appointments starting in the next 30 minutes that haven't been reminded
      const { data: appointments } = await (supabase as any)
        .from('appointments')
        .select('id, title, start_at, user_id, reminder_minutes')
        .gte('start_at', now.toISOString())
        .lte('start_at', in30min.toISOString());

      if (!appointments || appointments.length === 0) return;

      for (const apt of appointments) {
        // Get user's phone
        const { data: profile } = await (supabase as any)
          .from('profiles')
          .select('phone, whatsapp_verified')
          .eq('id', apt.user_id)
          .single();

        if (!profile?.phone || !profile.whatsapp_verified) continue;

        const startTime = new Date(apt.start_at).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        });

        const msg = `⏰ *Lembrete!*\n\n📌 ${apt.title}\n🕐 ${startTime}\n\nEm aproximadamente 30 minutos.`;

        await sendText(profile.phone, msg);
        console.log(`Reminder sent to ${profile.phone} for "${apt.title}"`);
      }
    } catch (err) {
      console.error('Reminder job error:', err);
    }
  });

  console.log('⏰ Reminder job started (every 15 min)');
}
