import { AppError } from "../../lib/AppError.js";
import { PlayerModel } from "../players/player.model.js";
import { calcChemistry } from "./chemistry.js";
import { FORMATION_SLOTS, type Formation } from "./squad.constants.js";
import type { SlotInput } from "./squad.schema.js";

function slotError(index: number, message: string) {
  return new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
    { path: `body.slots.${index}.slotId`, message },
  ]);
}

/** Validate and resolve picks once for both squad saves and coach analysis.
 * Empty slots stay in the formation because they count as chemistry neighbours. */
export async function resolveLineup(formation: Formation, slots: readonly SlotInput[]) {
  const validIds = new Set(FORMATION_SLOTS[formation].map((slot) => slot.id));
  slots.forEach(({ slotId }, i) => {
    if (!validIds.has(slotId)) throw slotError(i, `"${slotId}" is not a slot in ${formation}`);
  });

  const ids = slots.map((slot) => slot.player);
  const players = await PlayerModel.find(
    { _id: { $in: ids } },
    { name: 1, stats: 1, rating: 1, price: 1, nation: 1, league: 1, club: 1, positions: 1 },
  ).lean();
  const byId = new Map(players.map((p) => [p._id.toHexString(), p]));
  const missing = ids.findIndex((id) => !byId.has(id.toLowerCase()));
  if (missing !== -1) {
    throw new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
      { path: `body.slots.${missing}.player`, message: "Player not found" },
    ]);
  }

  const playerBySlot = new Map(slots.map((s) => [s.slotId, byId.get(s.player.toLowerCase())]));
  const lineup = FORMATION_SLOTS[formation].map((slot) => ({
    ...slot,
    player: playerBySlot.get(slot.id),
  }));
  const filled = lineup.flatMap(({ player, ...slot }) => (player ? [{ ...slot, player }] : []));
  return { filled, chemistry: calcChemistry(formation, lineup) };
}
