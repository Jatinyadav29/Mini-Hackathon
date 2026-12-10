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
  /** The players' prices added up (0 on squads saved before budget mode). */
  cost?: number;
  /** Budget squads only: the coin cap `cost` stays within. */
  budget?: number;
  visibility: SquadVisibility;
  cardTheme: SquadCardTheme;
  /** Slot id of the captain (their card renders as halftone). */
  captainSlot?: string;
  likesCount: number;
  commentsCount: number;
  /** Only on `GET /squads/:id`: whether the signed-in viewer likes it (false signed out). */
  likedByMe?: boolean;
  /** Id of the squad this one was remixed from (kept after that one is deleted). */
  remixedFrom?: string;
  /** How many times other users remixed this squad (missing on squads saved before remixes). */
  remixesCount?: number;
  /**
   * Only on `GET /squads/:id`: the squad it was remixed from, if the viewer may still see it
   * (null once deleted, or if it's someone else's private squad).
   */
  remixSource?: RemixSource | null;
  createdAt: string;
  updatedAt: string;
}

export interface RemixSource {
  id: string;
  name: string;
  /** Null if the owner's account is gone. */
  owner: Pick<User, "id" | "name"> | null;
}

/** `POST`/`DELETE /squads/:id/like`. */
export interface LikeState {
  liked: boolean;
  likesCount: number;
}

/** A comment on a squad. `user` is null if the author's account is gone. */
export interface SquadComment {
  id: string;
  squad: string;
  user: Pick<User, "id" | "name" | "avatar"> | null;
  body: string;
  createdAt: string;
  updatedAt: string;
}
