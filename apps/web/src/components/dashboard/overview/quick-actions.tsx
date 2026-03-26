'use client';

import Link from 'next/link';
import { Plus, Target, Bot } from 'lucide-react';
import { motion } from 'framer-motion';

const actions = [
  { href: '/dashboard/transactions?new=1', label: 'Registrar gasto', icon: Plus, color: '#00e87a' },
  { href: '/dashboard/goals', label: 'Ver metas', icon: Target, color: '#4f9eff' },
  { href: '/dashboard/assistant', label: 'Falar com IA', icon: Bot, color: '#a855f7' },
];

export function QuickActions() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
      className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5"
    >
      <h3 className="font-syne text-lg font-bold text-white mb-4">Ações rápidas</h3>
      <div className="grid grid-cols-1 gap-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex items-center gap-3 rounded-lg border border-[rgba(0,232,122,0.12)] px-4 py-3 transition hover:bg-white/5"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${action.color}20` }}
            >
              <action.icon size={18} style={{ color: action.color }} />
            </div>
            <span className="text-sm font-medium text-white">{action.label}</span>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
