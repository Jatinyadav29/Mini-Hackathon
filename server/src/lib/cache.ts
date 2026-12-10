import { logger } from "../config/logger.js";

/** The two Redis commands the cache needs; an ioredis client fits, and so does a test fake. */
export interface CacheStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode: "EX", seconds: number): Promise<unknown>;
}

export interface Cache {
  /**
   * The cached JSON under `key`, or `load()`'s result, stored for `ttlSeconds`. Without a store,
   * or while it is down, every call loads: the cache only ever saves work, it never fails a request.
   */
  wrap<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T>;
}

export function createCache(store?: CacheStore): Cache {
  return {
    async wrap(key, ttlSeconds, load) {
      if (!store) return load();

      try {
        const hit = await store.get(key);
        if (hit !== null) return JSON.parse(hit);
      } catch (err) {
        logger.warn({ err, key }, "cache read failed");
      }

      const value = await load();
      try {
        await store.set(key, JSON.stringify(value), "EX", ttlSeconds);
      } catch (err) {
        logger.warn({ err, key }, "cache write failed");
      }
      return value;
    },
  };
}
