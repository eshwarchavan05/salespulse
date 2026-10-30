import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SkeletonCard, SkeletonChart } from '../Cards/Skeleton';

function PageFallback() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map(i => <SkeletonCard key={i} />)}
      </div>
      <SkeletonChart />
    </div>
  );
}
import Sidebar from './Sidebar';
import Header from './Header';

const TITLES = {
  '/dashboard': 'Overview',
  '/revenue': 'Revenue',
  '/products': 'Products',
  '/regions': 'Regions',
  '/customers': 'Customers',
  '/reports': 'Reports',
  '/upload': 'Upload Data',
  '/cleaning': 'Data Cleaning',
  '/eda': 'EDA',
};

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = TITLES[pathname] ? `${TITLES[pathname]} · SalesPulse` : 'SalesPulse';
  }, [pathname]);

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
