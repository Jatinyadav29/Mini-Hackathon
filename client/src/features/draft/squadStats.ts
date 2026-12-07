import { formationSlots } from "@/lib/formation";
import { averageRating } from "@/lib/squad";
import type { PositionGroup, SquadPlayers } from "@/types";

export const SQUAD_SIZE = 11;

export type LineId = "attack" | "midfield" | "defence";

export interface LineRating {
  id: LineId;
  label: string;
  /** Average rating of the players in this line's slots; `null` while the line is empty. */
  rating: number | null;
  filled: number;
  slots: number;
}

/** Which line a slot's group counts toward. The keeper counts with the defence. */
const LINE_OF: Record<PositionGroup, LineId> = {
  FWD: "attack",
  MID: "midfield",
  DEF: "defence",
  GK: "defence",
};

const LINES: readonly { id: LineId; label: string }[] = [
  { id: "attack", label: "Attack" },
  { id: "midfield", label: "Midfield" },
  { id: "defence", label: "Defence" },
];

/** Attack / midfield / defence ratings of the picks, by the slots they fill in `formation`. */
export function lineRatings(formation: string, picks: SquadPlayers): LineRating[] {
  const slots = formationSlots(formation);
  return LINES.map(({ id, label }) => {
    const inLine = slots.filter((slot) => LINE_OF[slot.category] === id);
    const players = inLine.flatMap((slot) => picks[slot.id] ?? []);
    return {
      id,
      label,
      rating: players.length > 0 ? averageRating(players) : null,
      filled: players.length,
      slots: inLine.length,
    };
  });
}
