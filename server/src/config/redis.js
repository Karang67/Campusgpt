import { createClient } from "redis";
import logger from "../utils/logger.js";

let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || "redis://127.0.0.1:6379",
      RESP: 2,
      socket: {
        connectTimeout: 1500,
        reconnectStrategy: false,
      },
    });

    redisClient.on("error", (err) => {
      // Suppress unhandled redis error events when offline
    });

    await redisClient.connect();
    logger.info("✅ Redis connected");
    return redisClient;
  } catch (error) {
    logger.warn(`⚠️  Redis connection skipped (running without Redis): ${error.message}`);
    if (redisClient) {
      try {
        await redisClient.disconnect();
      } catch {}
      redisClient = null;
    }
    return null;
  }
};

const getRedis = () => redisClient;

/**
 * Set a key with optional TTL (seconds)
 * @param {string} key
 * @param {*} value
 * @param {number} [ttl] - seconds
 */
const setCache = async (key, value, ttl = null) => {
  if (!redisClient) return;
  try {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await redisClient.setEx(key, ttl, serialized);
    } else {
      await redisClient.set(key, serialized);
    }
  } catch (err) {
    logger.error(`Redis setCache error: ${err.message}`);
  }
};

/**
 * Get a cached value
 * @param {string} key
 * @returns {*|null}
 */
const getCache = async (key) => {
  if (!redisClient) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    logger.error(`Redis getCache error: ${err.message}`);
    return null;
  }
};

/**
 * Delete a key
 * @param {string} key
 */
const deleteCache = async (key) => {
  if (!redisClient) return;
  try {
    await redisClient.del(key);
  } catch (err) {
    logger.error(`Redis deleteCache error: ${err.message}`);
  }
};

/**
 * Delete keys by pattern
 * @param {string} pattern
 */
const deleteCacheByPattern = async (pattern) => {
  if (!redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (err) {
    logger.error(`Redis deleteCacheByPattern error: ${err.message}`);
  }
};

export { connectRedis, getRedis, setCache, getCache, deleteCache, deleteCacheByPattern };
