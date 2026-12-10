import type { RequestHandler, Response } from "express";
import { Passport } from "passport";
import { env } from "../../../config/env.js";
import { logger } from "../../../config/logger.js";
import type { ApiSuccess } from "../../../lib/api.js";
import { setRefreshCookie } from "../auth.cookies.js";
import type { Session } from "../auth.service.js";
import { GOOGLE_ERRORS } from "./google.service.js";
import type { GoogleFailure, GoogleStrategyInstance } from "./google.strategy.js";
import { safeNext, type OAuthAppState } from "./oauthState.js";

/** The `?oauth_error=` values the sign-in page understands. */
export type OAuthErrorParam =
  "unavailable" | "cancelled" | "email_unverified" | "account_conflict" | "failed";

const ERROR_PARAMS: Record<string, OAuthErrorParam> = {
  [GOOGLE_ERRORS.emailUnverified]: "email_unverified",
  [GOOGLE_ERRORS.linkedElsewhere]: "account_conflict",
};

/** Back to the app's sign-in page, which shows the error. */
function redirectWithError(res: Response, error: OAuthErrorParam) {
  const url = new URL("/login", env.CLIENT_ORIGIN);
  url.searchParams.set("oauth_error", error);
  res.redirect(303, url.href);
}

/** `/auth/google` (start) and its callback. With no strategy, Google sign-in is off. */
export function createGoogleHandlers(strategy: GoogleStrategyInstance | null) {
  const passport = new Passport();
  if (strategy) passport.use("google", strategy);

  const providers: RequestHandler = (_req, res: Response<ApiSuccess<{ google: boolean }>>) => {
    res.json({ data: { google: strategy !== null } });
  };

  /** Off to Google's consent screen. `?next=` is where the app should land afterwards. */
  const start: RequestHandler = (req, res, next) => {
    if (!strategy) {
      redirectWithError(res, "unavailable");
      return;
    }
    const state: OAuthAppState = { next: safeNext(req.query.next) };
    // `prompt: select_account` so a shared browser doesn't silently reuse the last Google account.
    // An object `state` goes to the state store (typed as a string, but Passport takes both).
    const options = { session: false, state: state as unknown as string, prompt: "select_account" };
    passport.authenticate("google", options)(req, res, next);
  };

  /** Google sends the user back here: sign them in and redirect to the app. */
  const callback: RequestHandler = (req, res, next) => {
    if (!strategy) {
      redirectWithError(res, "unavailable");
      return;
    }
    passport.authenticate(
      "google",
      { session: false },
      (
        error: unknown,
        session: Session | false,
        info?: Partial<GoogleFailure> & { state?: OAuthAppState },
      ) => {
        if (error) {
          logger.error({ err: error }, "Google sign-in failed");
          redirectWithError(res, "failed");
          return;
        }
        if (!session) {
          const code = info?.code && ERROR_PARAMS[info.code];
          redirectWithError(
            res,
            code || (req.query.error === "access_denied" ? "cancelled" : "failed"),
          );
          return;
        }
        setRefreshCookie(res, session.refreshToken);
        // The app restores the session from the refresh cookie on load: no token in the URL.
        res.redirect(303, new URL(safeNext(info?.state?.next), env.CLIENT_ORIGIN).href);
      },
    )(req, res, next);
  };

  return { providers, start, callback };
}
