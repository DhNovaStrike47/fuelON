import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div>
      <nav className="bg-slate-900 text-white p-4 flex flex-wrap gap-4">
        <b>FuelON Portal</b>
        <NavLink to="/orders">Orders</NavLink>
        <NavLink to="/invoices">Invoices</NavLink>
        <NavLink to="/payments">Payments</NavLink>
        <NavLink to="/reconciliation">Reconciliation</NavLink>
        <NavLink to="/logs">Logs</NavLink>
        {user.role === 'platform_admin' && <NavLink to="/organizations">Organisations</NavLink>}
        {user.role === 'customer_admin' && <NavLink to="/team">Team</NavLink>}
        <button className="ml-auto cursor-pointer" onClick={logout}>{user.name} · Logout</button>
      </nav>
      <main className="max-w-5xl mx-auto p-4"><Outlet /></main>
    </div>
  );
}