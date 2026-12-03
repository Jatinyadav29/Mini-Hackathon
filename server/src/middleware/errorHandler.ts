import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { isProduction } from "../config/env.js";
import { AppError } from "../lib/AppError.js";
import { toValidationIssues, type ApiError } from "../lib/api.js";
import { fromMongoError } from "../lib/db/mongoErrors.js";

/** Errors from body-parser and friends carry an HTTP status and a `type`. */
function httpStatusOf(err: unknown): number | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  const { status, statusCode } = err as { status?: unknown; statusCode?: unknown };
  const value = typeof status === "number" ? status : statusCode;
  return typeof value === "number" && value >= 400 && value < 600 ? value : undefined;
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof ZodError) {
    return new AppError(
      400,
      "VALIDATION_ERROR",
      "Validation failed",
      toValidationIssues(err.issues),
    );
  }

  const mongoError = fromMongoError(err);
  if (mongoError) return mongoError;

  const status = httpStatusOf(err);
  const type = (err as { type?: unknown }).type;
  if (type === "entity.parse.failed")
    return new AppError(400, "INVALID_JSON", "Malformed JSON body");
  if (type === "entity.too.large") {
    return new AppError(413, "PAYLOAD_TOO_LARGE", "Request body is too large");
  }
  if (status && status < 500) {
    return new AppError(status, "BAD_REQUEST", err instanceof Error ? err.message : "Bad request");
  }

  return new AppError(500, "INTERNAL_ERROR", "Something went wrong");
}

/**
 * Turns anything thrown or passed to `next(err)` into `{ error: { code, message, details? } }`.
 * 5xx responses also carry `stack` outside production.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const appError = toAppError(err);
  // pino-http logs the response line; attaching the original error puts its stack in that line.
  if (appError.status >= 500) res.err = err instanceof Error ? err : new Error(String(err));

  const body: ApiError = { error: { code: appError.code, message: appError.message } };
  if (appError.details !== undefined) body.error.details = appError.details;
  if (!isProduction && appError.status >= 500 && err instanceof Error && err.stack)
    body.error.stack = err.stack;

  res.status(appError.status).json(body);
};
