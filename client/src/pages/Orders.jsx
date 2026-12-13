import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { showError } from '../api';
import { useAuth } from '../context/AuthContext';

const blank = { name: '', qty: '', price: '' };
const badge = {
  Pending: 'bg-amber-100 text-amber-800',
  Approved: 'bg-sky-100 text-sky-800',
  Invoiced: 'bg-emerald-100 text-emerald-800'
};

export default function Orders() {
  const { user, can } = useAuth();
  const isPlatform = user.role === 'platform_admin';
  const canInvoice = !isPlatform && can('manage_invoice');
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([blank]);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false); // blocks a second click immediately

  const load = () => api.get('/orders').then((r) => setOrders(r.data)).catch(showError);
  useEffect(() => { load(); }, []);

  const run = async (task) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await task();
      await load();
    } catch (err) {
      showError(err);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const change = (i, key, value) =>
    setItems(items.map((it, n) => (n === i ? { ...it, [key]: value } : it)));

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post('/orders', { items });
      setItems([blank]);
    });
  };

  const action = (o) => {
    if (o.status === 'Invoiced') {
      return <Link to="/invoices" className="text-blue-700 font-medium underline">View invoice</Link>;
    }
    if (!canInvoice) {
      return <span className="text-slate-500 text-sm">{o.status === 'Pending' ? 'Awaiting approval' : 'Awaiting invoice'}</span>;
    }
    const isPending = o.status === 'Pending';
    return (
      <button
        className="btn disabled:opacity-50"
        disabled={busy}
        onClick={() => run(() => (isPending
          ? api.patch(`/orders/${o._id}/approve`)
          : api.post('/invoices', { orderId: o._id })))}
      >
        {isPending ? 'Approve' : 'Create invoice'}
      </button>
    );
  };

  return (
    <>
      {!isPlatform && can('place_order') && (
        <form onSubmit={submit} className="card">
          {items.map((it, i) => (
            <div key={i} className="flex flex-wrap gap-2 mb-2">
              <input className="input" placeholder="Item" required value={it.name} onChange={(e) => change(i, 'name', e.target.value)} />
              <input className="input" type="number" min="0.01" step="0.01" placeholder="Qty" required value={it.qty} onChange={(e) => change(i, 'qty', e.target.value)} />
              <input className="input" type="number" min="0.01" step="0.01" placeholder="Price ₹" required value={it.price} onChange={(e) => change(i, 'price', e.target.value)} />
            </div>
          ))}
          <button type="button" className="mr-4 text-blue-600" onClick={() => setItems([...items, blank])}>+ Add item</button>
          <button className="btn disabled:opacity-50" disabled={busy}>{busy ? 'Please wait...' : 'Place order'}</button>
        </form>
      )}

      <div className="card">
        <table className="w-full">
          <thead><tr><th>Organisation</th><th>Placed by</th><th>Time</th><th>Items</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{o.orgId?.name}</td>
                <td>{o.placedBy?.name}</td>
                <td>{new Date(o.createdAt).toLocaleString('en-IN')}</td>
                <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</td>
                <td>₹{(o.totalPaise / 100).toLocaleString('en-IN')}</td>
                <td><span className={`px-2 py-1 rounded-full text-xs font-semibold ${badge[o.status]}`}>{o.status}</span></td>
                <td>{action(o)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}