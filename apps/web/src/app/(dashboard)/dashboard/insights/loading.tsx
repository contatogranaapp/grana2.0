export default function InsightsLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-6">
        <div className="h-7 w-28 rounded bg-emerald-900/30" />
        <div className="mt-2 h-4 w-56 rounded bg-emerald-900/20" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mb-6">
        <div className="h-48 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
        <div className="h-48 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
      </div>
      <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
        <div className="h-5 w-20 rounded bg-emerald-900/30 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d]" />
          ))}
        </div>
      </div>
    </div>
  );
}
