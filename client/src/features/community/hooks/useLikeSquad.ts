import { useMutation, useQueryClient } from "@tanstack/react-query";
import { squadKeys } from "@/features/squads/api/squadsApi";
import type { Squad } from "@/types";
import { communityKeys, likeSquad, unlikeSquad } from "../api/communityApi";
import { toggleLike } from "../community";

/**
 * Likes or unlikes a squad. The viewer's cached squad flips at once and rolls back if the
 * server refuses; the server's count wins when it answers.
 */
export function useLikeSquad(squadId: string) {
  const queryClient = useQueryClient();
  const key = squadKeys.detail(squadId);

  return useMutation({
    mutationFn: (liked: boolean) => (liked ? likeSquad(squadId) : unlikeSquad(squadId)),
    onMutate: async (liked) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Squad>(key);
      if (previous) queryClient.setQueryData(key, toggleLike(previous, liked));
      return { previous };
    },
    onError: (_err, _liked, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: ({ liked, likesCount }) => {
      queryClient.setQueryData<Squad>(key, (squad) =>
        squad ? { ...squad, likedByMe: liked, likesCount } : squad,
      );
      // Counts on feed tiles (and the "Most liked" order) are now stale.
      void queryClient.invalidateQueries({ queryKey: communityKeys.feeds, refetchType: "none" });
    },
  });
}
