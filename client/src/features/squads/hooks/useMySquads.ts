import { useQuery } from "@tanstack/react-query";
import { fetchMySquads, squadKeys } from "../api/squadsApi";

/** The signed-in player's squads. Pass `enabled: false` when there may be no session (Home). */
export function useMySquads({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: squadKeys.mine, queryFn: fetchMySquads, enabled });
}
