import { positionFit } from "@/lib/chemistry";
import { formationSlots, positionGroup } from "@/lib/formation";
import type { Draft, PitchSlot, Player, SquadPlayers } from "@/types";

/** The draft's picked players keyed by slot id. */
export const draftPicks = (draft: Draft): SquadPlayers =>
  Object.fromEntries(draft.picks.flatMap((p) => (p.chosen ? [[p.slotId, p.chosen]] : [])));

/** The opened slot still waiting for a pick (the server allows one at a time). */
export const openPick = (draft: Draft) => draft.picks.find((p) => !p.chosen);

/**
 * Where a captain goes in a formation by default: the slot drawn as their primary position,
 * then one they play naturally, then a related one, then the first slot in their line, then
 * the first slot. The user can still move them before confirming.
 */
export function bestSlotFor(player: Player, formation: string): PitchSlot {
  const slots = formationSlots(formation);
  const fit = (slot: PitchSlot) => positionFit(player, slot.posCode);
  return (
    slots.find((s) => s.posCode === player.positions[0]) ??
    slots.find((s) => fit(s) === "natural") ??
    slots.find((s) => fit(s) === "near") ??
    slots.find((s) => s.category === positionGroup(player.positions[0])) ??
    slots[0]
  );
}

export type RevealKind = "walkout" | "burst" | "plain";

/** 90+ get a walkout, 86+ a light burst (CARD_DESIGNS.md, motion catalogue). */
export const revealKind = (rating: number): RevealKind =>
  rating >= 90 ? "walkout" : rating >= 86 ? "burst" : "plain";

/** Indices in flip order: lowest rated first, so the best card turns last. Stable on ties. */
export const revealOrder = (players: readonly Pick<Player, "rating">[]): number[] =>
  players
    .map((p, i) => ({ rating: p.rating, i }))
    .sort((a, b) => a.rating - b.rating || a.i - b.i)
    .map((x) => x.i);

export type DraftStep = "captain" | "packs" | "save";

/** Where the player is in a draft: the captain pack, the slot packs, or naming and saving. */
export function draftStep(draft: Draft): DraftStep {
  if (draft.status === "captain") return "captain";
  const slots = formationSlots(draft.formation ?? "4-3-3").length;
  return Object.keys(draftPicks(draft)).length >= slots ? "save" : "packs";
}

/**
 * Slot packs opened so far, out of how many: every slot but the captain's gets one. Counts
 * picked slots only; an opened pack still waiting for a pick isn't done yet.
 */
export function packProgress(draft: Draft): { opened: number; total: number } {
  const slots = formationSlots(draft.formation ?? "4-3-3").length;
  const picked = Object.keys(draftPicks(draft)).length;
  return { opened: Math.max(0, picked - 1), total: slots - 1 };
}
