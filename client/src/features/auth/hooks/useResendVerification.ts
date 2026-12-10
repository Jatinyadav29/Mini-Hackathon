import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiError } from "@/lib/api";
import { resendVerification } from "../api/authApi";
import { sessionQueryKey } from "../api/session";

/** If the server says the email is already confirmed (another tab), reload the session. */
export function useResendVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resendVerification,
    onError: (error) => {
      if (getApiError(error).code === "EMAIL_ALREADY_VERIFIED") {
        void queryClient.invalidateQueries({ queryKey: sessionQueryKey });
      }
    },
  });
}
