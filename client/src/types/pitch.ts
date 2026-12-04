import type { Position, PositionGroup } from "./player";

/** A position on the pitch. `category` decides which players the picker offers. */
export interface PitchSlot {
  /** Same ids as the server's `FORMATION_SLOTS` (`gk`, `lcb`, `st`…). */
  id: string;
  label: string;
  category: PositionGroup;
  posCode: Position;
  /** Centre of the slot in % of the slot area: 0 = left touchline, 100 = right. */
  x: number;
  /** Centre of the slot in % of the slot area: 0 = furthest forward, 100 = own goal. */
  y: number;
}
