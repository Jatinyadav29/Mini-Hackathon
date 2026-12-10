import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

export const EMAIL_TOKEN_PURPOSES = ["verify-email", "reset-password"] as const;
export type EmailTokenPurpose = (typeof EMAIL_TOKEN_PURPOSES)[number];

/**
 * A single-use token sent by email (verify an address, reset a password). Only its hash is
 * stored. A user has at most one live token per purpose: issuing a new one replaces the old.
 */
const emailTokenSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    purpose: { type: String, enum: EMAIL_TOKEN_PURPOSES, required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

emailTokenSchema.index({ user: 1, purpose: 1 });
// TTL: MongoDB deletes each token once `expiresAt` has passed.
emailTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type EmailToken = InferSchemaType<typeof emailTokenSchema>;
export type EmailTokenDocument = HydratedDocument<EmailToken>;
export const EmailTokenModel = model("EmailToken", emailTokenSchema);
