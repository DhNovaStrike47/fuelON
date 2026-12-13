import { useEffect, useState } from 'react';
import api, { showError } from '../api';

const money = (p) => `₹${(p / 100).toLocaleString('en-IN')}`;

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  useEffect(() => { api.get('/invoices').then((r) => setInvoices(r.data)).catch(showError); }, []);

  if (!invoices.length) return <p className="card">No invoices yet.</p>;

  return invoices.map((inv) => (
    <div key={inv._id} className="card">
      <b>{inv.invoiceNo}</b>
      <p>{inv.orgId?.name} · {new Date(inv.createdAt).toLocaleDateString('en-IN')} · By {inv.createdBy?.name}</p>
      <table className="w-full my-2">
        <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
        <tbody>
          {inv.items.map((i, n) => (
            <tr key={n}>
              <td>{i.name}</td><td>{i.qty}</td><td>{money(i.pricePaise)}</td>
              <td>{money(Math.round(i.qty * i.pricePaise))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Total: <b>{money(inv.totalPaise)}</b> · Paid: {money(inv.paidPaise)} · Balance: <b>{money(inv.totalPaise - inv.paidPaise)}</b></p>
    </div>
  ));
}