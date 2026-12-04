import type { Player, Squad, SquadPlayers } from "@/types";

/** Rounded average rating of the given players; 0 when empty. Same rule as the server's OVR. */
export const averageRating = (players: Player[]): number =>
  players.length > 0
    ? Math.round(players.reduce((sum, p) => sum + p.rating, 0) / players.length)
    : 0;

/** A saved squad's players keyed by slot id, skipping players that no longer exist. */
export const squadPlayers = (squad: Squad): SquadPlayers =>
  Object.fromEntries(
    squad.slots.flatMap(({ slotId, player }) => (player ? [[slotId, player]] : [])),
  );

/** The draft's picks as the API's `slots`. */
export const toSlots = (players: SquadPlayers) =>
  Object.entries(players).map(([slotId, player]) => ({ slotId, player: player.id }));
