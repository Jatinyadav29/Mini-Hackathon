import { useQuery } from "@tanstack/react-query";
import { fetchAuthProviders } from "../api/authApi";

/** Fixed by the server's config, so fetched once. While loading or on error, Google is hidden. */
export function useAuthProviders() {
  return useQuery({
    queryKey: ["auth", "providers"],
    queryFn: fetchAuthProviders,
    staleTime: Infinity,
    retry: false,
  });
}
