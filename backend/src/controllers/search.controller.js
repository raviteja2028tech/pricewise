import Product from '../models/Product.js';
import SearchHistory from '../models/SearchHistory.js';
import PriceHistory from '../models/PriceHistory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { parseNaturalLanguageQuery } from '../services/queryParser.js';
import { rankProducts, getBadges } from '../services/ranker.js';
import { searchAllSources, getAuthorizedSources } from '../services/sources/index.js';
import { validateProductRelevance } from '../services/relevanceValidator.js';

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

  // Parse natural language query into intent object
  const parsed = parseNaturalLanguageQuery(q);

  // Allow explicit query params to override NL-parsed values
  const effectiveBrand = brand || parsed.brand;
  const effectiveCategory = category || parsed.category;
  const effectiveMaxPrice = maxPrice ? Number(maxPrice) : parsed.maxPrice;
  const effectiveMinPrice = minPrice ? Number(minPrice) : parsed.minPrice;
  const effectiveMinRating = minRating ? Number(minRating) : parsed.minRating;

  // Update parsed intent with explicit overrides
  parsed.brand = effectiveBrand;
  parsed.category = effectiveCategory;
  parsed.maxPrice = effectiveMaxPrice;
  parsed.minPrice = effectiveMinPrice;
  parsed.minRating = effectiveMinRating;

  // Build cache key
  const cacheKey = `search:${JSON.stringify({ q, page, limit, brand, category, minPrice, maxPrice, minRating, store, availability, sort, minDiscount })}`;
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.json({ ...cached, cached: true });
  }

  // STEP 1: Dynamic Discovery — Search external connected sources in parallel
  const liveOffers = await searchAllSources(q, parsed);
  const primaryLiveOffers = [];
  const relatedLiveOffers = [];
  const ingestedProductMap = new Map();

  // Validate relevance of live offers
  for (const offer of liveOffers) {
    const rel = validateProductRelevance(offer, parsed);
    if (rel.isValid) {
      primaryLiveOffers.push(offer);
    } else if (rel.isRelated) {
      relatedLiveOffers.push(offer);
    }
  }

  // STEP 2: Ingest primary valid live offers into canonical MongoDB products
  if (primaryLiveOffers.length > 0) {
    for (const offer of primaryLiveOffers) {
      try {
        const slugBase = offer.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const slug = `${slugBase}-${offer.sourceProductId}`;
        
        const product = await Product.findOneAndUpdate(
          { title: offer.title },
          {
            $setOnInsert: {
              title: offer.title,
              slug,
              brand: offer.brand || 'Generic',
              category: effectiveCategory || offer.category || 'general',
              description: offer.title,
              images: [offer.image],
              isDemoData: offer.isDemoData,
            },
            $set: {
              bestPrice: offer.price,
              bestMrp: offer.mrp,
              bestDiscount: offer.discount,
              bestSource: offer.source,
              highestRating: offer.rating,
              totalReviews: offer.reviewCount,
            },
            $addToSet: { offers: offer }
          },
          { upsert: true, new: true }
        );

        if (product) {
          ingestedProductMap.set(offer.title, product);
          await PriceHistory.create({
            product: product._id,
            source: offer.source,
            price: offer.price,
            mrp: offer.mrp,
            recordedAt: new Date(),
          }).catch(() => {});
        }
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

  let [products, totalCount] = await Promise.all([
    Product.find(dbQuery).sort(sortObj).skip(skip).limit(Number(limit)).lean(),
    Product.countDocuments(dbQuery),
  ]);

  // Enforce strict relevance validation on DB items
  let validatedProducts = products.filter(p => validateProductRelevance(p, parsed).isValid);
  let total = validatedProducts.length;
  let results = validatedProducts;

  // Fallback to primary valid live offers if DB query yielded 0 matches
  if (results.length === 0 && primaryLiveOffers.length > 0) {
    results = primaryLiveOffers.map(offer => {
      const canonicalProd = ingestedProductMap.get(offer.title);
      return {
        _id: canonicalProd?._id || offer.sourceProductId,
        slug: canonicalProd?.slug,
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
      };
    });
    total = results.length;
  }

  // Fetch related products (items in relatedLiveOffers or DB items in related category)
  let relatedProducts = [];
  if (relatedLiveOffers.length > 0) {
    relatedProducts = relatedLiveOffers.slice(0, 4).map(offer => ({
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
    }));
  } else {
    relatedProducts = await Product.find({
      _id: { $nin: results.map(r => r._id) },
      isActive: true,
    }).limit(4).lean().catch(() => []);
  }

  // Rank and add badges for best_match
  if (sort === 'best_match' && results.length > 0) {
    results = getBadges(rankProducts(results, parsed));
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
    relatedProducts,
    meta: {
      query: q,
      liveSources: authorizedSources,
      demoSources: ['amazon', 'flipkart', 'myntra', 'ajio', 'puma'].filter(s => !authorizedSources.includes(s)),
      totalResults: total,
    },
    authorizedSources,
    isLiveCatalog: authorizedSources.length > 0,
    isDemoCatalog: authorizedSources.length === 0,
  };

  await cacheSet(cacheKey, response, 120); // 2-min cache
  res.json(response);
});

