import { Strategy as GoogleStrategy, type Profile } from "passport-google-oauth20";
import type { VerifyCallback } from "passport-oauth2";
import type { Env } from "../../../config/env.js";
import {
  GoogleSignInRefused,
  signInWithGoogle,
  type GoogleProfile,
  type GoogleRefusal,
} from "./google.service.js";
import { cookieStateStore } from "./oauthState.js";

export type GoogleConfig = NonNullable<Env["GOOGLE_OAUTH"]>;

/** The `info` Passport hands the callback when the verify step refuses a sign-in. */
export interface GoogleRefusalInfo {
  reason: GoogleRefusal;
}

function toGoogleProfile(profile: Profile): GoogleProfile {
  // `_json` is the raw userinfo response; `emails[0].verified` is typed as a boolean but Google
  // has sent it as a string before, so read the raw value.
  const json = profile._json as {
    email?: string;
    email_verified?: boolean | string;
    picture?: string;
  };
  return {
    id: profile.id,
    email: json.email,
    emailVerified: json.email_verified === true || json.email_verified === "true",
    name: profile.displayName,
    picture: json.picture,
  };
}

/**
 * Authorization-code flow with PKCE and a cookie state store (no server session). The verify
 * step finds, links or creates the user and starts our own session: Passport's "user" here is
 * that session, Google's tokens are dropped.
 */
export function createGoogleStrategy(config: GoogleConfig) {
  return new GoogleStrategy(
    {
      ...config,
      scope: ["openid", "email", "profile"],
      pkce: true,
      state: true,
      store: cookieStateStore,
    },
    (_accessToken: string, _refreshToken: string, profile: Profile, done: VerifyCallback) => {
      signInWithGoogle(toGoogleProfile(profile)).then(
        (session) => done(null, session as unknown as Express.User),
        (error: unknown) => {
          if (error instanceof GoogleSignInRefused) {
            done(null, false, { reason: error.reason } satisfies GoogleRefusalInfo);
          } else {
            done(error);
          }
        },
      );
    },
  );
}

export type GoogleStrategyInstance = ReturnType<typeof createGoogleStrategy>;
