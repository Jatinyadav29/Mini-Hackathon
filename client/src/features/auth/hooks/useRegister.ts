import { useMutation, useQueryClient } from "@tanstack/react-query";
import { register } from "../api/authApi";
import { startSession } from "../api/session";

/** On success the session is set, and `PublicRoute` redirects away from the form. */
export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (session) => startSession(queryClient, session),
  });
}
