'use client';

import { motion } from 'framer-motion';
import { Clock, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AppointmentRow } from '@/actions/appointments';

export function DailyReminders({ appointments }: { appointments: AppointmentRow[] }) {
  const upcoming = appointments
    .filter((a) => new Date(a.start_at) >= new Date())
    .slice(0, 3);

  if (upcoming.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4"
    >
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays size={16} className="text-emerald-400" />
        <h4 className="text-sm font-semibold text-white">Hoje</h4>
      </div>
      <div className="space-y-2">
        {upcoming.map((apt) => {
          const time = apt.all_day
            ? 'Dia inteiro'
            : new Date(apt.start_at).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              });

          return (
            <div
              key={apt.id}
              className="flex items-center gap-2.5 rounded-lg border border-[rgba(0,232,122,0.12)] px-3 py-2"
            >
              <Clock size={14} className="text-emerald-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium text-white">{apt.title}</p>
                <p className="text-[10px] text-gray-500">{time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
