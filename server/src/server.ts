import type { Redis } from "ioredis";
import { createApp } from "./app.js";
import { connectDb, disconnectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { connectRedis, disconnectRedis } from "./config/redis.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

try {
  await connectDb(env.MONGO_URI);
} catch (error) {
  logger.fatal({ err: error }, "could not connect to MongoDB");
  process.exit(1);
}

let redis: Redis | undefined;
if (env.REDIS_URL) {
  try {
    redis = await connectRedis(env.REDIS_URL);
  } catch (error) {
    logger.fatal({ err: error }, "could not connect to Redis");
    await disconnectDb();
    process.exit(1);
  }
} else {
  logger.warn("REDIS_URL not set: rate limits are counted in memory, per process");
}

if (!env.SMTP_URL) {
  logger.warn("SMTP_URL not set: verification and reset emails are written to this log");
}

const server = createApp({ redis }).listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
});

server.on("error", (error) => {
  logger.fatal({ err: error }, "server failed to start");
  process.exit(1);
});

let shuttingDown = false;

function shutdown(signal: NodeJS.Signals) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`${signal} received, shutting down`);

  // Stop accepting connections, let in-flight requests finish, then close MongoDB/Redis and exit.
  server.close(async (error) => {
    if (error) logger.error({ err: error }, "error while closing server");
    try {
      await Promise.all([disconnectDb(), redis && disconnectRedis(redis)]);
      logger.info("server closed");
      process.exit(error ? 1 : 0);
    } catch (closeError) {
      logger.error({ err: closeError }, "error while closing MongoDB/Redis");
      process.exit(1);
    }
  });
  server.closeIdleConnections();

  setTimeout(() => {
    logger.error(`shutdown took longer than ${SHUTDOWN_TIMEOUT_MS}ms, forcing exit`);
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "unhandled promise rejection");
  process.exit(1);
});
