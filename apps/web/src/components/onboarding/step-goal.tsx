'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createOnboardingGoal } from '@/actions/onboarding';

interface StepGoalProps {
  onNext: () => void;
  onSkip: () => void;
}

const GOAL_TEMPLATES = [
  { name: 'Viagem', icon: '✈️', type: 'SAVINGS' as const, suggestedAmount: 5000 },
  { name: 'Reserva de emergência', icon: '🏦', type: 'SAVINGS' as const, suggestedAmount: 10000 },
  { name: 'Quitar dívida', icon: '💳', type: 'SPENDING_LIMIT' as const, suggestedAmount: 3000 },
  { name: 'Comprar algo', icon: '🎁', type: 'SAVINGS' as const, suggestedAmount: 2000 },
];

function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

export function StepGoal({ onNext, onSkip }: StepGoalProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = useCallback(async () => {
    if (selected === null) return;
    const template = GOAL_TEMPLATES[selected];
    const value = parseCurrency(amount) || template.suggestedAmount;

    setSaving(true);
    await createOnboardingGoal({
      name: template.name,
      icon: template.icon,
      type: template.type,
      target_amount: value,
    });
    setSaving(false);
    onNext();
  }, [selected, amount, onNext]);

  return (
    <div className="py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="font-syne text-2xl font-bold text-white mb-2">
          Defina sua primeira meta
        </h2>
        <p className="text-gray-400 max-w-md mx-auto">
          Escolha um objetivo financeiro. Você pode criar mais metas depois.
        </p>
      </motion.div>

      <div className="max-w-md mx-auto">
        {/* Template selection */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {GOAL_TEMPLATES.map((template, i) => (
            <motion.button
              key={template.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              onClick={() => {
                setSelected(i);
                setAmount(template.suggestedAmount.toLocaleString('pt-BR'));
              }}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition',
                selected === i
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-[rgba(0,232,122,0.12)] bg-[#111810] hover:border-emerald-500/30',
              )}
            >
              <span className="text-2xl">{template.icon}</span>
              <span className="text-sm font-medium text-white">{template.name}</span>
            </motion.button>
          ))}
        </div>

        {/* Amount input */}
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6"
          >
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Quanto você quer alcançar?
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                R$
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] py-3 pl-10 pr-4 text-lg font-bold text-white placeholder-gray-600 outline-none transition focus:border-emerald-500"
              />
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handleCreate}
            disabled={selected === null || saving}
            className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Criar meta
          </button>
          <button
            onClick={onSkip}
            className="text-sm text-gray-500 hover:text-white transition"
          >
            Pular por agora
          </button>
        </div>
      </div>
    </div>
  );
}
