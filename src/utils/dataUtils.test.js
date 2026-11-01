import { describe, it, expect } from 'vitest';
import {
  normalizeUploadedData, asNumber, getKPIs, getMonthlyRevenue, getRegionalData,
  getCategoryData, computeStats, getPeriodChange, normalizeCustomerType,
} from './dataUtils';

describe('normalizeUploadedData', () => {
  it('maps column aliases and parses numbers and dates', () => {
    const [row] = normalizeUploadedData([
      { 'Order Date': '03/15/2024', Revenue: '$1,200.50', Qty: '3', Segment: 'repeat', Region: ' West ' },
    ]);
    expect(row.date).toBe('2024-03-15');
    expect(row.sales).toBe(1200.5);
    expect(row.quantity).toBe(3);
    expect(row.customer_type).toBe('Returning');
    expect(row.region).toBe('West');
  });

  it('defaults quantity and discount', () => {
    const [row] = normalizeUploadedData([{ sales: '10' }]);
    expect(row.quantity).toBe(1);
    expect(row.discount).toBe(0);
  });

  it('reads day-first dates when the first part is above 12', () => {
    const [row] = normalizeUploadedData([{ date: '25/12/2023' }]);
    expect(row.date).toBe('2023-12-25');
  });
});

describe('aggregations', () => {
  const data = [
    { date: '2024-01-10', sales: 100, profit: 20, region: 'East', product_category: 'Tech' },
    { date: '2024-01-20', sales: 300, profit: 30, region: 'East', product_category: 'Office' },
    { date: '2024-02-05', sales: 100, profit: -10, region: 'West', product_category: 'Tech' },
  ];

  it('KPIs', () => {
    expect(getKPIs(data)).toEqual({ revenue: 500, profit: 40, orders: 3, aov: 166.67, margin: 8 });
  });

  it('monthly revenue', () => {
    const m = getMonthlyRevenue(data);
    expect(m[0]).toMatchObject({ month: 'Jan', revenue: 400, orders: 2 });
    expect(m[1]).toMatchObject({ month: 'Feb', revenue: 100, orders: 1 });
  });

  it('regions sorted by revenue', () => {
    expect(getRegionalData(data).map(r => r.region)).toEqual(['East', 'West']);
  });

  it('category contribution adds to 100', () => {
    const total = getCategoryData(data).reduce((s, c) => s + c.contribution, 0);
    expect(total).toBeCloseTo(100, 0);
  });
});

describe('helpers', () => {
  it('asNumber strips symbols', () => {
    expect(asNumber('$-1,234.5')).toBe(-1234.5);
    expect(asNumber('abc')).toBe(0);
  });

  it('computeStats', () => {
    expect(computeStats([1, 2, 2, 3, 10])).toMatchObject({ mean: 3.6, median: 2, mode: 2, min: 1, max: 10, count: 5 });
  });

  it('getPeriodChange guards zero', () => {
    expect(getPeriodChange(10, 0)).toBe(0);
    expect(getPeriodChange(150, 100)).toBe(50);
  });

  it('normalizeCustomerType', () => {
    expect(normalizeCustomerType('b2b')).toBe('Wholesale');
    expect(normalizeCustomerType('')).toBe('New');
  });
});

describe('timezones', () => {
  it('month and year come from the date string, not local time', () => {
    const m = getMonthlyRevenue([{ date: '2024-03-01', sales: 5 }]);
    expect(m[2].revenue).toBe(5);
    expect(getMonthlyRevenue([{ date: '2024-01-01', sales: 5 }], 2024)[0].revenue).toBe(5);
  });
});

describe('zero revenue groups', () => {
  it('margin and contribution are 0 instead of NaN', () => {
    const rows = [{ sales: 0, profit: 0, region: 'North', product_category: 'Free' }];
    expect(getRegionalData(rows)[0].margin).toBe(0);
    expect(getCategoryData(rows)[0]).toMatchObject({ margin: 0, contribution: 0 });
  });
});

describe('toCSV', async () => {
  const { toCSV } = await import('./dataUtils');
  it('escapes quotes, commas and newlines the CSV way', () => {
    const csv = toCSV([{ name: 'Desk, "Pro"', note: 'a\nb', n: 3 }]);
    expect(csv).toBe('name,note,n\n"Desk, ""Pro""","a\nb",3');
  });
});

describe('formatting', async () => {
  const { formatCurrency, formatNumber, formatPercent } = await import('./dataUtils');
  it('compacts negatives', () => {
    expect(formatCurrency(-2500, true)).toBe('-$2.5K');
    expect(formatNumber(-1500000, true)).toBe('-1.5M');
    expect(formatCurrency(1200000, true)).toBe('$1.2M');
  });
  it('formatPercent handles NaN', () => {
    expect(formatPercent(NaN)).toBe('—');
    expect(formatPercent(12.34)).toBe('+12.3%');
  });
});

describe('dateParts', async () => {
  const { dateParts } = await import('./dataUtils');
  it('reads ISO strings without timezone shifts', () => {
    expect(dateParts('2024-01-01')).toEqual({ year: 2024, month: 0 });
    expect(dateParts('2024-12-31T23:59:00Z')).toEqual({ year: 2024, month: 11 });
  });
  it('returns null for junk', () => {
    expect(dateParts('not a date')).toBeNull();
    expect(dateParts(undefined)).toBeNull();
  });
});

describe('normalizeUploadedData dates', () => {
  it('keeps ISO datetimes as plain dates', () => {
    const [row] = normalizeUploadedData([{ date: '2024-07-04 18:30:00' }]);
    expect(row.date).toBe('2024-07-04');
  });
});
