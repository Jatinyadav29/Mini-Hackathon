import { useQuery } from "@tanstack/react-query";
import { draftKeys, fetchCurrentDraft } from "../api/draftsApi";

export function useCurrentDraft() {
  return useQuery({ queryKey: draftKeys.current, queryFn: fetchCurrentDraft });
}
