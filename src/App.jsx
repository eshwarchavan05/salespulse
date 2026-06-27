import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout/Layout';
import LoginPage from './pages/Dashboard/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import RevenuePage from './pages/Revenue/RevenuePage';
import ProductsPage from './pages/Products/ProductsPage';
import RegionsPage from './pages/Regions/RegionsPage';
import CustomersPage from './pages/Customers/CustomersPage';
import ReportsPage from './pages/Reports/ReportsPage';
import UploadPage from './pages/Upload/UploadPage';
import DataCleaningPage from './pages/DataCleaning/DataCleaningPage';
import EDAPage from './pages/EDA/EDAPage';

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
