import axios, { isAxiosError } from "axios";
import type { ApiSuccess, Session } from "@/types";
import { getAccessToken, setAccessToken } from "./accessToken";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Set on the one retry after a refresh, so a second 401 is final. */
    _retried?: boolean;
  }
}

/**
 * Production defaults to the same origin, so a Vercel rewrite of `/api/*` to the API keeps the
 * refresh cookie first-party (DECISIONS 015). Set `VITE_API_URL` to call the API directly instead.
 */
const DEFAULT_API_URL = import.meta.env.DEV ? "http://localhost:4000/api/v1" : "/api/v1";
export const API_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;

/** The app's only HTTP client. Sends the refresh cookie and the in-memory access token. */
export const api = axios.create({ baseURL: API_URL, withCredentials: true, timeout: 15_000 });

/** Auth calls whose 401 means "wrong credentials / no session", never "access token expired". */
const NO_REFRESH = /^\/?auth\/(login|register|refresh|logout)$/;

const sessionExpiredListeners = new Set<() => void>();

/** Called when a refresh is refused (401): the user must sign in again. Returns an unsubscribe. */
export function onSessionExpired(listener: () => void) {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

let refreshing: Promise<Session> | null = null;

/**
 * Trades the refresh cookie for a new access token (and rotates the cookie). Concurrent callers
 * share one request, because the server only accepts each refresh token once (DECISIONS 015).
 * A 401 ends the session; other failures (network, 429) keep the current token.
 */
export function refreshSession(): Promise<Session> {
  refreshing ??= api
    .post<ApiSuccess<Session>>("/auth/refresh")
    .then(({ data }) => {
      setAccessToken(data.data.accessToken);
      return data.data;
    })
    .catch((error: unknown) => {
      if (isAxiosError(error) && error.response?.status === 401) {
        setAccessToken(null);
        sessionExpiredListeners.forEach((listener) => listener());
      }
      throw error;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.request.use(async (config) => {
  // Requests made while a refresh is in flight wait for its token instead of sending a dead one.
  if (refreshing && !NO_REFRESH.test(config.url ?? "")) await refreshing.catch(() => undefined);

  const token = getAccessToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!isAxiosError(error) || error.response?.status !== 401 || !error.config) throw error;
  const config = error.config;
  const sentWith = config.headers.get("Authorization");
  // Signed out (no token sent), already retried, or an auth call: the 401 stands.
  if (!sentWith || config._retried || NO_REFRESH.test(config.url ?? "")) throw error;
  config._retried = true;

  const current = getAccessToken();
  // Another request already refreshed after this one was sent: just resend with the new token.
  if (!current || sentWith === `Bearer ${current}`) {
    try {
      await refreshSession();
    } catch {
      throw error;
    }
  }
  return api(config);
});
