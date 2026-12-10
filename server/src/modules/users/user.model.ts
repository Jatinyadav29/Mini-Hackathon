import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { USER_NAME_MAX } from "./user.constants.js";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: USER_NAME_MAX },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    /** bcrypt hash. Absent for Google-only accounts. Never selected unless asked for. */
    passwordHash: { type: String, select: false },
    googleId: { type: String },
    avatar: { type: String, default: "" },
    emailVerified: { type: Boolean, default: false },
    coins: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, toJSON: toJSONOptions(["passwordHash", "googleId"]) },
);

// Unique only among users that have one.
userSchema.index(
  { googleId: 1 },
  { unique: true, partialFilterExpression: { googleId: { $type: "string" } } },
);

export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<User>;
export const UserModel = model("User", userSchema);
