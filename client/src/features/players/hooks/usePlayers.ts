import { useInfiniteQuery } from "@tanstack/react-query";
import type { PositionGroup } from "@/types";
import { fetchPlayers } from "../api/playersApi";

const PAGE_SIZE = 48;

/** Players of one position group, best first, a page at a time (`fetchNextPage`). */
export function usePlayers(position: PositionGroup) {
  return useInfiniteQuery({
    queryKey: ["players", { position }],
    queryFn: ({ pageParam }) => fetchPlayers({ position, cursor: pageParam, limit: PAGE_SIZE }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    // The player pool only changes when the seed runs.
    staleTime: 10 * 60_000,
  });
}
