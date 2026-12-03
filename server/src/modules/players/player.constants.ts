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
