import type { ValidationIssue } from "./api.js";

/** An error that is safe to show to the client. Thrown anywhere, turned into a response by `errorHandler`. */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message = "Bad request", details?: unknown) {
    return new AppError(400, "BAD_REQUEST", message, details);
  }

  /** 400 VALIDATION_ERROR, the same shape `validate()` produces: `details` lists every issue. */
  static validation(issues: ValidationIssue[], message = "Request validation failed") {
    return new AppError(400, "VALIDATION_ERROR", message, issues);
  }

  static unauthorized(message = "Not authenticated") {
    return new AppError(401, "UNAUTHORIZED", message);
  }

  static forbidden(message = "Not allowed") {
    return new AppError(403, "FORBIDDEN", message);
  }

  static notFound(message = "Not found") {
    return new AppError(404, "NOT_FOUND", message);
  }

  static conflict(message = "Conflict", details?: unknown) {
    return new AppError(409, "CONFLICT", message, details);
  }
}
