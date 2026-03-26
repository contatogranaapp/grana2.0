'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowLeft,
  Calendar,
  Target,
  TrendingUp,
  Trash2,
  Pencil,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { cn, formatCurrency } from '@/lib/utils';
import {
  deleteGoal,
  type GoalRow,
  type GoalProjection,
  type GoalHistoryPoint,
} from '@/actions/goals';
import { GoalForm } from './goal-form';

interface GoalTx {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  date: string;
  categories: { name: string; icon: string | null } | null;
}

interface GoalDetailProps {
  goal: GoalRow;
  projection: GoalProjection;
  history: GoalHistoryPoint[];
  transactions: GoalTx[];
}

const CONFIDENCE_LABELS: Record<string, { label: string; color: string }> = {
  high: { label: 'Alta', color: 'text-emerald-400 bg-emerald-500/15' },
  medium: { label: 'Média', color: 'text-yellow-400 bg-yellow-500/15' },
  low: { label: 'Baixa', color: 'text-red-400 bg-red-500/15' },
};

export function GoalDetail({ goal, projection, history, transactions }: GoalDetailProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [isDeleting, startDelete] = useTransition();

  const pct = goal.target_amount > 0
    ? (goal.current_amount / goal.target_amount) * 100
    : 0;

  const progressColor = pct >= 100 ? 'bg-red-500' : pct >= 70 ? 'bg-yellow-500' : 'bg-emerald-400';
  const pctColor = pct >= 100 ? 'text-red-400' : pct >= 70 ? 'text-yellow-400' : 'text-emerald-400';

  function handleDelete() {
    startDelete(async () => {
      await deleteGoal(goal.id);
      router.push('/dashboard/goals');
    });
  }

  const conf = CONFIDENCE_LABELS[projection.confidence] ?? CONFIDENCE_LABELS.low;

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <Link href="/dashboard/goals" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-white transition mb-4">
          <ArrowLeft size={16} />
          Voltar às metas
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[rgba(0,232,122,0.12)] text-2xl">
              {goal.icon ?? '🎯'}
            </div>
            <div>
              <h1 className="font-syne text-2xl font-bold text-white">{goal.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                  goal.type === 'SAVINGS'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-orange-500/15 text-orange-400',
                )}>
                  {goal.type === 'SAVINGS' ? <TrendingUp size={12} /> : <Target size={12} />}
                  {goal.type === 'SAVINGS' ? 'Economia' : 'Limite de gasto'}
                </span>
                {goal.deadline && (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={12} />
                    {new Date(goal.deadline + 'T12:00:00').toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFormOpen(true)}
              className="rounded-lg border border-[rgba(0,232,122,0.12)] p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-lg border border-[rgba(0,232,122,0.12)] p-2 text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Progress + stats */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-6"
        >
          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-sm text-gray-400">Progresso</p>
              <p className={cn('font-syne text-3xl font-bold', pctColor)}>
                {pct.toFixed(1)}%
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">{formatCurrency(goal.current_amount)}</p>
              <p className="text-xs text-gray-600">de {formatCurrency(goal.target_amount)}</p>
            </div>
          </div>
          <div className="h-4 rounded-full bg-white/5">
            <motion.div
              className={cn('h-full rounded-full', progressColor)}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(pct, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </motion.div>

        {/* Projection card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-6"
        >
          <p className="text-sm text-gray-400 mb-3">Projeção</p>
          {projection.projectedDate ? (
            <>
              <p className="font-syne text-xl font-bold text-white">
                {new Date(projection.projectedDate + 'T12:00:00').toLocaleDateString('pt-BR', {
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                ~{projection.monthsToGoal} {projection.monthsToGoal === 1 ? 'mês' : 'meses'} restante{projection.monthsToGoal !== 1 ? 's' : ''}
              </p>
            </>
          ) : projection.monthsToGoal === 0 ? (
            <p className="font-syne text-lg font-bold text-emerald-400">Dentro do limite!</p>
          ) : (
            <p className="text-sm text-gray-500">Dados insuficientes</p>
          )}
          <div className="mt-3">
            <span className={cn('inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium', conf.color)}>
              Confiança: {conf.label}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Chart */}
      {history.length > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 mb-6"
        >
          <h3 className="font-syne text-lg font-bold text-white mb-4">Evolução</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111810',
                    border: '1px solid rgba(0,232,122,0.12)',
                    borderRadius: 8,
                    color: '#fff',
                    fontSize: 13,
                  }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#00e87a"
                  strokeWidth={2}
                  dot={{ fill: '#00e87a', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Related transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
      >
        <h3 className="font-syne text-lg font-bold text-white mb-4">
          Transações relacionadas
        </h3>
        {transactions.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhuma transação encontrada</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center gap-3 rounded-lg border border-[rgba(0,232,122,0.12)] px-3 py-2.5"
              >
                <span className="text-base">{tx.categories?.icon ?? '💸'}</span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm text-white">
                    {tx.description || tx.categories?.name || 'Transação'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(tx.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <span className={cn(
                  'text-sm font-bold',
                  tx.type === 'EXPENSE' ? 'text-red-400' : 'text-emerald-400',
                )}>
                  {tx.type === 'EXPENSE' ? '- ' : '+ '}
                  {formatCurrency(Number(tx.amount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <GoalForm
        open={formOpen}
        onOpenChange={setFormOpen}
        editingGoal={goal}
        onSuccess={() => router.refresh()}
      />
    </>
  );
}
