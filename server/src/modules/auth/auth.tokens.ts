import { createHash, randomBytes, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import type { Types } from "mongoose";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/AppError.js";
import { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL_MS } from "./auth.constants.js";
import { RefreshTokenModel } from "./refreshToken.model.js";

const JWT_OPTIONS = { algorithm: "HS256", issuer: "squad-draft-api" } as const;

export function signAccessToken(userId: string) {
  return jwt.sign({}, env.JWT_ACCESS_SECRET, {
    ...JWT_OPTIONS,
    subject: userId,
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

/** Returns the user id, or throws 401 `TOKEN_EXPIRED` / `UNAUTHORIZED`. */
export function verifyAccessToken(token: string): string {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: [JWT_OPTIONS.algorithm],
      issuer: JWT_OPTIONS.issuer,
    });
    if (typeof payload === "string" || !payload.sub) throw new Error("no subject");
    return payload.sub;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(401, "TOKEN_EXPIRED", "Access token expired");
    }
    throw AppError.unauthorized("Invalid access token");
  }
}

export function hashToken(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

/**
 * Issues an opaque refresh token. Only its SHA-256 hash is stored. A new login starts a new family;
 * a rotation passes the old token's family along.
 */
export async function issueRefreshToken(
  userId: Types.ObjectId | string,
  family: string = randomUUID(),
) {
  const raw = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
  await RefreshTokenModel.create({ user: userId, tokenHash: hashToken(raw), family, expiresAt });
  return { raw, expiresAt };
}

export async function revokeFamily(family: string) {
  await RefreshTokenModel.updateMany({ family, revokedAt: null }, { revokedAt: new Date() });
}
