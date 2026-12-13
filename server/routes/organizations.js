import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { protect, requireRole } from '../middleware/auth.js';
import { audit } from '../utils/audit.js';

const router = Router();
router.use(protect, requireRole('platform_admin'));

router.get('/', async (req, res) => res.json(await Organization.find().sort('name')));

router.post('/', async (req, res) => {
  const { name, adminName, adminEmail, adminPassword } = req.body || {};
  if (!name || !adminName || !adminEmail || String(adminPassword || '').length < 8) {
    return res.status(400).json({ message: 'All fields required; password min 8 characters' });
  }
  const org = await Organization.create({ name });
  try {
    const passwordHash = await bcrypt.hash(String(adminPassword), 10);
    await User.create({ name: adminName, email: adminEmail, passwordHash, role: 'customer_admin', orgId: org._id });
  } catch (err) {
    await org.deleteOne(); // don't leave an organisation without an admin
    throw err;
  }
  await audit(req, 'ORG_CREATED', { name }, org._id);
  res.status(201).json(org);
});

export default router;