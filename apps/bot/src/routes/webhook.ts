import { Router, type Request, type Response } from 'express';
import { extractMessage, sendText, markAsRead } from '../services/whatsapp';
import { parseMessage } from '../services/message-parser';
import { getSession, setSession, createDefaultSession } from '../services/session';
import { resolveUser, tryVerifyCode, notRegisteredMessage } from '../handlers/onboarding';
import { handleExpense, handleIncome } from '../handlers/transaction';
import { handleBalance, handleSummary, handleGoals } from '../handlers/query';
import { handleAppointment } from '../handlers/appointment';
import * as response from '../services/response-builder';
import { rateLimiter } from '../lib/ratelimit';
import { logger } from '../lib/logger';

const router: import('express').Router = Router();

// GET /webhook — Verification
router.get('/', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('Webhook verified');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// POST /webhook — Incoming messages
router.post('/', (req: Request, res: Response) => {
  // Respond immediately
  res.sendStatus(200);

  // Process asynchronously
  processMessage(req.body).catch((err) => {
    console.error('Webhook processing error:', err);
  });
});

async function processMessage(body: unknown): Promise<void> {
  const message = extractMessage(body);
  if (!message) return;

  const { from: phone, messageId, text } = message;

  const startTime = Date.now();
  logger.info({ phone, text }, 'Message received');

  // Mark as read
  await markAsRead(messageId).catch(() => {});

  // Rate limiting
  const { success: withinLimit } = await rateLimiter.limit(phone);
  if (!withinLimit) {
    await sendText(phone, response.rateLimited());
    return;
  }

  // Resolve user
  let session = await getSession(phone);
  let userId = session?.userId ?? null;

  if (!userId) {
    userId = await resolveUser(phone);

    if (!userId) {
      // Check if message is a 6-char verification code
      const trimmed = text.trim();
      if (/^[A-Za-z0-9]{6}$/.test(trimmed)) {
        const verified = await tryVerifyCode(phone, trimmed);
        if (verified) return; // tryVerifyCode sends its own confirmation
        // If code didn't match, fall through to not-registered message
      }

      await sendText(phone, notRegisteredMessage());
      return;
    }
    session = createDefaultSession(userId);
  }

  // Update session timestamp
  session = { ...session!, lastMessageAt: Date.now() };
  await setSession(phone, session);

  // Parse intent
  const parseStart = Date.now();
  const parsed = await parseMessage(text);
  const parseMs = Date.now() - parseStart;
  logger.info({ phone, intent: parsed.intent, confidence: parsed.confidence, parseMs }, 'Intent parsed');

  // Route to handler
  let reply: string;

  switch (parsed.intent) {
    case 'REGISTER_EXPENSE':
      reply = await handleExpense(userId, parsed);
      break;

    case 'REGISTER_INCOME':
      reply = await handleIncome(userId, parsed);
      break;

    case 'QUERY_BALANCE':
      reply = await handleBalance(userId);
      break;

    case 'QUERY_SUMMARY':
      reply = await handleSummary(userId);
      break;

    case 'ADD_APPOINTMENT':
      reply = await handleAppointment(userId, parsed);
      break;

    case 'QUERY_GOALS':
      reply = await handleGoals(userId);
      break;

    case 'HELP':
      reply = response.helpMessage();
      break;

    default:
      reply = response.unknownMessage();
  }

  await sendText(phone, reply);
  const totalMs = Date.now() - startTime;
  logger.info({ phone, intent: parsed.intent, totalMs, parseMs }, 'Reply sent');
}

export default router;
