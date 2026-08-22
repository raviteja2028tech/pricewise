import Product from '../models/Product.js';
import SearchHistory from '../models/SearchHistory.js';
import PriceHistory from '../models/PriceHistory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { parseNaturalLanguageQuery } from '../services/queryParser.js';
import { rankProducts, getBadges } from '../services/ranker.js';
import { searchAllSources, getAuthorizedSources } from '../services/sources/index.js';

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

  // STEP 1: Dynamic Discovery — Search external connected sources in parallel
  const liveOffers = await searchAllSources(q, parsed);

  // STEP 2: Ingest discovered live offers into canonical MongoDB products
  if (liveOffers.length > 0) {
    for (const offer of liveOffers) {
      try {
        const slug = `${offer.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
        let product = await Product.findOne({ title: offer.title });
        if (!product) {
          product = await Product.create({
            title: offer.title,
            slug,
            brand: offer.brand || 'Generic',
            category: effectiveCategory || offer.category || 'general',
            description: offer.title,
            images: [offer.image],
            offers: [offer],
            bestPrice: offer.price,
            bestMrp: offer.mrp,
            bestDiscount: offer.discount,
            bestSource: offer.source,
            highestRating: offer.rating,
            totalReviews: offer.reviewCount,
            isDemoData: offer.isDemoData,
          });
        } else {
          // Update existing canonical product offer
          const existingOfferIdx = product.offers.findIndex(o => o.source === offer.source);
          if (existingOfferIdx >= 0) product.offers[existingOfferIdx] = offer;
          else product.offers.push(offer);
          product.bestPrice = Math.min(...product.offers.map(o => o.price));
          await product.save();
        }

        // Record price history entry
        await PriceHistory.create({
          product: product._id,
          source: offer.source,
          price: offer.price,
          mrp: offer.mrp,
          recordedAt: new Date(),
        });
      } catch (err) {
        console.warn('Error ingesting live offer to MongoDB:', err.message);
      }
    }
  }

  // STEP 3: Query MongoDB canonical catalog
  const dbQuery = { isActive: true };
  const hasStructuredFilters = effectiveBrand || effectiveCategory;

  if (parsed.keywords.trim() && !hasStructuredFilters) {
    dbQuery.$or = [
      { title: { $regex: parsed.keywords, $options: 'i' } },
      { brand: { $regex: parsed.keywords, $options: 'i' } },
      { tags: { $in: [new RegExp(parsed.keywords, 'i')] } },
      { description: { $regex: parsed.keywords, $options: 'i' } },
    ];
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

  const [products, totalCount] = await Promise.all([
    Product.find(dbQuery).sort(sortObj).skip(skip).limit(Number(limit)).lean(),
    Product.countDocuments(dbQuery),
  ]);

  let total = totalCount;
  let results = products;

  // Fallback to liveOffers directly if DB returns 0 items for unstocked categories
  if (results.length === 0 && liveOffers.length > 0) {
    let filteredLive = liveOffers;
    if (effectiveMaxPrice) filteredLive = filteredLive.filter(o => o.price <= effectiveMaxPrice);
    if (effectiveMinPrice) filteredLive = filteredLive.filter(o => o.price >= effectiveMinPrice);
    if (effectiveMinRating) filteredLive = filteredLive.filter(o => o.rating >= effectiveMinRating);

    results = filteredLive.map(offer => ({
      _id: offer.sourceProductId,
      title: offer.title,
      brand: offer.brand,
      category: offer.category,
      bestPrice: offer.price,
      bestMrp: offer.mrp,
      bestDiscount: offer.discount,
      bestSource: offer.source,
      highestRating: offer.rating,
      totalReviews: offer.reviewCount,
      images: [offer.image],
      offers: [offer],
      isDemoData: offer.isDemoData,
      badges: ['best_price'],
    }));
    total = results.length;
  }

  // Rank and add badges for best_match
  if (sort === 'best_match' && products.length > 0) {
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

  const authorizedSources = getAuthorizedSources();

  const response = {
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 0,
    parsedQuery: parsed,
    results,
    authorizedSources,
    isLiveCatalog: authorizedSources.length > 0,
    isDemoCatalog: authorizedSources.length === 0,
  };

  await cacheSet(cacheKey, response, 120); // 2-min cache
  res.json(response);
});

