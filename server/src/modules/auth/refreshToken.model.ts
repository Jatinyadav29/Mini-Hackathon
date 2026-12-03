import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

/**
 * One row per issued refresh token. Only a hash of the token is stored. Tokens from one login share
 * a `family`, so reusing a revoked token can revoke the whole family (DECISIONS 004).
 */
const refreshTokenSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true, unique: true },
    family: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

refreshTokenSchema.index({ family: 1 });
refreshTokenSchema.index({ user: 1 });
// TTL: MongoDB deletes each token once `expiresAt` has passed.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RefreshToken = InferSchemaType<typeof refreshTokenSchema>;
export type RefreshTokenDocument = HydratedDocument<RefreshToken>;
export const RefreshTokenModel = model("RefreshToken", refreshTokenSchema);
