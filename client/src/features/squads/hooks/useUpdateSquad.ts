import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Squad } from "@/types";
import { squadKeys, updateSquad, type SquadInput } from "../api/squadsApi";

export function useUpdateSquad(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: Partial<SquadInput>) => updateSquad(id, changes),
    onSuccess: (squad) => {
      queryClient.setQueryData(squadKeys.detail(id), squad);
      queryClient.setQueryData<Squad[]>(squadKeys.mine, (squads) =>
        squads?.map((s) => (s.id === id ? squad : s)),
      );
    },
  });
}
