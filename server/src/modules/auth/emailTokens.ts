import { createHash, randomBytes } from "node:crypto";
import type { Types } from "mongoose";
import { AppError } from "../../lib/AppError.js";
import { EMAIL_TOKEN_COOLDOWN_MS, EMAIL_TOKEN_TTL_MS } from "./auth.constants.js";
import { EmailTokenModel, type EmailTokenPurpose } from "./emailToken.model.js";

/** Everything that touches stored email tokens. Callers only see raw tokens (DECISIONS 056). */

const hash = (raw: string) => createHash("sha256").update(raw).digest("hex");

/**
 * Issues a fresh token for `purpose`, replacing any earlier one, and returns it raw for the link.
 * Returns null if one was issued in the last minute, so nobody can flood an inbox.
 */
export async function issue(
  userId: Types.ObjectId,
  purpose: EmailTokenPurpose,
): Promise<string | null> {
  const recent = await EmailTokenModel.exists({
    user: userId,
    purpose,
    createdAt: { $gt: new Date(Date.now() - EMAIL_TOKEN_COOLDOWN_MS) },
  });
  if (recent) return null;

  await EmailTokenModel.deleteMany({ user: userId, purpose });
  const raw = randomBytes(32).toString("base64url");
  await EmailTokenModel.create({
    user: userId,
    purpose,
    tokenHash: hash(raw),
    expiresAt: new Date(Date.now() + EMAIL_TOKEN_TTL_MS[purpose]),
  });
  return raw;
}

/** Spends a live token (deleted atomically, so it works once) and returns its user. */
export async function consume(raw: string, purpose: EmailTokenPurpose): Promise<Types.ObjectId> {
  const spent = await EmailTokenModel.findOneAndDelete({
    tokenHash: hash(raw),
    purpose,
    expiresAt: { $gt: new Date() },
  });
  if (!spent) {
    throw new AppError(400, "EMAIL_TOKEN_INVALID", "This link is invalid or has expired");
  }
  return spent.user;
}

/** Drops every token of `purpose` a user holds (after a password reset, the other reset links). */
export async function revokeAll(userId: Types.ObjectId, purpose: EmailTokenPurpose) {
  await EmailTokenModel.deleteMany({ user: userId, purpose });
}
