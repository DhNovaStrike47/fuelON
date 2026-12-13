import { Router } from 'express';
import Order from '../models/Order.js';
import Invoice from '../models/Invoice.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';
import { buildFilter } from '../utils/filters.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  const invoices = await Invoice.find(buildFilter(req, 'createdBy'))
    .populate('orgId', 'name')
    .populate('createdBy', 'name')
    .sort('-createdAt');
  res.json(invoices);
});

router.post('/', requirePermission('manage_invoice'), async (req, res) => {
  // Changing the status first stops two invoices for one order
  const order = await Order.findOneAndUpdate(
    { _id: req.body?.orderId, orgId: req.user.orgId, status: 'Approved' },
    { status: 'Invoiced' },
    { returnDocument: 'after' }
  );
  if (!order) return res.status(409).json({ message: 'Approved order not found' });

  let invoice;
  try {
    invoice = await Invoice.create({
      invoiceNo: `INV-${order._id.toString().toUpperCase()}`,
      orgId: order.orgId,
      orderId: order._id,
      items: order.items,
      totalPaise: order.totalPaise,
      createdBy: req.user._id
    });
  } catch (err) {
    await Order.updateOne({ _id: order._id }, { status: 'Approved' });
    throw err;
  }
  await audit(req, 'INVOICE_CREATED', { invoiceNo: invoice.invoiceNo });
  res.status(201).json(invoice);
});

export default router;