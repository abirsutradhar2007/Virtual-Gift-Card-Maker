import mongoose from 'mongoose';

const giftResponseSchema = new mongoose.Schema({
  giftId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gift',
    required: true,
  },
  viewerSessionId: { type: String, required: true, trim: true },
  answer: { type: String, enum: ['yes', 'no'] },
  thankYouMessage: { type: String, trim: true, maxlength: 2000 },
  submittedAt: { type: Date, default: Date.now, required: true },
});

giftResponseSchema.index({ giftId: 1, viewerSessionId: 1 }, { unique: true });

const GiftResponse = mongoose.models.GiftResponse
  || mongoose.model('GiftResponse', giftResponseSchema);

export default GiftResponse;
