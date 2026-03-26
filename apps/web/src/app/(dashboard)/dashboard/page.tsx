import { Suspense } from 'react';
import { getOverviewData } from '@/actions/overview';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { KpiCard, KpiCardSkeleton } from '@/components/dashboard/overview/kpi-card';
import { SpendingChart, SpendingChartSkeleton } from '@/components/dashboard/overview/spending-chart';
import { CategoryBreakdown, CategoryBreakdownSkeleton } from '@/components/dashboard/overview/category-breakdown';
import { AlertBanner } from '@/components/dashboard/overview/alert-banner';
import { QuickActions } from '@/components/dashboard/overview/quick-actions';
import { GoalWidget, GoalWidgetSkeleton } from '@/components/dashboard/overview/goal-widget';
import { RealtimeListener } from '@/components/dashboard/overview/realtime-listener';

export const metadata = {
  title: 'Dashboard | Grana.AI',
};

async function OverviewContent() {
  const data = await getOverviewData();

  const deltaType =
    data.trend > 0 ? 'up' as const : data.trend < 0 ? 'down' as const : 'neutral' as const;

  return (
    <>
      {/* Alerts */}
      {data.alerts.length > 0 && (
        <div className="space-y-3 mb-6">
          <AlertBanner alerts={data.alerts} />
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        <KpiCard
          label="Receitas"
          value={formatCurrency(data.totalIncome)}
          icon="DollarSign"
          index={0}
        />
        <KpiCard
          label="Despesas"
          value={formatCurrency(data.totalExpense)}
          delta={data.trend !== 0 ? formatPercent(Math.abs(data.trend)) : undefined}
          deltaType={deltaType}
          icon="TrendingDown"
          index={1}
        />
        <KpiCard
          label="Saldo"
          value={formatCurrency(data.balance)}
          icon="Wallet"
          index={2}
        />
        <KpiCard
          label="Transações"
          value="-"
          icon="ArrowUpDown"
          index={3}
        />
      </div>

      {/* Charts & breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6">
        <div className="lg:col-span-2">
          <SpendingChart data={data.monthlyHistory} />
        </div>
        <CategoryBreakdown
          categories={data.categoryBreakdown}
          totalExpense={data.totalExpense}
        />
      </div>

      {/* Goals & quick actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <GoalWidget goals={data.activeGoals} />
        </div>
        <QuickActions />
      </div>
    </>
  );
}

function OverviewSkeleton() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <KpiCardSkeleton key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-6">
        <div className="lg:col-span-2">
          <SpendingChartSkeleton />
        </div>
        <CategoryBreakdownSkeleton />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <GoalWidgetSkeleton />
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <RealtimeListener />
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold text-white">Visão Geral</h1>
        <p className="mt-1 font-dm text-sm text-gray-400">
          Resumo das suas finanças este mês
        </p>
      </div>
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewContent />
      </Suspense>
    </>
  );
}
