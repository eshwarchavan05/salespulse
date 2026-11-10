import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { MdCleaningServices, MdCheckCircle, MdWarning, MdInfo } from 'react-icons/md';
import { motion } from 'framer-motion';
import { formatNumber, downloadCSV, normalizeUploadedData } from '../../utils/dataUtils';

const NUMERIC_COLUMNS = new Set(['sales', 'profit', 'quantity', 'discount']);

function applyCleans(data, opts) {
  let cleaned = [...data];
  const log = [];

  if (opts.removeDupes) {
    const before = cleaned.length;
    const seen = new Set();
    cleaned = cleaned.filter(row => {
      const key = JSON.stringify(row);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
    const removed = before - cleaned.length;
    log.push({ type: 'success', msg: `Removed ${removed} duplicate rows` });
  }

  if (opts.dropMissing) {
    const before = cleaned.length;
    cleaned = cleaned.filter(row => Object.values(row).every(v => v !== '' && v !== null && v !== undefined));
    log.push({ type: 'success', msg: `Dropped ${before - cleaned.length} rows with missing values` });
  }

  if (opts.fillMissing) {
    let count = 0;
    cleaned = cleaned.map(row => {
      const r = { ...row };
      Object.keys(r).forEach(k => {
        if (r[k] === '' || r[k] === null || r[k] === undefined) {
          // numbers get 0 so sums/averages still work; text gets "N/A"
          r[k] = NUMERIC_COLUMNS.has(k) ? 0 : 'N/A'; count++;
        }
      });
      return r;
    });
    log.push({ type: 'info', msg: `Filled ${count} missing values (0 for numbers, "N/A" for text)` });
  }

  if (opts.trimStrings || opts.normalizeNums || opts.standardizeDates) {
    const beforeDates = cleaned.map(r => r.date);
    cleaned = normalizeUploadedData(cleaned);
    if (opts.trimStrings) log.push({ type: 'success', msg: 'Trimmed whitespace from all string fields' });
    if (opts.normalizeNums) log.push({ type: 'success', msg: 'Normalized numeric fields (sales, profit, quantity, discount)' });
    if (opts.standardizeDates) {
      const count = cleaned.filter((r, i) => r.date && r.date !== beforeDates[i]).length;
      log.push({ type: 'success', msg: `Standardized ${count} date values to YYYY-MM-DD` });
    }
  }

  return { cleaned, log };
}

export default function DataCleaningPage() {
  const { activeData, uploadedData, setCleanedData } = useApp();
  const source = uploadedData || activeData;

  const [opts, setOpts] = useState({
    removeDupes: true,
    dropMissing: false,
    fillMissing: false,
    trimStrings: true,
    normalizeNums: true,
    standardizeDates: true,
  });

  const [result, setResult] = useState(null);

  const toggle = (key) => setOpts(o => ({ ...o, [key]: !o[key] }));

  const missingCount = useMemo(() => {
    let c = 0;
    source.forEach(r => Object.values(r).forEach(v => { if (v === '' || v == null) c++; }));
    return c;
  }, [source]);

  const dupeCount = useMemo(() => {
    const seen = new Set(); let d = 0;
    source.forEach(r => { const k = JSON.stringify(r); if (seen.has(k)) d++; else seen.add(k); });
    return d;
  }, [source]);

  const handleClean = () => {
    const { cleaned, log } = applyCleans(source, opts);
    setResult({ data: cleaned, log });
    setCleanedData(cleaned);
  };

  const options = [
    { key: 'removeDupes', label: 'Remove Duplicate Rows', desc: `${dupeCount} duplicates found`, warn: dupeCount > 0 },
    { key: 'dropMissing', label: 'Drop Rows with Missing Values', desc: `${missingCount} missing values across all fields`, warn: missingCount > 0 },
    { key: 'fillMissing', label: 'Fill Missing Values with "N/A"', desc: 'Alternative to dropping — keeps row count intact', warn: false },
    { key: 'trimStrings', label: 'Trim String Whitespace', desc: 'Remove leading/trailing spaces from all text fields', warn: false },
    { key: 'normalizeNums', label: 'Normalize Numeric Fields', desc: 'Parse and clean sales, profit, quantity, discount', warn: false },
    { key: 'standardizeDates', label: 'Standardize Date Format', desc: 'Convert all dates to ISO 8601 (YYYY-MM-DD)', warn: false },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="page-title mb-1">Data Cleaning</h2>
        <p className="text-muted">Detect and fix data quality issues before running analysis.</p>
      </div>

      {/* Dataset info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Total Rows</p>
          <p className="text-xl font-bold text-primary dark:text-white">{formatNumber(source.length)}</p>
          <p className="text-xs text-gray-400 mt-1">{uploadedData ? 'Uploaded data' : 'Sample data'}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Duplicate Rows</p>
          <p className={`text-xl font-bold ${dupeCount > 0 ? 'text-warning' : 'text-success'}`}>{dupeCount}</p>
          <p className="text-xs text-gray-400 mt-1">{dupeCount > 0 ? 'Needs attention' : 'All clear'}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Missing Values</p>
          <p className={`text-xl font-bold ${missingCount > 0 ? 'text-danger' : 'text-success'}`}>{missingCount}</p>
          <p className="text-xs text-gray-400 mt-1">{missingCount > 0 ? 'In total fields' : 'None found'}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Columns</p>
          <p className="text-xl font-bold text-primary dark:text-white">{source.length ? Object.keys(source[0]).length : 0}</p>
          <p className="text-xs text-gray-400 mt-1">Fields in dataset</p>
        </div>
      </div>

      {/* Options */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Cleaning Options</h3>
        <div className="space-y-3">
          {options.map(o => (
            <label key={o.key} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/40 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={opts[o.key]}
                onChange={() => toggle(o.key)}
                disabled={o.key === 'fillMissing' && opts.dropMissing || o.key === 'dropMissing' && opts.fillMissing}
                className="mt-0.5 w-4 h-4 rounded border-border-color accent-accent"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-primary dark:text-white">{o.label}</span>
                  {o.warn && <MdWarning className="text-warning text-sm" />}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{o.desc}</p>
              </div>
            </label>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-border-color dark:border-slate-700 flex gap-3">
          <button onClick={handleClean} className="btn-primary flex items-center gap-2">
            <MdCleaningServices className="text-base" />
            Run Cleaning
          </button>
          {result && (
            <button onClick={() => downloadCSV(result.data, 'cleaned_data.csv')} className="btn-secondary">
              Export Cleaned CSV
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Before/After */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card p-4 border-l-4 border-gray-300">
              <p className="text-xs text-gray-500 mb-1">Before</p>
              <p className="text-2xl font-bold text-primary dark:text-white">{formatNumber(source.length)} rows</p>
            </div>
            <div className="card p-4 border-l-4 border-success">
              <p className="text-xs text-gray-500 mb-1">After Cleaning</p>
              <p className="text-2xl font-bold text-success">{formatNumber(result.data.length)} rows</p>
              {result.data.length < source.length && (
                <p className="text-xs text-gray-400 mt-1">{formatNumber(source.length - result.data.length)} rows removed</p>
              )}
            </div>
          </div>

          {/* Log */}
          <div className="card p-5">
            <h3 className="section-title mb-3">Cleaning Log</h3>
            <div className="space-y-2">
              {result.log.map((l, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  {l.type === 'success' ? <MdCheckCircle className="text-success text-base mt-0.5 shrink-0" /> :
                   l.type === 'info' ? <MdInfo className="text-accent text-base mt-0.5 shrink-0" /> :
                   <MdWarning className="text-warning text-base mt-0.5 shrink-0" />}
                  <p className="text-sm text-gray-700 dark:text-slate-300">{l.msg}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="card p-5">
            <h3 className="section-title mb-3">Cleaned Data Preview</h3>
            <div className="overflow-x-auto">
              <table className="w-full data-table text-xs">
                <thead>
                  <tr>{Object.keys(result.data[0] || {}).slice(0, 8).map(k => <th key={k}>{k}</th>)}</tr>
                </thead>
                <tbody>
                  {result.data.slice(0, 8).map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).slice(0, 8).map((v, j) => (
                        <td key={j} className="max-w-[100px] truncate">{String(v)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
