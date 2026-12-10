import type { RequestHandler, Response } from "express";
import { Passport } from "passport";
import { env } from "../../../config/env.js";
import { logger } from "../../../config/logger.js";
import type { ApiSuccess } from "../../../lib/api.js";
import { setRefreshCookie } from "../auth.cookies.js";
import type { Session } from "../auth.service.js";
import type { GoogleRefusal } from "./google.service.js";
import type { GoogleRefusalInfo, GoogleStrategyInstance } from "./google.strategy.js";
import { safeNext, type OAuthAppState } from "./oauthState.js";

/** The `?oauth_error=` values the sign-in page understands (client: `features/auth/oauth.ts`). */
export type OAuthErrorParam = GoogleRefusal | "unavailable" | "cancelled" | "failed";

/**
 * What Passport hands the callback besides the session: the refusal from the verify step, or on
 * success the state the store kept (the `next` path). Other failures (a bad state) carry neither.
 */
type CallbackInfo = Partial<GoogleRefusalInfo> & { state?: OAuthAppState };

/** Back to the app's sign-in page, which shows the error. */
function redirectWithError(res: Response, error: OAuthErrorParam) {
  const url = new URL("/login", env.CLIENT_ORIGIN);
  url.searchParams.set("oauth_error", error);
  res.redirect(303, url.href);
}

function providers(google: boolean): RequestHandler {
  return (_req, res: Response<ApiSuccess<{ google: boolean }>>) => {
    res.json({ data: { google } });
  };
}

/** Google sign-in is off: both routes send the user back to sign in with email instead. */
const unavailable: RequestHandler = (_req, res) => redirectWithError(res, "unavailable");

/** `/auth/providers`, `/auth/google` (start) and its callback. With no strategy, Google is off. */
export function createGoogleHandlers(strategy: GoogleStrategyInstance | null) {
  if (!strategy) return { providers: providers(false), start: unavailable, callback: unavailable };

  const passport = new Passport();
  passport.use("google", strategy);

  /** Off to Google's consent screen. `?next=` is where the app should land afterwards. */
  const start: RequestHandler = (req, res, next) => {
    const state: OAuthAppState = { next: safeNext(req.query.next) };
    // `prompt: select_account` so a shared browser doesn't silently reuse the last Google account.
    // An object `state` goes to the state store (typed as a string, but Passport takes both).
    const options = { session: false, state: state as unknown as string, prompt: "select_account" };
    passport.authenticate("google", options)(req, res, next);
  };

  /** Google sends the user back here: sign them in and redirect to the app. */
  const callback: RequestHandler = (req, res, next) => {
    passport.authenticate(
      "google",
      { session: false },
      (error: unknown, session: Session | false, info?: CallbackInfo) => {
        if (error) {
          logger.error({ err: error }, "Google sign-in failed");
          redirectWithError(res, "failed");
          return;
        }
        if (!session) {
          const cancelled = req.query.error === "access_denied";
          redirectWithError(res, info?.reason ?? (cancelled ? "cancelled" : "failed"));
          return;
        }
        setRefreshCookie(res, session.refreshToken);
        // The app restores the session from the refresh cookie on load: no token in the URL.
        res.redirect(303, new URL(safeNext(info?.state?.next), env.CLIENT_ORIGIN).href);
      },
    )(req, res, next);
  };

  return { providers: providers(true), start, callback };
}
