import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resetPassword } from "../api/authApi";
import { startSession } from "../api/session";

/** On success the new session is set; the page then leaves for the app. */
export function useResetPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetPassword,
    onSuccess: (session) => startSession(queryClient, session),
  });
}
