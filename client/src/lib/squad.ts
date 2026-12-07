import type { Player, Squad, SquadPlayers } from "@/types";
import { calcChemistry, type Chemistry } from "./chemistry";
import { DEFAULT_FORMATION, FORMATION_SLOTS, isFormation } from "./formation";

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

/** The slot `playerId` fills, if they are on the pitch (the builder keeps its captain by player). */
export const slotOf = (players: SquadPlayers, playerId: string | null): string | undefined =>
  playerId ? Object.keys(players).find((slotId) => players[slotId]?.id === playerId) : undefined;

/** The draft's picks as the API's `slots`. */
export const toSlots = (players: SquadPlayers) =>
  Object.entries(players).map(([slotId, player]) => ({ slotId, player: player.id }));

/**
 * Live chemistry of the picks, the same `calcChemistry` the server stores on save. An unknown
 * formation is drawn as the default, so it scores as the default too.
 */
export function squadChemistry(formation: string, players: SquadPlayers): Chemistry {
  const known = isFormation(formation) ? formation : DEFAULT_FORMATION;
  return calcChemistry(
    known,
    FORMATION_SLOTS[known].map((slot) => ({
      id: slot.id,
      position: slot.posCode,
      player: players[slot.id],
    })),
  );
}

/** How much squad chemistry changes if `candidate` takes `slotId`. */
export function chemistryGain(
  formation: string,
  picks: SquadPlayers,
  slotId: string,
  candidate: Player,
): number {
  const before = squadChemistry(formation, picks).total;
  return squadChemistry(formation, { ...picks, [slotId]: candidate }).total - before;
}
