import { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout/Layout';
import LoginPage from './pages/Dashboard/LoginPage';

// each page (and the chart code it needs) is fetched on first visit
const DashboardPage = lazy(() => import('./pages/Dashboard/DashboardPage'));
const RevenuePage = lazy(() => import('./pages/Revenue/RevenuePage'));
const ProductsPage = lazy(() => import('./pages/Products/ProductsPage'));
const RegionsPage = lazy(() => import('./pages/Regions/RegionsPage'));
const CustomersPage = lazy(() => import('./pages/Customers/CustomersPage'));
const ReportsPage = lazy(() => import('./pages/Reports/ReportsPage'));
const UploadPage = lazy(() => import('./pages/Upload/UploadPage'));
const DataCleaningPage = lazy(() => import('./pages/DataCleaning/DataCleaningPage'));
const EDAPage = lazy(() => import('./pages/EDA/EDAPage'));

function ProtectedRoute({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useApp();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="revenue" element={<RevenuePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="regions" element={<RegionsPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="cleaning" element={<DataCleaningPage />} />
        <Route path="eda" element={<EDAPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
