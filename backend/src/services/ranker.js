/**
 * Ranking/recommendation engine.
 * Scores products based on price, rating, reviews, discount, availability.
 * ONLY uses verified structured data — never invents information.
 */

export function scoreProduct(product, parsedQuery) {
  let score = 0;
  const maxPrice = parsedQuery?.maxPrice || Infinity;

  const price = product.bestPrice || 0;
  const rating = product.highestRating || 0;
  const reviews = product.totalReviews || 0;
  const discount = product.bestDiscount || 0;
  const isInStock = product.offers?.some(o => o.availability === 'in_stock');

  // Price score: lower price relative to max = better (40% weight)
  if (maxPrice < Infinity && price <= maxPrice) {
    score += ((maxPrice - price) / maxPrice) * 40;
  } else if (maxPrice === Infinity) {
    // No price constraint — give middle score
    score += 20;
  }

  // Rating score (30% weight)
  score += (rating / 5) * 30;

  // Review volume score — log scale (15% weight)
  if (reviews > 0) {
    score += Math.min(Math.log10(reviews) / 4, 1) * 15;
  }

  // Discount score (10% weight)
  score += Math.min(discount / 50, 1) * 10;

  // Availability (5% weight)
  if (isInStock) score += 5;

  return Math.round(score * 10) / 10;
}

export function rankProducts(products, parsedQuery) {
  return products
    .map(p => ({ ...p.toObject?.() ?? p, _score: scoreProduct(p, parsedQuery) }))
    .sort((a, b) => b._score - a._score);
}

export function getBadges(products) {
  if (!products.length) return products;
  const maxScore = Math.max(...products.map(p => p._score));
  const minPrice = Math.min(...products.map(p => p.bestPrice || Infinity));
  const maxRating = Math.max(...products.map(p => p.highestRating || 0));
  const maxReviews = Math.max(...products.map(p => p.totalReviews || 0));

  return products.map((p, i) => {
    const badges = [];
    if (i === 0 && p._score === maxScore) badges.push('best_overall');
    if (p.bestPrice === minPrice) badges.push('best_price');
    if (p.highestRating === maxRating && p.highestRating > 0) badges.push('highest_rated');
    if (p.totalReviews === maxReviews && p.totalReviews > 0) badges.push('most_reviewed');
    return { ...p, badges };
  });
}
