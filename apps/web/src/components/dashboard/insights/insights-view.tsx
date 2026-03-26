'use client';

import { useState, useCallback, useTransition } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  getInsights,
  dismissInsight,
  type InsightRow,
  type ProjectionPoint,
  type FinancialScore,
} from '@/actions/insights';
import { InsightCard } from './insight-card';
import { ProjectionChart } from './projection-chart';
import { FinancialScoreCard } from './financial-score';

interface InsightsViewProps {
  initialInsights: InsightRow[];
  projection: ProjectionPoint[];
  score: FinancialScore;
}

export function InsightsView({ initialInsights, projection, score }: InsightsViewProps) {
  const [insights, setInsights] = useState(initialInsights);
  const [filter, setFilter] = useState<'all' | 'unread'>('unread');
  const [, startTransition] = useTransition();

  const handleDismiss = useCallback((id: string) => {
    // Optimistic update
    setInsights((prev) =>
      prev.map((i) => (i.id === id ? { ...i, read_at: new Date().toISOString() } : i)),
    );
    startTransition(async () => {
      await dismissInsight(id);
      const fresh = await getInsights();
      setInsights(fresh);
    });
  }, []);

  const filtered = filter === 'unread'
    ? insights.filter((i) => !i.read_at)
    : insights;

  const unreadCount = insights.filter((i) => !i.read_at).length;

  return (
    <>
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold text-white">Insights</h1>
        <p className="mt-1 font-dm text-sm text-gray-400">
          Análise inteligente das suas finanças
        </p>
      </div>

      {/* Score + projection */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mb-6">
        <FinancialScoreCard score={score} />
        <ProjectionChart data={projection} />
      </div>

      {/* Insights list */}
      <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h3 className="font-syne text-lg font-bold text-white">Alertas</h3>
            {unreadCount > 0 && (
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                {unreadCount} novo{unreadCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex rounded-lg border border-[rgba(0,232,122,0.12)] overflow-hidden">
            {([
              { key: 'unread' as const, label: 'Não lidos' },
              { key: 'all' as const, label: 'Todos' },
            ]).map((opt) => (
              <button
                key={opt.key}
                onClick={() => setFilter(opt.key)}
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  filter === opt.key
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-gray-400 hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-gray-500">
              {filter === 'unread' ? 'Nenhum insight pendente' : 'Nenhum insight ainda'}
            </p>
            <p className="mt-1 text-xs text-gray-600">
              Insights são gerados automaticamente com base nos seus dados
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {filtered.map((insight, i) => (
                <InsightCard
                  key={insight.id}
                  insight={insight}
                  index={i}
                  onDismiss={handleDismiss}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </>
  );
}
