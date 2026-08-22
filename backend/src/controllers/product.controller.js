import Product from '../models/Product.js';
import PriceHistory from '../models/PriceHistory.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { cacheGet, cacheSet } from '../config/redis.js';

export const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, brand, minPrice, maxPrice, sort } = req.query;
  const query = { isActive: true };
  if (category) query.category = { $regex: category, $options: 'i' };
  if (brand) query.brand = { $regex: brand, $options: 'i' };
  if (minPrice || maxPrice) {
    query.bestPrice = {};
    if (minPrice) query.bestPrice.$gte = Number(minPrice);
    if (maxPrice) query.bestPrice.$lte = Number(maxPrice);
  }

  const sortMap = {
    price_asc: { bestPrice: 1 },
    price_desc: { bestPrice: -1 },
    rating: { highestRating: -1 },
    discount: { bestDiscount: -1 },
    reviews: { totalReviews: -1 },
  };
  const sortObj = sortMap[sort] || { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(query).sort(sortObj).skip(skip).limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    results: products,
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const cacheKey = `product:${id}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json({ success: true, product: cached, cached: true });

  const product = await Product.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }],
    isActive: true,
  });
  if (!product) throw new AppError('Product not found', 404);

  await cacheSet(cacheKey, product, 300);
  res.json({ success: true, product });
});

export const getProductHistory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { days = 30, source } = req.query;

  const product = await Product.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }],
  });
  if (!product) throw new AppError('Product not found', 404);

  const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);
  const query = { product: product._id, recordedAt: { $gte: since } };
  if (source) query.source = source;

  const history = await PriceHistory.find(query).sort({ recordedAt: 1 });

  // Compute stats
  const prices = history.map(h => h.price);
  const stats = prices.length ? {
    current: prices[prices.length - 1],
    lowest: Math.min(...prices),
    highest: Math.max(...prices),
    average: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
  } : null;

  res.json({ success: true, history, stats, days: Number(days) });
});

export const compareProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }],
  });
  if (!product) throw new AppError('Product not found', 404);

  // Compute comparison with recommendation labels
  const offers = product.offers.map(offer => {
    return { ...offer.toObject() };
  });

  if (offers.length) {
    const minPrice = Math.min(...offers.map(o => o.price));
    const maxRating = Math.max(...offers.map(o => o.rating || 0));
    const maxReviews = Math.max(...offers.map(o => o.reviewCount || 0));
    const maxDiscount = Math.max(...offers.map(o => o.discount || 0));

    offers.forEach(o => {
      o.badges = [];
      if (o.price === minPrice) o.badges.push('best_price');
      if (o.rating === maxRating && o.rating > 0) o.badges.push('highest_rated');
      if (o.reviewCount === maxReviews && o.reviewCount > 0) o.badges.push('most_reviewed');
      if (o.discount === maxDiscount && o.discount > 0) o.badges.push('biggest_discount');
    });
  }

  res.json({ success: true, product: { _id: product._id, title: product.title, slug: product.slug, images: product.images, brand: product.brand }, offers });
});
