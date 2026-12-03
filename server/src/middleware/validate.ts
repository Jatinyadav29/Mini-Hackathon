import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError } from "../lib/AppError.js";
import { toValidationIssues, type ValidationIssue } from "../lib/api.js";

interface Schemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

type Parsed<S, Fallback> = S extends z.ZodType ? z.output<S> : Fallback;

type ValidatedHandler<S extends Schemas> = RequestHandler<
  Parsed<S["params"], Record<string, string>>,
  unknown,
  Parsed<S["body"], unknown>,
  Parsed<S["query"], Record<string, unknown>>
>;

/**
 * Parses `req.body`, `req.query` and `req.params` with the given Zod schemas and replaces them
 * with the parsed values (so defaults and coercions apply). Any failure → 400 VALIDATION_ERROR,
 * with every issue from every part listed in `details`.
 */
export function validate<S extends Schemas>(schemas: S): ValidatedHandler<S> {
  return (req, _res, next) => {
    const issues: ValidationIssue[] = [];

    for (const part of ["params", "query", "body"] as const) {
      const schema = schemas[part];
      if (!schema) continue;
      const result = schema.safeParse(req[part]);
      if (!result.success) {
        issues.push(...toValidationIssues(result.error.issues, part));
      } else if (part === "query") {
        // Express 5 exposes `req.query` as a getter, so shadow it instead of assigning.
        Object.defineProperty(req, "query", { value: result.data, writable: true });
      } else {
        req[part] = result.data as never;
      }
    }

    if (issues.length > 0) {
      next(new AppError(400, "VALIDATION_ERROR", "Request validation failed", issues));
      return;
    }
    next();
  };
}
