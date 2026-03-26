import Anthropic from '@anthropic-ai/sdk';
import { Redis } from '@upstash/redis';
import { createHash } from 'crypto';

// ── Static fallback templates ────────────────────────────────

const FALLBACK_TEMPLATES: Record<string, { title: string; body: string }> = {
  TREND_ALERT: {
    title: 'Gasto crescente detectado',
    body: 'Uma categoria de gastos cresceu mais de 20% nos últimos meses. Revise suas despesas.',
  },
  GOAL_PROGRESS: {
    title: 'Atualização de meta',
    body: 'Uma de suas metas financeiras precisa de atenção. Verifique seu progresso.',
  },
  SPENDING_PATTERN: {
    title: 'Padrão de gasto incomum',
    body: 'Seus gastos recentes estão acima da média. Considere revisar suas despesas.',
  },
  PROJECTION: {
    title: 'Projeção financeira',
    body: 'Com base nos últimos meses, preparamos uma projeção do seu saldo futuro.',
  },
};

// ── LLM Client ───────────────────────────────────────────────

function getRedis(): Redis | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
}

function hashInput(type: string, data: unknown): string {
  const raw = JSON.stringify({ type, data });
  return createHash('sha256').update(raw).digest('hex').slice(0, 16);
}

export async function generateInsightText(
  type: string,
  data: Record<string, unknown>,
): Promise<{ title: string; body: string }> {
  const cacheKey = `insight:text:${hashInput(type, data)}`;
  const redis = getRedis();

  // Check cache
  if (redis) {
    try {
      const cached = await redis.get<{ title: string; body: string }>(cacheKey);
      if (cached) return cached;
    } catch {
      // Cache miss, continue
    }
  }

  // Call Claude
  if (!process.env.ANTHROPIC_API_KEY) {
    return FALLBACK_TEMPLATES[type] ?? FALLBACK_TEMPLATES.PROJECTION;
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: `Gere um insight financeiro em português BR.
Tipo: ${type}. Dados: ${JSON.stringify(data)}.
Retorne APENAS JSON: {"title":"max 60 chars","body":"max 140 chars, acionável"}
Sem markdown.`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const parsed = JSON.parse(text) as { title: string; body: string };

    // Validate
    if (!parsed.title || !parsed.body) {
      throw new Error('Invalid response shape');
    }

    // Cache for 7 days
    if (redis) {
      await redis.set(cacheKey, parsed, { ex: 7 * 24 * 60 * 60 }).catch(() => {});
    }

    return parsed;
  } catch {
    return FALLBACK_TEMPLATES[type] ?? FALLBACK_TEMPLATES.PROJECTION;
  }
}
