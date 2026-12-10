import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import type { Redis } from "ioredis";
import { env } from "./config/env.js";
import { createCache } from "./lib/cache.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { createLimiter } from "./middleware/rateLimit.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { createApiRouter } from "./routes.js";

export interface AppOptions {
  /**
   * Backs the rate limiters and the response cache (leaderboard). Without it the limiters count
   * in memory (fine for one process) and nothing is cached.
   */
  redis?: Redis;
  /** `false` disables rate limiting, for tests that call the auth routes many times. */
  rateLimit?: boolean;
}

/** Builds the Express app without listening, so tests can drive it with Supertest. */
export function createApp({ redis, rateLimit = true }: AppOptions = {}) {
  const app = express();

  // Behind a proxy (Render, a load balancer) `req.ip` must come from X-Forwarded-For, or every
  // client shares the proxy's IP and one rate-limit bucket.
  app.set("trust proxy", env.TRUST_PROXY);

  app.use(requestLogger);
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.use(
    "/api/v1",
    createApiRouter({
      limit: createLimiter({ redis, enabled: rateLimit }),
      cache: createCache(redis),
    }),
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
