import { useMutation, useQueryClient } from "@tanstack/react-query";
import { verifyEmail } from "../api/authApi";
import { sessionQueryKey } from "../api/session";

/**
 * On success the session is reloaded rather than patched: the link may belong to another account
 * than the one signed in here, and `/auth/me` knows which.
 */
export function useVerifyEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyEmail,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionQueryKey }),
  });
}
