'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { updateCategoryBudgets, type CategoryBudget } from '@/actions/onboarding';

interface StepCategoriesProps {
  categories: CategoryBudget[];
  onNext: () => void;
}

function parseCurrency(value: string): number | null {
  const cleaned = value.replace(/[^\d,]/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

export function StepCategories({ categories, onNext }: StepCategoriesProps) {
  const [budgets, setBudgets] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) => {
      map[c.id] = c.monthly_budget
        ? c.monthly_budget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
        : '';
    });
    return map;
  });
  const [saving, setSaving] = useState(false);

  const handleSave = useCallback(async () => {
    setSaving(true);
    const updates = categories.map((c) => ({
      id: c.id,
      monthly_budget: parseCurrency(budgets[c.id] ?? ''),
    }));
    await updateCategoryBudgets(updates);
    setSaving(false);
    onNext();
  }, [budgets, categories, onNext]);

  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');

  return (
    <div className="py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h2 className="font-syne text-2xl font-bold text-white mb-2">
          Ajuste seus orçamentos
        </h2>
        <p className="text-gray-400 max-w-md mx-auto">
          Defina quanto deseja gastar por mês em cada categoria. Você receberá alertas ao se aproximar do limite.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-md mx-auto space-y-3"
      >
        {expenseCategories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * i }}
            className="flex items-center gap-3 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-3"
          >
            <span className="text-xl">{cat.icon ?? '📁'}</span>
            <span className="flex-1 text-sm font-medium text-white">{cat.name}</span>
            <div className="relative w-28">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-500">
                R$
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={budgets[cat.id] ?? ''}
                onChange={(e) =>
                  setBudgets((prev) => ({ ...prev, [cat.id]: e.target.value }))
                }
                placeholder="0,00"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d] py-2 pl-8 pr-2 text-right text-sm text-white placeholder-gray-600 outline-none focus:border-emerald-500"
              />
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="flex justify-center mt-8">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 flex items-center gap-2"
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          Continuar
        </motion.button>
      </div>
    </div>
  );
}
