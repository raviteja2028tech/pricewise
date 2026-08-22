import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema({
  source: {
    type: String,
    enum: ['amazon', 'flipkart', 'myntra', 'ajio', 'puma'],
    required: true,
  },
  sourceProductId: { type: String, required: true },
  url: { type: String, required: true },
  price: { type: Number, required: true },
  mrp: { type: Number },
  discount: { type: Number, default: 0 },
  availability: {
    type: String,
    enum: ['in_stock', 'out_of_stock', 'limited', 'unknown'],
    default: 'unknown',
  },
  rating: { type: Number, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now },
  isDemoData: { type: Boolean, default: false },
});

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, index: true },
  brand: { type: String, required: true, trim: true, index: true },
  category: { type: String, required: true, lowercase: true, index: true },
  subcategory: { type: String, lowercase: true },
  description: { type: String },
  images: [{ type: String }],
  specifications: { type: Map, of: mongoose.Schema.Types.Mixed },
  tags: [{ type: String, lowercase: true }],

  // Best price across all offers (denormalized for search performance)
  bestPrice: { type: Number, index: true },
  bestMrp: { type: Number },
  bestDiscount: { type: Number },
  bestSource: { type: String },
  highestRating: { type: Number },
  totalReviews: { type: Number },

  // All store offers
  offers: [offerSchema],

  // Price stats
  lowestEverPrice: { type: Number },
  highestEverPrice: { type: Number },
  averagePrice: { type: Number },

  isActive: { type: Boolean, default: true },
  isDemoData: { type: Boolean, default: false },
}, { timestamps: true });

// Text index for search
productSchema.index({ title: 'text', brand: 'text', category: 'text', tags: 'text' });
productSchema.index({ bestPrice: 1, brand: 1, category: 1 });

// Auto-generate slug and compute best offer before save
productSchema.pre('save', function (next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-')
      + '-' + Date.now().toString(36);
  }
  this.computeBestOffer();
  next();
});

productSchema.methods.computeBestOffer = function () {
  if (!this.offers || this.offers.length === 0) return;
  const inStock = this.offers.filter(o => o.availability !== 'out_of_stock');
  const sorted = (inStock.length ? inStock : this.offers).sort((a, b) => a.price - b.price);
  this.bestPrice = sorted[0].price;
  this.bestMrp = sorted[0].mrp;
  this.bestDiscount = sorted[0].discount;
  this.bestSource = sorted[0].source;
  this.highestRating = Math.max(...this.offers.map(o => o.rating || 0));
  this.totalReviews = this.offers.reduce((sum, o) => sum + (o.reviewCount || 0), 0);
};

export default mongoose.model('Product', productSchema);
