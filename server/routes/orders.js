import { Router } from 'express';
import Order from '../models/Order.js';
import { protect, requirePermission } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';
import { buildFilter } from '../utils/filters.js';
import { notify } from '../utils/whatsapp.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  const orders = await Order.find(buildFilter(req, 'placedBy'))
    .populate('placedBy', 'name')
    .populate('orgId', 'name')
    .sort('-createdAt');
  res.json(orders);
});

router.post('/', requirePermission('place_order'), async (req, res) => {
  const input = req.body?.items;
  const valid = Array.isArray(input) && input.length > 0 &&
    input.every((i) => i?.name && Number(i.qty) > 0 && Number(i.price) > 0);
  if (!valid) {
    return res.status(400).json({ message: 'Each item needs a name, quantity and price' });
  }

  const items = input.map((i) => ({
    name: i.name, qty: Number(i.qty), pricePaise: Math.round(Number(i.price) * 100)
  }));
  const totalPaise = items.reduce((sum, i) => sum + Math.round(i.qty * i.pricePaise), 0);

  const order = await Order.create({
    orgId: req.user.orgId, placedBy: req.user._id, items, totalPaise
  });
  await audit(req, 'ORDER_PLACED', { orderId: order._id, totalPaise });
  await notify(order.orgId, 'ORDER_PLACED',
    `*Order placed*\nOrder: ${order._id}\nAmount: ₹${(totalPaise / 100).toFixed(2)}\nBy: ${req.user.name}`);
  res.status(201).json(order);
});

router.patch('/:id/approve', requirePermission('manage_invoice'), async (req, res) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, orgId: req.user.orgId, status: 'Pending' },
    { status: 'Approved', approvedBy: req.user._id, approvedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!order) return res.status(409).json({ message: 'Pending order not found' });
  await audit(req, 'ORDER_APPROVED', { orderId: order._id });
  await notify(order.orgId, 'ORDER_APPROVED',
    `*Order approved*\nOrder: ${order._id}\nAmount: ₹${(order.totalPaise / 100).toFixed(2)}\nBy: ${req.user.name}`);
  res.json(order);
});

export default router;