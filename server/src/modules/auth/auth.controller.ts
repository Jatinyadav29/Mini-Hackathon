import type { RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { UserDocument } from "../users/user.model.js";
import { clearRefreshCookie, readRefreshCookie, setRefreshCookie } from "./auth.cookies.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";
import * as authService from "./auth.service.js";

type SessionBody = ApiSuccess<{ user: UserDocument; accessToken: string }>;
type SessionHandler<Body = unknown> = RequestHandler<Record<string, string>, SessionBody, Body>;

function sendSession(res: Response<SessionBody>, session: authService.Session, status = 200) {
  setRefreshCookie(res, session.refreshToken);
  res.status(status).json({ data: { user: session.user, accessToken: session.accessToken } });
}

export const register: SessionHandler<RegisterInput> = async (req, res) => {
  sendSession(res, await authService.register(req.body), 201);
};

export const login: SessionHandler<LoginInput> = async (req, res) => {
  sendSession(res, await authService.login(req.body));
};

export const refresh: SessionHandler = async (req, res) => {
  try {
    sendSession(res, await authService.refresh(readRefreshCookie(req)));
  } catch (error) {
    clearRefreshCookie(res); // a failed refresh never leaves a dead cookie behind
    throw error;
  }
};

export const logout: RequestHandler = async (req, res) => {
  await authService.logout(readRefreshCookie(req));
  clearRefreshCookie(res);
  res.status(204).end();
};

export const me: RequestHandler = async (
  req,
  res: Response<ApiSuccess<{ user: UserDocument }>>,
) => {
  res.json({ data: { user: await authService.getUser(authUserId(req)) } });
};
