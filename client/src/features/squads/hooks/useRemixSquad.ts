import { useMutation, useQueryClient } from "@tanstack/react-query";
import { remixSquad, squadKeys, type SquadInput } from "../api/squadsApi";

/** Saves a remix. The original's remix count changes, so its cached copy is refetched. */
export function useRemixSquad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sourceId, input }: { sourceId: string; input: SquadInput }) =>
      remixSquad(sourceId, input),
    onSuccess: (squad, { sourceId }) => {
      queryClient.setQueryData(squadKeys.detail(squad.id), squad);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: squadKeys.mine }),
        queryClient.invalidateQueries({ queryKey: squadKeys.detail(sourceId) }),
      ]);
    },
  });
}
