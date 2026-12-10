import { DEFAULT_FORMATION, formationSlots, isFormation, type Formation } from "@/lib/formation";
import type { Squad, SquadCardTheme, SquadPlayers } from "@/types";

/** Longest squad name, same as the server. */
const NAME_MAX = 40;
const SUFFIX = " (remix)";

/** Which squad the builder is remixing, for its banner and the save call. */
export interface RemixOrigin {
  id: string;
  name: string;
  ownerName: string;
}

/** The builder's state for remixing `squad`: its lineup, formation, card theme and captain. */
export interface RemixDraft {
  activeDraft: SquadPlayers;
  squadName: string;
  formation: Formation;
  cardTheme: SquadCardTheme;
  captainId: string | null;
  remixOf: RemixOrigin;
}

/** "Name (remix)", or the name alone when the suffix would go past 40 characters. */
export function remixName(name: string): string {
  return name.length + SUFFIX.length <= NAME_MAX ? `${name}${SUFFIX}` : name;
}

/**
 * Loads a saved squad into builder state. Slots whose player was deleted, or that don't belong
 * to the formation, are left empty; the captain only carries over if their slot is filled.
 */
export function remixDraft(squad: Squad): RemixDraft {
  const formation = isFormation(squad.formation) ? squad.formation : DEFAULT_FORMATION;
  const slotIds = new Set(formationSlots(formation).map((slot) => slot.id));
  const activeDraft: SquadPlayers = {};
  for (const { slotId, player } of squad.slots) {
    if (player && slotIds.has(slotId)) activeDraft[slotId] = player;
  }
  const captain = squad.captainSlot ? activeDraft[squad.captainSlot] : undefined;
  return {
    activeDraft,
    squadName: remixName(squad.name),
    formation,
    cardTheme: squad.cardTheme ?? "auto",
    captainId: captain?.id ?? null,
    remixOf: { id: squad.id, name: squad.name, ownerName: squad.owner.name },
  };
}
