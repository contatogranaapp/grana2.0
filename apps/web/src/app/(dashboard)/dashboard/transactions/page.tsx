import { Suspense } from 'react';
import { getTransactions, getTransactionSummary, getCategories } from '@/actions/transactions';
import { TransactionsView } from '@/components/dashboard/transactions/transactions-view';
import { TransactionSummaryBarSkeleton } from '@/components/dashboard/transactions/transaction-summary-bar';
import { TransactionListSkeleton } from '@/components/dashboard/transactions/transaction-list';

export const metadata = {
  title: 'Transações | Grana.AI',
};

async function TransactionsContent() {
  const [txRes, summary, categories] = await Promise.all([
    getTransactions(),
    getTransactionSummary(),
    getCategories(),
  ]);

  return (
    <TransactionsView
      initialData={txRes.data}
      initialNextCursor={txRes.nextCursor}
      initialTotal={txRes.total}
      summary={summary}
      categories={categories}
    />
  );
}

function TransactionsSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-7 w-36 rounded bg-emerald-900/30 animate-pulse" />
          <div className="mt-2 h-4 w-56 rounded bg-emerald-900/20 animate-pulse" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-emerald-900/30 animate-pulse" />
      </div>
      <div className="space-y-6">
        <TransactionSummaryBarSkeleton />
        <div className="h-12 w-full rounded-lg bg-emerald-900/20 animate-pulse" />
        <TransactionListSkeleton />
      </div>
    </>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<TransactionsSkeleton />}>
      <TransactionsContent />
    </Suspense>
  );
}
