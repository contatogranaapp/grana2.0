'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  createAppointment,
  updateAppointment,
  type AppointmentRow,
} from '@/actions/appointments';

const REMINDER_OPTIONS = [
  { value: 10, label: '10 minutos antes' },
  { value: 30, label: '30 minutos antes' },
  { value: 60, label: '1 hora antes' },
  { value: 1440, label: '1 dia antes' },
];

const schema = z.object({
  title: z.string().min(1, 'Título obrigatório'),
  description: z.string().optional(),
  date: z.string().min(1, 'Data obrigatória'),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  all_day: z.boolean(),
  reminder_minutes: z.number(),
  sync_google: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface AppointmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAppointment?: AppointmentRow | null;
  defaultDate?: string;
  onSuccess: () => void;
}

function extractDate(iso: string) {
  return iso.split('T')[0];
}

function extractTime(iso: string) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function AppointmentForm({
  open,
  onOpenChange,
  editingAppointment,
  defaultDate,
  onSuccess,
}: AppointmentFormProps) {
  const [error, setError] = useState<string | null>(null);
  const isEditing = !!editingAppointment;

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: editingAppointment?.title ?? '',
      description: editingAppointment?.description ?? '',
      date: editingAppointment ? extractDate(editingAppointment.start_at) : (defaultDate ?? new Date().toISOString().split('T')[0]),
      startTime: editingAppointment ? extractTime(editingAppointment.start_at) : '09:00',
      endTime: editingAppointment?.end_at ? extractTime(editingAppointment.end_at) : '10:00',
      all_day: editingAppointment?.all_day ?? false,
      reminder_minutes: editingAppointment?.reminder_minutes ?? 30,
      sync_google: !!editingAppointment?.google_event_id,
    },
  });

  const isAllDay = watch('all_day');

  async function onSubmit(data: FormValues) {
    setError(null);

    const startAt = data.all_day
      ? `${data.date}T00:00:00`
      : `${data.date}T${data.startTime || '09:00'}:00`;

    const endAt = data.all_day
      ? `${data.date}T23:59:59`
      : data.endTime
        ? `${data.date}T${data.endTime}:00`
        : undefined;

    if (isEditing) {
      const result = await updateAppointment(editingAppointment.id, {
        title: data.title,
        description: data.description,
        start_at: startAt,
        end_at: endAt,
        all_day: data.all_day,
        reminder_minutes: data.reminder_minutes,
      });
      if (result.error) { setError(result.error); return; }
    } else {
      const result = await createAppointment({
        title: data.title,
        description: data.description,
        start_at: startAt,
        end_at: endAt,
        all_day: data.all_day,
        reminder_minutes: data.reminder_minutes,
        sync_google: data.sync_google,
      });
      if (result.error) { setError(result.error); return; }
    }

    reset();
    onOpenChange(false);
    onSuccess();
  }

  function handleClose() {
    reset();
    setError(null);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d] p-6 shadow-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="font-syne text-xl font-bold text-white">
              {isEditing ? 'Editar compromisso' : 'Novo compromisso'}
            </Dialog.Title>
            <Dialog.Close className="rounded-md p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-white">
              <X size={18} />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Título</label>
              <input
                type="text"
                placeholder="Ex: Reunião com contador"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition focus:border-emerald-500"
                {...register('title')}
              />
              {errors.title && <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Descrição (opcional)</label>
              <textarea
                rows={2}
                placeholder="Detalhes do compromisso"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition focus:border-emerald-500 resize-none"
                {...register('description')}
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Data</label>
              <input
                type="date"
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                {...register('date')}
              />
              {errors.date && <p className="mt-1 text-sm text-red-400">{errors.date.message}</p>}
            </div>

            {/* All day toggle */}
            <Controller
              control={control}
              name="all_day"
              render={({ field }) => (
                <label className="flex items-center gap-3 cursor-pointer">
                  <button
                    type="button"
                    onClick={() => field.onChange(!field.value)}
                    className={cn(
                      'relative h-6 w-11 rounded-full transition-colors',
                      field.value ? 'bg-emerald-600' : 'bg-gray-700',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                        field.value ? 'translate-x-[22px]' : 'translate-x-0.5',
                      )}
                    />
                  </button>
                  <span className="text-sm text-gray-300">Dia inteiro</span>
                </label>
              )}
            />

            {/* Time inputs */}
            {!isAllDay && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Início</label>
                  <input
                    type="time"
                    className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                    {...register('startTime')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Fim</label>
                  <input
                    type="time"
                    className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                    {...register('endTime')}
                  />
                </div>
              </div>
            )}

            {/* Reminder */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Lembrete</label>
              <select
                className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 [color-scheme:dark]"
                {...register('reminder_minutes', { valueAsNumber: true })}
              >
                {REMINDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Google sync toggle */}
            {!isEditing && (
              <Controller
                control={control}
                name="sync_google"
                render={({ field }) => (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <button
                      type="button"
                      onClick={() => field.onChange(!field.value)}
                      className={cn(
                        'relative h-6 w-11 rounded-full transition-colors',
                        field.value ? 'bg-emerald-600' : 'bg-gray-700',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
                          field.value ? 'translate-x-[22px]' : 'translate-x-0.5',
                        )}
                      />
                    </button>
                    <span className="text-sm text-gray-300">Sincronizar com Google Calendar</span>
                  </label>
                )}
              />
            )}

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
              {isEditing ? 'Salvar alterações' : 'Criar compromisso'}
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
