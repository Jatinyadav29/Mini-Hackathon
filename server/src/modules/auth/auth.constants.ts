export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const REFRESH_COOKIE = "refresh_token";
/** The cookie is only sent to the auth routes, never to the rest of the API. */
export const REFRESH_COOKIE_PATH = "/api/v1/auth";

/** bcrypt only looks at the first 72 bytes of a password. */
export const PASSWORD_MAX_BYTES = 72;

const MINUTE_MS = 60 * 1000;

/** Per client IP. See DECISIONS 019. */
export const AUTH_RATE_LIMITS = {
  /** Only failed attempts count, so signing in normally never locks anyone out. */
  login: { windowMs: 15 * MINUTE_MS, limit: 10, skipSuccessfulRequests: true },
  register: { windowMs: 60 * MINUTE_MS, limit: 5 },
  /** Roomy: every open tab refreshes on load and when its access token expires. */
  refresh: { windowMs: 15 * MINUTE_MS, limit: 30 },
} as const;
