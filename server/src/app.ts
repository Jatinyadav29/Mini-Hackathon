import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import type { Redis } from "ioredis";
import { env } from "./config/env.js";
import { createCache } from "./lib/cache.js";
import { createMailer, type Mailer } from "./lib/mailer.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { createLimiter } from "./middleware/rateLimit.js";
import {
  createGoogleStrategy,
  googleConfigFromEnv,
  type GoogleStrategyInstance,
} from "./modules/auth/google/google.strategy.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { fetchImage, type ImageLoader } from "./modules/share/og/images.js";
import { createShareRouter } from "./modules/share/share.routes.js";
import { createApiRouter } from "./routes.js";

export interface AppOptions {
  /**
   * Backs the rate limiters and the response cache (leaderboard). Without it the limiters count
   * in memory (fine for one process) and nothing is cached.
   */
  redis?: Redis;
  /** `false` disables rate limiting, for tests that call the auth routes many times. */
  rateLimit?: boolean;
  /** Fetches player cutouts for share images. Tests pass a stub instead of going to the network. */
  loadImage?: ImageLoader;
  /** Sends verification and reset emails. Defaults to SMTP (or the log in dev); tests collect them. */
  mailer?: Mailer;
  /**
   * Google sign-in. Defaults to the OAuth client in the env, or off (`null`) without one. Tests
   * pass a strategy whose calls to Google are stubbed.
   */
  googleStrategy?: GoogleStrategyInstance | null;
}

function defaultGoogleStrategy() {
  const config = googleConfigFromEnv();
  return config ? createGoogleStrategy(config) : null;
}

/** Builds the Express app without listening, so tests can drive it with Supertest. */
export function createApp({
  redis,
  rateLimit = true,
  loadImage = fetchImage,
  mailer = createMailer(),
  googleStrategy = defaultGoogleStrategy(),
}: AppOptions = {}) {
  const app = express();

  // Behind a proxy (Render, a load balancer) `req.ip` must come from X-Forwarded-For, or every
  // client shares the proxy's IP and one rate-limit bucket.
  app.set("trust proxy", env.TRUST_PROXY);

  app.use(requestLogger);
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  const limit = createLimiter({ redis, enabled: rateLimit });
  const cache = createCache(redis);

  app.use("/api/v1", createApiRouter({ limit, cache, mailer, googleStrategy }));
  // Share links and their preview images (`/s/:id`, `/og/s/:id.png`, ...), outside the JSON API.
  app.use(createShareRouter({ limit, cache, loadImage }));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
