'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createGoal, updateGoal, type GoalRow } from '@/actions/goals';

const EMOJI_OPTIONS = ['🎯', '💰', '🏠', '🚗', '✈️', '📱', '🎓', '💳', '🏦', '👶', '💍', '🏖️', '💊', '🎮', '📚'];

const schema = z.object({
  name: z.string().min(2, 'Mínimo de 2 caracteres'),
  icon: z.string().optional(),
  type: z.enum(['SAVINGS', 'SPENDING_LIMIT']),
  target_amount: z.number().positive('Valor deve ser positivo'),
  deadline: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface GoalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingGoal?: GoalRow | null;
  onSuccess: () => void;
}

function parseCurrencyInput(value: string): number {
  const cleaned = value.replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

function formatCurrencyInput(value: number): string {
  if (value === 0) return '';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function GoalForm({ open, onOpenChange, editingGoal, onSuccess }: GoalFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [rawAmount, setRawAmount] = useState(
    editingGoal ? formatCurrencyInput(editingGoal.target_amount) : '',
  );
  const isEditing = !!editingGoal;

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: editingGoal?.name ?? '',
      icon: editingGoal?.icon ?? '🎯',
      type: (editingGoal?.type as 'SAVINGS' | 'SPENDING_LIMIT') ?? 'SAVINGS',
      target_amount: editingGoal?.target_amount ?? 0,
      deadline: editingGoal?.deadline ?? '',
    },
  });

  const selectedIcon = watch('icon');

  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setRawAmount(raw);
      setValue('target_amount', parseCurrencyInput(raw), { shouldValidate: true });
    },
    [setValue],
  );

  async function onSubmit(data: FormValues) {
    setError(null);

    if (isEditing) {
      const result = await updateGoal(editingGoal.id, data);
      if (result.error) { setError(result.error); return; }
    } else {
      const result = await createGoal(data);
      if (result.error) { setError(result.error); return; }
    }

    reset();
    setRawAmount('');
    onOpenChange(false);
    onSuccess();
  }

  function handleClose() {
    reset();
    setRawAmount('');
    setError(null);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d] p-6 shadow-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="font-syne text-xl font-bold text-white">
              {isEditing ? 'Editar meta' : 'Nova meta'}
            </Dialog.Title>
            <Dialog.Close className="rounded-md p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-white">
              <X size={18} />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Emoji picker */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Ícone</label>
              <Controller
                control={control}
                name="icon"
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => field.onChange(emoji)}
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-lg text-lg transition border',
                          field.value === emoji
                            ? 'border-emerald-500 bg-emerald-500/15'
                            : 'border-[rgba(0,232,122,0.12)] hover:bg-white/5',
                        )}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Nome da meta</label>
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedIcon}</span>
                <input
                  type="text"
                  placeholder="Ex: Viagem para Europa"
                  className="flex-1 rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition focus:border-emerald-500"
                  {...register('name')}
                />
              </div>
              {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
            </div>

            {/* Type toggle */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Tipo</label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <div className="flex rounded-lg border border-[rgba(0,232,122,0.12)] overflow-hidden">
                    {([
                      { value: 'SAVINGS' as const, label: 'Economia' },
                      { value: 'SPENDING_LIMIT' as const, label: 'Limite de gasto' },
                    ]).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => field.onChange(opt.value)}
                        className={cn(
                          'flex-1 py-2.5 text-sm font-medium transition',
                          field.value === opt.value
                            ? opt.value === 'SAVINGS'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-orange-500/20 text-orange-400'
                            : 'text-gray-500 hover:bg-white/5',
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>

            {/* Target amount */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Valor da meta</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">R$</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0,00"
                  value={rawAmount}
                  onChange={handleAmountChange}
                  className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] py-3 pl-10 pr-4 text-lg font-bold text-white placeholder-gray-600 outline-none transition focus:border-emerald-500"
                />
              </div>
              {errors.target_amount && <p className="mt-1 text-sm text-red-400">{errors.target_amount.message}</p>}
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Prazo (opcional)</label>
              <input
                type="date"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                {...register('deadline')}
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 size={18} className="animate-spin" />}
              {isEditing ? 'Salvar alterações' : 'Criar meta'}
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
