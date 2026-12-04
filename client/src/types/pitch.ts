import type { PositionGroup } from "./player";

/** A position on the pitch. `category` decides which players the picker offers. */
export interface PitchSlot {
  /** Same ids as the server's `FORMATION_SLOTS` (`gk`, `lcb`, `st`…). */
  id: string;
  label: string;
  category: PositionGroup;
  posCode: string;
}
