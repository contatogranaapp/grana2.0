export default function TransactionsLoading() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-7 w-36 rounded bg-emerald-900/30" />
          <div className="mt-2 h-4 w-56 rounded bg-emerald-900/20" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-emerald-900/30" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
        ))}
      </div>
      <div className="h-12 rounded-lg bg-emerald-900/20 mb-6" />
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
        ))}
      </div>
    </div>
  );
}
