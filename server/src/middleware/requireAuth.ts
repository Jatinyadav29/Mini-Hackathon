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
