import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import type { PlayerQuery } from "../pickerFilters";
import { fetchPlayers } from "../api/playersApi";

const PAGE_SIZE = 24;

/**
 * Players matching `query`, best first, a page at a time (`fetchNextPage`). While a new filter
 * loads, the previous results stay (`isPlaceholderData`) so the grid dims instead of blanking.
 */
export function usePlayers(query: PlayerQuery, { enabled = true }: { enabled?: boolean } = {}) {
  return useInfiniteQuery({
    queryKey: ["players", query],
    queryFn: ({ pageParam }) => fetchPlayers({ ...query, cursor: pageParam, limit: PAGE_SIZE }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
    placeholderData: keepPreviousData,
    // The player pool only changes when the seed runs.
    staleTime: 10 * 60_000,
  });
}
