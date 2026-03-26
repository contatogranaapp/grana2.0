'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Target, BarChart3, LineChart, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { InsightRow } from '@/actions/insights';

const TYPE_CONFIG: Record<string, { icon: typeof TrendingUp; color: string }> = {
  TREND_ALERT: { icon: TrendingUp, color: 'text-orange-400' },
  GOAL_PROGRESS: { icon: Target, color: 'text-blue-400' },
  SPENDING_PATTERN: { icon: BarChart3, color: 'text-purple-400' },
  PROJECTION: { icon: LineChart, color: 'text-emerald-400' },
};

const SEVERITY_STYLE: Record<string, { bg: string; border: string; badge: string }> = {
  DANGER: { bg: 'bg-red-500/5', border: 'border-red-500/20', badge: 'bg-red-500/20 text-red-400' },
  WARNING: { bg: 'bg-yellow-500/5', border: 'border-yellow-500/20', badge: 'bg-yellow-500/20 text-yellow-400' },
  INFO: { bg: 'bg-blue-500/5', border: 'border-blue-500/20', badge: 'bg-blue-500/20 text-blue-400' },
};

interface InsightCardProps {
  insight: InsightRow;
  index: number;
  onDismiss: (id: string) => void;
}

export function InsightCard({ insight, index, onDismiss }: InsightCardProps) {
  const typeConf = TYPE_CONFIG[insight.type] ?? TYPE_CONFIG.PROJECTION;
  const sevConf = SEVERITY_STYLE[insight.severity] ?? SEVERITY_STYLE.INFO;
  const Icon = typeConf.icon;
  const isRead = !!insight.read_at;

  const dateStr = new Date(insight.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: isRead ? 0.5 : 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={cn(
        'flex items-start gap-4 rounded-xl border p-4 transition',
        sevConf.bg,
        sevConf.border,
        isRead && 'opacity-50',
      )}
    >
      <div className={cn('mt-0.5 rounded-lg bg-white/5 p-2', typeConf.color)}>
        <Icon size={18} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', sevConf.badge)}>
            {insight.severity}
          </span>
          <span className="text-xs text-gray-600">{dateStr}</span>
        </div>
        <p className="text-sm font-semibold text-white">{insight.title}</p>
        {insight.body && (
          <p className="mt-1 text-sm text-gray-400">{insight.body}</p>
        )}
      </div>

      {!isRead ? (
        <button
          onClick={() => onDismiss(insight.id)}
          className="shrink-0 rounded-md p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-white"
          title="Dispensar"
        >
          <X size={16} />
        </button>
      ) : (
        <div className="shrink-0 rounded-md p-1.5 text-gray-600">
          <Check size={16} />
        </div>
      )}
    </motion.div>
  );
}

export function InsightCardSkeleton() {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4 animate-pulse">
      <div className="h-9 w-9 rounded-lg bg-emerald-900/30" />
      <div className="flex-1">
        <div className="h-3 w-20 rounded bg-emerald-900/30 mb-2" />
        <div className="h-4 w-48 rounded bg-emerald-900/30 mb-1.5" />
        <div className="h-3 w-64 rounded bg-emerald-900/20" />
      </div>
    </div>
  );
}
