export default function GoalsLoading() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-7 w-24 rounded bg-emerald-900/30" />
          <div className="mt-2 h-4 w-52 rounded bg-emerald-900/20" />
        </div>
        <div className="h-10 w-32 rounded-lg bg-emerald-900/30" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-lg bg-emerald-900/30" />
                <div>
                  <div className="h-4 w-28 rounded bg-emerald-900/30 mb-1.5" />
                  <div className="h-3 w-20 rounded bg-emerald-900/20" />
                </div>
              </div>
            </div>
            <div className="h-2.5 rounded-full bg-emerald-900/20 mb-3" />
            <div className="flex justify-between">
              <div className="h-4 w-20 rounded bg-emerald-900/20" />
              <div className="h-4 w-20 rounded bg-emerald-900/20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
