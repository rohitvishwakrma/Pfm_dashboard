import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  plaidAccountId: {
    type: String,
    required: true,
    unique: true,
  },
  plaidItemId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  officialName: String,
  type: {
    type: String,
    enum: ['depository', 'credit', 'loan', 'investment', 'other'],
    required: true,
  },
  subtype: String,
  mask: String,
  currentBalance: {
    type: Number,
    default: 0,
  },
  availableBalance: Number,
  currency: {
    type: String,
    default: 'USD',
  },
  plaidAccessToken: {
    type: String,
    required: true,
    select: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

const Account = mongoose.model('Account', accountSchema);
export default Account;