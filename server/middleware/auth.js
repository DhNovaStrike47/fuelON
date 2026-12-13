import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-passwordHash');
    if (!req.user) throw new Error();
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
}

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Not allowed' });

export const requirePermission = (perm) => (req, res, next) =>
  req.user.role === 'customer_admin' || req.user.permissions.includes(perm)
    ? next()
    : res.status(403).json({ message: 'Permission denied' });