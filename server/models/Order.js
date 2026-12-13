import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  orgId: { type: ObjectId, ref: 'Organization', required: true, index: true },
  placedBy: { type: ObjectId, ref: 'User', required: true },
  items: [{ _id: false, name: String, qty: Number, pricePaise: Number }],
  totalPaise: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Invoiced'], default: 'Pending' },
  approvedBy: { type: ObjectId, ref: 'User' },
  approvedAt: Date
}, { timestamps: true });

export default mongoose.model('Order', schema);