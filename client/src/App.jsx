import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Orders from './pages/Orders';
import Invoices from './pages/Invoices';
import Payments from './pages/Payments';
import Reconciliation from './pages/Reconciliation';
import Logs from './pages/Logs';
import Organizations from './pages/Organizations';
import Team from './pages/Team';

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/orders" /> : <Login />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/orders" element={<Orders />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/reconciliation" element={<Reconciliation />} />
        <Route path="/logs" element={<Logs />} />
        <Route path="/organizations" element={<ProtectedRoute roles={['platform_admin']}><Organizations /></ProtectedRoute>} />
        <Route path="/team" element={<ProtectedRoute roles={['customer_admin']}><Team /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/orders" />} />
    </Routes>
  );
}