import mongoose from "mongoose";
import { AppError } from "../AppError.js";

const DUPLICATE_KEY = 11000;

/** A unique-index violation (MongoServerError 11000). Duck-typed so we don't import the driver. */
export function isDuplicateKeyError(
  err: unknown,
): err is { code: 11000; keyValue?: Record<string, unknown> } {
  return (
    typeof err === "object" && err !== null && (err as { code?: unknown }).code === DUPLICATE_KEY
  );
}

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
    return AppError.validation(details, "Validation failed");
  }

  if (err instanceof mongoose.Error.CastError) {
    return err.kind === "ObjectId"
      ? new AppError(400, "INVALID_ID", `Invalid id for ${err.path}`)
      : new AppError(400, "BAD_REQUEST", `Invalid value for ${err.path}`);
  }

  if (err instanceof mongoose.Error.VersionError) {
    // Optimistic concurrency (e.g. two picks on one draft at once): the later save loses.
    return new AppError(409, "CONFLICT", "Changed by another request, reload and try again");
  }

  if (isDuplicateKeyError(err)) {
    const fields = Object.keys(err.keyValue ?? {});
    const label = fields.length > 0 ? fields.join(", ") : "Resource";
    // Values are deliberately not echoed back.
    return new AppError(409, "CONFLICT", `${label} already exists`, { fields });
  }

  return undefined;
}
