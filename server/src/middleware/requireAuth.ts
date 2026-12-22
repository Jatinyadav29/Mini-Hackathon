import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/AppError.js";
import { verifyAccessToken } from "../modules/auth/accessToken.js";

/**
 * Requires `Authorization: Bearer <access token>` and sets `req.auth.userId`. Generic, so it fits
 * any route's request types (e.g. next to `validate()` with a parsed query).
 */
export function requireAuth<P, ResBody, ReqBody, Query>(
  req: Request<P, ResBody, ReqBody, Query>,
  _res: Response<ResBody>,
  next: NextFunction,
) {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) throw AppError.unauthorized();
  req.auth = { userId: verifyAccessToken(token).userId };
  next();
}

/** For handlers behind `requireAuth`. */
export function authUserId(req: Request): string {
  if (!req.auth) throw AppError.unauthorized();
  return req.auth.userId;
}

/**
 * For routes that work signed out but show more when signed in (e.g. your own private squad).
 * No header → anonymous. A bad or expired token is still a 401, so the client knows to refresh
 * instead of silently getting the anonymous view.
 */
export function optionalAuth<P, ResBody, ReqBody, Query>(
  req: Request<P, ResBody, ReqBody, Query>,
  res: Response<ResBody>,
  next: NextFunction,
) {
  if (req.headers.authorization === undefined) {
    next();
    return;
  }
  requireAuth(req, res, next);
}
