import { useEffect, useState } from 'react';
import api, { showError } from '../api';
import { useAuth } from '../context/AuthContext';

const money = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;

export default function Reconciliation() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({ orgId: '', status: '', userId: '', from: '', to: '' });
  const [data, setData] = useState({ rows: [], totals: {} });
  const [orders, setOrders] = useState([]);

  // used only to fill the organisation and user dropdowns
  useEffect(() => { api.get('/orders').then((r) => setOrders(r.data)).catch(showError); }, []);
  useEffect(() => {
    api.get('/reports', { params: filters }).then((r) => setData(r.data)).catch(showError);
  }, [filters]);

  const unique = (key) => [...new Map(orders.filter((o) => o[key]).map((o) => [o[key]._id, o[key]])).values()];
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  const exportCsv = async () => {
    try {
      const res = await api.get('/reports/csv', { params: filters, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ledger.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showError(err);
    }
  };

  return (
    <>
      <div className="card flex flex-wrap gap-2">
        {user.role === 'platform_admin' && (
          <select className="input" value={filters.orgId} onChange={set('orgId')}>
            <option value="">All organisations</option>
            {unique('orgId').map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
          </select>
        )}
        <select className="input" value={filters.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {['Pending', 'Approved', 'Invoiced'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={filters.userId} onChange={set('userId')}>
          <option value="">All users</option>
          {unique('placedBy').map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
        </select>
        <label>From <input className="input" type="date" value={filters.from} onChange={set('from')} /></label>
        <label>To <input className="input" type="date" value={filters.to} onChange={set('to')} /></label>
        <button className="btn" onClick={exportCsv}>Export CSV</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[['Ordered', 'ordered'], ['Invoiced', 'invoiced'], ['Paid', 'paid'], ['Balance Due', 'balance']].map(([label, key]) => (
          <div key={key} className="card">
            <p>{label}</p>
            <b className="text-xl">{money(data.totals[key])}</b>
          </div>
        ))}
      </div>

      <div className="card">
        <table className="w-full">
          <thead><tr><th>Date</th><th>Organisation</th><th>Placed by</th><th>Status</th><th>Ordered</th><th>Invoiced</th><th>Paid</th><th>Balance</th></tr></thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.orderId}>
                <td>{r.date}</td><td>{r.organization}</td><td>{r.placedBy}</td><td>{r.status}</td>
                <td>{money(r.ordered)}</td><td>{money(r.invoiced)}</td><td>{money(r.paid)}</td><td>{money(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}