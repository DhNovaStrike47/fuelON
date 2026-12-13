import { Router } from 'express';
import Order from '../models/Order.js';
import Invoice from '../models/Invoice.js';
import { protect } from '../middleware/auth.js';
import { buildFilter } from '../utils/filters.js';

const router = Router();
router.use(protect);

async function ledger(req) {
  const orders = await Order.find(buildFilter(req, 'placedBy'))
    .populate('orgId', 'name')
    .populate('placedBy', 'name')
    .sort('-createdAt');
  const invoices = await Invoice.find({ orderId: { $in: orders.map((o) => o._id) } });
  const byOrder = new Map(invoices.map((i) => [String(i.orderId), i]));

  return orders.map((o) => {
    const inv = byOrder.get(String(o._id));
    const invoiced = inv?.totalPaise || 0;
    const paid = inv?.paidPaise || 0;
    return {
      orderId: String(o._id),
      organization: o.orgId?.name,
      placedBy: o.placedBy?.name,
      date: o.createdAt.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }),
      status: o.status,
      invoiceNo: inv?.invoiceNo || '',
      ordered: o.totalPaise / 100,
      invoiced: invoiced / 100,
      paid: paid / 100,
      balance: (invoiced - paid) / 100
    };
  });
}

router.get('/', async (req, res) => {
  const rows = await ledger(req);
  const total = (key) => rows.reduce((s, r) => s + Math.round(r[key] * 100), 0) / 100;
  res.json({
    rows,
    totals: {
      ordered: total('ordered'), invoiced: total('invoiced'),
      paid: total('paid'), balance: total('balance')
    }
  });
});

router.get('/csv', async (req, res) => {
  const rows = await ledger(req);
  const cols = ['orderId', 'organization', 'placedBy', 'date', 'status',
    'invoiceNo', 'ordered', 'invoiced', 'paid', 'balance'];
  const cell = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // blocks spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');
  res.header('Content-Type', 'text/csv; charset=utf-8');
  res.attachment('ledger.csv').send(csv);
});

export default router;