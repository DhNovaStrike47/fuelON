import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { protect, requireRole } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(protect, requireRole('customer_admin'));

router.get('/', async (req, res) =>
  res.json(await User.find({ orgId: req.user.orgId }).select('-passwordHash')));

router.post('/', async (req, res) => {
  const { name, email, password, permissions = [] } = req.body || {};
  if (!name || !email || String(password || '').length < 8) {
    return res.status(400).json({ message: 'Name, email and 8+ character password required' });
  }
  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({ name, email, passwordHash, permissions, role: 'member', orgId: req.user.orgId });
  await audit(req, 'MEMBER_ADDED', { email: user.email, permissions });
  res.status(201).json({ _id: user._id, name, email: user.email, permissions: user.permissions });
});

router.patch('/:id/permissions', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, orgId: req.user.orgId, role: 'member' });
  if (!user) return res.status(404).json({ message: 'Member not found' });
  const before = [...user.permissions];
  user.permissions = req.body?.permissions || [];
  await user.save();
  await audit(req, 'PERMISSIONS_CHANGED', { email: user.email, before, after: [...user.permissions] });
  res.json({ _id: user._id, permissions: user.permissions });
});

export default router;