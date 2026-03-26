export default function DashboardLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-6">
        <div className="h-7 w-36 rounded bg-emerald-900/30" />
        <div className="mt-2 h-4 w-56 rounded bg-emerald-900/20" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
            <div className="flex items-center justify-between">
              <div className="h-4 w-20 rounded bg-emerald-900/30" />
              <div className="h-9 w-9 rounded-lg bg-emerald-900/30" />
            </div>
            <div className="mt-3 h-7 w-32 rounded bg-emerald-900/30" />
            <div className="mt-2 h-4 w-24 rounded bg-emerald-900/30" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 h-72 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
        <div className="h-72 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
      </div>
    </div>
  );
}
