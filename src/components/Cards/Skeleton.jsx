export function SkeletonCard() {
  return (
    <div className="stat-card space-y-3">
      <div className="flex justify-between items-start">
        <div className="skeleton w-10 h-10 rounded-xl" />
        <div className="skeleton w-16 h-6 rounded-lg" />
      </div>
      <div className="space-y-1.5">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-7 w-32" />
        <div className="skeleton h-3 w-20" />
      </div>
    </div>
  );
}

export function SkeletonChart({ height = 280 }) {
  return (
    <div className="card p-5">
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-1.5">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-3 w-48" />
        </div>
        <div className="skeleton h-7 w-20 rounded-lg" />
      </div>
      <div className="skeleton rounded-lg" style={{ height }} />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="card overflow-hidden">
      <div className="p-5 border-b border-border-color dark:border-slate-700">
        <div className="skeleton h-4 w-40" />
      </div>
      <div className="divide-y divide-border-color dark:divide-slate-700">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-5 py-3 flex gap-4">
            <div className="skeleton h-3 w-32" />
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-3 w-16 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return <div className="skeleton h-3 w-full rounded" />;
}
