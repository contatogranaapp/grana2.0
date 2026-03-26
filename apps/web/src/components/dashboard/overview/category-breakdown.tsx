'use client';

import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';

interface CategoryItem {
  name: string;
  icon: string | null;
  color: string | null;
  total: number;
}

export function CategoryBreakdown({ categories, totalExpense }: { categories: CategoryItem[]; totalExpense: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <h3 className="font-syne text-lg font-bold text-white mb-4">Gastos por categoria</h3>
      {categories.length === 0 ? (
        <p className="text-sm text-gray-500">Nenhuma despesa este mês</p>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => {
            const pct = totalExpense > 0 ? (cat.total / totalExpense) * 100 : 0;
            return (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-2 text-sm text-gray-300">
                    <span>{cat.icon ?? '📁'}</span>
                    {cat.name}
                  </span>
                  <span className="text-sm font-medium text-white">
                    {formatCurrency(cat.total)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/5">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: cat.color ?? '#00e87a' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export function CategoryBreakdownSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="h-5 w-40 rounded bg-emerald-900/30 mb-4" />
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i}>
            <div className="flex justify-between mb-1">
              <div className="h-4 w-24 rounded bg-emerald-900/30" />
              <div className="h-4 w-16 rounded bg-emerald-900/30" />
            </div>
            <div className="h-2 w-full rounded-full bg-emerald-900/20" />
          </div>
        ))}
      </div>
    </div>
  );
}
