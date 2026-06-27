import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  MdDashboard, MdTrendingUp, MdInventory, MdMap, MdPeople,
  MdDescription, MdUpload, MdCleaningServices, MdBarChart,
  MdLogout, MdBolt
} from 'react-icons/md';

const navItems = [
  { to: '/dashboard', icon: MdDashboard, label: 'Overview' },
  { to: '/revenue', icon: MdTrendingUp, label: 'Revenue' },
  { to: '/products', icon: MdInventory, label: 'Products' },
  { to: '/regions', icon: MdMap, label: 'Regions' },
  { to: '/customers', icon: MdPeople, label: 'Customers' },
  { to: '/reports', icon: MdDescription, label: 'Reports' },
];

const dataItems = [
  { to: '/upload', icon: MdUpload, label: 'Upload Data' },
  { to: '/cleaning', icon: MdCleaningServices, label: 'Data Cleaning' },
  { to: '/eda', icon: MdBarChart, label: 'EDA' },
];

export default function Sidebar() {
  const { user, logout, darkMode } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col bg-white dark:bg-slate-900 border-r border-border-color dark:border-slate-700">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5 border-b border-border-color dark:border-slate-700">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
          <MdBolt className="text-white text-lg" />
        </div>
        <div>
          <span className="text-base font-bold text-primary dark:text-white tracking-tight">SalesPulse</span>
          <span className="block text-[10px] text-gray-400 -mt-0.5 font-medium uppercase tracking-widest">Analytics</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="label px-3 mb-2 mt-1">Main</p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon className="text-lg shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        <p className="label px-3 mb-2 mt-4">Data Tools</p>
        {dataItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon className="text-lg shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-border-color dark:border-slate-700">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {user?.avatar || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-primary dark:text-white truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email || ''}</p>
          </div>
          <button onClick={handleLogout} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-danger transition-colors" title="Sign out">
            <MdLogout className="text-base" />
          </button>
        </div>
      </div>
    </aside>
  );
}
