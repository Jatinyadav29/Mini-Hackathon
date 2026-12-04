import { useQuery } from "@tanstack/react-query";
import { loadSession, sessionQueryKey } from "../api/session";

/** `user` is `null` when signed out and `undefined` while the session is being restored. */
export function useSession() {
  const query = useQuery({
    queryKey: sessionQueryKey,
    queryFn: loadSession,
    // Login, logout and expiry update it directly, so it never needs refetching.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
  // If the API can't be reached, act signed out: the login form then shows the network error.
  const user = query.isError ? null : query.data;
  return { user, isPending: user === undefined };
}
