import { useMutation, useQueryClient } from "@tanstack/react-query";
import { squadKeys } from "@/features/squads/api/squadsApi";
import { draftKeys, finishDraft } from "../api/draftsApi";

/**
 * Saves the draft as a squad. The cached draft is only marked stale (the page navigates to the
 * squad), so the finished draft doesn't flash the start screen on the way out.
 */
export function useFinishDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: finishDraft,
    onSuccess: (squad) => {
      queryClient.setQueryData(squadKeys.detail(squad.id), squad);
      void queryClient.invalidateQueries({ queryKey: draftKeys.current, refetchType: "none" });
      return queryClient.invalidateQueries({ queryKey: squadKeys.mine });
    },
  });
}
