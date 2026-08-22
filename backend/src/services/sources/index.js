import amazonAdapter from './amazonAdapter.js';
import flipkartAdapter from './flipkartAdapter.js';
import myntraAdapter from './myntraAdapter.js';
import ajioAdapter from './ajioAdapter.js';
import pumaAdapter from './pumaAdapter.js';
import openProductAdapter from './openProductAdapter.js';

const sources = [
  openProductAdapter,
  amazonAdapter,
  flipkartAdapter,
  myntraAdapter,
  ajioAdapter,
  pumaAdapter,
];

/**
 * Executes parallel search across all product source adapters with Promise.allSettled
 * Ensures search resiliently returns even if specific marketplace APIs fail or timeout.
 */
export async function searchAllSources(query, options = {}) {
  const searchPromises = sources.map(adapter =>
    adapter.search(query, options).catch(err => {
      console.warn(`Source ${adapter.sourceName} search failed:`, err.message);
      return [];
    })
  );

  const results = await Promise.allSettled(searchPromises);

  const aggregatedOffers = results.reduce((acc, result) => {
    if (result.status === 'fulfilled' && Array.isArray(result.value)) {
      acc.push(...result.value);
    }
    return acc;
  }, []);

  return aggregatedOffers;
}

export function getAuthorizedSources() {
  return sources.filter(s => s.isAuthorized()).map(s => s.sourceName);
}
