import type { Player } from "./player";

export type DraftStatus = "captain" | "drafting" | "finished" | "abandoned";

/** One opened slot: its pack, and the pick once made. */
export interface DraftPick {
  slotId: string;
  candidates: Player[];
  chosen?: Player | null;
}

/** A draft-mode run as the API returns it (players populated, seed never sent). */
export interface Draft {
  id: string;
  owner: string;
  status: DraftStatus;
  captainCandidates: Player[];
  captain?: Player | null;
  /** Set with the captain. */
  formation?: string;
  picks: DraftPick[];
  /** The squad `finish` created. */
  squad?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}
