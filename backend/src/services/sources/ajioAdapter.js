import { BaseSourceAdapter } from './baseAdapter.js';

export class AjioAdapter extends BaseSourceAdapter {
  constructor() {
    super('ajio');
  }

  async search(query, options = {}) {
    return [];
  }
}

export default new AjioAdapter();
