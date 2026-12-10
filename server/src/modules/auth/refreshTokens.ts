import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Types } from "mongoose";
import { AppError } from "../../lib/AppError.js";
import { REFRESH_TOKEN_TTL_MS } from "./auth.constants.js";
import { RefreshTokenModel } from "./refreshToken.model.js";

/**
 * Everything that touches stored refresh tokens. Callers only ever see the raw token; hashing and
 * the family/revocation rules stay in here (DECISIONS 004, 015).
 */

export interface IssuedRefreshToken {
  raw: string;
  expiresAt: Date;
}

const hash = (raw: string) => createHash("sha256").update(raw).digest("hex");

const invalidRefreshToken = () =>
  new AppError(401, "REFRESH_TOKEN_INVALID", "Session expired, please log in again");

async function revokeFamily(family: string) {
  await RefreshTokenModel.updateMany({ family, revokedAt: null }, { revokedAt: new Date() });
}

/** A new login starts a new family. A rotation passes the old token's family along. */
export async function issue(
  userId: Types.ObjectId,
  family: string = randomUUID(),
): Promise<IssuedRefreshToken> {
  const raw = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
  await RefreshTokenModel.create({ user: userId, tokenHash: hash(raw), family, expiresAt });
  return { raw, expiresAt };
}

/**
 * Spends a live token (revokes it atomically, so only one of two concurrent calls wins) and returns
 * its owner and family for issuing the replacement. Presenting an already-spent token means it was
 * leaked or replayed, so its whole family is revoked.
 */
export async function consume(raw: string): Promise<{ user: Types.ObjectId; family: string }> {
  const tokenHash = hash(raw);
  const spent = await RefreshTokenModel.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() },
  );
  if (spent) return { user: spent.user, family: spent.family };

  const known = await RefreshTokenModel.findOne({ tokenHash });
  if (known?.revokedAt) {
    await revokeFamily(known.family);
    throw new AppError(401, "REFRESH_TOKEN_REUSED", "Session revoked, please log in again");
  }
  throw invalidRefreshToken();
}

/** Ends the login the token belongs to (every token in its family). Unknown tokens are ignored. */
export async function revokeFamilyOf(raw: string) {
  const token = await RefreshTokenModel.findOne({ tokenHash: hash(raw) });
  if (token) await revokeFamily(token.family);
}

/** Ends every login of a user (after a password reset). */
export async function revokeAllOf(userId: Types.ObjectId) {
  await RefreshTokenModel.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
}
