import { AppError } from "../../lib/AppError.js";
import { CommentModel } from "../community/comment.model.js";
import { LikeModel } from "../community/like.model.js";
import { PlayerModel } from "../players/player.model.js";
import { UserModel } from "../users/user.model.js";
import { calcChemistry } from "./chemistry.js";
import {
  FORMATION_SLOTS,
  MAX_SQUADS_PER_USER,
  type Formation,
  type SquadMode,
} from "./squad.constants.js";
import { SquadModel, type SquadDocument } from "./squad.model.js";
import type {
  CreateSquadBody,
  RemixSquadBody,
  SlotInput,
  UpdateSquadBody,
} from "./squad.schema.js";

/** Players in full, and only what other users may see of the owner (never the email). */
export const SQUAD_POPULATE = [{ path: "slots.player" }, { path: "owner", select: "name avatar" }];

function slotError(index: number, message: string) {
  return new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
    { path: `body.slots.${index}.slotId`, message },
  ]);
}

/**
 * Checks the slots against the formation and the Player collection, and returns the squad's
 * OVR (the rounded average rating of the picked players, 0 when empty, the same rule as the
 * client's `averageRating`), its chemistry (`calcChemistry`, the same function the client runs)
 * and its cost (the sum of the players' prices, what budget mode caps).
 */
async function checkSlots(formation: Formation, slots: readonly SlotInput[]) {
  const validIds = new Set(FORMATION_SLOTS[formation].map((slot) => slot.id));
  slots.forEach(({ slotId }, i) => {
    if (!validIds.has(slotId)) throw slotError(i, `"${slotId}" is not a slot in ${formation}`);
  });

  const ids = slots.map((slot) => slot.player);
  const players = await PlayerModel.find(
    { _id: { $in: ids } },
    { rating: 1, price: 1, nation: 1, league: 1, club: 1, positions: 1 },
  ).lean();
  const byId = new Map(players.map((p) => [p._id.toHexString(), p]));
  const missing = ids.findIndex((id) => !byId.has(id.toLowerCase()));
  if (missing !== -1) {
    throw new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
      { path: `body.slots.${missing}.player`, message: "Player not found" },
    ]);
  }

  const picked = ids.flatMap((id) => byId.get(id.toLowerCase()) ?? []);
  const total = picked.reduce((sum, player) => sum + player.rating, 0);
  const cost = picked.reduce((sum, player) => sum + player.price, 0);
  const playerBySlot = new Map(slots.map((s) => [s.slotId, byId.get(s.player.toLowerCase())]));
  const chemistry = calcChemistry(
    formation,
    FORMATION_SLOTS[formation].map((slot) => ({ ...slot, player: playerBySlot.get(slot.id) })),
  );
  return {
    ovr: ids.length > 0 ? Math.round(total / ids.length) : 0,
    chemistry: chemistry.total,
    cost,
  };
}

/** A budget squad's players may cost at most its cap: 400 OVER_BUDGET with both numbers. */
function checkBudget(cost: number, budget: number | null | undefined) {
  if (budget != null && cost > budget) {
    throw new AppError(
      400,
      "OVER_BUDGET",
      `These players cost ${cost} coins, over the ${budget} coin budget.`,
      { cost, budget },
    );
  }
}

/** The captain must be one of the squad's filled slots. */
function checkCaptain(captainSlot: string | null | undefined, slots: readonly SlotInput[]) {
  if (captainSlot && !slots.some((slot) => slot.slotId === captainSlot)) {
    throw new AppError(400, "VALIDATION_ERROR", "Request validation failed", [
      { path: "body.captainSlot", message: "The captain must be in a filled slot" },
    ]);
  }
}

function populated(squad: SquadDocument) {
  return squad.populate(SQUAD_POPULATE);
}

/**
 * A squad the viewer may see: their own, or anyone's public one. A private squad of someone
 * else is a 404, so ids of private squads can't be probed.
 */
export async function findVisible(id: string, viewerId: string | undefined) {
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
  return SquadModel.find({ owner: userId }).sort({ createdAt: -1 }).populate(SQUAD_POPULATE);
}

/**
 * `mode` is server-owned: the API creates `free` squads, or `budget` ones when the body has a
 * `budget` cap; `/drafts/:id/finish` creates `draft` ones. `remixedFrom` is only set by `remixSquad`.
 */
