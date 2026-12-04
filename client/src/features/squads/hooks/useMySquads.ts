import { useQuery } from "@tanstack/react-query";
import { fetchMySquads, squadKeys } from "../api/squadsApi";

export function useMySquads() {
  return useQuery({ queryKey: squadKeys.mine, queryFn: fetchMySquads });
}
