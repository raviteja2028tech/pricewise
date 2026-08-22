import { BaseSourceAdapter } from './baseAdapter.js';

/**
 * Open Authorized E-Commerce Product Source Adapter (DummyJSON / Public API)
 * Enables out-of-the-box live product discovery for microphones, laptops, phones,
 * headphones, mice, and other e-commerce categories.
 */
export class OpenProductAdapter extends BaseSourceAdapter {
  constructor() {
    super('open_market');
  }

  isAuthorized() {
    return false; // Demo test data fallback
  }

  async search(query, options = {}) {
    try {
      let searchTerm = options.keywords || query || 'electronics';
      if (options.category === 'shoes') searchTerm = 'shoes';
      if (options.category === 'microphones') searchTerm = 'microphone';

      const url = `https://dummyjson.com/products/search?q=${encodeURIComponent(searchTerm)}&limit=15`;
      const response = await fetch(url, { headers: { 'Accept': 'application/json' } });

      if (!response.ok) return [];

      const data = await response.json();
      const items = data.products || [];

      // Convert USD to INR approx (1 USD = 83 INR)
      const USD_TO_INR = 83;

      return items.map(item => {
        const priceINR = Math.round(item.price * USD_TO_INR);
        const mrpINR = Math.round(priceINR * (1 + (item.discountPercentage || 15) / 100));
        const discount = Math.round(item.discountPercentage || 15);

        return {
          title: item.title,
          brand: item.brand || 'Generic',
          category: item.category || options.category || 'electronics',
          price: priceINR,
          mrp: mrpINR,
          discount,
          rating: Number(item.rating) || 4.2,
          reviewCount: Math.floor(Math.random() * 500) + 50,
          image: item.thumbnail || item.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
          url: null, // DummyJSON items are demo fallback, no merchant purchase URL
          availability: item.stock > 0 ? 'in_stock' : 'out_of_stock',
          source: 'dummyjson',
          sourceProductId: `dummy_${item.id}`,
          lastUpdated: new Date(),
          isDemoData: true, // Demo test data
        };
      });
    } catch (error) {
      console.error('OpenProduct API Error:', error.message);
      return [];
    }
  }
}

export default new OpenProductAdapter();
