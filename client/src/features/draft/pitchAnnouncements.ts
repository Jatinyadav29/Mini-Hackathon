import type { Announcements, ScreenReaderInstructions, UniqueIdentifier } from "@dnd-kit/core";
import type { PitchSlot, SquadPlayers } from "@/types";

export const pitchInstructions: ScreenReaderInstructions = {
  draggable:
    "To move this player, press Space or Enter. Use the arrow keys to move between positions, " +
    "then Space or Enter to drop, or Escape to cancel. Dropping on another player swaps them.",
};

/**
 * What screen readers hear while a card is dragged. Draggable ids are player ids, droppable
 * ids slot ids, so both get turned back into names here.
 */
export function pitchAnnouncements(
  slots: readonly PitchSlot[],
  picks: SquadPlayers,
): Announcements {
  const nameOf = (playerId: UniqueIdentifier) =>
    Object.values(picks).find((p) => p.id === playerId)?.name ?? "Player";
  const slotOf = (slotId: UniqueIdentifier | undefined) => slots.find((s) => s.id === slotId);
  const fromOf = (playerId: UniqueIdentifier) =>
    slotOf(Object.keys(picks).find((id) => picks[id].id === playerId));

  /** "Left Wing" or "Left Wing, swaps with Salah". */
  const target = (playerId: UniqueIdentifier, slotId: UniqueIdentifier) => {
    const occupant = picks[String(slotId)];
    const label = slotOf(slotId)?.label ?? "a position";
    return occupant && occupant.id !== playerId ? `${label}, swaps with ${occupant.name}` : label;
  };

  return {
    onDragStart: ({ active }) =>
      `Picked up ${nameOf(active.id)} from ${fromOf(active.id)?.label ?? "the pitch"}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `${nameOf(active.id)} is over ${target(active.id, over.id)}.`
        : `${nameOf(active.id)} is not over a position.`,
    onDragEnd: ({ active, over }) => {
      const from = fromOf(active.id);
      if (!over || over.id === from?.id)
        return `${nameOf(active.id)} stays at ${from?.label ?? "their position"}.`;
      const occupant = picks[String(over.id)];
      const label = slotOf(over.id)?.label ?? "a new position";
      return occupant
        ? `${nameOf(active.id)} swapped with ${occupant.name}, now at ${label}.`
        : `${nameOf(active.id)} moved to ${label}.`;
    },
    onDragCancel: ({ active }) =>
      `Move cancelled. ${nameOf(active.id)} stays at ${fromOf(active.id)?.label ?? "their position"}.`,
  };
}
