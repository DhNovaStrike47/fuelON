import { Router } from 'express';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';
import { buildFilter } from '../utils/filters.js';
import { notify } from '../utils/whatsapp.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  const payments = await Payment.find(buildFilter(req, 'recordedBy'))
    .populate('orgId', 'name')
    .populate('invoiceId', 'invoiceNo')
    .populate('recordedBy', 'name')
    .sort('-createdAt');
  res.json(payments);
});

router.post('/', requirePermission('record_payment'), async (req, res) => {
  const { invoiceId, mode, reference, amount, date } = req.body || {};
  const amountPaise = Math.round(Number(amount) * 100);
  const ref = String(reference || '').trim().toUpperCase() || undefined;
  const paidOn = new Date(date);

  if (!['UPI', 'NEFT', 'Cheque', 'Cash'].includes(mode) || !(amountPaise > 0) || isNaN(paidOn)) {
    return res.status(400).json({ message: 'Valid mode, amount and date are required' });
  }
  if (mode !== 'Cash' && !ref) {
    return res.status(400).json({ message: 'Reference/UTR number is required' });
  }

  // Check and update in one step, so two requests cannot overpay
  const invoice = await Invoice.findOneAndUpdate(
    {
      _id: invoiceId, orgId: req.user.orgId,
      $expr: { $lte: [{ $add: ['$paidPaise', amountPaise] }, '$totalPaise'] }
    },
    { $inc: { paidPaise: amountPaise } },
    { returnDocument: 'after' }
  );
  if (!invoice) return res.status(409).json({ message: 'Invoice not found or amount exceeds balance' });

  let payment;
  try {
    payment = await Payment.create({
      orgId: invoice.orgId, invoiceId: invoice._id, mode, reference: ref,
      amountPaise, date: paidOn, recordedBy: req.user._id
    });
  } catch (err) {
    await Invoice.updateOne({ _id: invoice._id }, { $inc: { paidPaise: -amountPaise } });
    throw err;
  }

  const balance = (invoice.totalPaise - invoice.paidPaise) / 100;
  await audit(req, 'PAYMENT_RECORDED', { invoiceNo: invoice.invoiceNo, amountPaise, mode });
  await notify(invoice.orgId, 'PAYMENT_RECORDED',
    `*Payment recorded*\nInvoice: ${invoice.invoiceNo}\nPaid: ₹${(amountPaise / 100).toFixed(2)} (${mode})\nBalance: ₹${balance.toFixed(2)}`);
  res.status(201).json(payment);
});

export default router;