/** Detailed positions, FC-style (server: `players/player.constants.ts`). */
export type Position =
  | "GK"
  | "RB"
  | "RWB"
  | "CB"
  | "LB"
  | "LWB"
  | "CDM"
  | "CM"
  | "CAM"
  | "RM"
  | "LM"
  | "RW"
  | "LW"
  | "CF"
  | "ST";

/** What `GET /players?position=` also accepts, and the line a pitch slot belongs to. */
export type PositionGroup = "FWD" | "MID" | "DEF" | "GK";

/** Card designs from docs/CARD_DESIGNS.md (server: `CARD_VARIANTS` in players/player.constants.ts). */
export type CardVariant =
  | "forged"
  | "chrome"
  | "crown"
  | "prism"
  | "obsidian"
  | "neon"
  | "marble"
  | "frost"
  | "nation"
  | "halftone";

export interface PlayerStats {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
}

/** A player as the API returns it. */
export interface Player {
  id: string;
  slug: string;
  name: string;
  nation: string;
  /** ISO 3166-1 alpha-2, lowercase, or `gb-eng` style for home nations. */
  nationCode: string;
  league: string;
  club: string;
  /** Primary position first. */
  positions: Position[];
  rating: number;
  stats: PlayerStats;
  price: number;
  imageUrl: string;
  /** Set by the server's card rules (Icon → marble, Future Star → frost); otherwise by rating. */
  cardVariant?: CardVariant;
  /** `icon`, `future-star`, and `in-form` for this week's In-Form players (renders as neon). */
  tags: string[];
}
