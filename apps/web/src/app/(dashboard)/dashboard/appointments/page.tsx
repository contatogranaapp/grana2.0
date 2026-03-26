import { Suspense } from 'react';
import { getAppointments } from '@/actions/appointments';
import { CalendarView } from '@/components/dashboard/appointments/calendar-view';
import '@/components/dashboard/appointments/calendar-styles.css';

export const metadata = {
  title: 'Compromissos | Grana.AI',
};

async function AppointmentsContent() {
  const appointments = await getAppointments();
  return <CalendarView initialAppointments={appointments} />;
}

function AppointmentsSkeleton() {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-7 w-40 rounded bg-emerald-900/30 animate-pulse" />
          <div className="mt-2 h-4 w-64 rounded bg-emerald-900/20 animate-pulse" />
        </div>
        <div className="h-10 w-40 rounded-lg bg-emerald-900/30 animate-pulse" />
      </div>
      <div className="h-[600px] rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] animate-pulse" />
    </>
  );
}

export default function AppointmentsPage() {
  return (
    <Suspense fallback={<AppointmentsSkeleton />}>
      <AppointmentsContent />
    </Suspense>
  );
}
