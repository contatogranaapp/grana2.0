'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn, formatCurrency } from '@/lib/utils';

interface Goal {
  id: string;
  name: string;
  icon: string | null;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
}

function barColor(pct: number) {
  if (pct >= 100) return 'bg-red-500';
  if (pct >= 70) return 'bg-yellow-500';
  return 'bg-emerald-400';
}

function textColor(pct: number) {
  if (pct >= 100) return 'text-red-400';
  if (pct >= 70) return 'text-yellow-400';
  return 'text-emerald-400';
}

export function GoalWidget({ goals }: { goals: Goal[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.7 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-syne text-lg font-bold text-white">Metas ativas</h3>
        <Link href="/dashboard/goals" className="text-xs text-emerald-400 hover:text-emerald-300 transition">
          Ver todas
        </Link>
      </div>
      {goals.length === 0 ? (
        <p className="text-sm text-gray-500">Nenhuma meta ativa</p>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => {
            const pct =
              goal.target_amount > 0
                ? Math.min((goal.current_amount / goal.target_amount) * 100, 120)
                : 0;
            const displayPct = Math.min(pct, 100);
            return (
              <Link key={goal.id} href={`/dashboard/goals/${goal.id}`} className="block group">
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-2 text-sm text-gray-300 group-hover:text-white transition">
                    <span>{goal.icon ?? '🎯'}</span>
                    {goal.name}
                  </span>
                  <span className={cn('text-xs font-medium', textColor(pct))}>
                    {pct.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/5">
                  <motion.div
                    className={cn('h-full rounded-full', barColor(pct))}
                    initial={{ width: 0 }}
                    animate={{ width: `${displayPct}%` }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-gray-500">
                    {formatCurrency(goal.current_amount)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatCurrency(goal.target_amount)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export function GoalWidgetSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="h-5 w-28 rounded bg-emerald-900/30 mb-4" />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <div className="flex justify-between mb-1">
              <div className="h-4 w-24 rounded bg-emerald-900/30" />
              <div className="h-4 w-8 rounded bg-emerald-900/30" />
            </div>
            <div className="h-2 w-full rounded-full bg-emerald-900/20" />
          </div>
        ))}
      </div>
    </div>
  );
}
