import type { PlayerPosition } from "./player";

/** A position on the 4-3-3 pitch. `category` decides which players can fill it. */
export interface PitchSlot {
  id: string;
  label: string;
  category: PlayerPosition;
  row: PlayerPosition;
  posCode: string;
}
