import type { Rank } from "@/components/ui/RankBadge";
import { squadPlayers } from "@/lib/squad";
import type { Player, Squad } from "@/types";

/**
 * A squad's rarity on the rank scale, from its OVR. Squad averages run lower than single cards
 * (an 87 XI is rare), so the cut-offs sit below the pack reveal's 86 / 90 card glows.
 */
export function squadRank(ovr: number): Rank {
  if (ovr >= 87) return "legend";
  if (ovr >= 83) return "elite";
  if (ovr >= 75) return "gold";
  if (ovr >= 65) return "silver";
  return "bronze";
}

const RANK_ORDER: readonly Rank[] = ["bronze", "silver", "gold", "elite", "legend"];

/** True when `next` is a higher rank than `prev`. A first rank (from none, the first pick) isn't. */
export function isRankUp(prev: Rank | null, next: Rank | null): boolean {
  if (!prev || !next) return false;
  return RANK_ORDER.indexOf(next) > RANK_ORDER.indexOf(prev);
}

export type SquadSort = "newest" | "ovr" | "chemistry";

export const SQUAD_SORTS: readonly { id: SquadSort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "ovr", label: "Best OVR" },
  { id: "chemistry", label: "Chemistry" },
];

const newestFirst = (a: Squad, b: Squad) => Date.parse(b.createdAt) - Date.parse(a.createdAt);

/** A sorted copy. Ties (same OVR or chemistry) fall back to newest first. */
export function sortSquads(squads: readonly Squad[], sort: SquadSort): Squad[] {
  const by: Record<SquadSort, (a: Squad, b: Squad) => number> = {
    newest: newestFirst,
    ovr: (a, b) => b.ovr - a.ovr || newestFirst(a, b),
    chemistry: (a, b) => b.chemistry - a.chemistry || newestFirst(a, b),
  };
  return [...squads].sort(by[sort]);
}

/**
 * The players a collection tile shows: the captain first (if set), then the highest rated.
 * Deleted players are skipped.
 */
export function featuredPlayers(squad: Squad, count = 3): Player[] {
  const players = squadPlayers(squad);
  const captain = squad.captainSlot ? players[squad.captainSlot] : undefined;
  const rest = Object.values(players)
    .filter((p) => p.id !== captain?.id)
    .sort((a, b) => b.rating - a.rating);
  return (captain ? [captain, ...rest] : rest).slice(0, count);
}
