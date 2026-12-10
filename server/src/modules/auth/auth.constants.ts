export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const REFRESH_COOKIE = "refresh_token";
/** The cookie is only sent to the auth routes, never to the rest of the API. */
export const REFRESH_COOKIE_PATH = "/api/v1/auth";

/** bcrypt only looks at the first 72 bytes of a password. */
export const PASSWORD_MAX_BYTES = 72;

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

/** How long an emailed link works. A reset link is short-lived: it can take over the account. */
export const EMAIL_TOKEN_TTL_MS = {
  "verify-email": 24 * HOUR_MS,
  "reset-password": HOUR_MS,
} as const;

/** At most one email of each kind per user per minute, whoever asks for it. */
export const EMAIL_TOKEN_COOLDOWN_MS = MINUTE_MS;

/** Per client IP. See DECISIONS 019. */
export const AUTH_RATE_LIMITS = {
  /** Only failed attempts count, so signing in normally never locks anyone out. */
  login: { windowMs: 15 * MINUTE_MS, limit: 10, skipSuccessfulRequests: true },
  register: { windowMs: 60 * MINUTE_MS, limit: 5 },
  /** Roomy: every open tab refreshes on load and when its access token expires. */
  refresh: { windowMs: 15 * MINUTE_MS, limit: 30 },
  /** Each one can send an email, so they are tight. */
  forgotPassword: { windowMs: HOUR_MS, limit: 5 },
  resendVerification: { windowMs: HOUR_MS, limit: 5 },
  /** Spending a token: roomy for typos, tight enough that guessing is hopeless anyway. */
  verifyEmail: { windowMs: 15 * MINUTE_MS, limit: 20 },
  resetPassword: { windowMs: 15 * MINUTE_MS, limit: 10 },
  /** Starting a Google sign-in and coming back from it (each counts on its own). */
  google: { windowMs: 15 * MINUTE_MS, limit: 20 },
} as const;

/** Holds the state and PKCE verifier between `/auth/google` and its callback. */
export const OAUTH_STATE_COOKIE = "oauth_state";
export const OAUTH_STATE_COOKIE_PATH = "/api/v1/auth/google";
/** How long the trip to Google's consent screen may take. */
export const OAUTH_STATE_TTL_MS = 10 * MINUTE_MS;
