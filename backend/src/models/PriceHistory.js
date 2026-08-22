import mongoose from 'mongoose';

const priceHistorySchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  source: {
    type: String,
    enum: ['amazon', 'flipkart', 'myntra', 'ajio', 'puma'],
    required: true,
  },
  price: { type: Number, required: true },
  mrp: { type: Number },
  discount: { type: Number },
  availability: { type: String },
  recordedAt: { type: Date, default: Date.now, index: true },
}, { timestamps: false });

priceHistorySchema.index({ product: 1, source: 1, recordedAt: -1 });

export default mongoose.model('PriceHistory', priceHistorySchema);
