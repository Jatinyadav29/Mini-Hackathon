import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

/** Client errors (4xx) won't change on a retry; network errors and 5xx might. */
function shouldRetry(failureCount: number, error: unknown) {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status !== undefined && status < 500) return false;
  return failureCount < 2;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: shouldRetry },
    mutations: { retry: false },
  },
});
