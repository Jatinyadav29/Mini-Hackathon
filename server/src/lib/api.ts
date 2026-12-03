import type { core } from "zod";

/** Success body for every endpoint. */
export interface ApiSuccess<T, M = Record<string, unknown>> {
  data: T;
  meta?: M;
}

/** Error body for every endpoint. `stack` is only sent outside production. */
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
    stack?: string;
  };
}

export interface ValidationIssue {
  path: string;
  message: string;
}

/** Flattens Zod issues to `{ path: "body.email", message }`. */
export function toValidationIssues(
  issues: readonly core.$ZodIssue[],
  prefix?: string,
): ValidationIssue[] {
  return issues.map((issue) => ({
    path: [prefix, ...issue.path.map(String)].filter(Boolean).join("."),
    message: issue.message,
  }));
}
