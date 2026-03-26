'use client';

import { useCallback, useEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Pencil, Loader2 } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import {
  getTransactions,
  deleteTransaction,
  type TransactionRow,
  type TransactionFilters,
} from '@/actions/transactions';

const SOURCE_BADGE: Record<string, { label: string; color: string }> = {
  WHATSAPP: { label: 'WZ', color: 'bg-green-500/20 text-green-400' },
  WEB: { label: 'Web', color: 'bg-blue-500/20 text-blue-400' },
  IMPORT: { label: 'Imp', color: 'bg-purple-500/20 text-purple-400' },
};

interface TransactionListProps {
  initialData: TransactionRow[];
  initialNextCursor: number | null;
  total: number;
  filters: TransactionFilters;
  onEdit: (tx: TransactionRow) => void;
}

type OptimisticAction =
  | { type: 'delete'; id: string };

export function TransactionList({
  initialData,
  initialNextCursor,
  total,
  filters,
  onEdit,
}: TransactionListProps) {
  const [items, setItems] = useState(initialData);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoadingMore, startLoadMore] = useTransition();
  const observerRef = useRef<HTMLDivElement>(null);

  // Reset when filters/initial data change
  useEffect(() => {
    setItems(initialData);
    setNextCursor(initialNextCursor);
  }, [initialData, initialNextCursor]);

  // Optimistic deletes
  const [optimisticItems, addOptimistic] = useOptimistic(
    items,
    (state: TransactionRow[], action: OptimisticAction) => {
      if (action.type === 'delete') {
        return state.filter((t) => t.id !== action.id);
      }
      return state;
    },
  );

  const handleDelete = useCallback(
    async (id: string) => {
      addOptimistic({ type: 'delete', id });
      const result = await deleteTransaction(id);
      if (result.error) {
        // Revert: re-fetch
        const res = await getTransactions(filters, 0, items.length);
        setItems(res.data);
      } else {
        setItems((prev) => prev.filter((t) => t.id !== id));
      }
    },
    [addOptimistic, filters, items.length],
  );

  // Infinite scroll
  const loadMore = useCallback(() => {
    if (nextCursor === null || isLoadingMore) return;
    startLoadMore(async () => {
      const res = await getTransactions(filters, nextCursor);
      setItems((prev) => [...prev, ...res.data]);
      setNextCursor(res.nextCursor);
    });
  }, [nextCursor, isLoadingMore, filters]);

  useEffect(() => {
    const el = observerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  if (optimisticItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-gray-500">Nenhuma transação encontrada</p>
        <p className="mt-1 text-sm text-gray-600">
          Adicione uma transação para começar
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-xs text-gray-500">
        {total} transação{total !== 1 ? 'ões' : ''}
      </p>
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {optimisticItems.map((tx) => {
            const badge = SOURCE_BADGE[tx.source] ?? SOURCE_BADGE.WEB;
            const isExpense = tx.type === 'EXPENSE';
            const dateStr = new Date(tx.date + 'T12:00:00').toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
            });

            return (
              <motion.div
                key={tx.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -60, height: 0 }}
                transition={{ duration: 0.25 }}
                className="group flex items-center gap-3 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-3 transition hover:bg-white/[0.02]"
              >
                {/* Category icon */}
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base"
                  style={{
                    backgroundColor: tx.categories?.color
                      ? `${tx.categories.color}20`
                      : 'rgba(0,232,122,0.12)',
                  }}
                >
                  {tx.categories?.icon ?? (isExpense ? '💸' : '💰')}
                </div>

                {/* Description + category */}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {tx.description || tx.categories?.name || (isExpense ? 'Despesa' : 'Receita')}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{dateStr}</span>
                    {tx.categories && (
                      <span className="text-xs text-gray-600">{tx.categories.name}</span>
                    )}
                    <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-medium', badge.color)}>
                      {badge.label}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <p className={cn(
                  'font-syne text-sm font-bold whitespace-nowrap',
                  isExpense ? 'text-red-400' : 'text-emerald-400',
                )}>
                  {isExpense ? '- ' : '+ '}
                  {formatCurrency(Number(tx.amount))}
                </p>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => onEdit(tx)}
                    className="rounded-md p-1.5 text-gray-500 hover:bg-white/5 hover:text-white transition"
                    title="Editar"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(tx.id)}
                    className="rounded-md p-1.5 text-gray-500 hover:bg-red-500/10 hover:text-red-400 transition"
                    title="Excluir"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Intersection observer trigger */}
      <div ref={observerRef} className="h-4" />
      {isLoadingMore && (
        <div className="flex items-center justify-center py-4">
          <Loader2 size={20} className="animate-spin text-emerald-400" />
        </div>
      )}
    </div>
  );
}

export function TransactionListSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-3 animate-pulse">
          <div className="h-10 w-10 shrink-0 rounded-lg bg-emerald-900/30" />
          <div className="flex-1">
            <div className="h-4 w-32 rounded bg-emerald-900/30 mb-1.5" />
            <div className="h-3 w-20 rounded bg-emerald-900/20" />
          </div>
          <div className="h-4 w-20 rounded bg-emerald-900/30" />
        </div>
      ))}
    </div>
  );
}
