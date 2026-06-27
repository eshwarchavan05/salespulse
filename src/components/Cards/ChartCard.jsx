import { MdFileDownload } from 'react-icons/md';
import { downloadCSV } from '../../utils/dataUtils';

export default function ChartCard({ title, subtitle, children, action, exportData, exportName, height = 280, className = '' }) {
  return (
    <div className={`card p-5 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="section-title">{title}</h3>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {action}
          {exportData && (
            <button
              onClick={() => downloadCSV(exportData, `${exportName || 'export'}.csv`)}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
              title="Export CSV"
            >
              <MdFileDownload className="text-base" />
            </button>
          )}
        </div>
      </div>
      <div style={{ height }}>
        {children}
      </div>
    </div>
  );
}
