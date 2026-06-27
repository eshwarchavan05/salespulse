import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getKPIs, getRegionalData, getCategoryData, getTopProducts, getMonthlyRevenue, formatCurrency, formatNumber, downloadCSV, getDateRangeLabel } from '../../utils/dataUtils';
import { MdDescription, MdDownload, MdSave, MdCheckCircle, MdPictureAsPdf, MdTableChart, MdGridOn } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

function ReportSection({ title, icon: Icon, children }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border-color dark:border-slate-700">
        <Icon className="text-accent text-lg" />
        <h3 className="section-title">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function MetricRow({ label, value, highlight = false }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border-color dark:border-slate-700 last:border-0">
      <span className="text-sm text-gray-500 dark:text-slate-400">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? 'text-accent' : 'text-primary dark:text-white'}`}>{value}</span>
    </div>
  );
}

export default function ReportsPage() {
  const { filteredData, activeData, saveReport, savedReports, selectedYear, availableYears } = useApp();
  const [saved, setSaved] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const kpis = useMemo(() => getKPIs(filteredData), [filteredData]);
  const regional = useMemo(() => getRegionalData(filteredData), [filteredData]);
  const categories = useMemo(() => getCategoryData(filteredData), [filteredData]);
  const topProducts = useMemo(() => getTopProducts(filteredData, 5), [filteredData]);
  const monthly = useMemo(() => getMonthlyRevenue(filteredData), [filteredData]);

  const topRegion = regional[0];
  const topCategory = categories[0];
  const bestMonth = [...monthly].sort((a, b) => b.revenue - a.revenue)[0];

  const handleSave = () => {
    saveReport({
      title: `Sales Report — ${selectedYear === 'all' ? 'All Years' : selectedYear}`,
      kpis,
      createdAt: new Date().toLocaleDateString(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleExportFullCSV = () => {
    downloadCSV(filteredData, `salespulse-full-${selectedYear}.csv`);
  };

  const handleExportSummary = () => {
    const rows = [
      { metric: 'Total Revenue', value: kpis.revenue },
      { metric: 'Total Profit', value: kpis.profit },
      { metric: 'Total Orders', value: kpis.orders },
      { metric: 'Avg Order Value', value: kpis.aov },
      { metric: 'Profit Margin %', value: kpis.margin },
      ...regional.map(r => ({ metric: `Revenue — ${r.region}`, value: r.revenue })),
      ...categories.map(c => ({ metric: `Category — ${c.category}`, value: c.revenue })),
    ];
    downloadCSV(rows, `salespulse-summary-${selectedYear}.csv`);
  };

  const handlePrint = () => {
    setExportingPdf(true);
    setTimeout(() => { window.print(); setExportingPdf(false); }, 300);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="page-title mb-1">Sales Performance Report</h2>
          <p className="text-muted">
            Period: <span className="font-medium text-gray-700 dark:text-slate-300">{selectedYear === 'all' ? `All Years (${getDateRangeLabel(availableYears)})` : selectedYear}</span>
            &nbsp;·&nbsp;Generated {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          <button onClick={handleSave} className="btn-secondary flex items-center gap-2">
            {saved ? <MdCheckCircle className="text-success text-base" /> : <MdSave className="text-base" />}
            {saved ? 'Saved!' : 'Save Report'}
          </button>
          <button onClick={handlePrint} disabled={exportingPdf} className="btn-secondary flex items-center gap-2">
            <MdPictureAsPdf className="text-base text-danger" />
            Export PDF
          </button>
          <button onClick={handleExportSummary} className="btn-secondary flex items-center gap-2">
            <MdTableChart className="text-base text-accent" />
            Summary CSV
          </button>
          <button onClick={handleExportFullCSV} className="btn-primary flex items-center gap-2">
            <MdDownload className="text-base" />
            Full Dataset
          </button>
        </div>
      </div>

      {/* Executive Summary */}
      <ReportSection title="Executive Summary" icon={MdDescription}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {[
            { label: 'Total Revenue', value: formatCurrency(kpis.revenue, true), color: 'text-accent' },
            { label: 'Total Profit', value: formatCurrency(kpis.profit, true), color: 'text-success' },
            { label: 'Total Orders', value: formatNumber(kpis.orders), color: 'text-warning' },
            { label: 'Avg Order Value', value: formatCurrency(kpis.aov), color: 'text-primary dark:text-white' },
          ].map(m => (
            <div key={m.label} className="text-center p-4 bg-gray-50 dark:bg-slate-700/40 rounded-xl">
              <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
              <p className="text-xs text-gray-400 mt-1">{m.label}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2 text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
          <p>
            SalesPulse recorded <strong className="text-primary dark:text-white">{formatCurrency(kpis.revenue, true)}</strong> in total revenue
            {selectedYear !== 'all' ? ` for ${selectedYear}` : ' across all years'}, with a net profit of{' '}
            <strong className="text-success">{formatCurrency(kpis.profit, true)}</strong> representing a{' '}
            <strong className="text-primary dark:text-white">{kpis.margin}% overall margin</strong>.
          </p>
          {topRegion && (
            <p>
              The <strong className="text-primary dark:text-white">{topRegion.region}</strong> region was the top performer with{' '}
              <strong className="text-accent">{formatCurrency(topRegion.revenue, true)}</strong> in revenue
              ({((topRegion.revenue / kpis.revenue) * 100).toFixed(1)}% of total).
            </p>
          )}
          {topCategory && (
            <p>
              <strong className="text-primary dark:text-white">{topCategory.category}</strong> was the highest-revenue product category,
              contributing <strong className="text-accent">{topCategory.contribution}%</strong> of total sales at a{' '}
              <strong className="text-primary dark:text-white">{topCategory.margin}%</strong> profit margin.
            </p>
          )}
          {bestMonth && (
            <p>
              <strong className="text-primary dark:text-white">{bestMonth.month}</strong> was the strongest sales month with{' '}
              <strong className="text-accent">{formatCurrency(bestMonth.revenue, true)}</strong> in revenue.
            </p>
          )}
        </div>
      </ReportSection>

      {/* Revenue Analysis */}
      <ReportSection title="Revenue Analysis" icon={MdTableChart}>
        <div className="space-y-1">
          <MetricRow label="Total Revenue" value={formatCurrency(kpis.revenue)} highlight />
          <MetricRow label="Total Profit" value={formatCurrency(kpis.profit)} />
          <MetricRow label="Profit Margin" value={`${kpis.margin}%`} />
          <MetricRow label="Total Orders" value={formatNumber(kpis.orders)} />
          <MetricRow label="Average Order Value" value={formatCurrency(kpis.aov)} />
          {bestMonth && <MetricRow label="Best Month" value={`${bestMonth.month} — ${formatCurrency(bestMonth.revenue, true)}`} />}
        </div>
      </ReportSection>

      {/* Product Analysis */}
      <ReportSection title="Product Analysis" icon={MdGridOn}>
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-3">Top 5 Products by Revenue</p>
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Category</th>
                <th>Revenue</th>
                <th>Margin</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, i) => (
                <tr key={p.name}>
                  <td className="text-gray-400 font-medium">{i + 1}</td>
                  <td className="font-medium text-gray-800 dark:text-slate-200 max-w-[160px] truncate">{p.name}</td>
                  <td><span className="badge-accent">{p.category}</span></td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(p.revenue)}</td>
                  <td className={p.margin > 40 ? 'text-success font-medium' : p.margin > 25 ? 'text-warning font-medium' : 'text-danger font-medium'}>{p.margin}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-3">Category Breakdown</p>
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>Contribution</th>
                <th>Margin</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.category}>
                  <td className="font-medium text-gray-800 dark:text-slate-200">{c.category}</td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(c.revenue, true)}</td>
                  <td className="text-success font-medium">{formatCurrency(c.profit, true)}</td>
                  <td>{c.contribution}%</td>
                  <td>{c.margin}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportSection>

      {/* Regional Analysis */}
      <ReportSection title="Regional Analysis" icon={MdDescription}>
        <table className="w-full data-table">
          <thead>
            <tr>
              <th>Region</th>
              <th>Revenue</th>
              <th>Profit</th>
              <th>Orders</th>
              <th>Margin</th>
            </tr>
          </thead>
          <tbody>
            {regional.map((r, i) => (
              <tr key={r.region}>
                <td className="font-medium text-gray-800 dark:text-slate-200">
                  {i === 0 && <span className="inline-block w-1.5 h-1.5 rounded-full bg-success mr-2 align-middle" />}
                  {i === regional.length - 1 && <span className="inline-block w-1.5 h-1.5 rounded-full bg-warning mr-2 align-middle" />}
                  {r.region}
                </td>
                <td className="font-semibold text-primary dark:text-white">{formatCurrency(r.revenue, true)}</td>
                <td className="text-success font-medium">{formatCurrency(r.profit, true)}</td>
                <td>{formatNumber(r.orders)}</td>
                <td>{r.margin}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ReportSection>

      {/* Recommendations */}
      <ReportSection title="Recommendations" icon={MdDescription}>
        <div className="space-y-3">
          {[
            {
              priority: 'High',
              color: 'border-danger bg-red-50 dark:bg-red-900/10',
              badge: 'badge-danger',
              text: `Focus marketing efforts on the ${regional[regional.length - 1]?.region} region, which accounts for only ${((regional[regional.length - 1]?.revenue / kpis.revenue) * 100).toFixed(1)}% of revenue. Targeted campaigns could yield significant growth.`,
            },
            {
              priority: 'Medium',
              color: 'border-warning bg-amber-50 dark:bg-amber-900/10',
              badge: 'badge-warning',
              text: `Review discount strategy — orders with 15%+ discounts should be audited for profitability. Optimize discount tiers to protect margin without sacrificing volume.`,
            },
            {
              priority: 'Medium',
              color: 'border-warning bg-amber-50 dark:bg-amber-900/10',
              badge: 'badge-warning',
              text: `${categories[categories.length - 1]?.category} shows the lowest revenue contribution. Evaluate if the category is worth maintaining or if inventory should be reallocated.`,
            },
            {
              priority: 'Low',
              color: 'border-accent bg-teal-50 dark:bg-teal-900/10',
              badge: 'badge-accent',
              text: `${topProducts[0]?.name} is the star product. Consider bundling it with lower-performing products to increase their visibility and average order value.`,
            },
          ].map((r, i) => (
            <div key={i} className={`p-4 rounded-xl border-l-4 ${r.color} flex gap-3`}>
              <span className={r.badge + ' shrink-0 mt-0.5'}>{r.priority}</span>
              <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">{r.text}</p>
            </div>
          ))}
        </div>
      </ReportSection>

      {/* Saved reports */}
      {savedReports.length > 0 && (
        <div className="card p-5">
          <h3 className="section-title mb-4">Saved Reports</h3>
          <div className="space-y-2">
            {savedReports.slice().reverse().map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-700/40">
                <div>
                  <p className="text-sm font-medium text-primary dark:text-white">{r.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Saved {r.createdAt} · Revenue: {formatCurrency(r.kpis?.revenue, true)}</p>
                </div>
                <MdCheckCircle className="text-success text-xl shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
