'use client';

import { useState, useCallback, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { getGoals, deleteGoal, type GoalRow } from '@/actions/goals';
import { GoalCard } from './goal-card';
import { GoalForm } from './goal-form';

interface GoalsViewProps {
  initialGoals: GoalRow[];
}

export function GoalsView({ initialGoals }: GoalsViewProps) {
  const [goals, setGoals] = useState(initialGoals);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GoalRow | null>(null);
  const [, startTransition] = useTransition();

  const refresh = useCallback(() => {
    startTransition(async () => {
      const data = await getGoals();
      setGoals(data);
    });
  }, []);

  const handleFormClose = useCallback((open: boolean) => {
    if (!open) setEditing(null);
    setFormOpen(open);
  }, []);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-white">Metas</h1>
          <p className="mt-1 font-dm text-sm text-gray-400">
            Acompanhe seus objetivos financeiros
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setEditing(null); setFormOpen(true); }}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          <Plus size={18} />
          Nova meta
        </motion.button>
      </div>

      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgba(0,232,122,0.12)] text-3xl mb-4">
            🎯
          </div>
          <p className="text-gray-400 font-medium">Nenhuma meta ativa</p>
          <p className="mt-1 text-sm text-gray-600">Crie sua primeira meta para começar a acompanhar</p>
          <button
            onClick={() => setFormOpen(true)}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition"
          >
            Criar meta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal, i) => (
            <GoalCard key={goal.id} goal={goal} index={i} />
          ))}
        </div>
      )}

      <GoalForm
        open={formOpen}
        onOpenChange={handleFormClose}
        editingGoal={editing}
        onSuccess={refresh}
      />
    </>
  );
}
