import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';

console.log('Seed started');

try {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD missing in .env');
  }

  await connectDB();

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const result = await User.updateOne(
    { email },
    { $set: { name: 'Platform Admin', passwordHash, role: 'platform_admin', orgId: null } },
    { upsert: true }
  );

  console.log(result.upsertedCount ? 'Admin created' : 'Admin already existed, password updated');
  console.log('Login email:', email);
} catch (err) {
  console.error('Seed failed:', err.message);
} finally {
  await mongoose.disconnect();
}