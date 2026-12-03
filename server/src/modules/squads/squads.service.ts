import { AppError } from "../../lib/AppError.js";
import { PlayerModel } from "../players/player.model.js";
import { FORMATION_SLOTS, MAX_SQUADS_PER_USER } from "./squad.constants.js";
import { SquadModel, type SquadDocument } from "./squad.model.js";
import type { CreateSquadBody, UpdateSquadBody } from "./squad.schema.js";

/** Players in full, and only what other users may see of the owner (never the email). */
const POPULATE = [{ path: "slots.player" }, { path: "owner", select: "name avatar" }];

function slotError(index: number, message: string) {
  return new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
    { path: `body.slots.${index}.slotId`, message },
  ]);
}

/**
 * Checks the squad's slots against its formation and the Player collection, then sets its
 * computed stats. OVR is the rounded average rating of the picked players (0 when empty), the
 * same rule as the client's `averageRating`. Chemistry stays 0 until `calcChemistry()` (Phase 2).
 */
async function applySlotRules(squad: SquadDocument) {
  const validIds = new Set(FORMATION_SLOTS[squad.formation].map((slot) => slot.id));
  squad.slots.forEach(({ slotId }, i) => {
    if (!validIds.has(slotId))
      throw slotError(i, `"${slotId}" is not a slot in ${squad.formation}`);
  });

  const ids = squad.slots.map((slot) => slot.player.toHexString());
  const players = await PlayerModel.find({ _id: { $in: ids } }, { rating: 1 }).lean();
  const ratingById = new Map(players.map((p) => [p._id.toHexString(), p.rating]));
  const missing = ids.findIndex((id) => !ratingById.has(id));
  if (missing !== -1) {
    throw new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
      { path: `body.slots.${missing}.player`, message: "Player not found" },
    ]);
  }

  const total = ids.reduce((sum, id) => sum + (ratingById.get(id) ?? 0), 0);
  squad.set({ ovr: ids.length > 0 ? Math.round(total / ids.length) : 0, chemistry: 0 });
}

/**
 * The one write path for create and update: re-checks the slots whenever the formation or the
 * slots changed (so a formation change alone re-checks the stored slots), then saves.
 */
async function saveSquad(squad: SquadDocument) {
  if (squad.isModified(["formation", "slots"])) await applySlotRules(squad);
  await squad.save();
  return squad.populate(POPULATE);
}

/**
 * A squad the viewer may see: their own, or anyone's public one. A private squad of someone
 * else is a 404, so ids of private squads can't be probed.
 */
async function findVisible(id: string, viewerId: string | undefined) {
  const squad = await SquadModel.findById(id);
  const isOwner = squad !== null && squad.owner.toHexString() === viewerId;
  if (!squad || (!isOwner && squad.visibility !== "public")) {
    throw AppError.notFound("Squad not found");
  }
  return { squad, isOwner };
}

/** For changes: the owner gets the squad, others get 404 (private) or 403 (public). */
async function findOwned(id: string, userId: string) {
  const { squad, isOwner } = await findVisible(id, userId);
  if (!isOwner) throw AppError.forbidden("Only the owner can change this squad");
  return squad;
}

/** The user's squads, newest first. */
export async function listMine(userId: string) {
  return SquadModel.find({ owner: userId }).sort({ createdAt: -1 }).populate(POPULATE);
}

export async function createSquad(userId: string, body: CreateSquadBody) {
  const count = await SquadModel.countDocuments({ owner: userId });
  if (count >= MAX_SQUADS_PER_USER) {
    throw new AppError(
      409,
      "SQUAD_LIMIT_REACHED",
      `You can keep at most ${MAX_SQUADS_PER_USER} squads. Delete one to save another.`,
    );
  }
  return saveSquad(new SquadModel({ ...body, owner: userId, mode: "free" }));
}

export async function getSquad(id: string, viewerId: string | undefined) {
  const { squad } = await findVisible(id, viewerId);
  return squad.populate(POPULATE);
}

/** Partial update. Changing the formation without sending slots re-checks the stored slots. */
export async function updateSquad(id: string, userId: string, body: UpdateSquadBody) {
  const squad = await findOwned(id, userId);
  squad.set(body);
  return saveSquad(squad);
}

export async function deleteSquad(id: string, userId: string) {
  const squad = await findOwned(id, userId);
  await squad.deleteOne();
}
