import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { squadKeys } from "@/features/squads/api/squadsApi";
import type { Squad, SquadComment } from "@/types";
import { communityKeys, deleteComment, postComment, type Page } from "../api/communityApi";

type Thread = InfiniteData<Page<SquadComment>, string | undefined>;

/** Keeps the viewer's `commentsCount` in step without refetching the squad. */
function bumpCount(squad: Squad | undefined, by: number) {
  return squad ? { ...squad, commentsCount: Math.max(0, squad.commentsCount + by) } : squad;
}

/** Posts a comment and puts it at the top of the thread. */
export function usePostComment(squadId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => postComment(squadId, body),
    onSuccess: (comment) => {
      queryClient.setQueryData<Thread>(communityKeys.comments(squadId), (thread) =>
        thread
          ? {
              ...thread,
              pages: thread.pages.map((page, i) =>
                i === 0 ? { ...page, items: [comment, ...page.items] } : page,
              ),
            }
          : thread,
      );
      queryClient.setQueryData<Squad>(squadKeys.detail(squadId), (s) => bumpCount(s, 1));
    },
  });
}

/** Deletes a comment (author or squad owner) and drops it from the thread. */
export function useDeleteComment(squadId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteComment(squadId, commentId),
    onSuccess: (_data, commentId) => {
      queryClient.setQueryData<Thread>(communityKeys.comments(squadId), (thread) =>
        thread
          ? {
              ...thread,
              pages: thread.pages.map((page) => ({
                ...page,
                items: page.items.filter((c) => c.id !== commentId),
              })),
            }
          : thread,
      );
      queryClient.setQueryData<Squad>(squadKeys.detail(squadId), (s) => bumpCount(s, -1));
    },
  });
}
