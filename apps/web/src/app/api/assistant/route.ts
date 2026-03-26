import { anthropic } from '@ai-sdk/anthropic';
import { streamText } from 'ai';
import { createClient } from '@/lib/supabase/server';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

// ── Helpers ──────────────────────────────────────────────────

function getRedis() {
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

function getRateLimiter() {
  return new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(50, '1 h'),
    prefix: 'rl:assistant',
  });
}

function formatBRL(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  ts: number;
}

// ── Route ────────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    // 1. Auth
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response('Unauthorized', { status: 401 });
    }

    // 2. Rate limit
    const rl = getRateLimiter();
    const { success } = await rl.limit(user.id);
    if (!success) {
      return new Response(
        JSON.stringify({ error: 'Limite de mensagens atingido. Tente em 1 hora.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } },
      );
    }

    // 3. Parse request
    const { messages } = (await req.json()) as {
      messages: { role: 'user' | 'assistant'; content: string }[];
    };

    const userMessage = messages[messages.length - 1]?.content ?? '';

    // 4. Fetch financial context in parallel
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [profileRes, snapshotRes, goalsRes] = await Promise.all([
      sb.from('profiles').select('name, plan').eq('id', user.id).single(),
      sb
        .from('monthly_snapshots')
        .select('total_income, total_expense, balance')
        .eq('user_id', user.id)
        .eq('year', year)
        .eq('month', month)
        .single(),
      sb
        .from('goals')
        .select('name, type, target_amount, current_amount')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE')
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    const profile = profileRes.data as { name: string; plan: string } | null;
    const snapshot = snapshotRes.data as {
      total_income: number;
      total_expense: number;
      balance: number;
    } | null;
    const goals = (goalsRes.data ?? []) as {
      name: string;
      type: string;
      target_amount: number;
      current_amount: number;
    }[];

    const name = profile?.name ?? 'Usuário';
    const income = snapshot ? Number(snapshot.total_income) : 0;
    const expense = snapshot ? Number(snapshot.total_expense) : 0;
    const balance = snapshot ? Number(snapshot.balance) : income - expense;

    const goalsSummary =
      goals.length > 0
        ? goals
            .map((g) => {
              const pct =
                Number(g.target_amount) > 0
                  ? Math.round((Number(g.current_amount) / Number(g.target_amount)) * 100)
                  : 0;
              return `${g.name} (${g.type === 'SAVINGS' ? 'economia' : 'limite'}): ${pct}%`;
            })
            .join(', ')
        : 'Nenhuma meta ativa';

    // 5. Get chat history from Redis
    const redis = getRedis();
    const historyKey = `chat:history:${user.id}`;
    let history: ChatMessage[] = [];
    try {
      const raw = await redis.lrange<ChatMessage>(historyKey, 0, 19);
      history = raw ?? [];
    } catch {
      // No history
    }

    // Build messages array: history + current
    const contextMessages: { role: 'user' | 'assistant'; content: string }[] = [
      ...history.reverse().map((h) => ({ role: h.role, content: h.content })),
      ...messages,
    ];

    // Deduplicate: keep last 20
    const trimmedMessages = contextMessages.slice(-20);

    // 6. System prompt
    const systemPrompt = `Você é o assistente financeiro do Grana.AI para ${name}.
Plano: ${profile?.plan ?? 'FREE'}

Contexto financeiro do mês (${month}/${year}):
Saldo: ${formatBRL(balance)} | Receitas: ${formatBRL(income)} | Gastos: ${formatBRL(expense)}
Metas: ${goalsSummary}

Regras:
- Seja conciso, amigável, em português BR
- Use emojis com moderação (máximo 2 por mensagem)
- Para registrar transação, inclua no INÍCIO da resposta:
  [ACTION:TRANSACTION:{"type":"EXPENSE","amount":89,"description":"mercado","categoryName":"Alimentação"}]
  Depois escreva a confirmação para o usuário.
- Para receitas, use type:"INCOME"
- Valores sempre em reais (R$)
- Se o usuário pedir algo fora do escopo financeiro, redirecione educadamente
- Máximo 3 parágrafos por resposta`;

    // 7. Stream response
    const result = streamText({
      model: anthropic('claude-haiku-4-5-20251001'),
      system: systemPrompt,
      messages: trimmedMessages,
      maxOutputTokens: 500,
      onFinish: async ({ text }) => {
        // Save to history
        try {
          const userMsg: ChatMessage = { role: 'user', content: userMessage, ts: Date.now() };
          const assistantMsg: ChatMessage = { role: 'assistant', content: text, ts: Date.now() };

          await redis
            .pipeline()
            .lpush(historyKey, assistantMsg)
            .lpush(historyKey, userMsg)
            .ltrim(historyKey, 0, 39) // Keep 40 entries (20 pairs)
            .expire(historyKey, 86400)
            .exec();
        } catch (err) {
          console.error('Failed to save chat history:', err);
        }

        // Process actions
        const actionMatch = text.match(
          /\[ACTION:TRANSACTION:(.*?)\]/,
        );
        if (actionMatch) {
          try {
            const txData = JSON.parse(actionMatch[1]);
            await createTransactionFromChat(sb, user.id, txData);
          } catch (err) {
            console.error('Failed to process transaction action:', err);
          }
        }
      },
    });

    return result.toTextStreamResponse();
  } catch (err) {
    console.error('Assistant route error:', err);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// ── Transaction from chat action ─────────────────────────────

async function createTransactionFromChat(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  data: {
    type: 'INCOME' | 'EXPENSE';
    amount: number;
    description?: string;
    categoryName?: string;
  },
) {
  // Find category by name
  let categoryId: string | null = null;
  if (data.categoryName) {
    const { data: cats } = await supabase
      .from('categories')
      .select('id')
      .eq('user_id', userId)
      .ilike('name', data.categoryName)
      .limit(1);

    categoryId = cats?.[0]?.id ?? null;
  }

  await supabase.from('transactions').insert({
    user_id: userId,
    type: data.type,
    amount: data.amount,
    description: data.description ?? null,
    category_id: categoryId,
    date: new Date().toISOString().split('T')[0],
    source: 'WEB',
  });

  // Invalidate cache
  const redis = getRedis();
  const now = new Date();
  await redis
    .del(`overview:${userId}:${now.getMonth() + 1}:${now.getFullYear()}`)
    .catch(() => {});
}
