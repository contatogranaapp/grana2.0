import Anthropic from '@anthropic-ai/sdk';
import { redis } from '../lib/redis';
import { createHash } from 'crypto';

// ── Types ────────────────────────────────────────────────────

export type Intent =
  | 'REGISTER_EXPENSE'
  | 'REGISTER_INCOME'
  | 'QUERY_BALANCE'
  | 'QUERY_SUMMARY'
  | 'ADD_APPOINTMENT'
  | 'QUERY_GOALS'
  | 'HELP'
  | 'UNKNOWN';

export interface ParsedMessage {
  intent: Intent;
  data: {
    amount?: number;
    description?: string;
    category?: string;
    date?: string;
    title?: string;
    time?: string;
  };
  confidence: number;
}

// ── Parser ───────────────────────────────────────────────────

const SYSTEM_PROMPT = `Você é um parser de mensagens financeiras em português BR.
Classifique a intenção da mensagem do usuário em uma das categorias:
- REGISTER_EXPENSE: registrar gasto/despesa (ex: "gastei 50 no mercado", "almoco 35")
- REGISTER_INCOME: registrar receita (ex: "recebi 5000 de salario", "freelance 800")
- QUERY_BALANCE: consultar saldo (ex: "meu saldo", "quanto tenho")
- QUERY_SUMMARY: resumo/extrato (ex: "resumo do mes", "como estão minhas financas")
- ADD_APPOINTMENT: agendar compromisso (ex: "agendar dentista sexta 14h")
- QUERY_GOALS: consultar metas (ex: "como tão minhas metas")
- HELP: ajuda (ex: "o que vc faz", "help", "ajuda")
- UNKNOWN: mensagem não relacionada

Extraia os dados relevantes da mensagem.
Para datas relativas (hoje, amanhã, sexta), resolva para YYYY-MM-DD usando a data atual.
Para valores, extraia o número (ex: "50 reais" → 50, "1.500" → 1500).

Retorne APENAS JSON válido, sem markdown:
{"intent":"...","data":{"amount":null,"description":null,"category":null,"date":null,"title":null,"time":null},"confidence":0.0}`;

function hashMessage(text: string): string {
  return createHash('sha256').update(text.toLowerCase().trim()).digest('hex').slice(0, 16);
}

export async function parseMessage(text: string): Promise<ParsedMessage> {
  const cacheKey = `parse:${hashMessage(text)}`;

  // Check cache (1 hour)
  try {
    const cached = await redis.get<ParsedMessage>(cacheKey);
    if (cached) return cached;
  } catch {
    // Cache miss
  }

  // Call Claude Haiku
  if (!process.env.ANTHROPIC_API_KEY) {
    return { intent: 'UNKNOWN', data: {}, confidence: 0 };
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const today = new Date().toISOString().split('T')[0];

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: `Data atual: ${today}\nMensagem: "${text}"` },
      ],
    });

    const responseText = response.content[0].type === 'text' ? response.content[0].text : '';
    const parsed: ParsedMessage = JSON.parse(responseText);

    // Validate
    if (!parsed.intent || !parsed.data) {
      throw new Error('Invalid response');
    }

    // Cache for 1 hour
    await redis.setex(cacheKey, 3600, parsed).catch(() => {});

    return parsed;
  } catch (err) {
    console.error('Message parse error:', err);
    return { intent: 'UNKNOWN', data: {}, confidence: 0 };
  }
}
