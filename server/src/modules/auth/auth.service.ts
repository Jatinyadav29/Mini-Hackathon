import bcrypt from "bcrypt";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/AppError.js";
import { UserModel, type UserDocument } from "../users/user.model.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";
import { hashToken, issueRefreshToken, revokeFamily, signAccessToken } from "./auth.tokens.js";
import { RefreshTokenModel } from "./refreshToken.model.js";

const BCRYPT_ROUNDS = env.NODE_ENV === "test" ? 4 : 12;
// Compared against when the email doesn't exist, so both failures take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

const invalidCredentials = () =>
  new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
const invalidRefresh = () =>
  new AppError(401, "REFRESH_TOKEN_INVALID", "Session expired, please log in again");

export const missingRefreshToken = () => AppError.unauthorized("No refresh token");

export interface Session {
  user: UserDocument;
  accessToken: string;
  refreshToken: { raw: string; expiresAt: Date };
}

async function startSession(user: UserDocument, family?: string): Promise<Session> {
  const refreshToken = await issueRefreshToken(user._id, family);
  return { user, accessToken: signAccessToken(user.id), refreshToken };
}

export async function register(input: RegisterInput): Promise<Session> {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  try {
    const user = await UserModel.create({ name: input.name, email: input.email, passwordHash });
    return await startSession(user);
  } catch (error) {
    if ((error as { code?: unknown }).code === 11000) {
      throw new AppError(409, "EMAIL_TAKEN", "An account with this email already exists");
    }
    throw error;
  }
}

export async function login(input: LoginInput): Promise<Session> {
  const user = await UserModel.findOne({ email: input.email }).select("+passwordHash");
  const matches = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  // Google-only accounts have no passwordHash and can't log in with a password.
  if (!user?.passwordHash || !matches) throw invalidCredentials();
  return startSession(user);
}

/**
 * Rotates a refresh token: the presented one is revoked and a new one in the same family is issued.
 * Presenting a token that was already used (or revoked) means it leaked or was replayed, so the
 * whole family is revoked and every device in that session has to log in again.
 */
export async function refresh(raw: string): Promise<Session> {
  const tokenHash = hashToken(raw);
  // Atomic: of two concurrent requests with the same token, only one can win.
  const current = await RefreshTokenModel.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() },
  );

  if (!current) {
    const known = await RefreshTokenModel.findOne({ tokenHash });
    if (known?.revokedAt) {
      await revokeFamily(known.family);
      throw new AppError(401, "REFRESH_TOKEN_REUSED", "Session revoked, please log in again");
    }
    throw invalidRefresh();
  }

  const user = await UserModel.findById(current.user);
  if (!user) {
    await revokeFamily(current.family);
    throw invalidRefresh();
  }
  return startSession(user, current.family);
}

/** Ends the session the token belongs to. Unknown tokens are ignored, so logout always succeeds. */
export async function logout(raw: string | undefined) {
  if (!raw) return;
  const token = await RefreshTokenModel.findOne({ tokenHash: hashToken(raw) });
  if (token) await revokeFamily(token.family);
}

export async function getUser(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user) throw AppError.unauthorized("User no longer exists");
  return user;
}
