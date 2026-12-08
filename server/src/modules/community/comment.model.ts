import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { COMMENT_MAX_LENGTH } from "./community.constants.js";

/** A comment on a squad. `Squad.commentsCount` is kept in step by the comments service. */
const commentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    squad: { type: Schema.Types.ObjectId, ref: "Squad", required: true },
    body: { type: String, required: true, trim: true, maxlength: COMMENT_MAX_LENGTH },
  },
  { timestamps: true, toJSON: toJSONOptions() },
);

// A squad's thread, newest first, paged by `_id`.
commentSchema.index({ squad: 1, _id: -1 });

export type Comment = InferSchemaType<typeof commentSchema>;
export type CommentDocument = HydratedDocument<Comment>;
export const CommentModel = model("Comment", commentSchema);
