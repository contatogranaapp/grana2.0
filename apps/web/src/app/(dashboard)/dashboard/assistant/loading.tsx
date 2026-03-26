export default function AssistantLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-4">
        <div className="h-7 w-36 rounded bg-emerald-900/30" />
        <div className="mt-2 h-4 w-60 rounded bg-emerald-900/20" />
      </div>
      <div className="flex h-[calc(100vh-12rem)] flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="h-16 w-16 rounded-2xl bg-emerald-900/30 mx-auto mb-4" />
            <div className="h-6 w-48 rounded bg-emerald-900/30 mx-auto mb-2" />
            <div className="h-4 w-64 rounded bg-emerald-900/20 mx-auto" />
          </div>
        </div>
        <div className="h-14 rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810]" />
      </div>
    </div>
  );
}
