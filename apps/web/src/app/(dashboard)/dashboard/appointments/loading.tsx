export default function AppointmentsLoading() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-7 w-40 rounded bg-emerald-900/30" />
          <div className="mt-2 h-4 w-64 rounded bg-emerald-900/20" />
        </div>
        <div className="h-10 w-40 rounded-lg bg-emerald-900/30" />
      </div>
      <div className="h-[600px] rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
    </div>
  );
}
