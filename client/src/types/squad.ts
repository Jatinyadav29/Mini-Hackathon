import type { Player } from "./player";

/** Players keyed by `PitchSlot.id`. */
export type SquadPlayers = Record<string, Player>;

export interface Squad {
  id: string;
  name: string;
  formation: string;
  players: SquadPlayers;
  /** Locale date string, e.g. "12/3/2026". */
  createdAt: string;
}
