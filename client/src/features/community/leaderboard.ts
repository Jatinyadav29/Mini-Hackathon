import type { Rank } from "@/components/ui/RankBadge";
import type { Squad } from "@/types";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";

export type LeaderboardPeriod = "week" | "all";
export type LeaderboardSort = "likes" | "ovr" | "chemistry";

/** One row of `GET /leaderboard`. Equal scores share a rank (1, 2, 2, 4). */
export interface LeaderboardEntry {
  rank: number;
  score: number;
  squad: Squad;
}

export interface Leaderboard {
  entries: LeaderboardEntry[];
  /** When the server worked the board out; it is cached for up to a minute. */
  generatedAt: string;
}

export const LEADERBOARD_PERIODS: readonly { id: LeaderboardPeriod; label: string }[] = [
  { id: "week", label: "This week" },
  { id: "all", label: "All time" },
];

export const LEADERBOARD_SORTS: readonly { id: LeaderboardSort; label: string }[] = [
  { id: "likes", label: "Most liked" },
  { id: "ovr", label: "Best OVR" },
  { id: "chemistry", label: "Chemistry" },
];

/** The score column's heading: weekly likes are likes received this week, not the total. */
export function scoreLabel(sort: LeaderboardSort, period: LeaderboardPeriod): string {
  if (sort === "likes") return period === "week" ? "Likes this week" : "Likes";
  return sort === "ovr" ? "OVR" : "Chemistry";
}

/** The unit after a score ("/ 33" for chemistry), if any. */
export function scoreUnit(sort: LeaderboardSort): string | undefined {
  return sort === "chemistry" ? `/ ${MAX_SQUAD_CHEMISTRY}` : undefined;
}

/** The two stats a board doesn't rank on, for its rows ("OVR" and "Chem" on a likes board). */
export function otherStats(
  squad: Pick<Squad, "likesCount" | "ovr" | "chemistry">,
  sort: LeaderboardSort,
): { label: string; value: number }[] {
  const all: Record<LeaderboardSort, { label: string; value: number }> = {
    likes: { label: "Likes", value: squad.likesCount },
    ovr: { label: "OVR", value: squad.ovr },
    chemistry: { label: "Chem", value: squad.chemistry },
  };
  return LEADERBOARD_SORTS.filter(({ id }) => id !== sort).map(({ id }) => all[id]);
}

/** Podium colours: gold, silver, bronze for places 1–3 (shared on ties). */
export function placeRank(rank: number): Rank | undefined {
  return (["gold", "silver", "bronze"] as const)[rank - 1];
}

/** What an empty board says, per sort and period. */
export function emptyBoardText(sort: LeaderboardSort, period: LeaderboardPeriod): string {
  if (sort === "likes") {
    return period === "week"
      ? "No public squad has been liked this week yet. Head to the feed and like the ones you rate."
      : "No public squad has a like yet. Head to the feed and like the ones you rate.";
  }
  return period === "week"
    ? "No public squads made this week yet. Make one of yours public and it ranks here."
    : "No public squads yet. Make one of yours public and it ranks here.";
}
