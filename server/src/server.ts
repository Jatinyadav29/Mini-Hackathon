import { createApp } from "./app.js";
import { connectDb, disconnectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

if (!env.MONGO_URI) throw new Error("MONGO_URI missing"); // env.ts already enforces this outside tests

try {
  await connectDb(env.MONGO_URI);
} catch (error) {
  logger.fatal({ err: error }, "could not connect to MongoDB");
  process.exit(1);
}

const server = createApp().listen(env.PORT, () => {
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

  // Stop accepting connections, let in-flight requests finish, then close MongoDB and exit.
  server.close(async (error) => {
    if (error) logger.error({ err: error }, "error while closing server");
    try {
      await disconnectDb();
      logger.info("server closed");
      process.exit(error ? 1 : 0);
    } catch (dbError) {
      logger.error({ err: dbError }, "error while closing MongoDB");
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
