import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import ChartCard from '../../components/Cards/ChartCard';
import StatCard from '../../components/Cards/StatCard';
import { RevenueTooltip } from '../../components/Charts/Tooltip';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import { getMonthlyRevenue, getKPIs, formatCurrency, formatNumber, getPeriodChange, getYearOverYearComparison, getPreviousYearKPIs } from '../../utils/dataUtils';
import { MdAttachMoney, MdTrendingUp, MdPieChart, MdBarChart } from 'react-icons/md';

const QUARTERS = { Q1: [0, 1, 2], Q2: [3, 4, 5], Q3: [6, 7, 8], Q4: [9, 10, 11] };

export default function RevenuePage() {
  const { filteredData, activeData } = useApp();
  const [quarter, setQuarter] = useState('all');

  const monthly = useMemo(() => getMonthlyRevenue(filteredData), [filteredData]);

  const { years: yoyYears, chartData: comparisonData, colors: yoyColors } = useMemo(
    () => getYearOverYearComparison(activeData),
    [activeData]
  );

  const filteredMonthly = useMemo(() => {
    if (quarter === 'all') return monthly;
    const indices = QUARTERS[quarter] || [];
    return monthly.filter((_, i) => indices.includes(i));
  }, [monthly, quarter]);

  const kpis = useMemo(() => getKPIs(filteredData), [filteredData]);
  const prev = useMemo(() => getPreviousYearKPIs(activeData), [activeData]);

  const yoySubtitle = yoyYears.length
    ? yoyYears.join(' vs ') + ' monthly revenue'
    : 'No year-over-year data available';

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatCurrency(kpis.revenue, true)} change={getPeriodChange(kpis.revenue, prev.revenue)} icon={MdAttachMoney} index={0} />
        <StatCard title="Total Profit" value={formatCurrency(kpis.profit, true)} change={getPeriodChange(kpis.profit, prev.profit)} icon={MdTrendingUp} iconColor="text-success" iconBg="bg-green-50 dark:bg-green-900/30" index={1} />
        <StatCard title="Profit Margin" value={`${kpis.margin}%`} change={0} icon={MdPieChart} iconColor="text-warning" iconBg="bg-amber-50 dark:bg-amber-900/30" index={2} subtitle="Avg margin overall" />
        <StatCard title="Avg. Order Value" value={formatCurrency(kpis.aov)} change={getPeriodChange(kpis.aov, prev.aov)} icon={MdBarChart} iconColor="text-purple-600" iconBg="bg-purple-50 dark:bg-purple-900/30" index={3} />
      </div>

      {/* Quarter filter */}
      <div className="flex items-center gap-2">
        {['all', 'Q1', 'Q2', 'Q3', 'Q4'].map(q => (
          <button
            key={q}
            onClick={() => setQuarter(q)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${quarter === q ? 'bg-accent text-white' : 'bg-white dark:bg-slate-800 border border-border-color dark:border-slate-600 text-gray-600 dark:text-slate-400 hover:bg-gray-50'}`}
          >
            {q === 'all' ? 'All Quarters' : q}
          </button>
        ))}
      </div>

      {/* Monthly Revenue Line Chart */}
      <ChartCard title="Monthly Revenue" subtitle="Revenue trend over the selected period" exportData={filteredMonthly} exportName="monthly-revenue" height={300}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filteredMonthly} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip content={<RevenueTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#0F766E" strokeWidth={2.5} dot={{ fill: '#0F766E', r: 3 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Revenue vs Profit Area */}
      <ChartCard title="Revenue vs Profit" subtitle="Side-by-side area comparison" exportData={filteredMonthly} exportName="rev-profit" height={300}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredMonthly} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="r2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F766E" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="p2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16A34A" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip content={<RevenueTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0F766E" strokeWidth={2} fill="url(#r2)" />
            <Area type="monotone" dataKey="profit" name="Profit" stroke="#16A34A" strokeWidth={2} fill="url(#p2)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Year comparison */}
      <ChartCard title="Year-over-Year Comparison" subtitle={yoySubtitle} exportData={comparisonData} exportName="yoy-comparison" height={300}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={comparisonData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip content={<RevenueTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            {yoyYears.map((y, i) => (
              <Line
                key={y}
                type="monotone"
                dataKey={String(y)}
                stroke={yoyColors[i % yoyColors.length]}
                strokeWidth={i === yoyYears.length - 1 ? 2.5 : 2}
                dot={false}
                strokeDasharray={i === 0 && yoyYears.length > 1 ? '4 2' : undefined}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Monthly summary table */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Monthly Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>Margin</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {filteredMonthly.map(row => (
                <tr key={row.month}>
                  <td className="font-medium text-gray-800 dark:text-slate-200">{row.month}</td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(row.revenue)}</td>
                  <td className="text-success font-medium">{formatCurrency(row.profit)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-accent rounded-full" style={{ width: `${Math.min(row.margin, 100)}%` }} />
                      </div>
                      <span className="text-sm text-gray-600 dark:text-slate-400">{row.margin}%</span>
                    </div>
                  </td>
                  <td>{formatNumber(row.orders)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
