/** Detailed positions, FC-style. A player's first position is their primary one. */
export const POSITIONS = [
  "GK",
  "RB",
  "RWB",
  "CB",
  "LB",
  "LWB",
  "CDM",
  "CM",
  "CAM",
  "RM",
  "LM",
  "RW",
  "LW",
  "CF",
  "ST",
] as const;
export type Position = (typeof POSITIONS)[number];

export const POSITION_GROUPS = ["GK", "DEF", "MID", "FWD"] as const;
export type PositionGroup = (typeof POSITION_GROUPS)[number];

const GROUP_OF: Record<Position, PositionGroup> = {
  GK: "GK",
  RB: "DEF",
  RWB: "DEF",
  CB: "DEF",
  LB: "DEF",
  LWB: "DEF",
  CDM: "MID",
  CM: "MID",
  CAM: "MID",
  RM: "MID",
  LM: "MID",
  RW: "FWD",
  LW: "FWD",
  CF: "FWD",
  ST: "FWD",
};

/** Maps a detailed position to the coarse GK/DEF/MID/FWD group the current client uses. */
export function positionGroup(position: Position): PositionGroup {
  return GROUP_OF[position];
}

/** Card designs from docs/CARD_DESIGNS.md. Unset means "auto-resolve from rating". */
export const CARD_VARIANTS = [
  "forged",
  "chrome",
  "crown",
  "prism",
  "obsidian",
  "neon",
  "marble",
  "frost",
  "nation",
  "halftone",
] as const;
export type CardVariant = (typeof CARD_VARIANTS)[number];

export const STAT_KEYS = ["pac", "sho", "pas", "dri", "def", "phy"] as const;

/** Page size for `GET /players`. */
export const PLAYERS_PAGE_SIZE = { default: 24, max: 100 } as const;

const FOLDED_LETTERS: Record<string, string> = {
  ø: "o",
  æ: "ae",
  œ: "oe",
  ß: "ss",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  ı: "i",
};

/**
 * Folds a name (or a search query) to lowercase ASCII words: accents stripped, apostrophes
 * dropped, other punctuation turned into spaces. "N'Golo Kanté" → "ngolo kante".
 * Stored as `Player.searchName` so "mbappe" finds "Mbappé".
 */
export function toSearchName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[øæœßłđðþı]/g, (letter) => FOLDED_LETTERS[letter] ?? letter)
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
