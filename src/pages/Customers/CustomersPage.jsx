import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/Cards/StatCard';
import ChartCard from '../../components/Cards/ChartCard';
import { BarTooltip, PieTooltip } from '../../components/Charts/Tooltip';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { getCustomerData, formatCurrency, formatNumber, asNumber, normalizeCustomerType } from '../../utils/dataUtils';
import { MdPeople, MdPersonAdd, MdRepeat, MdStar, MdShoppingBag } from 'react-icons/md';

const PIE_COLORS = ['#0F766E', '#16A34A', '#D97706', '#2563EB'];

export default function CustomersPage() {
  const { filteredData } = useApp();

  const cData = useMemo(() => getCustomerData(filteredData), [filteredData]);

  const typeData = useMemo(() => {
    const types = {};
    filteredData.forEach(r => {
      const type = normalizeCustomerType(r.customer_type);
      if (!types[type]) types[type] = { type, revenue: 0, orders: 0 };
      types[type].revenue += asNumber(r.sales);
      types[type].orders += 1;
    });
    return Object.values(types).sort((a, b) => b.revenue - a.revenue);
  }, [filteredData]);

  const monthlyNewCustomers = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = {};
    months.forEach(mo => { m[mo] = { month: mo, new: 0, returning: 0, vip: 0 }; });
    filteredData.forEach(r => {
      const d = new Date(r.date);
      if (isNaN(d.getTime())) return;
      const mo = months[d.getMonth()];
      if (!m[mo]) return;
      const type = normalizeCustomerType(r.customer_type);
      if (type === 'New') m[mo].new++;
      else if (type === 'Returning') m[mo].returning++;
      else if (type === 'VIP') m[mo].vip++;
    });
    return months.map(mo => m[mo]);
  }, [filteredData]);

  const stats = [
    { title: 'Total Customers', value: formatNumber(cData.total), icon: MdPeople, index: 0 },
    { title: 'New Customers', value: formatNumber(cData.new), icon: MdPersonAdd, iconColor: 'text-success', iconBg: 'bg-green-50 dark:bg-green-900/30', index: 1 },
    { title: 'Repeat Customers', value: formatNumber(cData.returning), icon: MdRepeat, iconColor: 'text-warning', iconBg: 'bg-amber-50 dark:bg-amber-900/30', index: 2 },
    { title: 'VIP Customers', value: formatNumber(cData.vip), icon: MdStar, iconColor: 'text-purple-600', iconBg: 'bg-purple-50 dark:bg-purple-900/30', index: 3 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.title} {...s} subtitle="" />)}
      </div>

      {/* Retention + AOV */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="section-title">Customer Retention</h3>
          <p className="text-muted mb-4">Percentage of repeat + VIP customers</p>
          <div className="flex items-center gap-6">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-28 h-28 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F1F5F9" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#0F766E" strokeWidth="3"
                  strokeDasharray={`${cData.retention} ${100 - cData.retention}`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-primary dark:text-white">{cData.retention}%</span>
                <span className="text-xs text-gray-400">retention</span>
              </div>
            </div>
            <div className="space-y-3 flex-1">
              {[
                { label: 'New', count: cData.new, color: '#0F766E' },
                { label: 'Returning', count: cData.returning, color: '#16A34A' },
                { label: 'VIP', count: cData.vip, color: '#D97706' },
                { label: 'Wholesale', count: cData.wholesale, color: '#2563EB' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-gray-600 dark:text-slate-400 flex-1">{item.label}</span>
                  <span className="text-sm font-semibold text-primary dark:text-white">{formatNumber(item.count)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title">Avg. Purchase Value</h3>
          <p className="text-muted mb-4">Revenue contribution per customer type</p>
          <div className="space-y-3">
            {typeData.map((t, i) => (
              <div key={t.type}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-gray-700 dark:text-slate-300">{t.type}</span>
                  <span className="text-gray-500 dark:text-slate-400">{formatCurrency(t.revenue / Math.max(t.orders, 1), false)} avg</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(t.revenue / typeData[0].revenue) * 100}%`, backgroundColor: PIE_COLORS[i] }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border-color dark:border-slate-700">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-slate-400">Overall avg. purchase</span>
              <span className="font-bold text-primary dark:text-white">{formatCurrency(cData.avgPurchase)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly segmentation */}
      <ChartCard title="Customer Acquisition by Month" subtitle="New vs Returning vs VIP orders over time" exportData={monthlyNewCustomers} exportName="customer-monthly" height={300}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyNewCustomers} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <Tooltip content={<BarTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Bar dataKey="new" name="New" stackId="a" fill="#0F766E" />
            <Bar dataKey="returning" name="Returning" stackId="a" fill="#16A34A" />
            <Bar dataKey="vip" name="VIP" stackId="a" fill="#D97706" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Revenue by type pie */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Revenue by Customer Type" subtitle="Which segment drives the most revenue" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={typeData} dataKey="revenue" nameKey="type" cx="50%" cy="50%" outerRadius={95} innerRadius={50}>
                {typeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<PieTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="card p-5">
          <h3 className="section-title mb-4">Customer Type Summary</h3>
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Orders</th>
                <th>Revenue</th>
                <th>Avg Order</th>
              </tr>
            </thead>
            <tbody>
              {typeData.map((t, i) => (
                <tr key={t.type}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="font-medium text-gray-800 dark:text-slate-200">{t.type}</span>
                    </div>
                  </td>
                  <td>{formatNumber(t.orders)}</td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(t.revenue, true)}</td>
                  <td>{formatCurrency(t.revenue / Math.max(t.orders, 1))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
