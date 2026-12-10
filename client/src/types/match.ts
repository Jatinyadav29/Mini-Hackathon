import type { Player, Position } from "./player";
import type { SquadCardTheme } from "./squad";
import type { User } from "./user";

export type MatchSide = "home" | "away";
export type MatchEventType = "goal" | "save" | "miss" | "yellow";
export type ChanceType = "big" | "box" | "header" | "long" | "penalty";

/** One ticker line from the server's engine. Players are ids from the sides' lineups. */
export interface MatchEvent {
  minute: number;
  side: MatchSide;
  type: MatchEventType;
  /** Shooter, or the booked player. */
  player: string;
  assist?: string;
  /** The other side's keeper, on a save. */
  keeper?: string;
  chance?: ChanceType;
  xg?: number;
}

export interface MatchSideStats {
  goals: number;
  /** Whole percent; home + away = 100. */
  possession: number;
  shots: number;
  onTarget: number;
  xg: number;
  saves: number;
  yellows: number;
}

export interface MatchLineupEntry {
  slotId: string;
  /** The slot's position in the formation. */
  position: Position;
  /** Null if the player was deleted after the match. */
  player: Player | null;
  /** Match rating, 3.0..10.0. */
  rating: number;
}

/** A team as it played: a snapshot of the squad at kick-off. */
export interface MatchTeam {
  /** The squad's id (it may have changed or been deleted since). */
  squad: string;
  /** Null if the account is gone. */
  owner: Pick<User, "id" | "name" | "avatar"> | null;
  name: string;
  formation: string;
  cardTheme: SquadCardTheme;
  captainSlot?: string;
  ovr: number;
  chemistry: number;
  lineup: MatchLineupEntry[];
  stats: MatchSideStats;
}

/** `GET /matches/:id`, `POST /matches`. */
export interface Match {
  id: string;
  /** Who played it (the home squad's owner), as an id. */
  owner: string;
  seed: number;
  /** Public when both squads were public at kick-off: then the link works for anyone. */
  visibility: "private" | "public";
  home: MatchTeam;
  away: MatchTeam;
  events: MatchEvent[];
  playerOfMatch: { side: MatchSide; player: string };
  createdAt: string;
}

/** `GET /matches/me`: no lineups or events, owners as ids. */
export interface MatchSummary {
  id: string;
  visibility: Match["visibility"];
  home: Omit<MatchTeam, "lineup" | "owner"> & { owner: string };
  away: Omit<MatchTeam, "lineup" | "owner"> & { owner: string };
  createdAt: string;
}
