import type { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { getAccessToken, onSessionExpired, refreshSession, setAccessToken } from "@/lib/api";
import type { Session, User } from "@/types";
import { fetchMe } from "./authApi";

/** The signed-in user (`User`) or `null`. The only place the app reads "who am I" from. */
export const sessionQueryKey = ["session"] as const;

/**
 * Restores the session: `/auth/me` with the in-memory token, or, after a reload (no token),
 * a refresh from the httpOnly cookie. A 401 either way just means "signed out".
 */
export async function loadSession(): Promise<User | null> {
  try {
    return getAccessToken() ? await fetchMe() : (await refreshSession()).user;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}

export function startSession(queryClient: QueryClient, session: Session) {
  setAccessToken(session.accessToken);
  queryClient.setQueryData(sessionQueryKey, session.user);
}

/** Forgets the user and every other cached query (they may hold the user's data). */
export function endSession(queryClient: QueryClient) {
  setAccessToken(null);
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionQueryKey[0] });
  queryClient.setQueryData(sessionQueryKey, null);
}

/**
 * Run once at startup, outside React. Starting the session load here (not on first render) means
 * the refresh is already in flight when pages fire their own requests, so those wait for the
 * token instead of going out signed out (e.g. an owner opening their private squad's link).
 */
export function initAuth(queryClient: QueryClient) {
  onSessionExpired(() => endSession(queryClient));
  return queryClient.prefetchQuery({ queryKey: sessionQueryKey, queryFn: loadSession });
}
