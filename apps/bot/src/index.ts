import express from 'express';
import webhookRouter from './routes/webhook';
import { startReminderJob } from './jobs/reminders';
import { startInsightsJob } from './jobs/insights';
import { supabase } from './lib/supabase';
import { redis } from './lib/redis';
import { logger } from './lib/logger';

const app = express();
const PORT = process.env.PORT || 3001;
const startedAt = Date.now();

app.use(express.json());

// ── Routes ───────────────────────────────────────────────────

app.use('/webhook', webhookRouter);

app.get('/health', async (_req, res) => {
  const uptime = Math.round((Date.now() - startedAt) / 1000);

  // Check Supabase
  let supabaseOk = false;
  try {
    const { error } = await (supabase as any).from('profiles').select('count').limit(1);
    supabaseOk = !error;
  } catch { /* noop */ }

  // Check Redis
  let redisOk = false;
  try {
    await redis.ping();
    redisOk = true;
  } catch { /* noop */ }

  const status = supabaseOk && redisOk ? 'ok' : 'degraded';
  logger.info({ status, supabase: supabaseOk, redis: redisOk, uptime }, 'Health check');

  res.json({
    status,
    supabase: supabaseOk ? 'connected' : 'error',
    redis: redisOk ? 'connected' : 'error',
    uptime: `${uptime}s`,
  });
});

// ── Start ────────────────────────────────────────────────────

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'Grana.AI Bot started');

  // Start cron jobs
  startReminderJob();
  startInsightsJob();
});
