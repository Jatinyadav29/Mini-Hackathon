import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { communityKeys, fetchLeaderboard } from "../api/communityApi";
import type { LeaderboardPeriod, LeaderboardSort } from "../leaderboard";

/**
 * The top public squads for a period and sort. The server caches each board for a minute, so
 * refetching sooner would only get the same answer. The last board stays up while the next loads.
 */
export function useLeaderboard(period: LeaderboardPeriod, sort: LeaderboardSort) {
  return useQuery({
    queryKey: communityKeys.leaderboard(period, sort),
    queryFn: () => fetchLeaderboard(period, sort),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
