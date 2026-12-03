import type { RequestHandler } from "express";
import { rateLimit, type AugmentedRequest } from "express-rate-limit";
import type { Redis } from "ioredis";
import { RedisStore, type RedisReply } from "rate-limit-redis";
import { logger } from "../config/logger.js";
import { AppError } from "../lib/AppError.js";

export interface RateLimitRule {
  windowMs: number;
  /** Requests allowed per client IP per window. */
  limit: number;
  /** Count only responses with status >= 400 (e.g. failed logins). */
  skipSuccessfulRequests?: boolean;
}

/** Builds the middleware for one named rule. The name keeps each rule's counters apart. */
export type Limiter = (name: string, rule: RateLimitRule) => RequestHandler;

export interface LimiterOptions {
  /** Shared counters across processes. Without it each limiter counts in this process's memory. */
  redis?: Redis;
  /** `false` turns every limiter into a no-op (tests that aren't about rate limits). */
  enabled?: boolean;
}

const passThrough: RequestHandler = (_req, _res, next) => next();

export function createLimiter({ redis, enabled = true }: LimiterOptions = {}): Limiter {
  if (!enabled) return () => passThrough;

  return (name, { windowMs, limit, skipSuccessfulRequests = false }) =>
    rateLimit({
      windowMs,
      limit,
      skipSuccessfulRequests,
      standardHeaders: "draft-8", // RateLimit + RateLimit-Policy, plus Retry-After on 429
      legacyHeaders: false,
      store: redis
        ? new RedisStore({
            prefix: `rl:${name}:`,
            sendCommand: (command, ...args) => redis.call(command, ...args) as Promise<RedisReply>,
          })
        : undefined,
      // If Redis is down, let requests through (logged) rather than lock everyone out of auth.
      passOnStoreError: true,
      logger: {
        error: (err: unknown, msg?: string) => logger.error({ err, limiter: name }, msg),
        warn: (err: unknown, msg?: string) => logger.warn({ err, limiter: name }, msg),
      },
      handler: (req, _res, next) => {
        const { resetTime } = (req as AugmentedRequest).rateLimit!;
        const retryAfter = resetTime
          ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
          : Math.ceil(windowMs / 1000);
        next(
          new AppError(429, "RATE_LIMITED", "Too many requests, try again later", { retryAfter }),
        );
      },
    });
}
