import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  event: String,
  message: String,
  status: { type: String, enum: ['Sent', 'Simulated', 'Failed'] },
  error: String
}, { timestamps: true });

export default mongoose.model('NotificationLog', schema);