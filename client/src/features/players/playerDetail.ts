import { cardStats } from "@/lib/player";
import type { Player, Position } from "@/types";

/** Colour band for a stat value, as used by the detail radar (0 low → 3 elite). */
export type StatBand = 0 | 1 | 2 | 3;

/** 80+ elite, 70+ good, 50+ average, below that weak. */
export const statBand = (value: number): StatBand =>
  value >= 80 ? 3 : value >= 70 ? 2 : value >= 50 ? 1 : 0;

export const POSITION_NAMES: Record<Position, string> = {
  GK: "Goalkeeper",
  RB: "Right Back",
  RWB: "Right Wing-Back",
  CB: "Centre Back",
  LB: "Left Back",
  LWB: "Left Wing-Back",
  CDM: "Defensive Midfielder",
  CM: "Central Midfielder",
  CAM: "Attacking Midfielder",
  RM: "Right Midfielder",
  LM: "Left Midfielder",
  RW: "Right Winger",
  LW: "Left Winger",
  CF: "Centre Forward",
  ST: "Striker",
};

/** Text alternative for the radar: "PAC 97, SHO 89, …". */
export const statSummary = (player: Pick<Player, "stats" | "positions">): string =>
  cardStats(player)
    .map(({ label, value }) => `${label} ${value}`)
    .join(", ");

/** The player's best stats, highest first (ties keep card order). */
export const topStats = (player: Pick<Player, "stats" | "positions">, count = 2) =>
  [...cardStats(player)].sort((a, b) => b.value - a.value).slice(0, count);
