'use client';

import {
  type LucideIcon,
  TrendingUp,
  TrendingDown,
  Minus,
  DollarSign,
  Wallet,
  ArrowUpDown,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const iconMap: Record<string, LucideIcon> = {
  DollarSign,
  TrendingDown,
  Wallet,
  ArrowUpDown,
};

interface KpiCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaType?: 'up' | 'down' | 'neutral';
  icon: string;
  index?: number;
}

export function KpiCard({ label, value, delta, deltaType = 'neutral', icon, index = 0 }: KpiCardProps) {
  const Icon = iconMap[icon] ?? DollarSign;
  const DeltaIcon = deltaType === 'up' ? TrendingUp : deltaType === 'down' ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <div className="flex items-center justify-between">
        <p className="font-dm text-sm text-gray-400">{label}</p>
        <div className="rounded-lg bg-[rgba(0,232,122,0.12)] p-2">
          <Icon size={18} className="text-emerald-400" />
        </div>
      </div>
      <p className="mt-3 font-syne text-2xl font-bold text-white">{value}</p>
      {delta && (
        <div className="mt-2 flex items-center gap-1.5">
          <DeltaIcon
            size={14}
            className={cn(
              deltaType === 'up' && 'text-red-400',
              deltaType === 'down' && 'text-emerald-400',
              deltaType === 'neutral' && 'text-gray-500',
            )}
          />
          <span
            className={cn(
              'text-xs font-medium',
              deltaType === 'up' && 'text-red-400',
              deltaType === 'down' && 'text-emerald-400',
              deltaType === 'neutral' && 'text-gray-500',
            )}
          >
            {delta} vs mês anterior
          </span>
        </div>
      )}
    </motion.div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 rounded bg-emerald-900/30" />
        <div className="h-9 w-9 rounded-lg bg-emerald-900/30" />
      </div>
      <div className="mt-3 h-7 w-32 rounded bg-emerald-900/30" />
      <div className="mt-2 h-4 w-24 rounded bg-emerald-900/30" />
    </div>
  );
}
