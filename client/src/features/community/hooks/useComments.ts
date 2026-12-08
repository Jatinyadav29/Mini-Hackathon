import { useInfiniteQuery } from "@tanstack/react-query";
import { communityKeys, fetchComments } from "../api/communityApi";

/** A squad's comments, newest first, a page at a time. */
export function useComments(squadId: string, { enabled = true }: { enabled?: boolean } = {}) {
  return useInfiniteQuery({
    queryKey: communityKeys.comments(squadId),
    queryFn: ({ pageParam }) => fetchComments(squadId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
  });
}
