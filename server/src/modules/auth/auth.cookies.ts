import type { CookieOptions, Request, Response } from "express";
import { env, isProduction } from "../../config/env.js";
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from "./auth.constants.js";
import type { IssuedRefreshToken } from "./refreshTokens.js";

const baseOptions: CookieOptions = {
  httpOnly: true,
  // Browsers reject SameSite=None without Secure. localhost counts as secure in browsers.
  secure: isProduction || env.REFRESH_COOKIE_SAMESITE === "none",
  sameSite: env.REFRESH_COOKIE_SAMESITE,
  path: REFRESH_COOKIE_PATH,
};

export function readRefreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies?.[REFRESH_COOKIE];
  return typeof value === "string" && value !== "" ? value : undefined;
}

export function setRefreshCookie(res: Response, { raw, expiresAt }: IssuedRefreshToken) {
  res.cookie(REFRESH_COOKIE, raw, { ...baseOptions, expires: expiresAt });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, baseOptions);
}
