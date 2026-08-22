import { BaseSourceAdapter } from './baseAdapter.js';

export class PumaAdapter extends BaseSourceAdapter {
  constructor() {
    super('puma');
  }

  async search(query, options = {}) {
    return [];
  }
}

export default new PumaAdapter();
