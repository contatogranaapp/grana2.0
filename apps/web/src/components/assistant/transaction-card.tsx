'use client';

import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';

interface TransactionCardProps {
  data: {
    type: string;
    amount: number;
    description?: string;
    categoryName?: string;
  };
}

export function TransactionCard({ data }: TransactionCardProps) {
  const isExpense = data.type === 'EXPENSE';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'rounded-xl border p-3 text-sm',
        isExpense
          ? 'border-red-500/20 bg-red-500/5'
          : 'border-emerald-500/20 bg-emerald-500/5',
      )}
    >
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            isExpense ? 'bg-red-500/20' : 'bg-emerald-500/20',
          )}
        >
          {isExpense ? (
            <ArrowDownLeft size={16} className="text-red-400" />
          ) : (
            <ArrowUpRight size={16} className="text-emerald-400" />
          )}
        </div>
        <div className="flex-1">
          <p className="font-medium text-white">
            {isExpense ? 'Despesa' : 'Receita'} registrada
          </p>
          <p className="text-xs text-gray-500">
            {data.categoryName ?? 'Sem categoria'}
            {data.description ? ` — ${data.description}` : ''}
          </p>
        </div>
        <span
          className={cn(
            'font-syne font-bold',
            isExpense ? 'text-red-400' : 'text-emerald-400',
          )}
        >
          {isExpense ? '-' : '+'} {formatCurrency(data.amount)}
        </span>
      </div>
    </motion.div>
  );
}
