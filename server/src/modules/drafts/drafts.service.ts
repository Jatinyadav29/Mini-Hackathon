import { randomInt } from "node:crypto";
import type { Types } from "mongoose";
import { AppError } from "../../lib/AppError.js";
import { isDuplicateKeyError } from "../../lib/db/mongoErrors.js";
import { POSITIONS, positionGroup, type Position } from "../players/player.constants.js";
import { PlayerModel } from "../players/player.model.js";
import { positionFit } from "../squads/chemistry.js";
import { FORMATION_SLOTS, type Formation } from "../squads/squad.constants.js";
import { createSquad } from "../squads/squads.service.js";
import {
  ACTIVE_STATUSES,
  CAPTAIN_MIN_RATING,
  CAPTAIN_TIERS,
  DRAFT_TTL_MS,
  PACK_SIZE,
  SLOT_TIERS,
} from "./draft.constants.js";
import { DraftModel, type DraftDocument } from "./draft.model.js";
import type { CaptainBody, FinishBody, OpenSlotBody, PickBody } from "./draft.schema.js";
import { drawPack, packRng, type PoolPlayer } from "./draftRandom.js";

const POPULATE = ["captainCandidates", "captain", "picks.candidates", "picks.chosen"];

type Ids = readonly Types.ObjectId[];

function stateError(message: string, details?: unknown) {
  return new AppError(409, "DRAFT_STATE", message, details);
}

function bodyError(path: string, message: string) {
  return AppError.validation([{ path: `body.${path}`, message }]);
}

const hex = (id: Types.ObjectId | null | undefined) => id?.toHexString();
const includesId = (ids: Ids, id: string) => ids.some((x) => x.toHexString() === id.toLowerCase());

function populated(draft: DraftDocument) {
  return draft.populate(POPULATE);
}

function touch(draft: DraftDocument) {
  draft.expiresAt = new Date(Date.now() + DRAFT_TTL_MS);
}

/** The user's own unexpired draft, any status. Someone else's is a 404. */
async function findOwn(id: string, userId: string) {
  const draft = await DraftModel.findById(id);
  if (!draft || hex(draft.owner) !== userId || draft.expiresAt.getTime() < Date.now()) {
    throw AppError.notFound("Draft not found");
  }
  return draft;
}

function requireStatus(draft: DraftDocument, status: "captain" | "drafting") {
  if (draft.status !== status) {
    throw stateError(
      status === "captain" ? "The captain is already chosen" : "This draft isn't in progress",
      { status: draft.status },
    );
  }
}

function formationSlot(formation: Formation, slotId: string) {
  const slot = FORMATION_SLOTS[formation].find((s) => s.id === slotId);
  if (!slot) throw bodyError("slotId", `"${slotId}" is not a slot in ${formation}`);
  return slot;
}

/** Sorted by _id so a seed always draws the same pack from the same players. */
async function loadPool(filter: Record<string, unknown>): Promise<PoolPlayer[]> {
  const players = await PlayerModel.find(filter, { rating: 1, positions: 1 })
    .sort({ _id: 1 })
    .lean();
  return players.map((p) => ({
    id: p._id.toHexString(),
    rating: p.rating,
    primary: p.positions[0],
  }));
}

/**
 * Who can be offered for a slot: players who play its position, widened to related positions,
 * then the same line, then anyone, until there are enough for a pack.
 */
async function slotPool(position: Position, exclude: string[]) {
  const near = POSITIONS.filter(
    (p) => positionFit({ nation: "", league: "", club: "", positions: [p] }, position) !== "off",
  );
  const line = POSITIONS.filter((p) => positionGroup(p) === positionGroup(position));
  for (const positions of [[position], near, line, null]) {
    const pool = await loadPool({
      _id: { $nin: exclude },
      ...(positions && { positions: { $in: positions } }),
    });
    if (pool.length >= PACK_SIZE || positions === null) return pool;
  }
  return [];
}

/** The user's draft in progress, if any. */
export async function currentDraft(userId: string) {
  const draft = await DraftModel.findOne({
    owner: userId,
    status: { $in: ACTIVE_STATUSES },
    expiresAt: { $gt: new Date() },
  });
  return draft ? populated(draft) : null;
}

// Standalone MongoDB has no multi-document transactions. Restore only the
// version we abandoned. The unique owner index protects a competing start.
async function restoreAfterFailedStart(previous: DraftDocument) {
  try {
    await DraftModel.updateOne(
      { _id: previous._id, status: "abandoned", __v: previous.__v + 1 },
      { $set: { status: previous.status }, $inc: { __v: 1 } },
    );
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
  }
}

