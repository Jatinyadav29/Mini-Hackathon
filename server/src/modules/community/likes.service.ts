import { AppError } from "../../lib/AppError.js";
import { isDuplicateKeyError } from "../../lib/db/mongoErrors.js";
import { SquadModel } from "../squads/squad.model.js";
import { findVisible } from "../squads/squads.service.js";
import { LikeModel } from "./like.model.js";

export interface LikeState {
  liked: boolean;
  likesCount: number;
}

async function likesCount(squadId: unknown, fallback: number) {
  const squad = await SquadModel.findById(squadId, { likesCount: 1 }).lean();
  return squad?.likesCount ?? fallback;
}

/**
 * Likes a squad the user can see. Idempotent: liking twice keeps one like and one count.
 * Owners can't like their own squads, so the like count (and the leaderboard) measures others.
 */
export async function likeSquad(squadId: string, userId: string): Promise<LikeState> {
  const { squad, isOwner } = await findVisible(squadId, userId);
  if (isOwner) throw new AppError(403, "OWN_SQUAD", "You can't like your own squad");

  let added = false;
  try {
    const result = await LikeModel.updateOne(
      { squad: squad._id, user: userId },
      { $setOnInsert: { squad: squad._id, user: userId } },
      { upsert: true },
    );
    added = result.upsertedCount > 0;
  } catch (err) {
    // Two likes at once: the unique index let one through, and that one counts.
    if (!isDuplicateKeyError(err)) throw err;
  }

  if (added) {
    await SquadModel.updateOne({ _id: squad._id }, { $inc: { likesCount: 1 } });
  }
  return { liked: true, likesCount: await likesCount(squad._id, squad.likesCount) };
}

/** Removes the user's like, if any. Idempotent. */
export async function unlikeSquad(squadId: string, userId: string): Promise<LikeState> {
  const { squad } = await findVisible(squadId, userId);
  const { deletedCount } = await LikeModel.deleteOne({ squad: squad._id, user: userId });
  if (deletedCount > 0) {
    await SquadModel.updateOne(
      { _id: squad._id, likesCount: { $gt: 0 } },
      { $inc: { likesCount: -1 } },
    );
  }
  return { liked: false, likesCount: await likesCount(squad._id, squad.likesCount) };
}
