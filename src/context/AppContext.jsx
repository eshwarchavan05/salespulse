import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { SAMPLE_DATA } from '../data/generateData';
import { getAvailableYears, dateParts } from '../utils/dataUtils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('sp_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      // corrupted value shouldn't white-screen the app
      return null;
    }
  });
  // follow the OS theme until the user picks one
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('sp_dark');
    if (saved !== null) return saved === 'true';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  const [data, setData] = useState(SAMPLE_DATA);
  const [uploadedData, setUploadedData] = useState(null);
  const [cleanedData, setCleanedData] = useState(null);
  const [savedReports, setSavedReports] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sp_reports') || '[]'); } catch { return []; }
  });
  const [dateRange, setDateRange] = useState({ start: '2022-01-01', end: '2024-12-31' });
  const [selectedYear, setSelectedYear] = useState('all');
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Q4 2024 report is ready', time: '2 min ago', read: false },
    { id: 2, text: 'New data upload completed', time: '1 hr ago', read: false },
    { id: 3, text: 'Revenue target hit for November', time: '3 hr ago', read: true },
  ]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // only an explicit toggle is remembered, so the OS default keeps applying until then
  const chooseDarkMode = useCallback((value) => {
    setDarkMode(value);
    localStorage.setItem('sp_dark', String(value));
  }, []);

  const login = useCallback((email, remember) => {
    const u = { email, name: email.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, c => c.toUpperCase()), avatar: email[0].toUpperCase() };
    setUser(u);
    if (remember) localStorage.setItem('sp_user', JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('sp_user');
  }, []);

  const activeData = cleanedData || uploadedData || data;
  const availableYears = useMemo(() => getAvailableYears(activeData), [activeData]);

  useEffect(() => {
    if (!uploadedData && !cleanedData) return;
    const years = availableYears;
    if (!years.length) return;
    setDateRange({
      start: `${years[years.length - 1]}-01-01`,
      end: `${years[0]}-12-31`,
    });
    setSelectedYear(prev => {
      if (prev === 'all') return prev;
      return years.includes(parseInt(prev, 10)) ? prev : 'all';
    });
  }, [uploadedData, cleanedData, availableYears]);

  // memoised: every page keys its own useMemo on filteredData, so a fresh
  // array each render made them all recompute on any state change
  const filteredData = useMemo(() => activeData.filter(row => {
    if (selectedYear !== 'all') {
      return dateParts(row.date)?.year === parseInt(selectedYear, 10);
    }
    return true;
  }), [activeData, selectedYear]);

  const saveReport = useCallback((report) => {
    const reports = [...savedReports, { ...report, id: Date.now(), savedAt: new Date().toISOString() }];
    setSavedReports(reports);
    localStorage.setItem('sp_reports', JSON.stringify(reports));
  }, [savedReports]);

  const markNotificationRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  return (
    <AppContext.Provider value={{
      user, login, logout,
      darkMode, setDarkMode: chooseDarkMode,
      data, setData,
      uploadedData, setUploadedData,
      cleanedData, setCleanedData,
      activeData, filteredData, availableYears,
      savedReports, saveReport,
      dateRange, setDateRange,
      selectedYear, setSelectedYear,
      notifications, markNotificationRead,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
