import Redis from 'ioredis';
import logger from '../utils/logger.js';

let redisClient = null;
let redisAvailable = false;

export async function connectRedis() {
  const url = process.env.REDIS_URL || 'redis://localhost:6379';
  try {
    redisClient = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null, // Don't retry — graceful degradation
      connectTimeout: 3000,
    });

    redisClient.on('connect', () => {
      redisAvailable = true;
      logger.info('✅ Redis connected');
    });
    redisClient.on('error', (err) => {
      if (redisAvailable) logger.warn('Redis error (non-fatal):', err.message);
      redisAvailable = false;
    });

    await redisClient.connect();
  } catch (err) {
    logger.warn('Redis unavailable - running without cache:', err.message);
    redisClient = null;
    redisAvailable = false;
  }
}

export function getRedis() { return redisClient; }
export function isRedisAvailable() { return redisAvailable; }

export async function cacheGet(key) {
  if (!redisAvailable || !redisClient) return null;
  try {
    const val = await redisClient.get(key);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
}

export async function cacheSet(key, value, ttlSeconds = 300) {
  if (!redisAvailable || !redisClient) return;
  try {
    await redisClient.setex(key, ttlSeconds, JSON.stringify(value));
  } catch { /* non-fatal */ }
}

export async function cacheDel(key) {
  if (!redisAvailable || !redisClient) return;
  try { await redisClient.del(key); } catch { /* non-fatal */ }
}
