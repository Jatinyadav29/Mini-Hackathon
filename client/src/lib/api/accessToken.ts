/**
 * The access token lives in memory only (never localStorage), so a reload starts without one and
 * the session is restored from the httpOnly refresh cookie (`refreshSession()`).
 */
let accessToken: string | null = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}
