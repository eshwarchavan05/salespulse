import { useState, useRef, useCallback } from 'react';
import Papa from 'papaparse';
import { useApp } from '../../context/AppContext';
import { MdUploadFile, MdCheckCircle, MdError, MdClose, MdTableChart, MdWarning, MdInfo } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import { formatNumber, normalizeUploadedData, downloadCSV } from '../../utils/dataUtils';

const REQUIRED_FIELDS = ['date', 'sales'];
// two example rows with every column the dashboards understand
const TEMPLATE_ROWS = [
  { order_id: 'ORD-1001', date: '2024-01-15', customer_name: 'Jane Doe', customer_type: 'New', region: 'West', state: 'California', product_category: 'Technology', product_name: 'Wireless Mouse', quantity: 2, sales: 49.98, profit: 12.5, discount: 0 },
  { order_id: 'ORD-1002', date: '2024-01-16', customer_name: 'Ravi Kumar', customer_type: 'Returning', region: 'East', state: 'New York', product_category: 'Office Supplies', product_name: 'Notebook Pack', quantity: 5, sales: 32.5, profit: 8.1, discount: 0.1 },
];

// everything is parsed in the browser - very large files lock up the tab
const MAX_FILE_MB = 25;
const RECOMMENDED_FIELDS = ['order_id', 'customer_name', 'region', 'state', 'product_category', 'product_name', 'quantity', 'profit', 'discount', 'customer_type'];

function countMissing(data) {
  let count = 0;
  data.forEach(row => Object.values(row).forEach(v => { if (v === '' || v === null || v === undefined) count++; }));
  return count;
}

function countDuplicates(data) {
  const seen = new Set();
  let dupes = 0;
  data.forEach(row => {
    const key = JSON.stringify(row);
    if (seen.has(key)) dupes++;
    else seen.add(key);
  });
  return dupes;
}

