import { redis } from '../lib/redis';

export interface WhatsAppSession {
  userId: string | null;
  state: 'IDLE' | 'AWAITING_CODE' | 'ACTIVE' | 'AWAITING_AMOUNT' | 'AWAITING_DESCRIPTION' | 'AWAITING_APPOINTMENT';
  context: Record<string, unknown>;
  lastMessageAt: number;
}

const TTL = 86400; // 24 hours
const prefix = 'session:';

export async function getSession(phone: string): Promise<WhatsAppSession | null> {
  return redis.get<WhatsAppSession>(`${prefix}${phone}`);
}

export async function setSession(phone: string, data: WhatsAppSession): Promise<void> {
  await redis.setex(`${prefix}${phone}`, TTL, data);
}

export async function deleteSession(phone: string): Promise<void> {
  await redis.del(`${prefix}${phone}`);
}

export function createDefaultSession(userId: string | null): WhatsAppSession {
  return {
    userId,
    state: 'IDLE',
    context: {},
    lastMessageAt: Date.now(),
  };
}
