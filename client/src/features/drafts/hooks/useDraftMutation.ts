import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Draft } from "@/types";
import { draftKeys } from "../api/draftsApi";

/** A draft action whose response is the whole updated draft: it replaces the cached one. */
export function useDraftMutation<V>(mutationFn: (vars: V) => Promise<Draft>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (draft) => queryClient.setQueryData(draftKeys.current, draft),
  });
}
