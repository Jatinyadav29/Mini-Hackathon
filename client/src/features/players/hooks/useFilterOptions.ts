import { useQuery } from "@tanstack/react-query";
import { fetchLeagues, fetchNations } from "../api/playersApi";

const STALE = 30 * 60_000;

/** Nations and leagues in the player pool, for the picker's dropdowns. */
export function useFilterOptions() {
  const nations = useQuery({
    queryKey: ["meta", "nations"],
    queryFn: fetchNations,
    staleTime: STALE,
  });
  const leagues = useQuery({
    queryKey: ["meta", "leagues"],
    queryFn: fetchLeagues,
    staleTime: STALE,
  });
  return { nations: nations.data ?? [], leagues: leagues.data ?? [] };
}
