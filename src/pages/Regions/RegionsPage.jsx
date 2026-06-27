import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import ChartCard from '../../components/Cards/ChartCard';
import { BarTooltip } from '../../components/Charts/Tooltip';
import {
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts';
import { getRegionalData, formatCurrency, formatNumber, getStateData } from '../../utils/dataUtils';
import { MdTrendingUp, MdTrendingDown, MdArrowUpward } from 'react-icons/md';
import { motion } from 'framer-motion';

const REG_COLORS = ['#0F766E', '#16A34A', '#D97706', '#2563EB', '#7C3AED'];

export default function RegionsPage() {
  const { filteredData } = useApp();

  const regional = useMemo(() => getRegionalData(filteredData), [filteredData]);
  const totalRevenue = regional.reduce((s, r) => s + r.revenue, 0);

  const best = regional[0];
  const worst = regional[regional.length - 1];

  const states = useMemo(() => getStateData(filteredData), [filteredData]);

  const radarData = regional.map(r => ({
    region: r.region,
    revenue: Math.round(r.revenue / 1000),
    profit: Math.round(r.profit / 1000),
    orders: r.orders,
    margin: r.margin,
  }));

  return (
    <div className="space-y-6">
      {/* Insight cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {best && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }} className="card p-5 border-l-4 border-success">
            <div className="flex items-center gap-2 mb-2">
              <MdTrendingUp className="text-success text-xl" />
              <span className="text-xs font-semibold text-success uppercase tracking-wider">Top Performer</span>
            </div>
            <p className="text-xl font-bold text-primary dark:text-white">{best.region}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{formatCurrency(best.revenue, true)} revenue · {best.margin}% margin</p>
            <p className="text-xs text-gray-400 mt-2">{((best.revenue / totalRevenue) * 100).toFixed(1)}% of total revenue</p>
          </motion.div>
        )}

        {worst && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5 border-l-4 border-warning">
            <div className="flex items-center gap-2 mb-2">
              <MdTrendingDown className="text-warning text-xl" />
              <span className="text-xs font-semibold text-warning uppercase tracking-wider">Growth Opportunity</span>
            </div>
            <p className="text-xl font-bold text-primary dark:text-white">{worst.region}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{formatCurrency(worst.revenue, true)} revenue · {worst.margin}% margin</p>
            <p className="text-xs text-gray-400 mt-2">{((worst.revenue / totalRevenue) * 100).toFixed(1)}% of total revenue</p>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5 border-l-4 border-accent">
          <div className="flex items-center gap-2 mb-2">
            <MdArrowUpward className="text-accent text-xl" />
            <span className="text-xs font-semibold text-accent uppercase tracking-wider">Key Insight</span>
          </div>
          {best && worst && (
            <>
              <p className="text-primary dark:text-white font-semibold leading-snug">
                {best.region} generated <span className="text-accent">{(((best.revenue - worst.revenue) / worst.revenue) * 100).toFixed(0)}% more</span> revenue than {worst.region}
              </p>
              <p className="text-xs text-gray-400 mt-2">Focus investment on {worst.region} to maximize growth potential</p>
            </>
          )}
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Revenue by Region" subtitle="Absolute comparison" exportData={regional} exportName="regional" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regional} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<BarTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="revenue" name="Revenue" radius={[4, 4, 0, 0]}>
                {regional.map((_, i) => <Cell key={i} fill={REG_COLORS[i % REG_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Orders & Profit by Region" subtitle="Multi-metric comparison" exportData={regional} exportName="regional-orders" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regional} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v, true)} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<BarTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar yAxisId="left" dataKey="orders" name="Orders" fill="#D97706" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="profit" name="Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Region summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {regional.map((r, i) => (
          <motion.div key={r.region} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-4">
            <div className="w-2.5 h-2.5 rounded-full mb-3" style={{ backgroundColor: REG_COLORS[i % REG_COLORS.length] }} />
            <p className="font-semibold text-primary dark:text-white text-sm">{r.region}</p>
            <p className="text-xl font-bold text-primary dark:text-white mt-1">{formatCurrency(r.revenue, true)}</p>
            <p className="text-xs text-gray-400 mt-1">{r.orders} orders · {r.margin}% margin</p>
            <div className="mt-3 h-1 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${(r.revenue / totalRevenue) * 100}%`, backgroundColor: REG_COLORS[i % REG_COLORS.length] }} />
            </div>
            <p className="text-[11px] text-gray-400 mt-1">{((r.revenue / totalRevenue) * 100).toFixed(1)}% of total</p>
          </motion.div>
        ))}
      </div>

      {/* Top states table */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Top States by Revenue</h3>
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>State</th>
                <th>Region</th>
                <th>Revenue</th>
                <th>Profit</th>
                <th>Margin</th>
                <th>Orders</th>
              </tr>
            </thead>
            <tbody>
              {states.map((s, i) => (
                <tr key={s.state}>
                  <td className="text-gray-400 font-medium">{i + 1}</td>
                  <td className="font-medium text-gray-800 dark:text-slate-200">{s.state}</td>
                  <td><span className="badge-accent">{s.region}</span></td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(s.revenue)}</td>
                  <td className="text-success font-medium">{formatCurrency(s.profit)}</td>
                  <td className="text-gray-600 dark:text-slate-400">{s.revenue > 0 ? ((s.profit / s.revenue) * 100).toFixed(1) : 0}%</td>
                  <td>{formatNumber(s.orders)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
