'use client';

import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

interface MonthData {
  year: number;
  month: number;
  income: number;
  expense: number;
}

export function SpendingChart({ data }: { data: MonthData[] }) {
  const chartData = data.map((d) => ({
    name: MONTHS[d.month - 1],
    Receita: d.income,
    Despesa: d.expense,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <h3 className="font-syne text-lg font-bold text-white mb-4">Últimos 6 meses</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
              }
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111810',
                border: '1px solid rgba(0,232,122,0.12)',
                borderRadius: 8,
                color: '#fff',
                fontSize: 13,
              }}
              formatter={(value) =>
                new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(Number(value))
              }
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#9ca3af' }}
            />
            <Bar dataKey="Receita" fill="#00e87a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Despesa" fill="#ff4f4f" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function SpendingChartSkeleton() {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5 animate-pulse">
      <div className="h-5 w-36 rounded bg-emerald-900/30 mb-4" />
      <div className="h-64 rounded bg-emerald-900/20" />
    </div>
  );
}
