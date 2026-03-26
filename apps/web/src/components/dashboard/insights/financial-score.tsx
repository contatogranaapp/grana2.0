'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { FinancialScore } from '@/actions/insights';

function scoreColor(score: number) {
  if (score >= 80) return { ring: 'text-emerald-400', bg: 'bg-emerald-400', label: 'Excelente' };
  if (score >= 60) return { ring: 'text-blue-400', bg: 'bg-blue-400', label: 'Bom' };
  if (score >= 40) return { ring: 'text-yellow-400', bg: 'bg-yellow-400', label: 'Regular' };
  return { ring: 'text-red-400', bg: 'bg-red-400', label: 'Atenção' };
}

function ScoreBar({ label, score, max }: { label: string; score: number; max: number }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-400">{label}</span>
        <span className="text-xs text-gray-500">{score}/{max}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5">
        <motion.div
          className="h-full rounded-full bg-emerald-400"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, delay: 0.3 }}
        />
      </div>
    </div>
  );
}

export function FinancialScoreCard({ score }: { score: FinancialScore }) {
  const config = scoreColor(score.total);

  // SVG circle calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score.total / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <h3 className="font-syne text-lg font-bold text-white mb-4">Score financeiro</h3>

      <div className="flex items-center gap-6">
        {/* Circular gauge */}
        <div className="relative shrink-0">
          <svg width="128" height="128" className="-rotate-90">
            <circle
              cx="64" cy="64" r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="8"
            />
            <motion.circle
              cx="64" cy="64" r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className={config.ring}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn('font-syne text-3xl font-bold', config.ring)}>
              {score.total}
            </span>
            <span className="text-xs text-gray-500">{config.label}</span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="flex-1 space-y-3">
          <ScoreBar label="Metas no alvo" score={score.goalsScore} max={40} />
          <ScoreBar label="Tendência estável" score={score.trendScore} max={30} />
          <ScoreBar label="Reserva financeira" score={score.reserveScore} max={30} />
        </div>
      </div>
    </motion.div>
  );
}

export function FinancialScoreSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="h-5 w-36 rounded bg-emerald-900/30 mb-4" />
      <div className="flex items-center gap-6">
        <div className="h-32 w-32 rounded-full bg-emerald-900/20" />
        <div className="flex-1 space-y-3">
          <div className="h-6 rounded bg-emerald-900/20" />
          <div className="h-6 rounded bg-emerald-900/20" />
          <div className="h-6 rounded bg-emerald-900/20" />
        </div>
      </div>
    </div>
  );
}
