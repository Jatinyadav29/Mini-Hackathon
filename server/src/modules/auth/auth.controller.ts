import type { RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { UserDocument } from "../users/user.model.js";
import { clearRefreshCookie, readRefreshCookie, setRefreshCookie } from "./auth.cookies.js";
import type { AccountService } from "./account.service.js";
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  TokenInput,
} from "./auth.schema.js";
import * as authService from "./auth.service.js";

type SessionBody = ApiSuccess<{ user: UserDocument; accessToken: string }>;
type SessionHandler<Body = unknown> = RequestHandler<Record<string, string>, SessionBody, Body>;

function sendSession(res: Response<SessionBody>, session: authService.Session, status = 200) {
  setRefreshCookie(res, session.refreshToken);
  res.status(status).json({ data: { user: session.user, accessToken: session.accessToken } });
}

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

type BodyHandler<Body> = RequestHandler<Record<string, string>, unknown, Body>;

/** The handlers that send mail, bound to the app's mailer through `account`. */
export function createAccountHandlers(account: AccountService) {
  const register: SessionHandler<RegisterInput> = async (req, res) => {
    const session = await authService.register(req.body);
    account.sendVerificationInBackground(session.user);
    sendSession(res, session, 201);
  };

  const resendVerification: RequestHandler = async (req, res) => {
    await account.resendVerification(authUserId(req));
    res.status(204).end();
  };

  const verifyEmail: BodyHandler<TokenInput> = async (req, res) => {
    await account.verifyEmail(req.body.token);
    res.status(204).end();
  };

  /** 202 whether or not the email has an account. */
  const forgotPassword: BodyHandler<ForgotPasswordInput> = (req, res) => {
    account.forgotPassword(req.body);
    res.status(202).end();
  };

  const resetPassword: SessionHandler<ResetPasswordInput> = async (req, res) => {
    sendSession(res, await account.resetPassword(req.body));
  };

  return { register, resendVerification, verifyEmail, forgotPassword, resetPassword };
}
