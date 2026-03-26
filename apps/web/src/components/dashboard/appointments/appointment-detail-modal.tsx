'use client';

import { useState, useTransition } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Pencil, Trash2, ExternalLink, Clock, Calendar, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { deleteAppointment, type AppointmentRow } from '@/actions/appointments';

interface AppointmentDetailModalProps {
  appointment: AppointmentRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (apt: AppointmentRow) => void;
  onDeleted: () => void;
}

export function AppointmentDetailModal({
  appointment,
  open,
  onOpenChange,
  onEdit,
  onDeleted,
}: AppointmentDetailModalProps) {
  const [isDeleting, startDelete] = useTransition();

  if (!appointment) return null;

  const startDate = new Date(appointment.start_at);
  const dateStr = startDate.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const timeStr = appointment.all_day
    ? 'Dia inteiro'
    : startDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) +
      (appointment.end_at
        ? ` — ${new Date(appointment.end_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
        : '');

  const reminderLabel =
    appointment.reminder_minutes >= 1440
      ? '1 dia antes'
      : appointment.reminder_minutes >= 60
        ? `${appointment.reminder_minutes / 60}h antes`
        : `${appointment.reminder_minutes}min antes`;

  function handleDelete() {
    startDelete(async () => {
      await deleteAppointment(appointment!.id);
      onOpenChange(false);
      onDeleted();
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d] p-6 shadow-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="flex items-center justify-between mb-4">
            <Dialog.Title className="font-syne text-xl font-bold text-white">
              {appointment.title}
            </Dialog.Title>
            <Dialog.Close className="rounded-md p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-white">
              <X size={18} />
            </Dialog.Close>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Calendar size={16} className="text-emerald-400 shrink-0" />
              {dateStr}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Clock size={16} className="text-emerald-400 shrink-0" />
              {timeStr}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="ml-6">Lembrete: {reminderLabel}</span>
            </div>
            {appointment.description && (
              <p className="text-sm text-gray-400 mt-2 ml-6">{appointment.description}</p>
            )}
            {appointment.source === 'WHATSAPP' && (
              <span className="inline-flex ml-6 rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-medium text-green-400">
                Via WhatsApp
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {appointment.google_event_id && (
              <a
                href={`https://calendar.google.com/calendar/event?eid=${appointment.google_event_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-[rgba(0,232,122,0.12)] px-3 py-2 text-xs text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                <ExternalLink size={14} />
                Google Calendar
              </a>
            )}
            <div className="flex-1" />
            <button
              onClick={() => { onOpenChange(false); onEdit(appointment); }}
              className="rounded-lg border border-[rgba(0,232,122,0.12)] p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-lg border border-[rgba(0,232,122,0.12)] p-2 text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
