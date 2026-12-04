import { useQuery } from "@tanstack/react-query";
import { fetchSquad, squadKeys } from "../api/squadsApi";

/** One squad. Signed-out visitors can read public squads (share links). */
export function useSquad(id: string) {
  return useQuery({ queryKey: squadKeys.detail(id), queryFn: () => fetchSquad(id) });
}
