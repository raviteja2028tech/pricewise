import { BaseSourceAdapter } from './baseAdapter.js';

export class MyntraAdapter extends BaseSourceAdapter {
  constructor() {
    super('myntra');
  }

  async search(query, options = {}) {
    return [];
  }
}

export default new MyntraAdapter();
