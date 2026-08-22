/**
 * Deterministic Product Relevance & Intent Validation Layer for PriceWise
 * Strictly enforces category intent, title keyword relevance, and hard price constraints.
 */

const CATEGORY_TERMS = {
  microphones: ['mic', 'mics', 'microphone', 'microphones', 'condenser', 'lavalier', 'lapel', 'pop filter', 'podcasting mic', 'usb mic'],
  headphones: ['headphone', 'headphones', 'earphone', 'earphones', 'earbud', 'earbuds', 'airpod', 'airpods', 'headset', 'neckband', 'tws'],
  mouse: ['mouse', 'mice', 'gaming mouse', 'wireless mouse', 'trackball'],
  keyboard: ['keyboard', 'keyboards', 'mechanical keyboard'],
  laptop: ['laptop', 'laptops', 'notebook', 'notebooks', 'macbook', 'chromebook'],
  phone: ['phone', 'phones', 'mobile', 'mobiles', 'smartphone', 'smartphones', 'iphone'],
  shoes: ['shoe', 'shoes', 'sneaker', 'sneakers', 'footwear', 'running shoe', 'cleats'],
};

// Negative keywords that disqualify a product from a specific category
const CATEGORY_NEGATIVES = {
  microphones: ['speaker', 'homepod', 'headphone', 'earphone', 'earbud', 'tv', 'television', 'case'],
  headphones: ['speaker', 'homepod', 'mic stand', 'microphone stand', 'tv', 'television'],
  mouse: ['mouse pad', 'mousepad', 'keyboard', 'laptop bag'],
  shoes: ['socks', 'shoe polish', 'shoe rack', 'cleaner'],
};

/**
 * Validates if a product strictly matches the user's intent.
 * @param {Object} product - Product/Offer candidate object
 * @param {Object} intent - Parsed natural language intent object
 * @returns {Object} { isValid: boolean, isRelated: boolean, reason: string }
 */
export function validateProductRelevance(product, intent) {
  const price = Number(product.bestPrice || product.price || 0);
  const title = (product.title || '').toLowerCase();
  const desc = (product.description || '').toLowerCase();
  const fullText = `${title} ${desc}`;

  // 1. HARD PRICE FILTER
  if (intent.maxPrice && price > intent.maxPrice) {
    return { isValid: false, isRelated: false, reason: `Price ₹${price} exceeds maxPrice ₹${intent.maxPrice}` };
  }

  if (intent.minPrice && price < intent.minPrice) {
    return { isValid: false, isRelated: false, reason: `Price ₹${price} below minPrice ₹${intent.minPrice}` };
  }

  // 2. HARD CATEGORY VALIDATION
  if (intent.category && CATEGORY_TERMS[intent.category]) {
    const requiredTerms = CATEGORY_TERMS[intent.category];
    const negativeTerms = CATEGORY_NEGATIVES[intent.category] || [];

    // Check negative keywords (disqualifies from primary results)
    const hasNegative = negativeTerms.some(term => title.includes(term));
    if (hasNegative) {
      return { isValid: false, isRelated: true, reason: `Title contains negative category keyword for ${intent.category}` };
    }

    // Check positive keywords
    const hasCategoryTerm = requiredTerms.some(term => {
      const regex = new RegExp(`\\b${term}\\b`, 'i');
      return regex.test(title);
    });

    if (!hasCategoryTerm) {
      // Check if text has loose relation for relatedProducts placement
      return { isValid: false, isRelated: true, reason: `Title does not contain required terms for ${intent.category}` };
    }
  }

  // 3. HARD BRAND FILTER (if specified in intent)
  if (intent.brand) {
    const brandLower = intent.brand.toLowerCase();
    const brandInTitle = title.includes(brandLower) || (product.brand || '').toLowerCase().includes(brandLower);
    if (!brandInTitle) {
      return { isValid: false, isRelated: true, reason: `Brand ${intent.brand} not matched` };
    }
  }

  return { isValid: true, isRelated: false, reason: 'Passed all intent checks' };
}
