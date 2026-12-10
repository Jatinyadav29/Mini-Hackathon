import { CARD_VARIANTS, type CardVariant, type Position } from "../players/player.constants.js";

/** Formations from the Phase 2 plan. Slot ids for each are in `FORMATION_SLOTS` below. */
export const FORMATIONS = ["4-3-3", "4-4-2", "4-2-3-1", "3-5-2", "4-1-2-1-2"] as const;
export type Formation = (typeof FORMATIONS)[number];

export const SQUAD_MODES = ["free", "draft", "budget"] as const;
export type SquadMode = (typeof SQUAD_MODES)[number];

export const SQUAD_VISIBILITIES = ["private", "public"] as const;
export type SquadVisibility = (typeof SQUAD_VISIBILITIES)[number];

export const SQUAD_SIZE = 11;

/**
 * Budget mode coin caps: Tight, Standard, Rich. A budget squad stores its cap and the server
 * rejects any save whose players cost more (`Squad.cost`, the sum of `Player.price`).
 */
export const BUDGET_CAPS = [650, 900, 1200] as const;
export type BudgetCap = (typeof BUDGET_CAPS)[number];

/**
 * `Squad.cardTheme`: `auto` renders each player's own card (rules, then rating); any other value
 * renders the whole squad in that design. Halftone is left out: it marks the captain.
 */
export const SQUAD_CARD_THEMES = [
  "auto",
  ...CARD_VARIANTS.filter(
    (variant): variant is Exclude<CardVariant, "halftone"> => variant !== "halftone",
  ),
] as const;
export type SquadCardTheme = (typeof SQUAD_CARD_THEMES)[number];

/** Most squads one user can keep. `GET /squads/me` returns them all, unpaginated. */
export const MAX_SQUADS_PER_USER = 100;

export interface FormationSlot {
  /** Stable id stored in `Squad.slots[].slotId`. */
  id: string;
  /** The position the slot is drawn as. Not enforced: any player can fill any slot. */
  position: Position;
}

const slot = (id: string, position: Position): FormationSlot => ({ id, position });
const GK = slot("gk", "GK");
const BACK_FOUR = [slot("lb", "LB"), slot("lcb", "CB"), slot("rcb", "CB"), slot("rb", "RB")];

/**
 * Slot ids per formation, keeper → attack, left → right. The server only checks that a squad's
 * slot ids belong to its formation; pitch coordinates are a client concern (Phase 2).
 */
export const FORMATION_SLOTS: Record<Formation, readonly FormationSlot[]> = {
  "4-3-3": [
    GK,
    ...BACK_FOUR,
    slot("lcm", "CM"),
    slot("cm", "CM"),
    slot("rcm", "CM"),
    slot("lw", "LW"),
    slot("st", "ST"),
    slot("rw", "RW"),
  ],
  "4-4-2": [
    GK,
    ...BACK_FOUR,
    slot("lm", "LM"),
    slot("lcm", "CM"),
    slot("rcm", "CM"),
    slot("rm", "RM"),
    slot("lst", "ST"),
    slot("rst", "ST"),
  ],
  "4-2-3-1": [
    GK,
    ...BACK_FOUR,
    slot("lcdm", "CDM"),
    slot("rcdm", "CDM"),
    slot("lam", "CAM"),
    slot("cam", "CAM"),
    slot("ram", "CAM"),
    slot("st", "ST"),
  ],
  "3-5-2": [
    GK,
    slot("lcb", "CB"),
    slot("cb", "CB"),
    slot("rcb", "CB"),
    slot("lm", "LM"),
    slot("lcm", "CM"),
    slot("cdm", "CDM"),
    slot("rcm", "CM"),
    slot("rm", "RM"),
    slot("lst", "ST"),
    slot("rst", "ST"),
  ],
  "4-1-2-1-2": [
    GK,
    ...BACK_FOUR,
    slot("cdm", "CDM"),
    slot("lcm", "CM"),
    slot("rcm", "CM"),
    slot("cam", "CAM"),
    slot("lst", "ST"),
    slot("rst", "ST"),
  ],
};
