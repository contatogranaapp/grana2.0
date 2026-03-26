import axios from 'axios';

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN ?? '';
const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID ?? '';
const BASE_URL = `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}`;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Bearer ${WHATSAPP_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

export async function sendText(to: string, body: string): Promise<void> {
  await api.post('/messages', {
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body },
  });
}

export async function markAsRead(messageId: string): Promise<void> {
  await api.post('/messages', {
    messaging_product: 'whatsapp',
    status: 'read',
    message_id: messageId,
  });
}

// Extract message from webhook payload
export interface IncomingMessage {
  from: string;
  messageId: string;
  text: string;
  timestamp: number;
}

export function extractMessage(body: unknown): IncomingMessage | null {
  try {
    const payload = body as {
      entry?: {
        changes?: {
          value?: {
            messages?: {
              from: string;
              id: string;
              text?: { body: string };
              timestamp: string;
            }[];
          };
        }[];
      }[];
    };

    const message = payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message || !message.text) return null;

    return {
      from: message.from,
      messageId: message.id,
      text: message.text.body,
      timestamp: parseInt(message.timestamp, 10),
    };
  } catch {
    return null;
  }
}
