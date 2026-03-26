'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { TransactionSummary } from '@/actions/transactions';

export function TransactionSummaryBar({ summary }: { summary: TransactionSummary }) {
  const items = [
    { label: 'Receitas', value: summary.totalIncome, icon: TrendingUp, color: 'text-emerald-400' },
    { label: 'Despesas', value: summary.totalExpense, icon: TrendingDown, color: 'text-red-400' },
    { label: 'Saldo', value: summary.balance, icon: Wallet, color: summary.balance >= 0 ? 'text-emerald-400' : 'text-red-400' },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.1 }}
          className="flex items-center gap-3 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-3"
        >
          <div className="rounded-lg bg-[rgba(0,232,122,0.12)] p-2">
            <item.icon size={18} className={item.color} />
          </div>
          <div>
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className={`font-syne text-lg font-bold ${item.color}`}>
              {formatCurrency(item.value)}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function TransactionSummaryBarSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-3 animate-pulse">
          <div className="h-9 w-9 rounded-lg bg-emerald-900/30" />
          <div>
            <div className="h-3 w-14 rounded bg-emerald-900/30 mb-1.5" />
            <div className="h-5 w-24 rounded bg-emerald-900/30" />
          </div>
        </div>
      ))}
    </div>
  );
}
