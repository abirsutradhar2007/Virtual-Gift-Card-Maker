import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { _id: false },
);

const audioSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    originalName: { type: String, required: true, maxlength: 255 },
  },
  { _id: false },
);

const giftSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    makerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    recipientName: { type: String, required: true, trim: true, maxlength: 100 },
    wishStatement: { type: String, default: '', trim: true, maxlength: 300 },
    heroImage: { type: mediaSchema, required: true },
    photos: {
      type: [photoSchema],
      default: [],
      validate: [
        (photos) => photos.length >= 1 && photos.length <= 10,
        'A gift must have between 1 and 10 photos.',
      ],
    },
    letter: { type: String, default: '', trim: true, maxlength: 10000 },
    audio: { type: audioSchema, default: undefined },
    surprise: {
      enabled: { type: Boolean, default: false },
      question: { type: String, default: '', trim: true, maxlength: 500 },
      noButtonEnabled: { type: Boolean, default: false },
    },
    accessCodeHash: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: ['active', 'disabled'],
      default: 'active',
      required: true,
    },
  },
  { timestamps: true },
);

const Gift = mongoose.models.Gift || mongoose.model('Gift', giftSchema);

export default Gift;
