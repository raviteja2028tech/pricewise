/**
 * Natural-language query parser.
 * 
 * Extracts: brand, category, purpose, maxPrice, minPrice, minRating, sort
 * from queries like:
 *  - "Best Puma running shoes under ₹5000"
 *  - "Gaming laptop under 80000"
 *  - "Nike shoes between 3000 and 6000"
 */

const BRANDS = ['puma', 'nike', 'adidas', 'reebok', 'skechers', 'new balance', 'asics', 'under armour',
  'samsung', 'apple', 'sony', 'lg', 'xiaomi', 'realme', 'oneplus', 'oppo', 'vivo', 'motorola', 'nokia',
  'lenovo', 'dell', 'hp', 'asus', 'acer', 'msi', 'apple macbook',
  'boat', 'jbl', 'bose', 'sennheiser', 'audio technica',
  'wildcraft', 'fastrack', 'titan', 'casio'];

const CATEGORIES = {
  'shoes': ['shoes', 'sneakers', 'footwear', 'boots', 'sandals', 'slippers', 'heels', 'flats', 'loafers', 'running shoe'],
  'clothing': ['t-shirt', 'shirt', 'jeans', 'trouser', 'jacket', 'hoodie', 'kurta', 'saree', 'dress', 'shorts', 'top', 'clothing', 'clothes'],
  'laptop': ['laptop', 'notebook', 'macbook', 'chromebook'],
  'phone': ['phone', 'mobile', 'smartphone', 'iphone', 'android'],
  'headphones': ['headphone', 'headphones', 'earphone', 'earphones', 'earbud', 'earbuds', 'airpod', 'airpods', 'headset', 'headsets', 'neckband', 'neckbands'],
  'microphones': ['mic', 'mics', 'microphone', 'microphones', 'condenser mic', 'podcasting mic', 'usb mic'],
  'mouse': ['mouse', 'gaming mouse', 'mice', 'wireless mouse'],
  'keyboard': ['keyboard', 'mechanical keyboard', 'gaming keyboard'],
  'monitor': ['monitor', 'gaming monitor', 'display', 'screen'],
  'watch': ['watch', 'smartwatch', 'fitness band', 'wristwatch'],
  'tv': ['tv', 'television', 'smart tv', 'oled', 'qled'],
  'bag': ['bag', 'backpack', 'handbag', 'luggage', 'purse', 'suitcase'],
  'camera': ['camera', 'dslr', 'mirrorless', 'gopro'],
  'tablet': ['tablet', 'ipad'],
};

const PURPOSES = ['running', 'gaming', 'training', 'trekking', 'hiking', 'office', 'casual', 'formal', 'sports', 'gym', 'yoga', 'walking'];

export function parseNaturalLanguageQuery(rawQuery) {
  const q = rawQuery.toLowerCase().trim();
  const result = {
    rawQuery,
    keywords: rawQuery,
    brand: null,
    category: null,
    subcategory: null,
    maxPrice: null,
    minPrice: null,
    minRating: null,
    purpose: null,
  };

  // Extract brand
  for (const brand of BRANDS) {
    if (q.includes(brand)) {
      result.brand = brand.charAt(0).toUpperCase() + brand.slice(1);
      break;
    }
  }

  // Extract category
  for (const [cat, keywords] of Object.entries(CATEGORIES)) {
    if (keywords.some(k => new RegExp(`\\b${k}\\b`, 'i').test(q))) {
      result.category = cat;
      break;
    }
  }

  // Extract purpose
  for (const p of PURPOSES) {
    if (q.includes(p)) {
      result.purpose = p;
      result.subcategory = p;
      break;
    }
  }

  // Extract price — handles ₹, rs, inr, rupees
  // "under 5000", "below 5000", "less than 5000", "within 5000"
  const underMatch = q.match(/(?:under|below|less than|within|upto|up to|max|maximum)\s*[₹rs\.inr]*\s*(\d[\d,]*)/i);
  if (underMatch) result.maxPrice = parseInt(underMatch[1].replace(/,/g, ''));

  // "above 3000", "more than 3000", "minimum 3000"
  const aboveMatch = q.match(/(?:above|more than|minimum|min|over|atleast|at least)\s*[₹rs\.inr]*\s*(\d[\d,]*)/i);
  if (aboveMatch) result.minPrice = parseInt(aboveMatch[1].replace(/,/g, ''));

  // "between 3000 and 6000"
  const betweenMatch = q.match(/between\s*[₹rs\.inr]*\s*(\d[\d,]*)\s*(?:and|to|-)\s*[₹rs\.inr]*\s*(\d[\d,]*)/i);
  if (betweenMatch) {
    result.minPrice = parseInt(betweenMatch[1].replace(/,/g, ''));
    result.maxPrice = parseInt(betweenMatch[2].replace(/,/g, ''));
  }

  // Extract rating
  const ratingMatch = q.match(/(?:rated|rating|stars?)\s*(?:above|over|minimum|atleast)?\s*(\d(?:\.\d)?)\s*(?:stars?)?/i);
  if (ratingMatch) result.minRating = parseFloat(ratingMatch[1]);

  // Build clean keywords (strip price/brand info for text search fallback)
  result.keywords = rawQuery
    .replace(/[₹]/g, '')
    .replace(/\b(best|top|good|great|cheap|affordable|buy|find|show|get|under|below|above|within|between|and|the|a|an|for|with|rated|rating|stars?|review)\b/gi, '')
    .replace(/\d[\d,]*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return result;
}
