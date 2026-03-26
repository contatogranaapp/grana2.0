'use client';

import { useCallback, useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  getTransactions,
  type TransactionRow,
  type TransactionFilters,
  type TransactionSummary,
} from '@/actions/transactions';
import { TransactionSummaryBar } from './transaction-summary-bar';
import { TransactionFiltersBar } from './transaction-filters';
import { TransactionList } from './transaction-list';
import { TransactionForm } from './transaction-form';

interface CategoryOption {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: string;
}

interface TransactionsViewProps {
  initialData: TransactionRow[];
  initialNextCursor: number | null;
  initialTotal: number;
  summary: TransactionSummary;
  categories: CategoryOption[];
}

export function TransactionsView({
  initialData,
  initialNextCursor,
  initialTotal,
  summary,
  categories,
}: TransactionsViewProps) {
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [data, setData] = useState(initialData);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [total, setTotal] = useState(initialTotal);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TransactionRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleFiltersChange = useCallback(
    (newFilters: TransactionFilters) => {
      setFilters(newFilters);
      startTransition(async () => {
        const res = await getTransactions(newFilters, 0);
        setData(res.data);
        setNextCursor(res.nextCursor);
        setTotal(res.total);
      });
    },
    [],
  );

  const handleEdit = useCallback((tx: TransactionRow) => {
    setEditing(tx);
    setFormOpen(true);
  }, []);

  const handleFormClose = useCallback((open: boolean) => {
    if (!open) setEditing(null);
    setFormOpen(open);
  }, []);

  const handleSuccess = useCallback(() => {
    startTransition(async () => {
      const res = await getTransactions(filters, 0);
      setData(res.data);
      setNextCursor(res.nextCursor);
      setTotal(res.total);
    });
  }, [filters]);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-white">Transações</h1>
          <p className="mt-1 font-dm text-sm text-gray-400">
            Gerencie suas receitas e despesas
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setEditing(null); setFormOpen(true); }}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          <Plus size={18} />
          Nova transação
        </motion.button>
      </div>

      <div className="space-y-6">
        <TransactionSummaryBar summary={summary} />

        <TransactionFiltersBar
          categories={categories}
          filters={filters}
          onFiltersChange={handleFiltersChange}
        />

        <div className={isPending ? 'opacity-60 transition-opacity' : ''}>
          <TransactionList
            initialData={data}
            initialNextCursor={nextCursor}
            total={total}
            filters={filters}
            onEdit={handleEdit}
          />
        </div>
      </div>

      <TransactionForm
        open={formOpen}
        onOpenChange={handleFormClose}
        categories={categories}
        editingTransaction={editing}
        onSuccess={handleSuccess}
      />
    </>
  );
}
