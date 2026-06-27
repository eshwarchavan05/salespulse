import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { MdSearch, MdNotifications, MdLightMode, MdDarkMode, MdCheck } from 'react-icons/md';

const PAGE_TITLES = {
  '/dashboard': 'Overview',
  '/revenue': 'Revenue Analytics',
  '/products': 'Product Analytics',
  '/regions': 'Regional Analytics',
  '/customers': 'Customer Analytics',
  '/reports': 'Reports',
  '/upload': 'Upload Data',
  '/cleaning': 'Data Cleaning',
  '/eda': 'Exploratory Analysis',
};

export default function Header() {
  const { darkMode, setDarkMode, notifications, markNotificationRead, selectedYear, setSelectedYear, availableYears } = useApp();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');
  const notifRef = useRef(null);
  const unread = notifications.filter(n => !n.read).length;
  const title = PAGE_TITLES[location.pathname] || 'SalesPulse';

  useEffect(() => {
    const handler = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-14 flex items-center gap-4 px-6 bg-white dark:bg-slate-900 border-b border-border-color dark:border-slate-700 sticky top-0 z-30">
      <h1 className="page-title">{title}</h1>

      {/* Search */}
      <div className="flex-1 max-w-xs ml-4">
        <div className="relative">
          <MdSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-base" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-slate-800 border border-border-color dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent dark:text-white dark:placeholder-slate-400"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Year filter (global) */}
        <select
          value={selectedYear}
          onChange={e => setSelectedYear(e.target.value)}
          className="text-sm border border-border-color dark:border-slate-600 rounded-lg px-2 py-1.5 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="all">All Years</option>
          {availableYears.map(y => (
            <option key={y} value={String(y)}>{y}</option>
          ))}
        </select>

        {/* Dark mode */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 dark:text-slate-400 transition-colors"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <MdLightMode className="text-lg" /> : <MdDarkMode className="text-lg" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 dark:text-slate-400 transition-colors relative"
          >
            <MdNotifications className="text-lg" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-10 w-72 card shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-border-color dark:border-slate-700 flex items-center justify-between">
                <span className="text-sm font-semibold text-primary dark:text-white">Notifications</span>
                {unread > 0 && <span className="badge-danger">{unread} new</span>}
              </div>
              <div className="divide-y divide-border-color dark:divide-slate-700">
                {notifications.map(n => (
                  <div key={n.id} className={`px-4 py-3 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 cursor-pointer ${!n.read ? 'bg-teal-50/40 dark:bg-teal-900/10' : ''}`}
                    onClick={() => markNotificationRead(n.id)}>
                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-gray-300' : 'bg-accent'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 dark:text-slate-300">{n.text}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                    </div>
                    {n.read && <MdCheck className="text-gray-300 text-sm shrink-0 mt-0.5" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
