'use client';

import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import type { ProjectionPoint } from '@/actions/insights';

export function ProjectionChart({ data }: { data: ProjectionPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
        <h3 className="font-syne text-lg font-bold text-white mb-2">Projeção de saldo</h3>
        <p className="text-sm text-gray-500">Dados insuficientes para projeção</p>
      </div>
    );
  }

  // Find where projection starts (labels with *)
  const projectionStartIdx = data.findIndex((d) => d.label.includes('*'));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <h3 className="font-syne text-lg font-bold text-white mb-1">Projeção de saldo</h3>
      <p className="text-xs text-gray-500 mb-4">Histórico + 3 meses projetados (*)</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00e87a" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00e87a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111810',
                border: '1px solid rgba(0,232,122,0.12)',
                borderRadius: 8,
                color: '#fff',
                fontSize: 13,
              }}
              formatter={(value) => formatCurrency(Number(value))}
            />
            {projectionStartIdx > 0 && (
              <ReferenceLine
                x={data[projectionStartIdx - 1]?.label}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4 4"
                label={{ value: 'Projeção →', fill: '#6b7280', fontSize: 10, position: 'top' }}
              />
            )}
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#00e87a"
              strokeWidth={2}
              fill="url(#balanceGrad)"
              dot={{ fill: '#00e87a', r: 3 }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function ProjectionChartSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="h-5 w-40 rounded bg-emerald-900/30 mb-1" />
      <div className="h-3 w-52 rounded bg-emerald-900/20 mb-4" />
      <div className="h-64 rounded bg-emerald-900/10" />
    </div>
  );
}
