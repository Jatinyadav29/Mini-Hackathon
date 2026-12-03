import type { Position } from "../players/player.constants.js";

/** Formations from the Phase 2 plan. Slot ids for each are in `FORMATION_SLOTS` below. */
export const FORMATIONS = ["4-3-3", "4-4-2", "4-2-3-1", "3-5-2", "4-1-2-1-2"] as const;
export type Formation = (typeof FORMATIONS)[number];

export const SQUAD_MODES = ["free", "draft", "budget"] as const;
export type SquadMode = (typeof SQUAD_MODES)[number];

export const SQUAD_VISIBILITIES = ["private", "public"] as const;
export type SquadVisibility = (typeof SQUAD_VISIBILITIES)[number];

export const SQUAD_SIZE = 11;

/** Most squads one user can keep. `GET /squads/me` returns them all, unpaginated. */
export const MAX_SQUADS_PER_USER = 100;

export interface FormationSlot {
  /** Stable id stored in `Squad.slots[].slotId`. */
  id: string;
  /**
   * The position the slot is drawn as. Not enforced: any player can fill any slot. Unused by the
   * server today; kept for `calcChemistry()` (out-of-position cost) and `/meta/formations`.
   */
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
