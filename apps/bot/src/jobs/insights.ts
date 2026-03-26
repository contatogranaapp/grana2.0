import cron from 'node-cron';
import { supabase } from '../lib/supabase';
import { sendText } from '../services/whatsapp';

// Daily at 20h — send insight summary to verified WhatsApp users
export function startInsightsJob() {
  cron.schedule('0 20 * * *', async () => {
    try {
      console.log('Running daily insights notification job...');

      // Get users with unread WARNING/DANGER insights
      const { data: insights } = await (supabase as any)
        .from('insights')
        .select('user_id, title, body, severity')
        .is('read_at', null)
        .in('severity', ['WARNING', 'DANGER'])
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      if (!insights || insights.length === 0) return;

      // Group by user
      const byUser = new Map<string, typeof insights>();
      for (const i of insights) {
        const list = byUser.get(i.user_id) ?? [];
        list.push(i);
        byUser.set(i.user_id, list);
      }

      for (const [userId, userInsights] of byUser) {
        // Get user phone
        const { data: profile } = await (supabase as any)
          .from('profiles')
          .select('phone, whatsapp_verified, plan')
          .eq('id', userId)
          .single();

        if (!profile?.phone || !profile.whatsapp_verified || profile.plan === 'FREE') continue;

        const lines = userInsights.map(
          (i: { severity: string; title: string; body: string }) =>
            `${i.severity === 'DANGER' ? '🚨' : '⚠️'} *${i.title}*\n${i.body}`,
        );

        const msg = `📊 *Grana.AI — Alertas do dia*\n\n${lines.join('\n\n')}`;

        await sendText(profile.phone, msg);
        console.log(`Insights sent to ${profile.phone}: ${userInsights.length} alerts`);
      }
    } catch (err) {
      console.error('Insights job error:', err);
    }
  });

  console.log('📊 Insights notification job started (daily 20h)');
}
