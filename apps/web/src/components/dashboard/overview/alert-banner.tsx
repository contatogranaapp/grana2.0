'use client';

import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { dismissInsight } from '@/actions/overview';

interface Alert {
  id: string;
  type: string;
  title: string;
  body: string | null;
  severity: string;
  created_at: string;
}

export function AlertBanner({ alerts: initialAlerts }: { alerts: Alert[] }) {
  const [alerts, setAlerts] = useState(initialAlerts);

  async function handleDismiss(id: string) {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    await dismissInsight(id);
  }

  return (
    <AnimatePresence>
      {alerts.map((alert) => (
        <motion.div
          key={alert.id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={cn(
            'rounded-xl border p-4 flex items-start gap-3',
            alert.severity === 'DANGER'
              ? 'border-red-500/30 bg-red-500/10'
              : 'border-yellow-500/30 bg-yellow-500/10',
          )}
        >
          <AlertTriangle
            size={20}
            className={cn(
              'mt-0.5 shrink-0',
              alert.severity === 'DANGER' ? 'text-red-400' : 'text-yellow-400',
            )}
          />
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-sm font-semibold',
                alert.severity === 'DANGER' ? 'text-red-300' : 'text-yellow-300',
              )}
            >
              {alert.title}
            </p>
            {alert.body && (
              <p className="mt-1 text-sm text-gray-400">{alert.body}</p>
            )}
          </div>
          <button
            onClick={() => handleDismiss(alert.id)}
            className="shrink-0 rounded-md p-1 text-gray-500 transition hover:bg-white/5 hover:text-white"
          >
            <X size={16} />
          </button>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