/** Starts a draft with its captain pack. Any draft already in progress is abandoned. */
export async function startDraft(userId: string) {
  let pool = await loadPool({ rating: { $gte: CAPTAIN_MIN_RATING } });
  if (pool.length < PACK_SIZE) {
    const top = await PlayerModel.find({}, { _id: 1 })
      .sort({ rating: -1, _id: -1 })
      .limit(50)
      .lean();
    pool = await loadPool({ _id: { $in: top.map((p) => p._id) } });
  }
  if (pool.length === 0) {
    throw new AppError(503, "NO_PLAYERS", "There are no players to draft yet");
  }

  const seed = randomInt(2 ** 31);
  const pack = drawPack(pool, PACK_SIZE, CAPTAIN_TIERS, packRng(seed, "captain"), {
    distinctPrimary: true,
  });
  const draft = new DraftModel({
    owner: userId,
    seed,
    captainCandidates: pack.map((p) => p.id),
    expiresAt: new Date(Date.now() + DRAFT_TTL_MS),
  });
  const previous = await DraftModel.findOneAndUpdate(
    { owner: userId, status: { $in: ACTIVE_STATUSES } },
    { $set: { status: "abandoned" }, $inc: { __v: 1 } },
  );
  try {
    await draft.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw stateError("Draft already started. Reload to resume it.");
    if (previous) await restoreAfterFailedStart(previous);
    throw err;
  }
  return populated(draft);
}

/** Picks the captain from the captain pack and fixes the formation; the captain fills `slotId`. */
export async function chooseCaptain(id: string, userId: string, body: CaptainBody) {
  const draft = await findOwn(id, userId);
  requireStatus(draft, "captain");
  if (!includesId(draft.captainCandidates, body.playerId)) {
    throw bodyError("playerId", "Not one of the captain candidates");
  }
  formationSlot(body.formation, body.slotId);

  draft.set({
    captain: body.playerId,
    formation: body.formation,
    status: "drafting",
    picks: [{ slotId: body.slotId, candidates: draft.captainCandidates, chosen: body.playerId }],
  });
  touch(draft);
  await draft.save();
  return populated(draft);
}

/**
 * Draws the pack for one empty slot. Opening the slot that is already open returns the same
 * pack (resume after a reload); opening another while one is still open is refused, so packs
 * can't be browsed ahead.
 */
export async function openSlot(id: string, userId: string, { slotId }: OpenSlotBody) {
  const draft = await findOwn(id, userId);
  requireStatus(draft, "drafting");
  const slot = formationSlot(draft.formation!, slotId);

  const existing = draft.picks.find((p) => p.slotId === slotId);
  if (existing?.chosen) throw stateError("This slot is already filled", { slotId });
  if (existing) return populated(draft);
  const pending = draft.picks.find((p) => !p.chosen);
  if (pending)
    throw stateError("Pick a player from the open pack first", { slotId: pending.slotId });

  // Nobody already offered comes back: picked players, and the ones passed over.
  const seen = draft.picks.flatMap((p) => p.candidates.map((c) => c.toHexString()));
  const pool = await slotPool(slot.position, seen);
  const pack = drawPack(pool, PACK_SIZE, SLOT_TIERS, packRng(draft.seed, slotId));
  if (pack.length === 0) throw new AppError(503, "NO_PLAYERS", "No players left for this slot");

  draft.picks.push({ slotId, candidates: pack.map((p) => p.id) });
  touch(draft);
  await draft.save();
  return populated(draft);
}

/** Takes one player from the open slot's pack. */
export async function pickPlayer(id: string, userId: string, { slotId, playerId }: PickBody) {
  const draft = await findOwn(id, userId);
  requireStatus(draft, "drafting");
  const pick = draft.picks.find((p) => p.slotId === slotId);
  if (!pick) throw stateError("Open this slot's pack first", { slotId });
  if (pick.chosen) throw stateError("This slot is already filled", { slotId });
  const chosen = pick.candidates.find((candidate) => hex(candidate) === playerId.toLowerCase());
  if (!chosen) {
    throw bodyError("playerId", "Not one of this slot's candidates");
  }

  pick.chosen = chosen;
  touch(draft);
  await draft.save();
  return populated(draft);
}

/** Turns a full draft into a `draft` squad. The squad has a unique draftId, so retries reuse it. */
export async function finishDraft(id: string, userId: string, body: FinishBody) {
  const draft = await findOwn(id, userId);
  requireStatus(draft, "drafting");
  const formation = draft.formation!;
  const slots = draft.picks
    .filter((p) => p.chosen)
    .map((p) => ({ slotId: p.slotId, player: hex(p.chosen)! }));
  if (slots.length < FORMATION_SLOTS[formation].length) {
    throw stateError("Fill every slot before finishing", { filled: slots.length });
  }

  const captainSlot = draft.picks.find((p) => hex(p.chosen) === hex(draft.captain))?.slotId;
  const squad = await createSquad(
    userId,
    { ...body, cardTheme: "auto", formation, slots, ...(captainSlot && { captainSlot }) },
    { draftId: draft._id },
  );

  // A new draft may have superseded this full one while its squad was being saved.
  // Complete that link without touching the new draft, but let only one finish win.
  const linked = await DraftModel.updateOne(
    { _id: draft._id, status: { $in: ["drafting", "abandoned"] } },
    { $set: { squad: squad._id, status: "finished" }, $inc: { __v: 1 } },
  );
  if (!linked.matchedCount) throw stateError("This draft isn't in progress");
  return squad;
}
