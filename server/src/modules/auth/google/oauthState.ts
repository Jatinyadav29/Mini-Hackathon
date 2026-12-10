import { randomBytes, timingSafeEqual } from "node:crypto";
import type { CookieOptions, Request } from "express";
import type { StateStore } from "passport-oauth2";
import { isProduction } from "../../../config/env.js";
import {
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_COOKIE_PATH,
  OAUTH_STATE_TTL_MS,
} from "../auth.constants.js";

/** What survives the trip to Google: where to send the user afterwards. */
export interface OAuthAppState {
  next: string;
}

interface StoredState extends OAuthAppState {
  handle: string;
  verifier: string;
}

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  // Always lax, whatever the refresh cookie uses: the callback is a top-level GET from Google's
  // site, which a strict cookie would miss.
  sameSite: "lax",
  path: OAUTH_STATE_COOKIE_PATH,
};

/** Only paths inside the app: no other origin, no protocol-relative `//evil.example`. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || value.length > 200) return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(value)) return "/";
  return value;
}

function readCookie(req: Request): StoredState | null {
  const raw: unknown = req.cookies?.[OAUTH_STATE_COOKIE];
  if (typeof raw !== "string") return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as Partial<StoredState>;
    if (typeof parsed.handle !== "string" || typeof parsed.verifier !== "string") return null;
    return { handle: parsed.handle, verifier: parsed.verifier, next: safeNext(parsed.next) };
  } catch {
    return null;
  }
}

function sameString(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Passport's state store, kept in a short-lived httpOnly cookie instead of a server session
 * (the API has none). It holds a random `state` handle (CSRF: the callback must come back with
 * it), the PKCE verifier and the `next` path. The callback spends it: it's cleared either way.
 *
 * Passport picks the call shape by each function's arity, so `store` must take all five
 * arguments to be handed the PKCE verifier.
 */
export const cookieStateStore = {
  store(
    req: Request,
    verifier: string,
    state: Partial<OAuthAppState> | undefined,
    _meta: unknown,
    callback: (err: Error | null, handle?: string) => void,
  ) {
    const stored: StoredState = {
      handle: randomBytes(24).toString("base64url"),
      verifier,
      next: safeNext(state?.next),
    };
    const value = Buffer.from(JSON.stringify(stored)).toString("base64url");
    req.res!.cookie(OAUTH_STATE_COOKIE, value, { ...cookieOptions, maxAge: OAUTH_STATE_TTL_MS });
    callback(null, stored.handle);
  },

  verify(
    req: Request,
    handle: unknown,
    callback: (err: Error | null, ok: string | false, state?: OAuthAppState) => void,
  ) {
    const stored = readCookie(req);
    req.res!.clearCookie(OAUTH_STATE_COOKIE, cookieOptions);
    if (!stored || typeof handle !== "string" || !sameString(stored.handle, handle)) {
      callback(null, false);
      return;
    }
    // A string `ok` is how Passport receives the PKCE verifier.
    callback(null, stored.verifier, { next: stored.next });
  },
} as unknown as StateStore;
