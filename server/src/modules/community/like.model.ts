import { model, Schema, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";

/** One user's like on one squad. `Squad.likesCount` is kept in step by the likes service. */
const likeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    squad: { type: Schema.Types.ObjectId, ref: "Squad", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: toJSONOptions() },
);

// One like per user per squad; also serves "did I like this squad?" and the cascade on delete.
likeSchema.index({ squad: 1, user: 1 }, { unique: true });
// The weekly likes leaderboard counts likes given since a date.
likeSchema.index({ createdAt: -1, squad: 1 });

export type Like = InferSchemaType<typeof likeSchema>;
export const LikeModel = model("Like", likeSchema);
