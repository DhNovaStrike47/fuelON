import AuditLog from '../models/AuditLog.js';

export const audit = (req, action, details, orgId = req.user.orgId) =>
  AuditLog.create({ orgId, userId: req.user._id, action, details });