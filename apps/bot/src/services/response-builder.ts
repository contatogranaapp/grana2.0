import { formatBRL } from '../lib/format';

// WhatsApp markdown: *bold*, _italic_, ~strikethrough~, ```monospace```

export function expenseRegistered(
  amount: number,
  category: string,
  description: string | null,
  budgetPct: number | null,
): string {
  let msg = `✅ *Registrado!*\n\n💸 ${formatBRL(amount)} em *${category}*`;

  if (description) {
    msg += `\n📍 ${description}`;
  }

  if (budgetPct !== null) {
    const emoji = budgetPct >= 100 ? '🚨' : budgetPct >= 80 ? '⚠️' : '📊';
    msg += `\n\n${emoji} Meta: *${budgetPct}% usada*`;
  }

  return msg;
}

export function incomeRegistered(amount: number, category: string): string {
  return `✅ *Registrado!*\n\n💰 ${formatBRL(amount)} — *${category}*`;
}

export function balanceResponse(
  totalIncome: number,
  totalExpense: number,
  projection: number | null,
): string {
  const balance = totalIncome - totalExpense;
  let msg = `💰 *Saldo: ${formatBRL(balance)}*\n\n`;
  msg += `📈 Receitas: ${formatBRL(totalIncome)}\n`;
  msg += `📉 Gastos: ${formatBRL(totalExpense)}`;

  if (projection !== null) {
    msg += `\n🔮 Projeção: *${formatBRL(projection)}*`;
  }

  return msg;
}

export function summaryResponse(
  totalIncome: number,
  totalExpense: number,
  topCategories: { name: string; total: number }[],
): string {
  const balance = totalIncome - totalExpense;
  let msg = `📊 *Resumo do mês*\n\n`;
  msg += `💰 Saldo: *${formatBRL(balance)}*\n`;
  msg += `📈 Receitas: ${formatBRL(totalIncome)}\n`;
  msg += `📉 Gastos: ${formatBRL(totalExpense)}\n`;

  if (topCategories.length > 0) {
    msg += '\n*Maiores gastos:*\n';
    topCategories.slice(0, 5).forEach((cat, i) => {
      msg += `${i + 1}. ${cat.name}: ${formatBRL(cat.total)}\n`;
    });
  }

  return msg;
}

export function goalsResponse(
  goals: { name: string; icon: string | null; pct: number }[],
): string {
  if (goals.length === 0) {
    return '🎯 Você não tem metas ativas. Crie uma no app!';
  }

  let msg = '🎯 *Suas metas*\n';

  goals.forEach((g) => {
    const bar = progressBar(g.pct);
    msg += `\n${g.icon ?? '🎯'} *${g.name}*\n${bar} ${g.pct}%\n`;
  });

  return msg;
}

export function appointmentCreated(title: string, date: string, time: string | null): string {
  let msg = `📅 *Agendado!*\n\n📌 ${title}\n🗓️ ${date}`;
  if (time) msg += ` às ${time}`;
  return msg;
}

export function helpMessage(): string {
  return (
    `🤖 *Grana.AI — Assistente Financeiro*\n\n` +
    `Posso te ajudar com:\n\n` +
    `💸 *Registrar gasto:* "gastei 50 no mercado"\n` +
    `💰 *Registrar receita:* "recebi 5000 salário"\n` +
    `📊 *Ver saldo:* "meu saldo"\n` +
    `📋 *Resumo:* "resumo do mês"\n` +
    `🎯 *Metas:* "como tão minhas metas"\n` +
    `📅 *Agendar:* "dentista sexta 14h"\n\n` +
    `É só me mandar uma mensagem natural! 💬`
  );
}

export function unknownMessage(): string {
  return '🤔 Não entendi. Tente: "gastei 50 no mercado" ou digite *ajuda* para ver o que posso fazer.';
}

export function rateLimited(): string {
  return '⏳ Limite de mensagens atingido. Tente em 1 hora.';
}

export function notRegistered(): string {
  return (
    '👋 *Bem-vindo ao Grana.AI!*\n\n' +
    'Parece que esse número ainda não está vinculado a uma conta.\n\n' +
    '1️⃣ Crie sua conta em app.grana.ai\n' +
    '2️⃣ Vincule seu WhatsApp nas configurações\n' +
    '3️⃣ Volte aqui e comece a controlar suas finanças!'
  );
}

// ── Helpers ──────────────────────────────────────────────────

function progressBar(pct: number): string {
  const filled = Math.round(Math.min(pct, 100) / 10);
  const empty = 10 - filled;
  return '▓'.repeat(filled) + '░'.repeat(empty);
}
