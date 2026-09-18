/**
 * Core data utility functions for SalesPulse analytics
 */

const NUMERIC_FIELDS = ['sales', 'profit', 'quantity', 'discount'];

const FIELD_ALIASES = {
  order_id: ['order_id', 'orderid', 'order', 'transaction_id', 'transactionid', 'invoice_id', 'invoice', 'id'],
  date: ['date', 'order_date', 'sale_date', 'sales_date', 'transaction_date', 'datetime', 'orderdate', 'purchase_date'],
  customer_name: ['customer_name', 'customer', 'client', 'client_name', 'buyer', 'customername', 'cust_name'],
  region: ['region', 'sales_region', 'territory', 'area', 'geo_region', 'sales_territory'],
  state: ['state', 'province', 'state_province', 'stateprovince', 'county'],
  product_category: ['product_category', 'category', 'item_category', 'product_cat', 'productcategory', 'cat'],
  product_name: ['product_name', 'product', 'item', 'item_name', 'sku', 'productname', 'description', 'item_description'],
  quantity: ['quantity', 'qty', 'units', 'unit_sold', 'units_sold', 'qty_sold', 'item_quantity'],
  sales: ['sales', 'revenue', 'amount', 'total_sales', 'total', 'sale_amount', 'gross_sales', 'total_amount', 'net_sales', 'price'],
  profit: ['profit', 'net_profit', 'gross_profit', 'margin_amount', 'netprofit', 'margin'],
  discount: ['discount', 'discount_pct', 'discount_percent', 'discount_rate', 'disc', 'discount_percentage'],
  customer_type: ['customer_type', 'customer_segment', 'segment', 'type', 'cust_type', 'client_type'],
};

const ALIAS_TO_FIELD = {};
for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
  for (const alias of aliases) ALIAS_TO_FIELD[alias] = field;
}

// profit / revenue as a %, 0 when there is no revenue (avoids NaN / Infinity in charts)
function marginOf(profit, revenue) {
  return revenue > 0 ? parseFloat(((profit / revenue) * 100).toFixed(1)) : 0;
}

const YOY_COLORS = ['#0F766E', '#D97706', '#94A3B8', '#2563EB', '#7C3AED', '#DC2626', '#EC4899'];

// new Date('2024-03-01') is UTC midnight, which is still Feb 29 in the Americas.
// Read year/month straight from the YYYY-MM-DD string so every timezone agrees.
export function dateParts(value) {
  const m = /^(\d{4})-(\d{2})/.exec(String(value ?? ''));
  if (m) return { year: parseInt(m[1], 10), month: parseInt(m[2], 10) - 1 };
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : { year: d.getFullYear(), month: d.getMonth() };
}

