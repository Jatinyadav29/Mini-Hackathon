import type { Player } from "@/types";

/** Rounded average rating of the given players; 0 when empty. */
export const averageRating = (players: Player[]): number =>
  players.length > 0
    ? Math.round(players.reduce((sum, p) => sum + p.rating, 0) / players.length)
    : 0;
