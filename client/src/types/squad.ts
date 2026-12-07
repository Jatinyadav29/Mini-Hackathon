import type { CardVariant, Player } from "./player";
import type { User } from "./user";

/** Players keyed by `PitchSlot.id`. */
export type SquadPlayers = Record<string, Player>;

export type SquadVisibility = "private" | "public";

/** `auto` renders each player's own card; anything else renders the whole squad in it. */
export type SquadCardTheme = "auto" | Exclude<CardVariant, "halftone">;

/** A squad as the API returns it, players and owner populated. */
export interface Squad {
  id: string;
  owner: Pick<User, "id" | "name" | "avatar">;
  name: string;
  formation: string;
  /** `player` is null if the player was deleted after the squad was saved. */
  slots: { slotId: string; player: Player | null }[];
  ovr: number;
  chemistry: number;
  mode: "free" | "draft" | "budget";
  visibility: SquadVisibility;
  cardTheme: SquadCardTheme;
  /** Slot id of the captain (their card renders as halftone). */
  captainSlot?: string;
  likesCount: number;
  remixedFrom?: string;
  createdAt: string;
  updatedAt: string;
}
