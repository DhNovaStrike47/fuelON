import { Router } from 'express';
import AuditLog from '../models/AuditLog.js';
import NotificationLog from '../models/NotificationLog.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const scope = (req) => (req.user.role === 'platform_admin' ? {} : { orgId: req.user.orgId });

router.get('/notifications', async (req, res) =>
  res.json(await NotificationLog.find(scope(req)).sort('-createdAt').limit(100)));

router.get('/audit', requireRole('platform_admin', 'customer_admin'), async (req, res) =>
  res.json(await AuditLog.find(scope(req)).populate('userId', 'name').sort('-createdAt').limit(100)));

export default router;