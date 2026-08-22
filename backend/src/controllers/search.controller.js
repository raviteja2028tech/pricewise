import Product from '../models/Product.js';
import SearchHistory from '../models/SearchHistory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { parseNaturalLanguageQuery } from '../services/queryParser.js';
import { rankProducts, getBadges } from '../services/ranker.js';

export const searchProducts = asyncHandler(async (req, res) => {
  const {
    q = '',
    page = 1,
    limit = 20,
    brand,
    category,
    minPrice,
    maxPrice,
    minRating,
    store,
    availability,
    sort = 'best_match',
    minDiscount,
  } = req.query;

  // Parse natural language query
  const parsed = parseNaturalLanguageQuery(q);

  // Allow explicit query params to override NL-parsed values
  const effectiveBrand = brand || parsed.brand;
  const effectiveCategory = category || parsed.category;
  const effectiveMaxPrice = maxPrice ? Number(maxPrice) : parsed.maxPrice;
  const effectiveMinPrice = minPrice ? Number(minPrice) : parsed.minPrice;
  const effectiveMinRating = minRating ? Number(minRating) : parsed.minRating;

  // Build cache key
  const cacheKey = `search:${JSON.stringify({ q, page, limit, brand, category, minPrice, maxPrice, minRating, store, availability, sort, minDiscount })}`;
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.json({ ...cached, cached: true });
  }

  // Build MongoDB query
  const dbQuery = { isActive: true };
  let useTextScore = false;

  // Only use keyword $or when we don't have structured brand+category from NL parsing
  // (avoids over-filtering when "Puma shoes" → brand=Puma, category=shoes)
  const hasStructuredFilters = effectiveBrand || effectiveCategory;
  
  if (parsed.keywords.trim() && !hasStructuredFilters) {
    dbQuery.$or = [
      { title: { $regex: parsed.keywords, $options: 'i' } },
      { brand: { $regex: parsed.keywords, $options: 'i' } },
      { tags: { $in: [new RegExp(parsed.keywords, 'i')] } },
      { description: { $regex: parsed.keywords, $options: 'i' } },
    ];
  } else if (parsed.keywords.trim() && hasStructuredFilters) {
    // With structured filters present, do a broader OR across title/brand/category
    // but don't require all terms to match — brand/category filters already narrow it
    const titleWords = parsed.keywords.split(' ').filter(w => w.length > 2);
    if (titleWords.length > 0) {
      // No extra keyword filter — brand + category already handle this
    }
  }


  if (effectiveBrand) dbQuery.brand = { $regex: effectiveBrand, $options: 'i' };
  if (effectiveCategory) dbQuery.category = { $regex: effectiveCategory, $options: 'i' };
  if (parsed.subcategory && !effectiveCategory) dbQuery.subcategory = { $regex: parsed.subcategory, $options: 'i' };

  if (effectiveMaxPrice || effectiveMinPrice) {
    dbQuery.bestPrice = {};
    if (effectiveMinPrice) dbQuery.bestPrice.$gte = effectiveMinPrice;
    if (effectiveMaxPrice) dbQuery.bestPrice.$lte = effectiveMaxPrice;
  }

  if (effectiveMinRating) dbQuery.highestRating = { $gte: effectiveMinRating };
  if (minDiscount) dbQuery.bestDiscount = { $gte: Number(minDiscount) };
  if (store) dbQuery['offers.source'] = store;
  if (availability === 'in_stock') dbQuery['offers.availability'] = 'in_stock';

  // Sort
  const sortMap = {
    price_asc: { bestPrice: 1 },
    price_desc: { bestPrice: -1 },
    rating: { highestRating: -1 },
    discount: { bestDiscount: -1 },
    reviews: { totalReviews: -1 },
    newest: { createdAt: -1 },
    best_match: { highestRating: -1, totalReviews: -1 },
  };

  let sortObj = sortMap[sort] || { highestRating: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(dbQuery).sort(sortObj).skip(skip).limit(Number(limit)).lean(),
    Product.countDocuments(dbQuery),
  ]);

  // Rank and add badges for best_match
  let results = products;
  if (sort === 'best_match') {
    results = getBadges(rankProducts(products, parsed));
  }

  // Log search (non-blocking)
  SearchHistory.create({
    user: req.user?._id,
    query: q,
    parsedQuery: parsed,
    resultCount: total,
    filters: { brand, category, minPrice, maxPrice, minRating, store, availability },
    sort,
    ip: req.ip,
  }).catch(() => {});

  const response = {
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    parsedQuery: parsed,
    results,
  };

  await cacheSet(cacheKey, response, 120); // 2-min cache
  res.json(response);
});
