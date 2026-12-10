import { useQuery } from "@tanstack/react-query";
import { fetchMyMatches, matchKeys } from "../api/matchApi";

/** The signed-in player's latest matches (results only). */
export function useMyMatches() {
  return useQuery({ queryKey: matchKeys.mine, queryFn: fetchMyMatches });
}
