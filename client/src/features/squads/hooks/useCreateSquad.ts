import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSquad, squadKeys } from "../api/squadsApi";

export function useCreateSquad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSquad,
    onSuccess: (squad) => {
      queryClient.setQueryData(squadKeys.detail(squad.id), squad);
      return queryClient.invalidateQueries({ queryKey: squadKeys.mine });
    },
  });
}
