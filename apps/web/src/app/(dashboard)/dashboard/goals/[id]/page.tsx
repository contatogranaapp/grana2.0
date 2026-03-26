import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import {
  getGoalById,
  getGoalProjection,
  getGoalHistory,
  getGoalTransactions,
} from '@/actions/goals';
import { GoalDetail } from '@/components/dashboard/goals/goal-detail';

interface Props {
  params: Promise<{ id: string }>;
}

async function GoalContent({ id }: { id: string }) {
  const [goal, projection, history, transactions] = await Promise.all([
    getGoalById(id),
    getGoalProjection(id),
    getGoalHistory(id),
    getGoalTransactions(id),
  ]);

  if (!goal) notFound();

  return (
    <GoalDetail
      goal={goal}
      projection={projection}
      history={history}
      transactions={transactions}
    />
  );
}

function GoalDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-28 rounded bg-emerald-900/20 mb-4" />
      <div className="flex items-center gap-4 mb-6">
        <div className="h-14 w-14 rounded-xl bg-emerald-900/30" />
        <div>
          <div className="h-7 w-48 rounded bg-emerald-900/30 mb-2" />
          <div className="h-4 w-32 rounded bg-emerald-900/20" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6">
        <div className="lg:col-span-2 h-40 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
        <div className="h-40 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
      </div>
      <div className="h-72 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] mb-6" />
      <div className="h-48 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
    </div>
  );
}

export default async function GoalPage({ params }: Props) {
  const { id } = await params;

  return (
    <Suspense fallback={<GoalDetailSkeleton />}>
      <GoalContent id={id} />
    </Suspense>
  );
}
