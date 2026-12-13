import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  invoiceNo: { type: String, required: true, unique: true },
  orgId: { type: ObjectId, ref: 'Organization', required: true, index: true },
  orderId: { type: ObjectId, ref: 'Order', required: true, unique: true },
  items: [{ _id: false, name: String, qty: Number, pricePaise: Number }],
  totalPaise: { type: Number, required: true },
  paidPaise: { type: Number, default: 0 },
  createdBy: { type: ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('Invoice', schema);