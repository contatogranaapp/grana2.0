'use client';

import { useCallback, useState, useTransition } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  getAppointments,
  type AppointmentRow,
} from '@/actions/appointments';
import { AppointmentForm } from './appointment-form';
import { AppointmentDetailModal } from './appointment-detail-modal';

interface CalendarViewProps {
  initialAppointments: AppointmentRow[];
}

export function CalendarView({ initialAppointments }: CalendarViewProps) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AppointmentRow | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | undefined>();
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState<AppointmentRow | null>(null);
  const [, startTransition] = useTransition();

  const events = appointments.map((apt) => ({
    id: apt.id,
    title: apt.title,
    start: apt.start_at,
    end: apt.end_at ?? undefined,
    allDay: apt.all_day,
    backgroundColor: apt.google_event_id ? 'rgba(66,133,244,0.3)' : 'rgba(0,232,122,0.2)',
    borderColor: apt.google_event_id ? 'rgba(66,133,244,0.6)' : 'rgba(0,232,122,0.4)',
    textColor: '#fff',
    extendedProps: { apt },
  }));

  const refresh = useCallback(() => {
    startTransition(async () => {
      const data = await getAppointments();
      setAppointments(data);
    });
  }, []);

  const handleDateClick = useCallback((info: { dateStr: string }) => {
    setEditing(null);
    setDefaultDate(info.dateStr);
    setFormOpen(true);
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEventClick = useCallback((info: any) => {
    setSelectedApt(info.event.extendedProps.apt as AppointmentRow);
    setDetailOpen(true);
  }, []);

  const handleEdit = useCallback((apt: AppointmentRow) => {
    setEditing(apt);
    setFormOpen(true);
  }, []);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-white">Compromissos</h1>
          <p className="mt-1 font-dm text-sm text-gray-400">
            Gerencie sua agenda e sincronize com Google Calendar
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setEditing(null); setDefaultDate(undefined); setFormOpen(true); }}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          <Plus size={18} />
          Novo compromisso
        </motion.button>
      </div>

      {/* FullCalendar with dark theme */}
      <div className="grana-calendar rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-4 overflow-hidden">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,listWeek',
          }}
          locale="pt-br"
          events={events}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          editable={false}
          selectable
          height="auto"
          dayMaxEvents={3}
          nowIndicator
          buttonText={{
            today: 'Hoje',
            month: 'Mês',
            week: 'Semana',
            list: 'Lista',
          }}
        />
      </div>

      <AppointmentForm
        open={formOpen}
        onOpenChange={(open) => { if (!open) setEditing(null); setFormOpen(open); }}
        editingAppointment={editing}
        defaultDate={defaultDate}
        onSuccess={refresh}
      />

      <AppointmentDetailModal
        appointment={selectedApt}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={handleEdit}
        onDeleted={refresh}
      />
    </>
  );
}
