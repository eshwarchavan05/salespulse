import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import ChartCard from '../../components/Cards/ChartCard';
import { BarTooltip } from '../../components/Charts/Tooltip';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, Legend
} from 'recharts';
import { computeStats, getCategoryData, getRegionalData, getTopProducts, formatCurrency, formatNumber, asNumber } from '../../utils/dataUtils';
import { MdLightbulb, MdBarChart, MdShowChart } from 'react-icons/md';
import { motion } from 'framer-motion';

function StatRow({ label, value, format = 'num' }) {
  const display = format === 'currency' ? formatCurrency(value) : format === 'pct' ? `${value}%` : formatNumber(value);
  return (
    <div className="flex items-center justify-between py-2 border-b border-border-color dark:border-slate-700 last:border-0">
      <span className="text-sm text-gray-500 dark:text-slate-400">{label}</span>
      <span className="text-sm font-semibold text-primary dark:text-white">{display}</span>
    </div>
  );
}

export default function EDAPage() {
  const { filteredData } = useApp();

  const salesStats = useMemo(() => computeStats(filteredData.map(r => r.sales)), [filteredData]);
  const profitStats = useMemo(() => computeStats(filteredData.map(r => r.profit)), [filteredData]);
  const qtyStats = useMemo(() => computeStats(filteredData.map(r => r.quantity)), [filteredData]);
  const discountStats = useMemo(() => computeStats(filteredData.map(r => r.discount)), [filteredData]);

  const categories = useMemo(() => getCategoryData(filteredData), [filteredData]);
  const regions = useMemo(() => getRegionalData(filteredData), [filteredData]);
  const topProducts = useMemo(() => getTopProducts(filteredData, 10), [filteredData]);

  // Distribution buckets for sales
  const salesDist = useMemo(() => {
    const buckets = [
      { range: '$0–50', min: 0, max: 50, count: 0 },
      { range: '$50–200', min: 50, max: 200, count: 0 },
      { range: '$200–500', min: 200, max: 500, count: 0 },
      { range: '$500–1K', min: 500, max: 1000, count: 0 },
      { range: '$1K–3K', min: 1000, max: 3000, count: 0 },
      { range: '$3K+', min: 3000, max: Infinity, count: 0 },
    ];
    filteredData.forEach(r => {
      const sales = asNumber(r.sales);
      const b = buckets.find(b => sales >= b.min && sales < b.max);
      if (b) b.count++;
    });
    return buckets;
  }, [filteredData]);

  // Discount distribution
  const discountDist = useMemo(() => {
    const buckets = [
      { range: 'No Discount', count: 0 },
      { range: '5%', count: 0 },
      { range: '10%', count: 0 },
      { range: '15%', count: 0 },
      { range: '20%', count: 0 },
    ];
    filteredData.forEach(r => {
      const discount = asNumber(r.discount);
      if (discount === 0) buckets[0].count++;
      else if (discount <= 5) buckets[1].count++;
      else if (discount <= 10) buckets[2].count++;
      else if (discount <= 15) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [filteredData]);

  // Scatter: sales vs profit sample
  const scatterData = useMemo(() =>
    filteredData.filter((_, i) => i % 10 === 0).slice(0, 200).map(r => ({
      sales: Math.round(r.sales),
      profit: Math.round(r.profit),
      qty: r.quantity,
    })), [filteredData]);

  // Auto-generated insights
  const insights = useMemo(() => {
    const list = [];
    if (!filteredData.length) return list;

    const topCat = categories[0];
    const botCat = categories[categories.length - 1];
    const topReg = regions[0];
    const botReg = regions[regions.length - 1];
    const topProd = topProducts[0];
    const avgMargin = categories.reduce((s, c) => s + c.margin, 0) / categories.length;
    const totalRev = categories.reduce((s, c) => s + c.revenue, 0);
    const highDiscount = filteredData.filter(r => asNumber(r.discount) >= 15).length;
    const pctHighDiscount = ((highDiscount / filteredData.length) * 100).toFixed(1);

    if (topCat) list.push({ icon: '📦', text: `${topCat.category} leads all categories with ${formatCurrency(topCat.revenue, true)} revenue — contributing ${topCat.contribution}% of total sales.` });
    if (topReg && botReg) list.push({ icon: '🗺️', text: `${topReg.region} region generated ${(((topReg.revenue - botReg.revenue) / botReg.revenue) * 100).toFixed(0)}% more revenue than ${botReg.region}, the lowest-performing region.` });
    if (topProd) list.push({ icon: '🏆', text: `"${topProd.name}" is the top-selling product with ${formatCurrency(topProd.revenue, true)} in revenue and ${topProd.margin}% profit margin.` });
    list.push({ icon: '📉', text: `Average profit margin across all categories is ${avgMargin.toFixed(1)}%. ${categories.filter(c => c.margin > avgMargin).length} categories exceed the average.` });
    list.push({ icon: '🎯', text: `${pctHighDiscount}% of orders (${formatNumber(highDiscount)}) carry a discount of 15% or more — watch for margin compression.` });
    if (botCat) list.push({ icon: '💡', text: `${botCat.category} has the lowest revenue share at ${botCat.contribution}%. Consider targeted promotions to grow this segment.` });
    return list;
  }, [filteredData, categories, regions, topProducts]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="page-title mb-1">Exploratory Data Analysis</h2>
        <p className="text-muted">Auto-generated statistical summaries, distributions, and business insights.</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { title: 'Sales (per order)', stats: salesStats, format: 'currency' },
          { title: 'Profit (per order)', stats: profitStats, format: 'currency' },
          { title: 'Quantity (per order)', stats: qtyStats, format: 'num' },
          { title: 'Discount %', stats: discountStats, format: 'pct' },
        ].map(({ title, stats, format }) => (
          <div key={title} className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <MdBarChart className="text-accent text-lg" />
              <h3 className="text-sm font-semibold text-primary dark:text-white">{title}</h3>
            </div>
            <StatRow label="Mean" value={stats.mean} format={format} />
            <StatRow label="Median" value={stats.median} format={format} />
            <StatRow label="Std. Dev" value={stats.std} format={format} />
            <StatRow label="Min" value={stats.min} format={format} />
            <StatRow label="Max" value={stats.max} format={format} />
            <StatRow label="Count" value={stats.count} format="num" />
          </div>
        ))}
      </div>

      {/* Insights panel */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <MdLightbulb className="text-warning text-xl" />
          <h3 className="section-title">Auto-Generated Business Insights</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {insights.map((ins, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-slate-700/40"
            >
              <span className="text-lg shrink-0">{ins.icon}</span>
              <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">{ins.text}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Distribution charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Sales Distribution" subtitle="Order count by sales value range" exportData={salesDist} exportName="sales-dist" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesDist} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="count" name="Orders" fill="#0F766E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Discount Distribution" subtitle="How often each discount tier is applied" exportData={discountDist} exportName="discount-dist" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={discountDist} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="count" name="Orders" fill="#D97706" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Scatter: Sales vs Profit */}
      <ChartCard
        title="Sales vs Profit Correlation"
        subtitle="Each point is a sampled order — reveals pricing and margin patterns"
        height={300}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="sales" name="Sales" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} type="number" />
            <YAxis dataKey="profit" name="Profit" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
            <ZAxis dataKey="qty" range={[20, 80]} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const d = payload[0]?.payload;
              return (
                <div className="bg-white dark:bg-slate-800 border border-border-color dark:border-slate-600 rounded-xl p-3 shadow-lg text-sm">
                  <p className="font-semibold text-primary dark:text-white mb-1">Order Detail</p>
                  <p className="text-gray-500 dark:text-slate-400">Sales: <strong className="text-primary dark:text-white">{formatCurrency(d?.sales)}</strong></p>
                  <p className="text-gray-500 dark:text-slate-400">Profit: <strong className={d?.profit >= 0 ? 'text-success' : 'text-danger'}>{formatCurrency(d?.profit)}</strong></p>
                  <p className="text-gray-500 dark:text-slate-400">Qty: <strong className="text-primary dark:text-white">{d?.qty}</strong></p>
                </div>
              );
            }} />
            <Scatter name="Orders" data={scatterData} fill="#0F766E" fillOpacity={0.5} />
          </ScatterChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Category comparison */}
      <ChartCard title="Category Comparison" subtitle="Revenue, profit, and margin side by side" exportData={categories} exportName="category-comparison" height={280}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categories} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
            <Tooltip content={<BarTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Bar dataKey="revenue" name="Revenue" fill="#0F766E" radius={[4, 4, 0, 0]} />
            <Bar dataKey="profit" name="Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
