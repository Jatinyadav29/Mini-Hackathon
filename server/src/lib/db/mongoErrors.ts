import mongoose from "mongoose";
import { AppError } from "../AppError.js";

const DUPLICATE_KEY = 11000;

/**
 * Maps the Mongoose / MongoDB errors a client can cause to AppErrors. Returns undefined for
 * anything else (e.g. a lost connection), which stays a 500.
 */
export function fromMongoError(err: unknown): AppError | undefined {
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((issue) => ({
      path: issue.path,
      message: issue.message,
    }));
    return new AppError(400, "VALIDATION_ERROR", "Validation failed", details);
  }

  if (err instanceof mongoose.Error.CastError) {
    return err.kind === "ObjectId"
      ? new AppError(400, "INVALID_ID", `Invalid id for ${err.path}`)
      : new AppError(400, "BAD_REQUEST", `Invalid value for ${err.path}`);
  }

  // MongoServerError from the driver. Duck-typed so we don't import the driver directly.
  const { code, keyValue } = (err ?? {}) as { code?: unknown; keyValue?: Record<string, unknown> };
  if (code === DUPLICATE_KEY) {
    const fields = Object.keys(keyValue ?? {});
    const label = fields.length > 0 ? fields.join(", ") : "Resource";
    // Values are deliberately not echoed back.
    return new AppError(409, "CONFLICT", `${label} already exists`, { fields });
  }

  return undefined;
}
