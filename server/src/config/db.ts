import mongoose from "mongoose";
import { logger } from "./logger.js";

mongoose.set("strictQuery", true);

/** Connects once at startup. Rejects after 5s if the server can't be reached, instead of hanging. */
export async function connectDb(uri: string) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5_000 });
  const { host, port, name } = mongoose.connection;
  logger.info(`MongoDB connected (${host}:${port}/${name})`);

  // Attached after the first connect, so a failed startup logs one clear error instead of these.
  mongoose.connection.on("disconnected", () => logger.warn("MongoDB disconnected"));
  mongoose.connection.on("reconnected", () => logger.info("MongoDB reconnected"));
  mongoose.connection.on("error", (error) => logger.error({ err: error }, "MongoDB error"));
}

export async function disconnectDb() {
  mongoose.connection.removeAllListeners("disconnected"); // a planned disconnect isn't a warning
  await mongoose.disconnect();
}
