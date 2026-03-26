'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Target, TrendingUp, Calendar } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import type { GoalRow } from '@/actions/goals';

function getProgressColor(pct: number) {
  if (pct >= 100) return 'bg-red-500';
  if (pct >= 70) return 'bg-yellow-500';
  return 'bg-emerald-400';
}

function getProgressTextColor(pct: number) {
  if (pct >= 100) return 'text-red-400';
  if (pct >= 70) return 'text-yellow-400';
  return 'text-emerald-400';
}

export function GoalCard({ goal, index = 0 }: { goal: GoalRow; index?: number }) {
  const pct =
    goal.target_amount > 0
      ? Math.min((goal.current_amount / goal.target_amount) * 100, 120)
      : 0;
  const displayPct = Math.min(pct, 100);
  const isSavings = goal.type === 'SAVINGS';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link
        href={`/dashboard/goals/${goal.id}`}
        className="block rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 transition hover:border-emerald-500/30 hover:bg-white/[0.02]"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[rgba(0,232,122,0.12)] text-lg">
              {goal.icon ?? '🎯'}
            </div>
            <div>
              <p className="font-syne text-base font-bold text-white">{goal.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium',
                  isSavings
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-orange-500/15 text-orange-400',
                )}>
                  {isSavings ? <TrendingUp size={10} /> : <Target size={10} />}
                  {isSavings ? 'Economia' : 'Limite de gasto'}
                </span>
              </div>
            </div>
          </div>
          <span className={cn('font-syne text-lg font-bold', getProgressTextColor(pct))}>
            {pct.toFixed(0)}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-2.5 rounded-full bg-white/5 mb-3">
          <motion.div
            className={cn('h-full rounded-full', getProgressColor(pct))}
            initial={{ width: 0 }}
            animate={{ width: `${displayPct}%` }}
            transition={{ duration: 0.8, delay: index * 0.1 + 0.2, ease: 'easeOut' }}
          />
        </div>

        {/* Values */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            {formatCurrency(goal.current_amount)}
          </span>
          <span className="text-sm text-gray-500">
            {formatCurrency(goal.target_amount)}
          </span>
        </div>

        {/* Deadline */}
        {goal.deadline && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
            <Calendar size={12} />
            Prazo: {new Date(goal.deadline + 'T12:00:00').toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </div>
        )}
      </Link>
    </motion.div>
  );
}

export function GoalCardSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-lg bg-emerald-900/30" />
          <div>
            <div className="h-4 w-28 rounded bg-emerald-900/30 mb-1.5" />
            <div className="h-3 w-20 rounded bg-emerald-900/20" />
          </div>
        </div>
        <div className="h-6 w-10 rounded bg-emerald-900/30" />
      </div>
      <div className="h-2.5 rounded-full bg-emerald-900/20 mb-3" />
      <div className="flex justify-between">
        <div className="h-4 w-20 rounded bg-emerald-900/20" />
        <div className="h-4 w-20 rounded bg-emerald-900/20" />
      </div>
    </div>
  );
}