export async function createSquad(
  userId: string,
  body: CreateSquadBody,
  fallbackMode: Exclude<SquadMode, "budget"> = "free",
  remixedFrom?: SquadDocument["_id"],
) {
  const count = await SquadModel.countDocuments({ owner: userId });
  if (count >= MAX_SQUADS_PER_USER) {
    throw new AppError(
      409,
      "SQUAD_LIMIT_REACHED",
      `You can keep at most ${MAX_SQUADS_PER_USER} squads. Delete one to save another.`,
    );
  }
  checkCaptain(body.captainSlot, body.slots);
  const computed = await checkSlots(body.formation, body.slots);
  checkBudget(computed.cost, body.budget);
  const { captainSlot, budget, ...fields } = body;
  const mode: SquadMode = budget ? "budget" : fallbackMode;
  const squad = await SquadModel.create({
    ...fields,
    ...computed,
    ...(captainSlot && { captainSlot }),
    owner: userId,
    mode,
    ...(budget && { budget }),
    ...(remixedFrom && { remixedFrom }),
  });
  return populated(squad);
}

/**
 * Saves the caller's edited copy of a squad they can see (anyone's public one, or their own) as
 * a new free-mode squad linked to it. The body is the copy as the builder sends it, so the client
 * can change the lineup before saving. Remixing someone else's squad counts on theirs.
 */
export async function remixSquad(sourceId: string, userId: string, body: RemixSquadBody) {
  const { squad: source, isOwner } = await findVisible(sourceId, userId);
  const remix = await createSquad(userId, body, "free", source._id);
  if (!isOwner) await SquadModel.updateOne({ _id: source._id }, { $inc: { remixesCount: 1 } });
  return remix;
}

/**
 * What the viewer may see of the squad this one was remixed from: null once it's deleted, or if
 * it's someone else's private squad (its name isn't shown).
 */
async function remixSource(squad: SquadDocument, viewerId: string | undefined) {
  if (!squad.remixedFrom) return null;
  const source = await SquadModel.findById(squad.remixedFrom, { name: 1, owner: 1, visibility: 1 });
  if (!source) return null;
  const visible = source.visibility === "public" || source.owner.toHexString() === viewerId;
  if (!visible) return null;
  const owner = await UserModel.findById(source.owner, { name: 1 });
  return {
    id: source.id as string,
    name: source.name,
    owner: owner && { id: owner.id as string, name: owner.name },
  };
}

/**
 * The squad plus `likedByMe` (always false signed out, and for the owner, who can't like it) and
 * `remixSource`, the squad it was remixed from as far as the viewer may see it.
 */
export async function getSquad(id: string, viewerId: string | undefined) {
  const { squad, isOwner } = await findVisible(id, viewerId);
  const [liked, source] = await Promise.all([
    viewerId !== undefined && !isOwner
      ? LikeModel.exists({ squad: squad._id, user: viewerId })
      : null,
    remixSource(squad, viewerId),
  ]);
  return Object.assign((await populated(squad)).toJSON(), {
    likedByMe: liked !== null,
    remixSource: source,
  });
}

/**
 * Partial update. Changing the formation without sending slots re-checks the existing slots
 * against the new formation, so the client must send fitting slots along with it. A captain
 * whose slot is emptied by new slots is dropped; a `captainSlot` sent with the body must fit.
 * A budget squad's new slots must stay within its cap (the cap itself can't change).
 */
export async function updateSquad(id: string, userId: string, body: UpdateSquadBody) {
  const squad = await findOwned(id, userId);
  const { captainSlot, ...fields } = body;
  const slots =
    body.slots ?? squad.slots.map((s) => ({ slotId: s.slotId, player: s.player.toHexString() }));
  if (body.formation || body.slots) {
    const computed = await checkSlots(body.formation ?? squad.formation, slots);
    checkBudget(computed.cost, squad.budget);
    squad.set(computed);
  }
  checkCaptain(captainSlot, slots);
  squad.set(fields);
  const captain = captainSlot === undefined ? squad.captainSlot : captainSlot;
  squad.set(
    "captainSlot",
    captain && slots.some((s) => s.slotId === captain) ? captain : undefined,
  );
  await squad.save();
  return populated(squad);
}

export async function deleteSquad(id: string, userId: string) {
  const squad = await findOwned(id, userId);
  await squad.deleteOne();
  // Its likes and comments go with it.
  await Promise.all([
    LikeModel.deleteMany({ squad: squad._id }),
    CommentModel.deleteMany({ squad: squad._id }),
  ]);
}
