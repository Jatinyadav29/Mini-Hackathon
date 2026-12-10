import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchKeys, playMatch, type PlayMatchInput } from "../api/matchApi";

/** Plays a match; the report is cached so its page opens without a second request. */
export function usePlayMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlayMatchInput) => playMatch(input),
    onSuccess: (match) => {
      queryClient.setQueryData(matchKeys.detail(match.id), match);
      return queryClient.invalidateQueries({ queryKey: matchKeys.mine });
    },
  });
}
