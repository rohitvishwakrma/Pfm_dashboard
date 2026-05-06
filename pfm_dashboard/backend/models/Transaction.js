import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true,
  },
  plaidTransactionId: {
    type: String,
    sparse: true,
    unique: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  merchantName: String,
  category: {
    type: [String],
    default: ['Uncategorized'],
  },
  categoryId: String,
  pending: {
    type: Boolean,
    default: false,
  },
  isManual: {
    type: Boolean,
    default: false,
  },
  notes: String,
}, {
  timestamps: true,
});

// Index for efficient queries
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ account: 1, date: -1 });
transactionSchema.index({ category: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;