import { Redis } from "ioredis";
import { logger } from "./logger.js";

/**
 * Connects once at startup and rejects after 5s if Redis can't be reached, instead of hanging.
 *
 * The offline queue is off, so while Redis is down later on, commands fail at once instead of
 * stalling requests (the rate limiters then let requests through, see `middleware/rateLimit.ts`).
 * ioredis keeps reconnecting in the background.
 */
export async function connectRedis(url: string): Promise<Redis> {
  const redis = new Redis(url, {
    lazyConnect: true,
    enableOfflineQueue: false,
    connectTimeout: 5_000,
    maxRetriesPerRequest: 1,
  });

  // Without a listener ioredis prints "Unhandled error event" on every failed reconnect.
  let reportedDown = false;
  redis.on("error", (error) => {
    if (reportedDown) return;
    reportedDown = true;
    logger.error({ err: error }, "Redis error");
  });

  try {
    await redis.connect();
  } catch (error) {
    redis.disconnect();
    throw error;
  }

  const { host, port } = redis.options;
  logger.info(`Redis connected (${host}:${port})`);

  redis.on("ready", () => {
    if (!reportedDown) return;
    reportedDown = false;
    logger.info("Redis reconnected");
  });

  return redis;
}

export async function disconnectRedis(redis: Redis) {
  await redis.quit();
}
