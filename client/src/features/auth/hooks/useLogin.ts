import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../api/authApi";
import { startSession } from "../api/session";

/** On success the session is set, and `PublicRoute` redirects away from the form. */
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (session) => startSession(queryClient, session),
  });
}
