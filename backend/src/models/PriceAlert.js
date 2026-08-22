import mongoose from 'mongoose';

const priceAlertSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  targetPrice: { type: Number, required: true },
  currentPrice: { type: Number },
  isActive: { type: Boolean, default: true },
  isTriggered: { type: Boolean, default: false },
  triggeredAt: { type: Date },
  notificationEmail: { type: String },
  source: { type: String }, // specific source or 'any'
}, { timestamps: true });

priceAlertSchema.index({ isActive: 1, product: 1 });

export default mongoose.model('PriceAlert', priceAlertSchema);
