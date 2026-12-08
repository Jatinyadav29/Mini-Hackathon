import { useInfiniteQuery } from "@tanstack/react-query";
import { communityKeys, fetchPublicSquads } from "../api/communityApi";
import type { FeedSort } from "../community";

/** Public squads for the community feed, a page at a time (`fetchNextPage`). */
export function usePublicSquads(sort: FeedSort) {
  return useInfiniteQuery({
    queryKey: communityKeys.feed(sort),
    queryFn: ({ pageParam }) => fetchPublicSquads(sort, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