export default function UploadPage() {
  const { setUploadedData, setCleanedData } = useApp();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | uploading | done | error
  const fileRef = useRef();

  const processFile = useCallback((f) => {
    if (!f) return;
    // "SALES.CSV" from Windows/Excel exports was rejected by the case-sensitive check
    if (!f.name.toLowerCase().endsWith('.csv')) { setError('Only CSV files are supported.'); setStatus('error'); return; }
    if (f.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`File is ${(f.size / 1024 / 1024).toFixed(1)} MB - please keep uploads under ${MAX_FILE_MB} MB.`);
      setStatus('error');
      return;
    }
    setFile(f);
    setStatus('uploading');
    setError('');
    setParsed(null);

    // Simulate progress
    let prog = 0;
    const interval = setInterval(() => {
      prog += Math.random() * 25;
      if (prog >= 90) { clearInterval(interval); setProgress(90); }
      else setProgress(prog);
    }, 100);

    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        clearInterval(interval);
        setProgress(100);
        if (!results.data?.length) { setError('The CSV file appears to be empty.'); setStatus('error'); return; }
        const normalized = normalizeUploadedData(results.data);
        setParsed(normalized);
        setUploadedData(normalized);
        setCleanedData(null);
        setStatus('done');
      },
      error: (err) => {
        clearInterval(interval);
        setError(`Parse error: ${err.message}`);
        setStatus('error');
      }
    });
  }, [setUploadedData, setCleanedData]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    processFile(f);
  }, [processFile]);

  const onFileChange = (e) => processFile(e.target.files[0]);

  const reset = () => {
    setFile(null); setParsed(null); setStatus('idle'); setProgress(0); setError('');
    setUploadedData(null); setCleanedData(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const missing = parsed ? countMissing(parsed) : 0;
  const dupes = parsed ? countDuplicates(parsed) : 0;
  const columns = parsed ? Object.keys(parsed[0] || {}) : [];
  const missingRequired = parsed
    ? REQUIRED_FIELDS.filter(f => !parsed.some(row => row[f] !== undefined && row[f] !== '' && row[f] !== null))
    : [];
  const presentRecommended = parsed
    ? RECOMMENDED_FIELDS.filter(f => parsed.some(row => row[f] !== undefined && row[f] !== '' && row[f] !== null))
    : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="page-title mb-1">Upload Your Data</h2>
        <p className="text-muted">Import a CSV file to analyze your own sales data across all dashboards.</p>
        <button
          type="button"
          onClick={() => downloadCSV(TEMPLATE_ROWS, 'salespulse-template.csv')}
          className="mt-2 text-sm font-medium text-accent hover:underline"
        >
          Download a template CSV
        </button>
      </div>

      {/* Drop zone */}
      <div
        className={`card p-8 border-2 border-dashed transition-colors cursor-pointer
          ${dragging ? 'border-accent bg-teal-50 dark:bg-teal-900/10' : 'border-border-color dark:border-slate-600 hover:border-accent hover:bg-gray-50 dark:hover:bg-slate-800/50'}
          ${status === 'done' ? 'border-success bg-green-50 dark:bg-green-900/10' : ''}
          ${status === 'error' ? 'border-danger bg-red-50 dark:bg-red-900/10' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => status === 'idle' && fileRef.current?.click()}
      >
        <input ref={fileRef} type="file" accept=".csv" onChange={onFileChange} className="hidden" />

        <div className="flex flex-col items-center text-center gap-3">
          {status === 'idle' && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                <MdUploadFile className="text-3xl text-gray-400" />
              </div>
              <div>
                <p className="font-semibold text-primary dark:text-white">Drop your CSV here, or <span className="text-accent">browse files</span></p>
                <p className="text-sm text-gray-400 mt-1">Supports .csv files up to 50MB</p>
              </div>
            </>
          )}

          {status === 'uploading' && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                <MdUploadFile className="text-3xl text-accent animate-bounce" />
              </div>
              <div className="w-full max-w-xs">
                <p className="font-medium text-primary dark:text-white mb-2">Parsing {file?.name}</p>
                <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-accent rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.1 }} />
                </div>
                <p className="text-xs text-gray-400 mt-1">{Math.round(progress)}% complete</p>
              </div>
            </>
          )}

          {status === 'done' && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <MdCheckCircle className="text-3xl text-success" />
              </div>
              <div>
                <p className="font-semibold text-primary dark:text-white">Upload complete — {file?.name}</p>
                <p className="text-sm text-gray-400 mt-1">Data is now active across all dashboards</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); reset(); }} className="flex items-center gap-1 text-sm text-gray-400 hover:text-danger transition-colors mt-1">
                <MdClose className="text-base" /> Remove & reset
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <MdError className="text-3xl text-danger" />
              </div>
              <div>
                <p className="font-semibold text-danger">{error}</p>
                <button onClick={(e) => { e.stopPropagation(); reset(); }} className="text-sm text-accent hover:underline mt-2">Try again</button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Dataset summary */}
      <AnimatePresence>
        {parsed && status === 'done' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Rows', value: formatNumber(parsed.length), icon: MdTableChart, color: 'text-accent' },
                { label: 'Columns', value: columns.length, icon: MdTableChart, color: 'text-success' },
                { label: 'Missing Values', value: missing, icon: MdWarning, color: missing > 0 ? 'text-warning' : 'text-success' },
                { label: 'Duplicate Rows', value: dupes, icon: MdWarning, color: dupes > 0 ? 'text-danger' : 'text-success' },
              ].map((s) => (
                <div key={s.label} className="card p-4">
                  <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {missingRequired.length > 0 && (
              <div className="card p-4 border-l-4 border-danger flex items-start gap-3">
                <MdError className="text-danger text-xl shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-primary dark:text-white">Missing required columns: {missingRequired.join(', ')}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Your CSV must include at least <strong>date</strong> and <strong>sales</strong> (or aliases like revenue, order_date).</p>
                </div>
              </div>
            )}

            {missingRequired.length === 0 && presentRecommended.length < RECOMMENDED_FIELDS.length && (
              <div className="card p-4 border-l-4 border-accent flex items-start gap-3">
                <MdInfo className="text-accent text-xl shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-primary dark:text-white">Partial column match — {presentRecommended.length} of {RECOMMENDED_FIELDS.length} optional fields detected</p>
                  <p className="text-xs text-gray-500 mt-0.5">Some sections may show limited data until more columns are included (region, product, customer, etc.).</p>
                </div>
              </div>
            )}

            {missing > 0 && (
              <div className="card p-4 border-l-4 border-warning flex items-start gap-3">
                <MdWarning className="text-warning text-xl shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-primary dark:text-white">{missing} missing values detected</p>
                  <p className="text-xs text-gray-500 mt-0.5">Visit <strong>Data Cleaning</strong> to handle missing values before analysis.</p>
                </div>
              </div>
            )}

            {/* Column list */}
            <div className="card p-5">
              <h3 className="section-title mb-3">Detected Columns</h3>
              <div className="flex flex-wrap gap-2">
                {columns.map(col => (
                  <span key={col} className="badge-accent px-2.5 py-1">{col}</span>
                ))}
              </div>
            </div>

            {/* Data preview */}
            <div className="card p-5">
              <h3 className="section-title mb-4">Data Preview <span className="text-gray-400 font-normal text-xs ml-2">First 10 rows</span></h3>
              <div className="overflow-x-auto">
                <table className="w-full data-table text-xs">
                  <thead>
                    <tr>
                      {columns.slice(0, 8).map(col => <th key={col}>{col}</th>)}
                      {columns.length > 8 && <th>+{columns.length - 8} more</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.slice(0, 10).map((row, i) => (
                      <tr key={i}>
                        {columns.slice(0, 8).map(col => (
                          <td key={col} className="max-w-[120px] truncate">
                            {row[col] === '' ? <span className="text-warning italic">empty</span> : String(row[col]).slice(0, 30)}
                          </td>
                        ))}
                        {columns.length > 8 && <td className="text-gray-400">…</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Format guide */}
      {status === 'idle' && (
        <div className="card p-5">
          <h3 className="section-title mb-3">Expected CSV Format</h3>
          <p className="text-muted mb-3">For best results, your CSV should include these columns:</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {['order_id', 'date', 'customer_name', 'region', 'state', 'product_category', 'product_name', 'quantity', 'sales', 'profit', 'discount', 'customer_type'].map(col => (
              <div key={col} className="flex items-center gap-2 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                <code className="text-gray-600 dark:text-slate-400 font-mono text-xs">{col}</code>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