function normalizeKey(key) {
  return String(key)
    .replace(/^\ufeff/, '')
    .trim()
    .toLowerCase()
    .replace(/[%#]/g, '')
    .replace(/[\s.-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

function mapRowToSchema(row) {
  const mapped = {};
  for (const [key, value] of Object.entries(row)) {
    const normKey = normalizeKey(key);
    const field = ALIAS_TO_FIELD[normKey] || normKey;
    const isCanonical = normKey === field;
    if (mapped[field] === undefined || isCanonical) mapped[field] = value;
  }
  return mapped;
}

function parseDateValue(val) {
  if (val === null || val === undefined || val === '') return null;
  const s = String(val).trim();

  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const d = new Date(`${s.slice(0, 10)}T12:00:00`);
    if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
  }

  const slash = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (slash) {
    const [, a, b, y] = slash;
    const asUS = new Date(`${y}-${a.padStart(2, '0')}-${b.padStart(2, '0')}T12:00:00`);
    if (!isNaN(asUS.getTime()) && parseInt(a, 10) <= 12) return asUS.toISOString().split('T')[0];
    const asEU = new Date(`${y}-${b.padStart(2, '0')}-${a.padStart(2, '0')}T12:00:00`);
    if (!isNaN(asEU.getTime())) return asEU.toISOString().split('T')[0];
  }

  const d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
  return null;
}

export function normalizeCustomerType(val) {
  if (!val) return 'New';
  const s = String(val).trim().toLowerCase();
  if (s === 'new' || s === 'first-time' || s === 'first time') return 'New';
  if (s === 'returning' || s === 'repeat' || s === 'existing' || s === 'loyal') return 'Returning';
  if (s === 'vip' || s === 'premium') return 'VIP';
  if (s === 'wholesale' || s === 'bulk' || s === 'b2b') return 'Wholesale';
  return String(val).trim().replace(/\b\w/g, c => c.toUpperCase());
}

export function asNumber(value) {
  if (typeof value === 'number' && !isNaN(value)) return value;
  const n = parseFloat(String(value ?? '').replace(/[^0-9.-]/g, ''));
  return isNaN(n) ? 0 : n;
}

/** Normalize CSV rows: map columns, parse types, match sample data schema */
export function normalizeUploadedData(data) {
  if (!Array.isArray(data) || !data.length) return [];
  return data.map(row => {
    const r = mapRowToSchema(row);
    Object.keys(r).forEach(k => {
      if (typeof r[k] === 'string') r[k] = r[k].trim();
    });
    if (r.date) {
      const parsed = parseDateValue(r.date);
      if (parsed) r.date = parsed;
    }
    NUMERIC_FIELDS.forEach(k => {
      if (r[k] !== undefined && r[k] !== '') {
        const parsed = asNumber(r[k]);
        r[k] = k === 'quantity' ? Math.round(parsed) : parsed;
      }
    });
    if (r.quantity === undefined || r.quantity === '') r.quantity = 1;
    if (r.discount === undefined || r.discount === '') r.discount = 0;
    if (r.customer_type) r.customer_type = normalizeCustomerType(r.customer_type);
    return r;
  });
}

// 1234567 -> "1.2M"; works for losses too (-2500 -> "-2.5K")
function compactNumber(n) {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1000000) return `${sign}${(abs / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(1)}K`;
  return null;
}

export function formatCurrency(value, compact = false) {
  const n = asNumber(value);
  const c = compact && compactNumber(n);
  if (c) return c.startsWith('-') ? `-$${c.slice(1)}` : `$${c}`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export function formatNumber(value, compact = false) {
  const n = asNumber(value);
  const c = compact && compactNumber(n);
  if (c) return c;
  return new Intl.NumberFormat('en-US').format(n);
}

export function formatPercent(value, decimals = 1) {
  if (!Number.isFinite(value)) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

export function getMonthlyRevenue(data, year = null) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const filtered = year ? data.filter(d => dateParts(d.date)?.year === year) : data;

  const monthly = {};
  months.forEach((m, i) => { monthly[m] = { month: m, revenue: 0, profit: 0, orders: 0, index: i }; });

  filtered.forEach(row => {
    const p = dateParts(row.date);
    if (!p) return;
    const m = months[p.month];
    if (!monthly[m]) return;
    monthly[m].revenue += asNumber(row.sales);
    monthly[m].profit += asNumber(row.profit);
    monthly[m].orders += 1;
  });

  return months.map(m => ({
    ...monthly[m],
    revenue: parseFloat(monthly[m].revenue.toFixed(2)),
    profit: parseFloat(monthly[m].profit.toFixed(2)),
    margin: monthly[m].revenue > 0 ? parseFloat(((monthly[m].profit / monthly[m].revenue) * 100).toFixed(1)) : 0,
  }));
}

export function getRegionalData(data) {
  const regions = {};
  data.forEach(row => {
    if (!row.region) return;
    if (!regions[row.region]) regions[row.region] = { region: row.region, revenue: 0, profit: 0, orders: 0 };
    regions[row.region].revenue += asNumber(row.sales);
    regions[row.region].profit += asNumber(row.profit);
    regions[row.region].orders += 1;
  });
  return Object.values(regions).map(r => ({
    ...r,
    revenue: parseFloat(r.revenue.toFixed(2)),
    profit: parseFloat(r.profit.toFixed(2)),
    margin: marginOf(r.profit, r.revenue),
  })).sort((a, b) => b.revenue - a.revenue);
}

export function getCategoryData(data) {
  const cats = {};
  data.forEach(row => {
    if (!row.product_category) return;
    if (!cats[row.product_category]) cats[row.product_category] = { category: row.product_category, revenue: 0, profit: 0, units: 0, orders: 0 };
    cats[row.product_category].revenue += asNumber(row.sales);
    cats[row.product_category].profit += asNumber(row.profit);
    cats[row.product_category].units += asNumber(row.quantity);
    cats[row.product_category].orders += 1;
  });
  const total = Object.values(cats).reduce((s, c) => s + c.revenue, 0);
  return Object.values(cats).map(c => ({
    ...c,
    revenue: parseFloat(c.revenue.toFixed(2)),
    profit: parseFloat(c.profit.toFixed(2)),
    margin: marginOf(c.profit, c.revenue),
    contribution: total > 0 ? parseFloat(((c.revenue / total) * 100).toFixed(1)) : 0,
  })).sort((a, b) => b.revenue - a.revenue);
}

export function getTopProducts(data, limit = 10) {
  const prods = {};
  data.forEach(row => {
    const key = row.product_name;
    if (!key) return;
    if (!prods[key]) prods[key] = { name: row.product_name, category: row.product_category, revenue: 0, profit: 0, units: 0, orders: 0 };
    prods[key].revenue += asNumber(row.sales);
    prods[key].profit += asNumber(row.profit);
    prods[key].units += asNumber(row.quantity);
    prods[key].orders += 1;
  });
  return Object.values(prods).map(p => ({
    ...p,
    revenue: parseFloat(p.revenue.toFixed(2)),
    profit: parseFloat(p.profit.toFixed(2)),
    margin: marginOf(p.profit, p.revenue),
  })).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function getKPIs(data) {
  const revenue = data.reduce((s, r) => s + asNumber(r.sales), 0);
  const profit = data.reduce((s, r) => s + asNumber(r.profit), 0);
  const orders = data.length;
  const aov = orders > 0 ? revenue / orders : 0;
  return {
    revenue: parseFloat(revenue.toFixed(2)),
    profit: parseFloat(profit.toFixed(2)),
    orders,
    aov: parseFloat(aov.toFixed(2)),
    margin: revenue > 0 ? parseFloat(((profit / revenue) * 100).toFixed(1)) : 0,
  };
}

export function getCustomerData(data) {
  const customers = {};
  data.forEach(row => {
    const key = row.customer_name;
    if (!key) return;
    if (!customers[key]) customers[key] = { name: key, type: normalizeCustomerType(row.customer_type), orders: 0, revenue: 0 };
    customers[key].orders += 1;
    customers[key].revenue += asNumber(row.sales);
  });
  const arr = Object.values(customers);
  const newC = arr.filter(c => c.type === 'New').length;
  const returning = arr.filter(c => c.type === 'Returning').length;
  const vip = arr.filter(c => c.type === 'VIP').length;
  const wholesale = arr.filter(c => c.type === 'Wholesale').length;
  const total = arr.length;
  const retention = total > 0 ? parseFloat((((returning + vip) / total) * 100).toFixed(1)) : 0;
  const avgPurchase = total > 0 ? parseFloat((arr.reduce((s, c) => s + c.revenue, 0) / total).toFixed(2)) : 0;
  return { total, new: newC, returning, vip, wholesale, retention, avgPurchase, customers: arr };
}

export function getYearlyComparison(data) {
  const years = {};
  data.forEach(row => {
    const p = dateParts(row.date);
    if (!p) return;
    const y = p.year;
    if (!years[y]) years[y] = { year: y, revenue: 0, profit: 0, orders: 0 };
    years[y].revenue += asNumber(row.sales);
    years[y].profit += asNumber(row.profit);
    years[y].orders += 1;
  });
  return Object.values(years).sort((a, b) => a.year - b.year);
}

export function getAvailableYears(data) {
  const years = [...new Set(
    data.map(r => dateParts(r.date)?.year).filter(y => y !== undefined)
  )];
  return years.sort((a, b) => b - a);
}

export function computeStats(arr) {
  if (!arr.length) return {};
  const nums = arr.map(asNumber).filter(n => !isNaN(n));
  if (!nums.length) return {};
  const sorted = [...nums].sort((a, b) => a - b);
  const n = nums.length;
  const mean = nums.reduce((s, v) => s + v, 0) / n;
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
  const variance = nums.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / n;
  const std = Math.sqrt(variance);
  // single pass over the sorted values (the old filter-per-item version was O(n²))
  let mode = sorted[0], best = 0, run = 0;
  for (let i = 0; i < n; i++) {
    run = i > 0 && sorted[i] === sorted[i - 1] ? run + 1 : 1;
    if (run > best) { best = run; mode = sorted[i]; }
  }
  return { mean: parseFloat(mean.toFixed(2)), median: parseFloat(median.toFixed(2)), mode: parseFloat((mode || 0).toFixed(2)), std: parseFloat(std.toFixed(2)), min: sorted[0], max: sorted[n - 1], count: n };
}

// RFC 4180: wrap in quotes when needed and double any embedded quotes.
// (JSON.stringify escaped quotes as \" which spreadsheets don't understand.)
export function csvCell(value) {
  const s = String(value ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(data) {
  if (!data.length) return '';
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => csvCell(row[h])).join(','));
  return [headers.map(csvCell).join(','), ...rows].join('\n');
}

export function downloadCSV(data, filename = 'export.csv') {
  if (!data.length) return;
  const csv = toCSV(data);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function getPeriodChange(current, previous) {
  if (!previous || previous === 0) return 0;
  return parseFloat((((current - previous) / previous) * 100).toFixed(1));
}

export function getStateData(data, limit = 15) {
  const states = {};
  data.forEach(row => {
    if (!row.state) return;
    if (!states[row.state]) states[row.state] = { state: row.state, region: row.region || 'Unknown', revenue: 0, profit: 0, orders: 0 };
    states[row.state].revenue += asNumber(row.sales);
    states[row.state].profit += asNumber(row.profit);
    states[row.state].orders += 1;
  });
  return Object.values(states).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function getYearOverYearComparison(data) {
  const years = getAvailableYears(data).sort((a, b) => a - b);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyByYear = Object.fromEntries(years.map(y => [y, getMonthlyRevenue(data, y)]));
  const chartData = months.map((m, i) => ({
    month: m,
    ...Object.fromEntries(years.map(y => [String(y), monthlyByYear[y][i]?.revenue || 0])),
  }));
  return { years, chartData, colors: YOY_COLORS };
}

export function getPreviousYearKPIs(data) {
  const years = getAvailableYears(data);
  if (years.length < 2) return getKPIs([]);
  const prevYear = years[1];
  return getKPIs(data.filter(r => {
    return dateParts(r.date)?.year === prevYear;
  }));
}

export function getDateRangeLabel(years) {
  if (!years.length) return 'No date range';
  if (years.length === 1) return String(years[0]);
  return `${years[years.length - 1]}–${years[0]}`;
}
