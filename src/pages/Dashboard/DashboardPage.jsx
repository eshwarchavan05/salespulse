import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/Cards/StatCard';
import ChartCard from '../../components/Cards/ChartCard';
import { RevenueTooltip } from '../../components/Charts/Tooltip';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { getMonthlyRevenue, getKPIs, getRegionalData, getCategoryData, formatCurrency, formatNumber, getPeriodChange, getYearlyComparison, getPreviousYearKPIs } from '../../utils/dataUtils';
import { MdAttachMoney, MdTrendingUp, MdShoppingCart, MdReceiptLong } from 'react-icons/md';
import { motion } from 'framer-motion';

const COLORS = { accent: '#0F766E', revenue: '#0F766E', profit: '#16A34A', orders: '#D97706' };

export default function DashboardPage() {
  const { filteredData, activeData } = useApp();

  const kpis = useMemo(() => getKPIs(filteredData), [filteredData]);
  const prevYear = useMemo(() => getPreviousYearKPIs(activeData), [activeData]);

  const monthly = useMemo(() => getMonthlyRevenue(filteredData), [filteredData]);
  const regional = useMemo(() => getRegionalData(filteredData), [filteredData]);
  const categories = useMemo(() => getCategoryData(filteredData), [filteredData]);
  const yearly = useMemo(() => getYearlyComparison(activeData), [activeData]);

  const stats = [
    { title: 'Total Revenue', value: formatCurrency(kpis.revenue, true), change: getPeriodChange(kpis.revenue, prevYear.revenue), icon: MdAttachMoney, iconColor: 'text-accent', iconBg: 'bg-teal-50 dark:bg-teal-900/30', subtitle: `${formatNumber(kpis.orders)} total orders` },
    { title: 'Total Profit', value: formatCurrency(kpis.profit, true), change: getPeriodChange(kpis.profit, prevYear.profit), icon: MdTrendingUp, iconColor: 'text-success', iconBg: 'bg-green-50 dark:bg-green-900/30', subtitle: `${kpis.margin}% margin` },
    { title: 'Total Orders', value: formatNumber(kpis.orders), change: getPeriodChange(kpis.orders, prevYear.orders), icon: MdShoppingCart, iconColor: 'text-warning', iconBg: 'bg-amber-50 dark:bg-amber-900/30', subtitle: 'Across all regions' },
    { title: 'Avg. Order Value', value: formatCurrency(kpis.aov), change: getPeriodChange(kpis.aov, prevYear.aov), icon: MdReceiptLong, iconColor: 'text-purple-600', iconBg: 'bg-purple-50 dark:bg-purple-900/30', subtitle: 'Per transaction' },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s, i) => <StatCard key={s.title} {...s} index={i} />)}
      </div>

      {/* Revenue trend + Category breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2">
          <ChartCard title="Revenue & Profit Trend" subtitle="Monthly performance overview" exportData={monthly} exportName="monthly-revenue">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}`} />
                <Tooltip content={<RevenueTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0F766E" strokeWidth={2} fill="url(#revGrad)" dot={false} activeDot={{ r: 4 }} />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#16A34A" strokeWidth={2} fill="url(#profGrad)" dot={false} activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Category mini breakdown */}
        <div className="card p-5">
          <h3 className="section-title">Category Mix</h3>
          <p className="text-muted mb-4">Revenue by product type</p>
          <div className="space-y-3">
            {categories.slice(0, 6).map((cat, i) => (
              <div key={cat.category}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 dark:text-slate-300 font-medium truncate max-w-[140px]">{cat.category}</span>
                  <span className="text-gray-500 dark:text-slate-400 ml-2 shrink-0">{cat.contribution}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.contribution}%` }}
                    transition={{ duration: 0.6, delay: i * 0.07 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: ['#0F766E', '#16A34A', '#D97706', '#2563EB', '#7C3AED', '#DC2626'][i] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Regional + Yearly comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Revenue by Region" subtitle="Comparative performance" exportData={regional} exportName="regional-data">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regional} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<RevenueTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="#0F766E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Year-over-Year Growth" subtitle="Revenue comparison across years" exportData={yearly} exportName="yearly-data">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={yearly} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000000).toFixed(1)}M`} />
              <Tooltip content={<RevenueTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="revenue" name="Revenue" fill="#0F766E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Recent orders mini table */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="section-title">Recent Orders</h3>
            <p className="text-muted">Latest transactions from the dataset</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Region</th>
                <th>Date</th>
                <th>Revenue</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.slice(0, 8).map(row => (
                <tr key={row.order_id}>
                  <td><span className="font-mono text-xs text-gray-500">{row.order_id}</span></td>
                  <td className="font-medium text-gray-800 dark:text-slate-200">{row.customer_name}</td>
                  <td className="max-w-[160px] truncate">{row.product_name}</td>
                  <td><span className="badge-accent">{row.region}</span></td>
                  <td className="text-gray-500">{row.date}</td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(row.sales)}</td>
                  <td className={row.profit >= 0 ? 'text-success font-medium' : 'text-danger font-medium'}>{formatCurrency(row.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
