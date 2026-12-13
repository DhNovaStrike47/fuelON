import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  orgId: { type: ObjectId, ref: 'Organization', required: true, index: true },
  invoiceId: { type: ObjectId, ref: 'Invoice', required: true },
  mode: { type: String, enum: ['UPI', 'NEFT', 'Cheque', 'Cash'], required: true },
  reference: String,
  amountPaise: { type: Number, required: true },
  date: { type: Date, required: true },
  recordedBy: { type: ObjectId, ref: 'User', required: true }
}, { timestamps: true });

// The same reference/UTR cannot be entered twice in one organisation
schema.index(
  { orgId: 1, reference: 1 },
  { unique: true, partialFilterExpression: { reference: { $type: 'string' } } }
);

export default mongoose.model('Payment', schema);