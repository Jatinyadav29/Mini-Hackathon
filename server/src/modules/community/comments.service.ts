import { AppError } from "../../lib/AppError.js";
import { SquadModel } from "../squads/squad.model.js";
import { findVisible } from "../squads/squads.service.js";
import { CommentModel } from "./comment.model.js";
import type { CommentsQuery } from "./community.schema.js";

/** Only what other users may see of the author (never the email). */
const AUTHOR = { path: "user", select: "name avatar" };

/** A squad's comments, newest first, a page at a time. Same visibility as the squad itself. */
export async function listComments(
  squadId: string,
  viewerId: string | undefined,
  query: CommentsQuery,
) {
  const { squad } = await findVisible(squadId, viewerId);
  const comments = await CommentModel.find({
    squad: squad._id,
    ...(query.cursor && { _id: { $lt: query.cursor } }),
  })
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .populate(AUTHOR);

  const hasMore = comments.length > query.limit;
  const page = hasMore ? comments.slice(0, query.limit) : comments;
  const last = page.at(-1);
  return { comments: page, nextCursor: hasMore && last ? last._id.toHexString() : null };
}

export async function createComment(squadId: string, userId: string, body: string) {
  const { squad } = await findVisible(squadId, userId);
  const comment = await CommentModel.create({ squad: squad._id, user: userId, body });
  await SquadModel.updateOne({ _id: squad._id }, { $inc: { commentsCount: 1 } });
  return comment.populate(AUTHOR);
}

/** The comment's author or the squad's owner may delete it; anyone else gets 403. */
export async function deleteComment(squadId: string, commentId: string, userId: string) {
  const { squad, isOwner } = await findVisible(squadId, userId);
  const comment = await CommentModel.findOne({ _id: commentId, squad: squad._id });
  if (!comment) throw AppError.notFound("Comment not found");
  if (!isOwner && comment.user.toHexString() !== userId) {
    throw AppError.forbidden("Only the author or the squad's owner can delete this comment");
  }
  await comment.deleteOne();
  await SquadModel.updateOne(
    { _id: squad._id, commentsCount: { $gt: 0 } },
    { $inc: { commentsCount: -1 } },
  );
}
