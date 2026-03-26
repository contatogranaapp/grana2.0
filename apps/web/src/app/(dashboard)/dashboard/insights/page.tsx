import { Suspense } from 'react';
import { getInsights, getBalanceProjection, getFinancialScore } from '@/actions/insights';
import { InsightsView } from '@/components/dashboard/insights/insights-view';
import { FinancialScoreSkeleton } from '@/components/dashboard/insights/financial-score';
import { ProjectionChartSkeleton } from '@/components/dashboard/insights/projection-chart';
import { InsightCardSkeleton } from '@/components/dashboard/insights/insight-card';

export const metadata = {
  title: 'Insights | Grana.AI',
};

async function InsightsContent() {
  const [insights, projection, score] = await Promise.all([
    getInsights(),
    getBalanceProjection(),
    getFinancialScore(),
  ]);

  return (
    <InsightsView
      initialInsights={insights}
      projection={projection}
      score={score}
    />
  );
}

function InsightsSkeleton() {
  return (
    <>
      <div className="mb-6">
        <div className="h-7 w-28 rounded bg-emerald-900/30 animate-pulse" />
        <div className="mt-2 h-4 w-56 rounded bg-emerald-900/20 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mb-6">
        <FinancialScoreSkeleton />
        <ProjectionChartSkeleton />
      </div>
      <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
        <div className="h-5 w-20 rounded bg-emerald-900/30 animate-pulse mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <InsightCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </>
  );
}

export default function InsightsPage() {
  return (
    <Suspense fallback={<InsightsSkeleton />}>
      <InsightsContent />
    </Suspense>
  );
}
