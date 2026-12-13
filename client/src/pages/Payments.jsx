import { useEffect, useRef, useState } from 'react';
import api, { showError } from '../api';
import { useAuth } from '../context/AuthContext';

const money = (p) => `₹${(p / 100).toLocaleString('en-IN')}`;
const today = () => new Date().toLocaleDateString('en-CA');
const blank = () => ({ invoiceId: '', mode: 'UPI', reference: '', amount: '', date: today() });

export default function Payments() {
  const { user, can } = useAuth();
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const load = () =>
    Promise.all([api.get('/payments'), api.get('/invoices')])
      .then(([p, i]) => { setPayments(p.data); setInvoices(i.data); })
      .catch(showError);
  useEffect(() => { load(); }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await api.post('/payments', form);
      setForm(blank());
      await load();
    } catch (err) {
      showError(err);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <>
      {user.role !== 'platform_admin' && can('record_payment') && (
        <form onSubmit={submit} className="card flex flex-wrap gap-2">
          <select className="input" required value={form.invoiceId} onChange={set('invoiceId')}>
            <option value="">Select invoice</option>
            {invoices.filter((i) => i.totalPaise > i.paidPaise).map((i) => (
              <option key={i._id} value={i._id}>…{i.invoiceNo.slice(-6)} (due {money(i.totalPaise - i.paidPaise)})</option>
            ))}
          </select>
          <select className="input" value={form.mode} onChange={set('mode')}>
            {['UPI', 'NEFT', 'Cheque', 'Cash'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <input className="input" placeholder="Reference / UTR" required={form.mode !== 'Cash'} value={form.reference} onChange={set('reference')} />
          <input className="input" type="number" min="0.01" step="0.01" placeholder="Amount ₹" required value={form.amount} onChange={set('amount')} />
          <input className="input" type="date" required value={form.date} onChange={set('date')} />
          <button className="btn disabled:opacity-50" disabled={busy}>{busy ? 'Please wait...' : 'Record payment'}</button>
        </form>
      )}
      <div className="card">
        <table className="w-full">
          <thead><tr><th>Date</th><th>Organisation</th><th>Invoice</th><th>Mode</th><th>Reference</th><th>Amount</th><th>Recorded by</th></tr></thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id}>
                <td>{new Date(p.date).toLocaleDateString('en-IN')}</td>
                <td>{p.orgId?.name}</td>
                <td>…{p.invoiceId?.invoiceNo.slice(-6)}</td>
                <td>{p.mode}</td>
                <td>{p.reference || '-'}</td>
                <td>{money(p.amountPaise)}</td>
                <td>{p.recordedBy?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}