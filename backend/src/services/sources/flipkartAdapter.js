import { BaseSourceAdapter } from './baseAdapter.js';

export class FlipkartAdapter extends BaseSourceAdapter {
  constructor() {
    super('flipkart');
    this.trackingId = process.env.FLIPKART_AFFILIATE_ID || process.env.FLIPKART_TRACKING_ID;
    this.token = process.env.FLIPKART_TOKEN;
  }

  isAuthorized() {
    return Boolean(this.trackingId && this.token);
  }

  async search(query, options = {}) {
    if (!this.isAuthorized()) {
      return [];
    }

    try {
      const url = `https://affiliate-api.flipkart.net/affiliate/1.0/search.json?query=${encodeURIComponent(query)}&resultCount=10`;
      const response = await fetch(url, {
        headers: {
          'Fk-Affiliate-Id': this.trackingId,
          'Fk-Affiliate-Token': this.token,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        console.error(`Flipkart API HTTP error: ${response.status} ${response.statusText}`);
        return [];
      }

      const data = await response.json();
      const products = data.productInfoList || data.products || [];

      return products.map(item => {
        const info = item.productBaseInfoV1 || item.productBaseInfo || item;
        const prices = info.flipkartSellingPrice || {};
        const mrpPrices = info.flipkartSpecialPrice || info.maximumRetailPrice || {};

        const price = Number(prices.amount) || Number(info.sellingPrice) || 0;
        const mrp = Number(mrpPrices.amount) || Number(info.maximumRetailPrice) || price;
        const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

        const imgUrl = info.imageUrls?.[Object.keys(info.imageUrls || {})[0]] || info.imageUrl || '';

        return this.normalize({
          title: info.title || info.productName || 'Flipkart Product',
          brand: info.productBrand || 'Generic',
          category: options.category || 'general',
          price,
          mrp,
          discount,
          rating: Number(info.rating) || 4.0,
          reviewCount: Number(info.reviewCount) || 10,
          image: imgUrl,
          url: info.productUrl || '#',
          availability: info.inStock ? 'in_stock' : 'out_of_stock',
          sourceProductId: info.productId || `fk_${Date.now()}`,
          isDemoData: false,
        });
      });
    } catch (error) {
      console.error('Flipkart API Error:', error.message);
      return [];
    }
  }
}

export default new FlipkartAdapter();
