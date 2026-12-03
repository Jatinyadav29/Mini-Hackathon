import type { Request, RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { UserDocument } from "../users/user.model.js";
import { clearRefreshCookie, setRefreshCookie } from "./auth.cookies.js";
import { REFRESH_COOKIE } from "./auth.constants.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";
import * as authService from "./auth.service.js";

type SessionBody = ApiSuccess<{ user: UserDocument; accessToken: string }>;

function sendSession(res: Response<SessionBody>, session: authService.Session, status = 200) {
  setRefreshCookie(res, session.refreshToken.raw, session.refreshToken.expiresAt);
  res.status(status).json({ data: { user: session.user, accessToken: session.accessToken } });
}

function refreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies?.[REFRESH_COOKIE];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export const register: RequestHandler<Record<string, string>, SessionBody, RegisterInput> = async (
  req,
  res,
) => {
  sendSession(res, await authService.register(req.body), 201);
};

export const login: RequestHandler<Record<string, string>, SessionBody, LoginInput> = async (
  req,
  res,
) => {
  sendSession(res, await authService.login(req.body));
};

export const refresh: RequestHandler = async (req, res) => {
  const raw = refreshCookie(req);
  try {
    if (!raw) throw authService.missingRefreshToken();
    sendSession(res, await authService.refresh(raw));
  } catch (error) {
    clearRefreshCookie(res);
    throw error;
  }
};

export const logout: RequestHandler = async (req, res) => {
  await authService.logout(refreshCookie(req));
  clearRefreshCookie(res);
  res.status(204).end();
};

export const me: RequestHandler = async (
  req,
  res: Response<ApiSuccess<{ user: UserDocument }>>,
) => {
  res.json({ data: { user: await authService.getUser(authUserId(req)) } });
};
