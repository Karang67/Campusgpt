import { createClient } from "redis";
import logger from "../utils/logger.js";

let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
      // Force RESP2 for Redis v5 compatibility (v5 doesn't support HELLO 3)
      RESP: 2,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            return false; // Stop reconnecting and fail
          }
          return Math.min(retries * 100, 1000);
        },
      },
    });

    redisClient.on("error", (err) => logger.error(`Redis error: ${err.message}`));
    redisClient.on("connect", () => logger.info("✅ Redis connected"));
    redisClient.on("reconnecting", () => logger.warn("⚠️  Redis reconnecting..."));

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error(`❌ Redis connection failed: ${error.message}`);
    // Non-fatal: app can run without Redis (degraded caching)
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
