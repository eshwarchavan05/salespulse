import { formatCurrency, formatNumber } from '../../utils/dataUtils';

export function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-border-color dark:border-slate-600 rounded-xl p-3 shadow-lg text-sm min-w-[140px]">
      <p className="font-semibold text-primary dark:text-white mb-2">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-500 dark:text-slate-400 capitalize">{entry.name}</span>
          </div>
          <span className="font-medium text-primary dark:text-white">{formatCurrency(entry.value, true)}</span>
        </div>
      ))}
    </div>
  );
}

export function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-border-color dark:border-slate-600 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-semibold text-primary dark:text-white mb-2">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-500 dark:text-slate-400 capitalize">{entry.name}</span>
          </div>
          <span className="font-medium text-primary dark:text-white">
            {typeof entry.value === 'number' && entry.value > 1000 ? formatCurrency(entry.value, true) : formatNumber(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-white dark:bg-slate-800 border border-border-color dark:border-slate-600 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-semibold text-primary dark:text-white">{p.name}</p>
      <p className="text-gray-500 dark:text-slate-400 mt-1">{formatCurrency(p.value, true)} <span className="text-gray-300">•</span> {p.payload?.contribution || p.payload?.percent ? `${(p.payload.contribution || p.payload.percent * 100).toFixed(1)}%` : ''}</p>
    </div>
  );
}
