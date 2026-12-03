import type { PlayerPosition } from "./player";

/** A position on the pitch. `category` decides which players can fill it. */
export interface PitchSlot {
  id: string;
  label: string;
  category: PlayerPosition;
  posCode: string;
}
