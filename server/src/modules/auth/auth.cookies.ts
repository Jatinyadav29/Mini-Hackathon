import type { CookieOptions, Response } from "express";
import { env, isProduction } from "../../config/env.js";
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from "./auth.constants.js";

const baseOptions: CookieOptions = {
  httpOnly: true,
  // Browsers reject SameSite=None without Secure. localhost counts as secure in browsers.
  secure: isProduction || env.REFRESH_COOKIE_SAMESITE === "none",
  sameSite: env.REFRESH_COOKIE_SAMESITE,
  path: REFRESH_COOKIE_PATH,
};

export function setRefreshCookie(res: Response, token: string, expiresAt: Date) {
  res.cookie(REFRESH_COOKIE, token, { ...baseOptions, expires: expiresAt });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, baseOptions);
}
