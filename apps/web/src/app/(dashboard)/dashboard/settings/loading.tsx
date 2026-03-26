export default function SettingsLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-6">
        <div className="h-7 w-36 rounded bg-emerald-900/30" />
        <div className="mt-2 h-4 w-52 rounded bg-emerald-900/20" />
      </div>
      <div className="max-w-2xl space-y-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-24 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
        ))}
      </div>
    </div>
  );
}
