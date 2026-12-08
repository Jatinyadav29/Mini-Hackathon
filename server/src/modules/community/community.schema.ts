import { Types } from "mongoose";
import { z } from "zod";
import {
  COMMENT_MAX_LENGTH,
  COMMENTS_PAGE_SIZE,
  FEED_PAGE_SIZE,
  FEED_SORTS,
} from "./community.constants.js";

/** Query strings send `?cursor=` for "first page"; treat empty values as absent. */
function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
}

const pageSize = ({ default: fallback, max }: { default: number; max: number }) =>
  z.coerce.number().int().min(1).max(max).default(fallback);

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Must be a valid id");

export const squadParamsSchema = z.object({ id: objectId });
export const commentParamsSchema = z.object({ id: objectId, commentId: objectId });

/** Where the previous feed page ended: the last squad's like count and id. */
export interface FeedCursor {
  likes: number;
  id: Types.ObjectId;
}

export function encodeFeedCursor({ likes, id }: FeedCursor): string {
  return Buffer.from(`${likes}:${id.toHexString()}`).toString("base64url");
}

const feedCursor = z.string().transform((value, ctx): FeedCursor => {
  const [likesPart, idPart] = Buffer.from(value, "base64url").toString().split(":");
  const likes = Number(likesPart);
  if (!Number.isInteger(likes) || likes < 0 || !idPart || !/^[a-f0-9]{24}$/.test(idPart)) {
    ctx.addIssue({ code: "custom", message: "Invalid cursor" });
    return z.NEVER;
  }
  return { likes, id: new Types.ObjectId(idPart) };
});

export const feedQuerySchema = z.object({
  sort: optional(z.enum(FEED_SORTS)).transform((sort) => sort ?? "new"),
  cursor: optional(feedCursor),
  limit: pageSize(FEED_PAGE_SIZE),
});

/** Comments page by id: the cursor is the last comment's id. */
export const commentsQuerySchema = z.object({
  cursor: optional(
    z
      .string()
      .regex(/^[a-f0-9]{24}$/i, "Invalid cursor")
      .transform((id) => new Types.ObjectId(id)),
  ),
  limit: pageSize(COMMENTS_PAGE_SIZE),
});

export const createCommentSchema = z.strictObject({
  body: z
    .string()
    .trim()
    .min(1, "Write something first")
    .max(COMMENT_MAX_LENGTH, `At most ${COMMENT_MAX_LENGTH} characters`),
});

export type FeedQuery = z.output<typeof feedQuerySchema>;
export type CommentsQuery = z.output<typeof commentsQuerySchema>;
export type CreateCommentBody = z.output<typeof createCommentSchema>;
