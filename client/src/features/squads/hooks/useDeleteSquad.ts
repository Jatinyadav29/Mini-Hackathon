import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Squad } from "@/types";
import { deleteSquad, squadKeys } from "../api/squadsApi";

export function useDeleteSquad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSquad,
    onSuccess: (_, id) => {
      queryClient.setQueryData<Squad[]>(squadKeys.mine, (squads) =>
        squads?.filter((s) => s.id !== id),
      );
      queryClient.removeQueries({ queryKey: squadKeys.detail(id) });
    },
  });
}
