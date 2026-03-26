import { Suspense } from 'react';
import { getGoals } from '@/actions/goals';
import { GoalsView } from '@/components/dashboard/goals/goals-view';
import { GoalCardSkeleton } from '@/components/dashboard/goals/goal-card';

export const metadata = {
  title: 'Metas | Grana.AI',
};

async function GoalsContent() {
  const goals = await getGoals();
  return <GoalsView initialGoals={goals} />;
}

function GoalsSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-7 w-24 rounded bg-emerald-900/30 animate-pulse" />
          <div className="mt-2 h-4 w-52 rounded bg-emerald-900/20 animate-pulse" />
        </div>
        <div className="h-10 w-32 rounded-lg bg-emerald-900/30 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <GoalCardSkeleton key={i} />
        ))}
      </div>
    </>
  );
}

export default function GoalsPage() {
  return (
    <Suspense fallback={<GoalsSkeleton />}>
      <GoalsContent />
    </Suspense>
  );
}
