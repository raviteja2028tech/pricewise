/**
 * Base Source Adapter Interface for PriceWise Marketplaces
 */
export class BaseSourceAdapter {
  constructor(sourceName) {
    this.sourceName = sourceName;
  }

  // Check if live API credentials exist
  isAuthorized() {
    return false;
  }

  // Standardize raw item into internal PriceWise offer structure
  normalize(offerData) {
    return {
      title: offerData.title || '',
      brand: offerData.brand || '',
      category: offerData.category || 'general',
      price: Number(offerData.price) || 0,
      mrp: Number(offerData.mrp) || Number(offerData.price) || 0,
      discount: Number(offerData.discount) || (offerData.mrp > offerData.price ? Math.round(((offerData.mrp - offerData.price) / offerData.mrp) * 100) : 0),
      rating: Number(offerData.rating) || 0,
      reviewCount: Number(offerData.reviewCount) || 0,
      image: offerData.image || '',
      url: offerData.url || '#',
      availability: offerData.availability || 'in_stock',
      source: this.sourceName,
      sourceProductId: offerData.sourceProductId || `${this.sourceName}_${Date.now()}`,
      lastUpdated: offerData.lastUpdated || new Date(),
      isDemoData: offerData.isDemoData !== undefined ? offerData.isDemoData : !this.isAuthorized(),
    };
  }

  // Search interface - to be overridden by child adapters
  async search(query, options = {}) {
    throw new Error(`Search not implemented for ${this.sourceName}`);
  }
}
