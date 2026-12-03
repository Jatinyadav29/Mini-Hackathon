import type { Request, RequestHandler } from "express";
import { AppError } from "../lib/AppError.js";
import { verifyAccessToken } from "../modules/auth/accessToken.js";

/** Requires `Authorization: Bearer <access token>` and sets `req.auth.userId`. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) throw AppError.unauthorized();
  req.auth = { userId: verifyAccessToken(token) };
  next();
};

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
export const optionalAuth: RequestHandler = (req, res, next) => {
  if (req.headers.authorization === undefined) {
    next();
    return;
  }
  requireAuth(req, res, next);
};
