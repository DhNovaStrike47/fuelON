import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['platform_admin', 'customer_admin', 'member'], required: true },
  orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
  permissions: [{ type: String, enum: ['place_order', 'manage_invoice', 'record_payment'] }]
}, { timestamps: true });

export default mongoose.model('User', schema);