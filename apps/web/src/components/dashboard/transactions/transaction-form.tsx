'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createTransaction, updateTransaction, type TransactionRow } from '@/actions/transactions';

const schema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive('Valor deve ser positivo'),
  description: z.string().optional(),
  category_id: z.string().optional(),
  date: z.string().min(1, 'Data obrigatória'),
});

type FormValues = z.infer<typeof schema>;

interface CategoryOption {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: string;
}

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryOption[];
  editingTransaction?: TransactionRow | null;
  onSuccess: () => void;
}

function parseCurrencyInput(value: string): number {
  const cleaned = value.replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

function formatCurrencyInput(value: number): string {
  if (value === 0) return '';
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function TransactionForm({
  open,
  onOpenChange,
  categories,
  editingTransaction,
  onSuccess,
}: TransactionFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [rawAmount, setRawAmount] = useState(
    editingTransaction ? formatCurrencyInput(Number(editingTransaction.amount)) : '',
  );

  const isEditing = !!editingTransaction;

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
      type: (editingTransaction?.type as 'INCOME' | 'EXPENSE') ?? 'EXPENSE',
      amount: editingTransaction ? Number(editingTransaction.amount) : 0,
      description: editingTransaction?.description ?? '',
      category_id: editingTransaction?.category_id ?? '',
      date: editingTransaction?.date ?? new Date().toISOString().split('T')[0],
    },
  });

  const currentType = watch('type');

  const filteredCategories = categories.filter(
    (c) => c.type === currentType || c.type === 'BOTH',
  );

  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setRawAmount(raw);
      const parsed = parseCurrencyInput(raw);
      setValue('amount', parsed, { shouldValidate: true });
    },
    [setValue],
  );

  async function onSubmit(data: FormValues) {
    setError(null);

    if (isEditing) {
      const result = await updateTransaction(editingTransaction.id, data);
      if (result.error) {
        setError(result.error);
        return;
      }
    } else {
      const result = await createTransaction(data);
      if (result.error) {
        setError(result.error);
        return;
      }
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
              {isEditing ? 'Editar transação' : 'Nova transação'}
            </Dialog.Title>
            <Dialog.Close className="rounded-md p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-white">
              <X size={18} />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Type toggle */}
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <div className="flex rounded-lg border border-[rgba(0,232,122,0.12)] overflow-hidden">
                  {(['EXPENSE', 'INCOME'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => field.onChange(t)}
                      className={cn(
                        'flex-1 py-2.5 text-sm font-medium transition',
                        field.value === t
                          ? t === 'EXPENSE'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                          : 'text-gray-500 hover:bg-white/5',
                      )}
                    >
                      {t === 'EXPENSE' ? 'Despesa' : 'Receita'}
                    </button>
                  ))}
                </div>
              )}
            />

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Valor</label>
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
              {errors.amount && (
                <p className="mt-1 text-sm text-red-400">{errors.amount.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Descrição</label>
              <input
                type="text"
                placeholder="Ex: Almoço no restaurante"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition focus:border-emerald-500"
                {...register('description')}
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Categoria</label>
              <select
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                {...register('category_id')}
              >
                <option value="">Sem categoria</option>
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon ?? '📁'} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Data</label>
              <input
                type="date"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                {...register('date')}
              />
              {errors.date && (
                <p className="mt-1 text-sm text-red-400">{errors.date.message}</p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'w-full rounded-lg py-3 font-semibold text-white transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed',
                currentType === 'EXPENSE'
                  ? 'bg-red-600 hover:bg-red-500'
                  : 'bg-emerald-600 hover:bg-emerald-500',
              )}
            >
              {isSubmitting && <Loader2 size={18} className="animate-spin" />}
              {isEditing ? 'Salvar alterações' : currentType === 'EXPENSE' ? 'Registrar despesa' : 'Registrar receita'}
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
