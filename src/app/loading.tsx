export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      {/* Top Header Skeleton */}
      <div className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="space-y-2">
            <div className="h-3 w-20 animate-pulse rounded-md bg-indigo-200 dark:bg-indigo-900/60" />
            <div className="h-6 w-44 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="flex gap-2 pt-1">
              <div className="h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
          <div className="h-14 w-14 animate-pulse rounded-2xl bg-amber-100 dark:bg-amber-950/50" />
        </div>
      </div>

      {/* Main Content Skeleton Cards */}
      <div className="mx-auto max-w-2xl space-y-5 px-5 pt-5">
        <div className="h-20 w-full animate-pulse rounded-2xl bg-indigo-100/80 dark:bg-indigo-950/40" />

        <div className="grid grid-cols-2 gap-3">
          <div className="h-16 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
          <div className="h-16 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="h-12 w-12 shrink-0 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
