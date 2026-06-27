import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import ChartCard from '../../components/Cards/ChartCard';
import { BarTooltip, PieTooltip } from '../../components/Charts/Tooltip';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { getTopProducts, getCategoryData, formatCurrency, formatNumber } from '../../utils/dataUtils';
import { MdSearch, MdArrowUpward, MdArrowDownward } from 'react-icons/md';

const PIE_COLORS = ['#0F766E', '#16A34A', '#D97706', '#2563EB', '#7C3AED', '#DC2626', '#EC4899'];

const RADIAN = Math.PI / 180;
function CustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, contribution }) {
  if (contribution < 6) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>{contribution}%</text>;
}

export default function ProductsPage() {
  const { filteredData } = useApp();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('revenue');
  const [sortDir, setSortDir] = useState('desc');

  const products = useMemo(() => getTopProducts(filteredData, 30), [filteredData]);
  const categories = useMemo(() => getCategoryData(filteredData), [filteredData]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const sorted = useMemo(() => {
    const filtered = search ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())) : products;
    return [...filtered].sort((a, b) => sortDir === 'asc' ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey]);
  }, [products, search, sortKey, sortDir]);

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <MdArrowUpward className="text-gray-300 text-xs ml-1" />;
    return sortDir === 'asc' ? <MdArrowUpward className="text-accent text-xs ml-1" /> : <MdArrowDownward className="text-accent text-xs ml-1" />;
  };

  const top10 = products.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Category bar chart */}
      <ChartCard title="Category Performance" subtitle="Revenue by product category" exportData={categories} exportName="categories" height={280}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categories} layout="vertical" margin={{ top: 0, right: 16, left: 80, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={80} />
            <Tooltip content={<BarTooltip />} />
            <Bar dataKey="revenue" name="Revenue" fill="#0F766E" radius={[0, 4, 4, 0]} />
            <Bar dataKey="profit" name="Profit" fill="#16A34A" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Top 10 Products Horizontal Bar */}
        <ChartCard title="Top 10 Products" subtitle="By total revenue" exportData={top10} exportName="top-products" height={300}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={top10} layout="vertical" margin={{ top: 0, right: 16, left: 100, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} width={100} />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="#0F766E" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Pie chart */}
        <ChartCard title="Category Contribution" subtitle="% share of total revenue" height={300}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                dataKey="revenue"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={110}
                labelLine={false}
                label={<CustomLabel />}
              >
                {categories.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<PieTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} formatter={(v) => <span className="text-gray-600 dark:text-slate-400">{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Products table */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="section-title">All Products</h3>
            <p className="text-muted">{sorted.length} products found</p>
          </div>
          <div className="relative w-56">
            <MdSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-8"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th className="cursor-pointer select-none" onClick={() => handleSort('units')}>
                  <div className="flex items-center">Units Sold <SortIcon col="units" /></div>
                </th>
                <th className="cursor-pointer select-none" onClick={() => handleSort('revenue')}>
                  <div className="flex items-center">Revenue <SortIcon col="revenue" /></div>
                </th>
                <th className="cursor-pointer select-none" onClick={() => handleSort('margin')}>
                  <div className="flex items-center">Margin <SortIcon col="margin" /></div>
                </th>
                <th className="cursor-pointer select-none" onClick={() => handleSort('profit')}>
                  <div className="flex items-center">Profit <SortIcon col="profit" /></div>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.name}>
                  <td className="font-medium text-gray-800 dark:text-slate-200 max-w-[200px] truncate">{p.name}</td>
                  <td><span className="badge-accent">{p.category}</span></td>
                  <td>{formatNumber(p.units)}</td>
                  <td className="font-semibold text-primary dark:text-white">{formatCurrency(p.revenue)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-accent rounded-full" style={{ width: `${Math.min(p.margin, 100)}%` }} />
                      </div>
                      <span className={`text-sm font-medium ${p.margin > 40 ? 'text-success' : p.margin > 25 ? 'text-warning' : 'text-danger'}`}>{p.margin}%</span>
                    </div>
                  </td>
                  <td className="text-success font-medium">{formatCurrency(p.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
