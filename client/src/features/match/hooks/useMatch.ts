import { useQuery } from "@tanstack/react-query";
import { fetchMatch, matchKeys } from "../api/matchApi";

/** A played match never changes, so once loaded it is never refetched. */
export function useMatch(id: string) {
  return useQuery({
    queryKey: matchKeys.detail(id),
    queryFn: () => fetchMatch(id),
    staleTime: Infinity,
    enabled: id !== "",
  });
}
