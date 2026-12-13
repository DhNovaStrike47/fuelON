import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-full text-sm transition ${
    isActive ? 'bg-white text-slate-900 font-semibold shadow' : 'text-slate-300 hover:bg-white/10 hover:text-white'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();
  const links = [
    ['/orders', 'Orders'],
    ['/invoices', 'Invoices'],
    ['/payments', 'Payments'],
    ['/reconciliation', 'Reconciliation'],
    ['/logs', 'Logs'],
    ...(user.role === 'platform_admin' ? [['/organizations', 'Organisations']] : []),
    ...(user.role === 'customer_admin' ? [['/team', 'Team']] : [])
  ];

  return (
    <div>
      <nav className="sticky top-0 z-10 bg-slate-900 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-2">
          <span className="text-lg font-bold mr-4">⛽ FuelON <span className="text-indigo-400">Portal</span></span>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={linkClass}>{label}</NavLink>
          ))}
          <div className="ml-auto flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-indigo-500 grid place-items-center font-bold">
              {user.name[0].toUpperCase()}
            </span>
            <span className="text-sm">{user.name}</span>
            <button className="text-sm text-slate-300 hover:text-red-300 cursor-pointer" onClick={logout}>Logout</button>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto p-4 pt-6"><Outlet /></main>
    </div>
  );
}